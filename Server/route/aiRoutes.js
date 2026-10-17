import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { handleGenerateDescription } from '../controller/aiController.js';

const router = express.Router();

router.post('/generate-event-description', authenticateToken, handleGenerateDescription);

export default router;
