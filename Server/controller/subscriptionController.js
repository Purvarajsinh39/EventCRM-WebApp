import crypto from 'crypto';
import Subscription from '../model/Subscription.js';
import SubscriptionPurchase from '../model/SubscriptionPurchase.js';
import { logger } from '../utils/logger.js';

const generateReqId = () => crypto.randomBytes(4).toString('hex');

export const purchaseSubscription = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'SUBSCRIPTION', operation: 'PURCHASE', reqId };
    
    logger.info("Purchase request received", { ...logCtx, userId: req.user.userId });
    
    try {
        const organizerId = req.user.userId || req.user.id;
        
        // Ensure user is an organizer
        if (req.user.role !== 'organizer') {
            logger.warn("Scanner attempted to purchase subscription", logCtx);
            return res.status(403).json({ success: false, message: "Only organizers can purchase subscription capacity." });
        }

        const { additionalEvents } = req.body;

        if (!additionalEvents || !Number.isInteger(additionalEvents) || additionalEvents <= 0) {
            logger.warn("Invalid additionalEvents value", { ...logCtx, additionalEvents });
            return res.status(400).json({ success: false, message: "Invalid quantity for additional events." });
        }

        const pricePerEvent = Number(process.env.SUBSCRIPTION_PRICE_PER_EVENT);
        if (isNaN(pricePerEvent) || pricePerEvent < 0) {
            logger.error("Invalid SUBSCRIPTION_PRICE_PER_EVENT configuration", logCtx);
            return res.status(500).json({ success: false, message: "Server configuration error." });
        }

        const amount = additionalEvents * pricePerEvent;

        // Load organizer subscription
        let subscription = await Subscription.findOne({ organizerId });
        
        if (!subscription) {
            logger.error("Subscription document not found during purchase", logCtx);
            return res.status(404).json({ success: false, message: "Subscription record not found. Please contact support." });
        }

        // Record Purchase
        const purchase = new SubscriptionPurchase({
            organizerId,
            additionalEvents,
            pricePerEvent,
            amount,
            paymentStatus: 'not_required'
        });
        await purchase.save();
        logger.info("Subscription purchase recorded", { ...logCtx, purchaseId: purchase._id });

        // Update Subscription Atomically
        subscription.paidEventLimit += additionalEvents;
        subscription.totalEventLimit = subscription.freeEventLimit + subscription.paidEventLimit;
        subscription.remainingEventCount = subscription.totalEventLimit - subscription.usedEventCount;
        subscription.status = 'active';
        
        await subscription.save();
        logger.info("Subscription updated successfully", logCtx);

        return res.status(200).json({
            success: true,
            message: "Subscription activated successfully.",
            data: {
                additionalEvents,
                pricePerEvent,
                amount,
                freeEventLimit: subscription.freeEventLimit,
                paidEventLimit: subscription.paidEventLimit,
                totalEventLimit: subscription.totalEventLimit,
                usedEventCount: subscription.usedEventCount,
                remainingEventCount: subscription.remainingEventCount,
                status: subscription.status
            }
        });
    } catch (error) {
        logger.error("Failed to process subscription purchase", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Internal server error during purchase." });
    }
};
