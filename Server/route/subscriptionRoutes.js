import express from 'express';
import authenticateToken from '../utils/Authmiddleware.js';
import { 
    createSubscriptionOrder, 
    verifySubscriptionPayment, 
    purchaseSubscription 
} from '../controller/subscriptionController.js';

const router = express.Router();

router.post('/create-order', authenticateToken, createSubscriptionOrder);
router.post('/verify-payment', authenticateToken, verifySubscriptionPayment);
router.post('/purchase', authenticateToken, purchaseSubscription);

export default router;
