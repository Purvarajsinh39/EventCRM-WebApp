import express from 'express';
import { getAllAttendees, getEventAttendees } from '../controller/attendeeController.js';
import authenticateToken from '../utils/Authmiddleware.js';

const router = express.Router();

router.use(authenticateToken); // Ensure all routes are protected

router.get('/', getAllAttendees);
router.get('/event/:eventId', getEventAttendees);

export default router;
