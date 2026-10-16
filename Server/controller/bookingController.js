import crypto from 'crypto';
import Event from '../model/Event.js';
import TicketType from '../model/TicketType.js';
import Booking from '../model/Booking.js';
import Ticket from '../model/Ticket.js';
import { generateTicketsPDF } from '../services/pdfService.js';
import { sendTicketEmail } from '../services/emailService.js';
import { logger } from '../utils/logger.js';
import { createOrder, verifyCheckoutSignature, fetchRazorpayPayment } from '../services/razorpayService.js';

const generateBookingCode = () => {
    return 'BK-' + new Date().getFullYear() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
};

const generateTicketCode = () => {
    return 'TKT-' + new Date().getFullYear() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase();
};

/**
 * Idempotently fulfills a booking: marks booking paid/confirmed, generates unique tickets,
 * creates PDF, sends email, and handles email failures gracefully.
 */
export const fulfillBooking = async (bookingId, paymentId = null, signature = null) => {
    const logCtx = { module: 'BOOKING_FULFILLMENT', bookingId };

    const booking = await Booking.findById(bookingId);
    if (!booking) {
        throw new Error(`Booking ${bookingId} not found`);
    }

    // Check if tickets were already generated (Idempotency)
    const existingTickets = await Ticket.find({ bookingId: booking._id });
    if (existingTickets.length > 0 && booking.bookingStatus === 'confirmed') {
        logger.info('Booking already fulfilled, returning existing tickets', { ...logCtx, ticketCount: existingTickets.length });
        return { booking, tickets: existingTickets, alreadyFulfilled: true };
    }

    const event = await Event.findById(booking.eventId);
    const ticketType = await TicketType.findById(booking.ticketTypeId);

    if (!event || !ticketType) {
        throw new Error(`Associated Event or TicketType missing for booking ${bookingId}`);
    }

    // Update booking status
    booking.paymentStatus = 'paid';
    booking.bookingStatus = 'confirmed';
    if (paymentId) {
        booking.paymentProvider = 'razorpay';
        booking.paymentId = paymentId;
    }
    if (signature) {
        booking.razorpaySignature = signature;
    }
    await booking.save();

    // Generate Tickets if not yet generated
    let tickets = existingTickets;
    if (tickets.length === 0) {
        const ticketsToInsert = [];
        for (let i = 0; i < booking.quantity; i++) {
            const ticketCode = generateTicketCode();
            ticketsToInsert.push({
                ticketCode,
                bookingId: booking._id,
                eventId: event._id,
                organizerId: event.organizerId,
                ticketTypeId: ticketType._id,
                buyer: booking.buyer,
                ticketTypeName: ticketType.name,
                price: ticketType.price,
                qrData: ticketCode,
                ticketStatus: 'valid',
                checkInStatus: 'not_checked_in'
            });
        }
        tickets = await Ticket.insertMany(ticketsToInsert);
        logger.info('Unique tickets created', { ...logCtx, count: tickets.length });
    }

    // Generate PDF and send Email
    if (booking.emailStatus !== 'sent') {
        try {
            const ticketPdfBuffer = await generateTicketsPDF(booking, event, tickets);
            logger.info('Ticket PDF generated', logCtx);

            // Generate or fetch Invoice PDF for paid bookings
            let invoicePdfBuffer = null;
            let invoiceNumber = null;
            if (booking.totalAmount > 0) {
                try {
                    const { getOrCreateBookingInvoice } = await import('../services/invoiceService.js');
                    const invoiceData = await getOrCreateBookingInvoice(booking, event, ticketType, paymentId);
                    if (invoiceData) {
                        invoicePdfBuffer = invoiceData.pdfBuffer;
                        invoiceNumber = invoiceData.invoice.invoiceNumber;
                    }
                } catch (invErr) {
                    logger.error('Failed to generate booking invoice PDF', { ...logCtx, error: invErr.message });
                }
            }

            await sendTicketEmail(
                booking.buyer.email,
                booking.buyer.fullName,
                event.title,
                booking.bookingCode,
                booking.quantity,
                ticketType.name,
                booking.totalAmount,
                ticketPdfBuffer,
                invoicePdfBuffer,
                invoiceNumber
            );
            booking.emailStatus = 'sent';
            await booking.save();
            logger.info('Ticket and invoice email sent successfully', logCtx);

            // Mark invoice emailStatus as sent
            if (invoiceNumber) {
                const Invoice = (await import('../model/Invoice.js')).default;
                await Invoice.findOneAndUpdate(
                    { bookingId: booking._id },
                    { emailStatus: 'sent', emailSentAt: new Date(), emailError: null }
                );
            }
        } catch (emailErr) {
            booking.emailStatus = 'failed';
            await booking.save();

            // Mark invoice emailStatus as failed
            const Invoice = (await import('../model/Invoice.js')).default;
            await Invoice.findOneAndUpdate(
                { bookingId: booking._id },
                { emailStatus: 'failed', emailError: emailErr.message }
            );

            // Important: Email failure must NOT roll back payment or confirmed booking
            logger.error('Failed to send ticket/invoice email; booking remains confirmed', { ...logCtx, error: emailErr.message });
        }
    }

    return { booking, tickets, event, ticketType, alreadyFulfilled: false };
};

