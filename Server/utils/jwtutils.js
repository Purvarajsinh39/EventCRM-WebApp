import jwt from 'jsonwebtoken';
import secretKey from '../jwtconfig.js';

const generateToken = (user) => {
    const payload = {
        id: user._id,
        email: user.email,
        role: user.role,
        isApproved: user.isApproved,
        tokenVersion: user.passwordResetTokenVersion || 0
    }

    return jwt.sign(payload, secretKey, {expiresIn: '12h'});
}
export const generateResetToken = (user) => {
    const payload = {
        userId: user._id,
        purpose: "password_reset",
        tokenVersion: user.passwordResetTokenVersion || 0
    };
    return jwt.sign(payload, secretKey, { expiresIn: '10m' });
}

export default generateToken;
