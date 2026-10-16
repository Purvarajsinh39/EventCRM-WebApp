import express from 'express';
import { 
    createBookingOrder, 
    verifyBookingPayment, 
    cancelBookingOrder, 
    retryTicketEmail, 
    createBooking 
} from '../controller/bookingController.js';

const router = express.Router();

router.post('/create-order', createBookingOrder);
router.post('/verify-payment', verifyBookingPayment);
router.post('/cancel-order', cancelBookingOrder);
router.post('/retry-email/:bookingId', retryTicketEmail);
router.post('/', createBooking);

export default router;
