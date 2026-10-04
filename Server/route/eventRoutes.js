import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { createEvent, getPublicEvent, getEvents, getEventDetails, updateEvent } from '../controller/eventController.js';

const router = express.Router();

router.get('/public/:eventId', getPublicEvent);

router.post('/', authenticateToken, createEvent);
router.get('/', authenticateToken, getEvents);
router.get('/:id', authenticateToken, getEventDetails);
router.put('/:id', authenticateToken, updateEvent);

export default router;
