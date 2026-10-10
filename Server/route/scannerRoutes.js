import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { getMyAssignedEvents, getAssignedEventById, scanTicket, getScannerAttendees } from '../controller/scannerController.js';

const router = express.Router();

router.get('/events', authenticateToken, getMyAssignedEvents);
router.get('/events/:eventId', authenticateToken, getAssignedEventById);
router.post('/scan-ticket', authenticateToken, scanTicket);
router.get('/attendees', authenticateToken, getScannerAttendees);

export default router;