/**
 * 1. Create Booking Order (Razorpay Order + Temporary Inventory Reservation)
 */
export const createBookingOrder = async (req, res) => {
    const { eventId, ticketTypeId, fullName, email, phone, quantity } = req.body;
    const logCtx = { module: 'BOOKING', operation: 'CREATE_ORDER', eventId };

    try {
        logger.info('Booking order request received', { ...logCtx, email });

        // Basic input validation
        if (!eventId || !ticketTypeId || !fullName || !email || !phone || !quantity) {
            return res.status(400).json({ success: false, message: 'All buyer and ticket fields are required.' });
        }

        const qty = parseInt(quantity, 10);
        if (isNaN(qty) || qty < 1) {
            return res.status(400).json({ success: false, message: 'Quantity must be a positive integer >= 1.' });
        }

        // Email & phone validation
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!emailRegex.test(email)) {
            return res.status(400).json({ success: false, message: 'Invalid email address.' });
        }

        const phoneClean = phone.replace(/\s+/g, '');
        if (!/^\d{10}$/.test(phoneClean)) {
            return res.status(400).json({ success: false, message: 'Phone number must be exactly 10 digits.' });
        }

        // Event validation
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found.' });
        }

        if (event.status !== 'live') {
            return res.status(400).json({ success: false, message: 'Event is not live for booking.', code: 'EVENT_NOT_LIVE' });
        }

        if (!event.bookingOpen) {
            return res.status(400).json({ success: false, message: 'Booking is currently closed for this event.', code: 'BOOKING_CLOSED' });
        }

        const now = new Date();
        if (event.endDate && now > new Date(event.endDate)) {
            return res.status(400).json({ success: false, message: 'Booking is closed because this event has ended.', code: 'EVENT_ENDED' });
        }

        // Atomic inventory check and hold
        const ticketType = await TicketType.findOneAndUpdate(
            {
                _id: ticketTypeId,
                eventId: eventId,
                status: 'active',
                $expr: { $gte: ['$quantity', { $add: ['$soldQuantity', qty] }] }
            },
            { $inc: { soldQuantity: qty } },
            { new: true }
        );

        if (!ticketType) {
            const existingType = await TicketType.findOne({ _id: ticketTypeId, eventId });
            if (!existingType) {
                return res.status(400).json({ success: false, message: 'Invalid ticket type for this event.' });
            }
            if (existingType.status !== 'active') {
                return res.status(400).json({ success: false, message: 'This ticket type is currently inactive.' });
            }

            const available = existingType.quantity - existingType.soldQuantity;
            return res.status(400).json({
                success: false,
                message: `Only ${Math.max(0, available)} ${existingType.name} tickets are available.`,
                code: 'INSUFFICIENT_TICKET_AVAILABILITY',
                data: { availableQuantity: Math.max(0, available) }
            });
        }

        const totalAmount = ticketType.price * qty;
        const bookingCode = generateBookingCode();

        // If ticket is completely free (totalAmount === 0), fulfill immediately without Razorpay
        if (totalAmount === 0) {
            const booking = new Booking({
                bookingCode,
                eventId: event._id,
                organizerId: event.organizerId,
                ticketTypeId: ticketType._id,
                buyer: { fullName: fullName.trim(), email: email.toLowerCase().trim(), phone: phoneClean },
                quantity: qty,
                unitPrice: 0,
                totalAmount: 0,
                paymentStatus: 'not_required',
                bookingStatus: 'confirmed'
            });
            await booking.save();

            const { tickets } = await fulfillBooking(booking._id);

            return res.status(201).json({
                success: true,
                isFree: true,
                message: 'Free ticket booking confirmed successfully! Your tickets have been sent to your email.',
                data: {
                    bookingId: booking._id,
                    bookingCode: booking.bookingCode,
                    eventId: event._id,
                    eventTitle: event.title,
                    ticketType: ticketType.name,
                    quantity: booking.quantity,
                    unitPrice: 0,
                    totalAmount: 0,
                    email: booking.buyer.email,
                    emailStatus: booking.emailStatus,
                    tickets: tickets.map(t => ({ ticketCode: t.ticketCode, qrData: t.qrData }))
                }
            });
        }

        // For paid tickets, create Booking in pending state with 15-minute expiration
        const expiresAt = new Date(Date.now() + 15 * 60 * 1000);
        const booking = new Booking({
            bookingCode,
            eventId: event._id,
            organizerId: event.organizerId,
            ticketTypeId: ticketType._id,
            buyer: { fullName: fullName.trim(), email: email.toLowerCase().trim(), phone: phoneClean },
            quantity: qty,
            unitPrice: ticketType.price,
            totalAmount,
            paymentStatus: 'pending',
            bookingStatus: 'pending',
            expiresAt
        });
        await booking.save();

        // Create Razorpay Order
        const receipt = `bk_${booking._id.toString().slice(-14)}`;
        let razorpayOrder;
        try {
            razorpayOrder = await createOrder({
                amount: Math.round(totalAmount * 100), // in paise
                currency: 'INR',
                receipt,
                notes: {
                    bookingId: booking._id.toString(),
                    bookingCode: booking.bookingCode,
                    eventId: event._id.toString(),
                    ticketTypeId: ticketType._id.toString(),
                    quantity: qty.toString(),
                    type: 'TICKET_BOOKING'
                }
            });
        } catch (rzpErr) {
            // Revert inventory reservation if Razorpay order creation fails
            await TicketType.findByIdAndUpdate(ticketType._id, { $inc: { soldQuantity: -qty } });
            booking.bookingStatus = 'cancelled';
            booking.paymentStatus = 'failed';
            await booking.save();

            logger.error('Failed to create Razorpay order for booking', { ...logCtx, error: rzpErr.message });
            return res.status(500).json({ success: false, message: rzpErr.message || 'Payment gateway order creation failed.' });
        }

        booking.razorpayOrderId = razorpayOrder.id;
        await booking.save();

        logger.info('Booking order created successfully', {
            ...logCtx,
            bookingId: booking._id,
            bookingCode: booking.bookingCode,
            razorpayOrderId: razorpayOrder.id,
            totalAmount
        });

        return res.status(200).json({
            success: true,
            isFree: false,
            message: 'Order created successfully.',
            data: {
                orderId: razorpayOrder.id,
                bookingId: booking._id,
                bookingCode: booking.bookingCode,
                amount: razorpayOrder.amount, // in paise
                currency: razorpayOrder.currency,
                keyId: process.env.RAZORPAY_KEY_ID,
                totalAmount,
                unitPrice: ticketType.price,
                quantity: qty,
                ticketTypeName: ticketType.name,
                eventTitle: event.title,
                buyer: booking.buyer
            }
        });
    } catch (error) {
        logger.error('Failed to create booking order', { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: 'Internal server error while processing booking order.' });
    }
};

