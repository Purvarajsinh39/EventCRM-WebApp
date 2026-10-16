import Invoice from '../model/Invoice.js';
import { getNextInvoiceNumber } from '../model/Counter.js';
import { generateInvoicePDF } from './pdfService.js';
import { sendSubscriptionInvoiceEmail } from './emailService.js';
import User from '../model/User.js';
import { logger } from '../utils/logger.js';

/**
 * Creates or retrieves an existing invoice for an organizer subscription purchase,
 * generates the PDF invoice, and delivers it via email idempotently.
 */
export const issueSubscriptionInvoice = async (purchase, paymentId) => {
    const logCtx = { module: 'INVOICE_SERVICE', operation: 'SUBSCRIPTION_INVOICE', purchaseId: purchase._id };

    try {
        // 1. Check if invoice already exists for this purchase
        let invoice = await Invoice.findOne({ purchaseId: purchase._id });

        if (!invoice) {
            const organizer = await User.findById(purchase.organizerId);
            if (!organizer) {
                logger.error('Organizer user record not found for invoice', logCtx);
                return null;
            }

            const invoiceNumber = await getNextInvoiceNumber();

            invoice = new Invoice({
                invoiceNumber,
                invoiceType: 'event_capacity_purchase',
                purchaseId: purchase._id,
                organizerId: organizer._id,
                customer: {
                    name: organizer.fullName || 'Organizer',
                    email: organizer.email,
                    phone: organizer.mobile || '',
                    orgName: organizer.orgName || ''
                },
                items: [
                    {
                        description: `Additional Event Creation Capacity (${purchase.additionalEvents} Event Slot${purchase.additionalEvents > 1 ? 's' : ''})`,
                        quantity: purchase.additionalEvents,
                        unitPrice: purchase.pricePerEvent,
                        total: purchase.amount
                    }
                ],
                subtotal: purchase.amount,
                taxAmount: 0,
                totalAmount: purchase.amount,
                currency: 'INR',
                paymentProvider: 'razorpay',
                paymentStatus: 'paid',
                razorpayOrderId: purchase.razorpayOrderId,
                razorpayPaymentId: paymentId || purchase.paymentId,
                paidAt: new Date(),
                emailStatus: 'pending'
            });

            await invoice.save();
            logger.info('Subscription invoice record created', { ...logCtx, invoiceNumber: invoice.invoiceNumber });
        }

        // 2. Deliver invoice email if not already sent
        if (invoice.emailStatus !== 'sent') {
            try {
                const pdfBuffer = await generateInvoicePDF(invoice);
                await sendSubscriptionInvoiceEmail(
                    invoice.customer.email,
                    invoice.customer.name,
                    invoice.invoiceNumber,
                    purchase.additionalEvents,
                    purchase.pricePerEvent,
                    invoice.totalAmount,
                    pdfBuffer
                );

                invoice.emailStatus = 'sent';
                invoice.emailSentAt = new Date();
                invoice.emailError = null;
                await invoice.save();
                logger.info('Subscription invoice email sent successfully', { ...logCtx, invoiceNumber: invoice.invoiceNumber });
            } catch (emailErr) {
                invoice.emailStatus = 'failed';
                invoice.emailError = emailErr.message;
                await invoice.save();
                logger.error('Failed to send subscription invoice email', { ...logCtx, error: emailErr.message });
            }
        }

        return invoice;
    } catch (error) {
        logger.error('Failed to issue subscription invoice', { ...logCtx, error: error.message });
        return null;
    }
};

/**
 * Creates or retrieves an existing invoice for a paid ticket booking,
 * and generates the PDF invoice buffer for attachment.
 */
export const getOrCreateBookingInvoice = async (booking, event, ticketType, paymentId) => {
    const logCtx = { module: 'INVOICE_SERVICE', operation: 'BOOKING_INVOICE', bookingId: booking._id };

    try {
        let invoice = await Invoice.findOne({ bookingId: booking._id });

        if (!invoice) {
            const invoiceNumber = await getNextInvoiceNumber();
            const eventDateFormatted = event.startDate 
                ? new Date(event.startDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) 
                : '';

            invoice = new Invoice({
                invoiceNumber,
                invoiceType: 'ticket_booking',
                bookingId: booking._id,
                eventId: event._id,
                organizerId: event.organizerId,
                customer: {
                    name: booking.buyer.fullName,
                    email: booking.buyer.email,
                    phone: booking.buyer.phone || ''
                },
                items: [
                    {
                        description: `${event.title} - ${ticketType.name} Ticket${booking.quantity > 1 ? 's' : ''}${eventDateFormatted ? ` (${eventDateFormatted})` : ''}`,
                        quantity: booking.quantity,
                        unitPrice: booking.unitPrice,
                        total: booking.totalAmount
                    }
                ],
                subtotal: booking.totalAmount,
                taxAmount: 0,
                totalAmount: booking.totalAmount,
                currency: 'INR',
                paymentProvider: 'razorpay',
                paymentStatus: 'paid',
                razorpayOrderId: booking.razorpayOrderId,
                razorpayPaymentId: paymentId || booking.paymentId,
                paidAt: new Date(),
                emailStatus: 'pending'
            });

            await invoice.save();
            logger.info('Booking invoice record created', { ...logCtx, invoiceNumber: invoice.invoiceNumber });
        }

        const pdfBuffer = await generateInvoicePDF(invoice);
        return { invoice, pdfBuffer };
    } catch (error) {
        logger.error('Failed to generate booking invoice', { ...logCtx, error: error.message });
        return null;
    }
};
