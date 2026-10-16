import crypto from 'crypto';
import Subscription from '../model/Subscription.js';
import SubscriptionPurchase from '../model/SubscriptionPurchase.js';
import { logger } from '../utils/logger.js';
import { createOrder, verifyCheckoutSignature, fetchRazorpayPayment } from '../services/razorpayService.js';

const generateReqId = () => crypto.randomBytes(4).toString('hex');

/**
 * Helper to idempotently fulfill an organizer's subscription purchase
 */
export const fulfillSubscriptionPurchase = async (purchaseId, paymentId, signature = null) => {
    const purchase = await SubscriptionPurchase.findById(purchaseId);
    if (!purchase) {
        throw new Error(`Subscription purchase ${purchaseId} not found`);
    }

    if (purchase.paymentStatus === 'paid') {
        logger.info('Subscription purchase already fulfilled (idempotent)', { 
            module: 'SUBSCRIPTION', 
            purchaseId: purchase._id 
        });
        const subscription = await Subscription.findOne({ organizerId: purchase.organizerId });
        return { purchase, subscription, alreadyFulfilled: true };
    }

    // Mark purchase as paid
    purchase.paymentStatus = 'paid';
    purchase.paymentProvider = 'razorpay';
    purchase.paymentId = paymentId;
    if (signature) {
        purchase.razorpaySignature = signature;
    }
    await purchase.save();

    // Update Subscription atomically
    let subscription = await Subscription.findOne({ organizerId: purchase.organizerId });
    if (!subscription) {
        subscription = new Subscription({
            organizerId: purchase.organizerId,
            freeEventLimit: 1,
            paidEventLimit: purchase.additionalEvents,
            totalEventLimit: 1 + purchase.additionalEvents,
            usedEventCount: 0,
            remainingEventCount: 1 + purchase.additionalEvents,
            status: 'active'
        });
    } else {
        subscription.paidEventLimit += purchase.additionalEvents;
        subscription.totalEventLimit = subscription.freeEventLimit + subscription.paidEventLimit;
        subscription.remainingEventCount = subscription.totalEventLimit - subscription.usedEventCount;
        subscription.status = 'active';
    }
    await subscription.save();

    logger.info('Subscription capacity successfully fulfilled', {
        module: 'SUBSCRIPTION',
        purchaseId: purchase._id,
        organizerId: purchase.organizerId,
        additionalEvents: purchase.additionalEvents,
        newRemainingCount: subscription.remainingEventCount
    });

    // Generate & email invoice PDF (idempotent, safe retry)
    let invoice = null;
    try {
        const { issueSubscriptionInvoice } = await import('../services/invoiceService.js');
        invoice = await issueSubscriptionInvoice(purchase, paymentId);
    } catch (invErr) {
        logger.error('Failed to issue subscription invoice after fulfillment', { 
            module: 'SUBSCRIPTION', 
            purchaseId: purchase._id, 
            error: invErr.message 
        });
    }

    return { purchase, subscription, invoice, alreadyFulfilled: false };
};

/**
 * 1. Create Razorpay Order for additional event capacity
 */
export const createSubscriptionOrder = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'SUBSCRIPTION', operation: 'CREATE_ORDER', reqId };

    try {
        const organizerId = req.user.userId || req.user.id;
        if (req.user.role !== 'organizer') {
            logger.warn('Non-organizer attempted to create subscription order', logCtx);
            return res.status(403).json({ success: false, message: 'Only organizers can purchase subscription capacity.' });
        }

        const { additionalEvents } = req.body;
        const eventsToAdd = Number(additionalEvents);

        if (!eventsToAdd || !Number.isInteger(eventsToAdd) || eventsToAdd <= 0) {
            logger.warn('Invalid additionalEvents requested', { ...logCtx, additionalEvents });
            return res.status(400).json({ success: false, message: 'Please provide a valid positive integer for additional events.' });
        }

        const pricePerEvent = Number(process.env.SUBSCRIPTION_PRICE_PER_EVENT);
        if (isNaN(pricePerEvent) || pricePerEvent < 0) {
            logger.error('Invalid SUBSCRIPTION_PRICE_PER_EVENT configuration', logCtx);
            return res.status(500).json({ success: false, message: 'Server configuration error: invalid price per event.' });
        }

        const amount = eventsToAdd * pricePerEvent;
        const amountInPaise = Math.round(amount * 100);

        // Ensure organizer's subscription record exists
        let subscription = await Subscription.findOne({ organizerId });
        if (!subscription) {
            subscription = new Subscription({
                organizerId,
                freeEventLimit: 1,
                paidEventLimit: 0,
                totalEventLimit: 1,
                usedEventCount: 0,
                remainingEventCount: 1,
                status: 'active'
            });
            await subscription.save();
        }

        // Create pending internal purchase record
        const purchase = new SubscriptionPurchase({
            organizerId,
            additionalEvents: eventsToAdd,
            pricePerEvent,
            amount,
            paymentStatus: 'pending',
            paymentProvider: 'razorpay'
        });
        await purchase.save();

        // Create Razorpay order
        const receipt = `sub_${purchase._id.toString().slice(-14)}`;
        let razorpayOrder;
        try {
            razorpayOrder = await createOrder({
                amount: amountInPaise,
                currency: 'INR',
                receipt,
                notes: {
                    purchaseId: purchase._id.toString(),
                    organizerId: organizerId.toString(),
                    additionalEvents: eventsToAdd.toString(),
                    type: 'SUBSCRIPTION_PURCHASE'
                }
            });
        } catch (rzpErr) {
            purchase.paymentStatus = 'failed';
            await purchase.save();
            logger.error('Failed to create Razorpay order for subscription', { ...logCtx, error: rzpErr.message });
            return res.status(500).json({ success: false, message: rzpErr.message || 'Payment gateway order creation failed.' });
        }

        purchase.razorpayOrderId = razorpayOrder.id;
        await purchase.save();

        logger.info('Subscription order created successfully', {
            ...logCtx,
            purchaseId: purchase._id,
            razorpayOrderId: razorpayOrder.id,
            amount
        });

        return res.status(200).json({
            success: true,
            message: 'Order created successfully.',
            data: {
                orderId: razorpayOrder.id,
                purchaseId: purchase._id,
                amount: razorpayOrder.amount, // in paise
                currency: razorpayOrder.currency,
                keyId: process.env.RAZORPAY_KEY_ID,
                additionalEvents: eventsToAdd,
                pricePerEvent,
                totalAmount: amount
            }
        });
    } catch (error) {
        logger.error('Failed to process subscription order', { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: 'Internal server error while creating order.' });
    }
};