/**
 * 2. Verify Booking Payment & Issue Tickets
 */
export const verifyBookingPayment = async (req, res) => {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature, bookingId } = req.body;
    const logCtx = { module: 'BOOKING', operation: 'VERIFY_PAYMENT', razorpay_order_id, bookingId };

    try {
        if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
            logger.warn('Missing Razorpay verification parameters', logCtx);
            return res.status(400).json({ success: false, message: 'Missing Razorpay payment parameters.' });
        }

        // Find booking
        let booking;
        if (bookingId) {
            booking = await Booking.findById(bookingId);
        } else {
            booking = await Booking.findOne({ razorpayOrderId: razorpay_order_id });
        }

        if (!booking) {
            logger.warn('Booking record not found for verification', logCtx);
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        // Check if already confirmed
        if (booking.bookingStatus === 'confirmed' && booking.paymentStatus === 'paid') {
            const existingTickets = await Ticket.find({ bookingId: booking._id });
            const event = await Event.findById(booking.eventId);
            const ticketType = await TicketType.findById(booking.ticketTypeId);

            return res.status(200).json({
                success: true,
                message: 'Booking is already confirmed.',
                data: {
                    bookingId: booking._id,
                    bookingCode: booking.bookingCode,
                    eventId: event?._id,
                    eventTitle: event?.title,
                    ticketType: ticketType?.name,
                    quantity: booking.quantity,
                    unitPrice: booking.unitPrice,
                    totalAmount: booking.totalAmount,
                    email: booking.buyer.email,
                    emailStatus: booking.emailStatus,
                    tickets: existingTickets.map(t => ({ ticketCode: t.ticketCode, qrData: t.qrData }))
                }
            });
        }

        // Verify HMAC SHA256 Signature
        const isSignatureValid = verifyCheckoutSignature({
            razorpayOrderId: razorpay_order_id,
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature
        });

        if (!isSignatureValid) {
            logger.warn('Invalid signature for booking payment', logCtx);
            booking.paymentStatus = 'failed';
            await booking.save();
            return res.status(400).json({ success: false, message: 'Payment verification failed: Invalid signature.' });
        }

        // Server-side status check with Razorpay API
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
                    message: `Payment status is ${paymentDetails.status}. Tickets cannot be issued.` 
                });
            }
        } catch (fetchErr) {
            logger.error('Failed to verify payment with Razorpay server API', { ...logCtx, error: fetchErr.message });
        }

        // Fulfill booking idempotently
        const { event, ticketType, tickets } = await fulfillBooking(
            booking._id,
            razorpay_payment_id,
            razorpay_signature
        );

        logger.info('Booking confirmed and tickets issued', {
            ...logCtx,
            bookingCode: booking.bookingCode,
            ticketCount: tickets.length
        });

        return res.status(200).json({
            success: true,
            message: 'Booking confirmed successfully. Your tickets have been sent to your email.',
            data: {
                bookingId: booking._id,
                bookingCode: booking.bookingCode,
                eventId: event?._id,
                eventTitle: event?.title,
                ticketType: ticketType?.name,
                quantity: booking.quantity,
                unitPrice: booking.unitPrice,
                totalAmount: booking.totalAmount,
                email: booking.buyer.email,
                emailStatus: booking.emailStatus,
                tickets: tickets.map(t => ({ ticketCode: t.ticketCode, qrData: t.qrData }))
            }
        });
    } catch (error) {
        logger.error('Error verifying booking payment', { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: 'Internal server error while verifying payment.' });
    }
};

