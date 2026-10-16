import { verifyWebhookSignature } from '../services/razorpayService.js';
import { fulfillSubscriptionPurchase } from './subscriptionController.js';
import { fulfillBooking } from './bookingController.js';
import SubscriptionPurchase from '../model/SubscriptionPurchase.js';
import Booking from '../model/Booking.js';
import TicketType from '../model/TicketType.js';
import { logger } from '../utils/logger.js';

export const handleRazorpayWebhook = async (req, res) => {
    const signature = req.headers['x-razorpay-signature'];
    const logCtx = { module: 'WEBHOOK', operation: 'RAZORPAY' };

    try {
        const rawBody = req.rawBody;
        if (!rawBody) {
            logger.error('Raw body missing in webhook request', logCtx);
            return res.status(400).json({ success: false, message: 'Raw body required for signature verification.' });
        }

        const isValid = verifyWebhookSignature({ rawBody, signature });
        if (!isValid) {
            logger.warn('Invalid Razorpay webhook signature', logCtx);
            return res.status(400).json({ success: false, message: 'Invalid webhook signature.' });
        }

        let eventPayload;
        try {
            eventPayload = JSON.parse(rawBody.toString('utf8'));
        } catch (jsonErr) {
            logger.error('Failed to parse webhook JSON', { ...logCtx, error: jsonErr.message });
            return res.status(400).json({ success: false, message: 'Invalid JSON payload.' });
        }

        const eventName = eventPayload.event;
        const payloadData = eventPayload.payload;

        logger.info(`Received Razorpay webhook event: ${eventName}`, {
            ...logCtx,
            event: eventName,
            containsPayment: !!payloadData?.payment,
            containsOrder: !!payloadData?.order
        });

        // 1. Payment Captured or Order Paid
        if (eventName === 'payment.captured' || eventName === 'order.paid') {
            const paymentEntity = payloadData?.payment?.entity;
            const orderEntity = payloadData?.order?.entity;

            const razorpayOrderId = paymentEntity?.order_id || orderEntity?.id;
            const razorpayPaymentId = paymentEntity?.id;
            const notes = paymentEntity?.notes || orderEntity?.notes || {};

            if (!razorpayOrderId && !razorpayPaymentId) {
                logger.warn('Webhook event missing orderId and paymentId', logCtx);
                return res.status(200).json({ status: 'ignored' });
            }

            // Check if this belongs to a Subscription Purchase
            if (notes.type === 'SUBSCRIPTION_PURCHASE' || notes.purchaseId) {
                const purchase = notes.purchaseId 
                    ? await SubscriptionPurchase.findById(notes.purchaseId) 
                    : await SubscriptionPurchase.findOne({ razorpayOrderId });

                if (purchase) {
                    await fulfillSubscriptionPurchase(purchase._id, razorpayPaymentId || purchase.paymentId);
                    logger.info('Webhook fulfilled subscription purchase', { ...logCtx, purchaseId: purchase._id });
                    return res.status(200).json({ status: 'ok', fulfilled: 'subscription' });
                }
            }

            // Check if this belongs to a Ticket Booking
            if (notes.type === 'TICKET_BOOKING' || notes.bookingId || razorpayOrderId) {
                let booking;
                if (notes.bookingId) {
                    booking = await Booking.findById(notes.bookingId);
                } else if (razorpayOrderId) {
                    booking = await Booking.findOne({ razorpayOrderId });
                }

                if (booking) {
                    await fulfillBooking(booking._id, razorpayPaymentId || booking.paymentId);
                    logger.info('Webhook fulfilled ticket booking', { ...logCtx, bookingId: booking._id, bookingCode: booking.bookingCode });
                    return res.status(200).json({ status: 'ok', fulfilled: 'booking' });
                }
            }

            // Fallback lookup across both collections if notes weren't attached
            const subPurchaseFallback = await SubscriptionPurchase.findOne({ razorpayOrderId });
            if (subPurchaseFallback) {
                await fulfillSubscriptionPurchase(subPurchaseFallback._id, razorpayPaymentId || subPurchaseFallback.paymentId);
                return res.status(200).json({ status: 'ok', fulfilled: 'subscription_fallback' });
            }

            const bookingFallback = await Booking.findOne({ razorpayOrderId });
            if (bookingFallback) {
                await fulfillBooking(bookingFallback._id, razorpayPaymentId || bookingFallback.paymentId);
                return res.status(200).json({ status: 'ok', fulfilled: 'booking_fallback' });
            }

            logger.info('Webhook event did not match any active internal record', { ...logCtx, razorpayOrderId });
            return res.status(200).json({ status: 'ignored_unmatched' });
        }

        // 2. Payment Failed
        if (eventName === 'payment.failed') {
            const paymentEntity = payloadData?.payment?.entity;
            const razorpayOrderId = paymentEntity?.order_id;
            const notes = paymentEntity?.notes || {};

            if (razorpayOrderId) {
                // Subscription failure
                const purchase = await SubscriptionPurchase.findOne({ razorpayOrderId });
                if (purchase && purchase.paymentStatus === 'pending') {
                    purchase.paymentStatus = 'failed';
                    await purchase.save();
                    logger.info('Marked subscription purchase as failed from webhook', { ...logCtx, purchaseId: purchase._id });
                }

                // Booking failure - release held inventory
                const booking = await Booking.findOne({ razorpayOrderId });
                if (booking && booking.bookingStatus === 'pending') {
                    await TicketType.findByIdAndUpdate(booking.ticketTypeId, {
                        $inc: { soldQuantity: -booking.quantity }
                    });
                    booking.bookingStatus = 'cancelled';
                    booking.paymentStatus = 'failed';
                    await booking.save();
                    logger.info('Marked booking as cancelled & released inventory from webhook', { ...logCtx, bookingId: booking._id });
                }
            }

            return res.status(200).json({ status: 'ok', event: 'payment.failed_processed' });
        }

        // Acknowledge other events without error
        return res.status(200).json({ status: 'ok', event: 'acknowledged' });
    } catch (err) {
        logger.error('Error processing Razorpay webhook', { ...logCtx, error: err.message });
        return res.status(500).json({ success: false, message: 'Webhook processing failed.' });
    }
};
