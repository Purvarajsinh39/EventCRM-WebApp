import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { 
  handleGenerateDescription, 
  handleGenerateAnnouncement, 
  handleGetAiStatus,
  handleUpdateAiConfig
} from '../controller/aiController.js';

const router = express.Router();

// Middleware to optionally authenticate token if provided
const optionalAuth = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  if (authHeader) {
    return authenticateToken(req, res, next);
  }
  next();
};

router.get('/status', handleGetAiStatus);
router.post('/config', optionalAuth, handleUpdateAiConfig);
router.post('/generate-event-description', authenticateToken, handleGenerateDescription);
router.post('/generate-announcement', authenticateToken, handleGenerateAnnouncement);

export default router;