/**
 * 2. Verify Razorpay Payment for subscription capacity
 */
export const verifySubscriptionPayment = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'SUBSCRIPTION', operation: 'VERIFY_PAYMENT', reqId };

    try {
        const organizerId = req.user.userId || req.user.id;
        if (req.user.role !== 'organizer') {
            return res.status(403).json({ success: false, message: 'Only organizers can verify subscription capacity.' });
        }

        const { razorpay_order_id, razorpay_payment_id, razorpay_signature, purchaseId } = req.body;

        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            logger.warn('Missing verification parameters', { ...logCtx, body: req.body });
            return res.status(400).json({ success: false, message: 'Missing Razorpay payment parameters.' });
        }

        // Find internal purchase record
        let purchase;
        if (purchaseId) {
            purchase = await SubscriptionPurchase.findOne({ _id: purchaseId, organizerId });
        } else {
            purchase = await SubscriptionPurchase.findOne({ razorpayOrderId: razorpay_order_id, organizerId });
        }

        if (!purchase) {
            logger.warn('Subscription purchase record not found for verification', { 
                ...logCtx, 
                razorpay_order_id, 
                purchaseId 
            });
            return res.status(404).json({ success: false, message: 'Purchase record not found.' });
        }

        // Verify HMAC SHA256 Signature
        const isSignatureValid = verifyCheckoutSignature({
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature
        });

        if (!isSignatureValid) {
            logger.warn('Invalid Razorpay signature for subscription purchase', {
                ...logCtx,
                purchaseId: purchase._id,
                razorpay_order_id
            });
            purchase.paymentStatus = 'failed';
            await purchase.save();
            return res.status(400).json({ success: false, message: 'Payment verification failed: Invalid signature.' });
        }

        // Server-side check with Razorpay API to confirm payment status is captured/authorized
        try {
            const paymentDetails = await fetchRazorpayPayment(razorpay_payment_id);
            if (!['captured', 'authorized'].includes(paymentDetails.status)) {
                logger.warn('Razorpay payment not in captured/authorized state', {
                    ...logCtx,
                    status: paymentDetails.status,
                    paymentId: razorpay_payment_id
                });
                return res.status(400).json({ 
                    success: false, 
                    message: `Payment status is ${paymentDetails.status}. Entitlement cannot be granted.` 
                });
            }
        } catch (fetchErr) {
            logger.error('Failed to verify payment with Razorpay server API', { 
                ...logCtx, 
                error: fetchErr.message 
            });
            // If API fetch fails temporarily, we still have verified HMAC signature, but let's fulfill safely
        }

        // Idempotently fulfill purchase
        const { subscription, alreadyFulfilled } = await fulfillSubscriptionPurchase(
            purchase._id, 
            razorpay_payment_id, 
            razorpay_signature
        );

        return res.status(200).json({
            success: true,
            message: alreadyFulfilled 
                ? 'Subscription capacity was already updated.' 
                : 'Payment verified and subscription capacity updated successfully!',
            data: {
                purchaseId: purchase._id,
                additionalEvents: purchase.additionalEvents,
                freeEventLimit: subscription.freeEventLimit,
                paidEventLimit: subscription.paidEventLimit,
                totalEventLimit: subscription.totalEventLimit,
                usedEventCount: subscription.usedEventCount,
                remainingEventCount: subscription.remainingEventCount,
                status: subscription.status
            }
        });
    } catch (error) {
        logger.error('Error during subscription payment verification', { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: 'Internal server error verifying payment.' });
    }
};

/**
 * 3. Legacy direct purchase (maintained as fallback if needed or test mode without gateway)
 */
export const purchaseSubscription = async (req, res) => {
    // Redirect to createSubscriptionOrder workflow
    return createSubscriptionOrder(req, res);
};
