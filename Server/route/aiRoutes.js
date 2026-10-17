import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { handleGenerateDescription, handleGetAiStatus } from '../controller/aiController.js';

const router = express.Router();

router.get('/status', handleGetAiStatus);
router.post('/generate-event-description', authenticateToken, handleGenerateDescription);

export default router;

