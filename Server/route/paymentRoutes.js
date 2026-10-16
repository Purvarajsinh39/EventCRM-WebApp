import express from 'express';
import { handleRazorpayWebhook } from '../controller/paymentController.js';

const router = express.Router();

// Webhook endpoint
router.post('/webhook', handleRazorpayWebhook);

export default router;
