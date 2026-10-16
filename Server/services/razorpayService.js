import Razorpay from 'razorpay';
import crypto from 'crypto';
import { logger } from '../utils/logger.js';

let razorpayInstance = null;

export const getRazorpayInstance = () => {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
        logger.warn('Razorpay credentials missing in environment variables', { module: 'RAZORPAY' });
        return null;
    }

    if (!razorpayInstance) {
        razorpayInstance = new Razorpay({
            key_id: keyId,
            key_secret: keySecret
        });
    }

    return razorpayInstance;
};

/**
 * Create a Razorpay Order
 * @param {Object} options
 * @param {number} options.amount - Amount in currency subunits (e.g. paise for INR: amountInRupees * 100)
 * @param {string} options.currency - e.g. 'INR'
 * @param {string} options.receipt - Unique internal receipt string
 * @param {Object} options.notes - Metadata key-values
 */
export const createOrder = async ({ amount, currency = 'INR', receipt, notes = {} }) => {
    const razorpay = getRazorpayInstance();
    if (!razorpay) {
        throw new Error('Razorpay is not configured on the server. Please check environment credentials.');
    }

    const options = {
        amount: Math.round(amount), // in paise
        currency,
        receipt,
        notes
    };

    logger.info('Creating Razorpay order', { module: 'RAZORPAY', receipt, amount: options.amount, currency });
    const order = await razorpay.orders.create(options);
    logger.info('Razorpay order created successfully', { module: 'RAZORPAY', orderId: order.id, receipt });
    return order;
};

/**
 * Verify Razorpay Checkout Signature
 * Formula: HMAC_SHA256(order_id + "|" + razorpay_payment_id, secret)
 */
export const verifyCheckoutSignature = ({ razorpayOrderId, razorpayPaymentId, razorpaySignature }) => {
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
        logger.error('RAZORPAY_KEY_SECRET is not configured', { module: 'RAZORPAY' });
        return false;
    }

    if (!razorpayOrderId || !razorpayPaymentId || !razorpaySignature) {
        return false;
    }

    const payload = `${razorpayOrderId}|${razorpayPaymentId}`;
    const expectedSignature = crypto
        .createHmac('sha256', keySecret)
        .update(payload)
        .digest('hex');

    try {
        const expectedBuf = Buffer.from(expectedSignature, 'utf-8');
        const signatureBuf = Buffer.from(razorpaySignature, 'utf-8');

        if (expectedBuf.length !== signatureBuf.length) {
            return false;
        }

        const isValid = crypto.timingSafeEqual(expectedBuf, signatureBuf);
        logger.info('Checkout signature verified', { 
            module: 'RAZORPAY', 
            orderId: razorpayOrderId, 
            paymentId: razorpayPaymentId, 
            isValid 
        });
        return isValid;
    } catch {
        return false;
    }
};

/**
 * Verify Razorpay Webhook Signature
 * Formula: HMAC_SHA256(rawBody, webhookSecret) === signatureHeader
 */
export const verifyWebhookSignature = ({ rawBody, signature }) => {
    const webhookSecret = process.env.RAZORPAY_WEBHOOK_SECRET;
    if (!webhookSecret) {
        logger.error('RAZORPAY_WEBHOOK_SECRET is not configured', { module: 'RAZORPAY' });
        return false;
    }

    if (!rawBody || !signature) {
        return false;
    }

    const expectedSignature = crypto
        .createHmac('sha256', webhookSecret)
        .update(rawBody)
        .digest('hex');

    try {
        const expectedBuf = Buffer.from(expectedSignature, 'utf-8');
        const signatureBuf = Buffer.from(signature, 'utf-8');

        if (expectedBuf.length !== signatureBuf.length) {
            return false;
        }

        const isValid = crypto.timingSafeEqual(expectedBuf, signatureBuf);
        return isValid;
    } catch {
        return false;
    }
};

/**
 * Fetch Payment details from Razorpay to verify server-side status
 */
export const fetchRazorpayPayment = async (paymentId) => {
    const razorpay = getRazorpayInstance();
    if (!razorpay) {
        throw new Error('Razorpay instance is not configured.');
    }
    const payment = await razorpay.payments.fetch(paymentId);
    return payment;
};
