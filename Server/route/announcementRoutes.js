import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { createAnnouncement, getEventAnnouncements, getScannerAnnouncements } from '../controller/announcementController.js';

const router = express.Router();

// Organizer routes
router.post('/', authenticateToken, createAnnouncement);
router.get('/event/:eventId', authenticateToken, getEventAnnouncements);

// Scanner routes
router.get('/scanner', authenticateToken, getScannerAnnouncements);

export default router;
