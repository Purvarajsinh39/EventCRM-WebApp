import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { purchaseSubscription } from '../controller/subscriptionController.js';

const router = express.Router();

router.post('/purchase', authenticateToken, purchaseSubscription);

export default router;
