import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { 
  handleGenerateDescription, 
  handleGenerateAnnouncement, 
  handleGetAiStatus 
} from '../controller/aiController.js';

const router = express.Router();

router.get('/status', handleGetAiStatus);
router.post('/generate-event-description', authenticateToken, handleGenerateDescription);
router.post('/generate-announcement', authenticateToken, handleGenerateAnnouncement);

export default router;