/**
 * 3. Cancel / Release Pending Reservation (when attendee dismisses Checkout modal)
 */
export const cancelBookingOrder = async (req, res) => {
    const { bookingId, razorpayOrderId } = req.body;
    const logCtx = { module: 'BOOKING', operation: 'CANCEL_ORDER', bookingId, razorpayOrderId };

    try {
        let booking;
        if (bookingId) {
            booking = await Booking.findById(bookingId);
        } else if (razorpayOrderId) {
            booking = await Booking.findOne({ razorpayOrderId });
        }

        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        // Only release inventory if still in pending status
        if (booking.bookingStatus === 'pending' && booking.paymentStatus === 'pending') {
            await TicketType.findByIdAndUpdate(booking.ticketTypeId, {
                $inc: { soldQuantity: -booking.quantity }
            });
            booking.bookingStatus = 'cancelled';
            booking.paymentStatus = 'failed';
            await booking.save();
            logger.info('Booking order cancelled and inventory released', logCtx);
            return res.status(200).json({ success: true, message: 'Booking order cancelled and inventory released.' });
        }

        return res.status(200).json({ success: true, message: 'Booking already handled.' });
    } catch (error) {
        logger.error('Error cancelling booking order', { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: 'Internal server error cancelling booking order.' });
    }
};

