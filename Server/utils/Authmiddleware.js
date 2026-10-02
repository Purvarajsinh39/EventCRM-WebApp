import jwt from 'jsonwebtoken';
import secretKey from '../jwtconfig.js';
import User from '../model/User.js';

async function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  
  if (!authHeader) {
    return res.status(401).json({ message: 'Token is missing' });
  }

  const [bearer, token] = authHeader.split(' ');

  if (bearer !== 'Bearer' || !token) {
    return res.status(401).json({ message: 'Invalid token format' });
  }

  try {
    const decoded = jwt.verify(token, secretKey);
    
    // Check if user still exists and is not deleted
    const user = await User.findById(decoded.id || decoded._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    
    if (user.isDelete) {
      return res.status(403).json({ message: 'Your account has been deleted' });
    }
    
    // Check if password has been reset since this token was issued
    if (decoded.tokenVersion !== user.passwordResetTokenVersion) {
      return res.status(401).json({ message: 'Session expired due to password change. Please log in again.' });
    }
    
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(403).json({ message: 'Invalid or expired access token' });
  }
}

export default authenticateToken;
