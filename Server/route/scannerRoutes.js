import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { getMyAssignedEvents, getAssignedEventById } from '../controller/scannerController.js';

const router = express.Router();

router.get('/events', authenticateToken, getMyAssignedEvents);
router.get('/events/:eventId', authenticateToken, getAssignedEventById);

export default router;