/**
 * 4. Retry Ticket Email (safe recovery without re-charging attendee)
 */
export const retryTicketEmail = async (req, res) => {
    const { bookingId } = req.params;
    const logCtx = { module: 'BOOKING', operation: 'RETRY_EMAIL', bookingId };

    try {
        const booking = await Booking.findById(bookingId);
        if (!booking) {
            return res.status(404).json({ success: false, message: 'Booking not found.' });
        }

        if (booking.bookingStatus !== 'confirmed' || booking.paymentStatus !== 'paid') {
            return res.status(400).json({ success: false, message: 'Tickets can only be emailed for confirmed, paid bookings.' });
        }

        const tickets = await Ticket.find({ bookingId: booking._id });
        const event = await Event.findById(booking.eventId);
        const ticketType = await TicketType.findById(booking.ticketTypeId);

        if (!event || !ticketType || tickets.length === 0) {
            return res.status(400).json({ success: false, message: 'Cannot find associated tickets/event for email delivery.' });
        }

        const ticketPdfBuffer = await generateTicketsPDF(booking, event, tickets);

        let invoicePdfBuffer = null;
        let invoiceNumber = null;
        if (booking.totalAmount > 0) {
            try {
                const { getOrCreateBookingInvoice } = await import('../services/invoiceService.js');
                const invoiceData = await getOrCreateBookingInvoice(booking, event, ticketType, booking.paymentId);
                if (invoiceData) {
                    invoicePdfBuffer = invoiceData.pdfBuffer;
                    invoiceNumber = invoiceData.invoice.invoiceNumber;
                }
            } catch (invErr) {
                logger.error('Failed to regenerate invoice PDF during retry', { ...logCtx, error: invErr.message });
            }
        }

        await sendTicketEmail(
            booking.buyer.email,
            booking.buyer.fullName,
            event.title,
            booking.bookingCode,
            booking.quantity,
            ticketType.name,
            booking.totalAmount,
            ticketPdfBuffer,
            invoicePdfBuffer,
            invoiceNumber
        );

        booking.emailStatus = 'sent';
        await booking.save();

        if (invoiceNumber) {
            const Invoice = (await import('../model/Invoice.js')).default;
            await Invoice.findOneAndUpdate(
                { bookingId: booking._id },
                { emailStatus: 'sent', emailSentAt: new Date(), emailError: null }
            );
        }

        logger.info('Ticket and invoice email re-sent successfully', logCtx);
        return res.status(200).json({ success: true, message: 'Ticket and invoice email re-sent successfully.' });
    } catch (error) {
        logger.error('Retry ticket email failed', { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: 'Failed to re-send ticket email: ' + error.message });
    }
};

/**
 * Legacy createBooking handler (calls createBookingOrder)
 */
export const createBooking = async (req, res) => {
    return createBookingOrder(req, res);
};
