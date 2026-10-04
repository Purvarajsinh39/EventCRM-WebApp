import mongoose from 'mongoose';
import Event from '../model/Event.js';
import TicketType from '../model/TicketType.js';
import Booking from '../model/Booking.js';
import Ticket from '../model/Ticket.js';
import { generateTicketsPDF } from '../services/pdfService.js';
import { sendTicketEmail } from '../services/emailService.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

const generateBookingCode = () => {
    return 'BK-' + new Date().getFullYear() + '-' + crypto.randomBytes(3).toString('hex').toUpperCase();
};

const generateTicketCode = () => {
    return 'TKT-' + new Date().getFullYear() + '-' + crypto.randomBytes(4).toString('hex').toUpperCase();
};

export const createBooking = async (req, res) => {
    const { eventId, ticketTypeId, fullName, email, phone, quantity } = req.body;

    try {
        logger.info("Booking request received", { module: 'BOOKING', eventId, email });

        // 1. Basic validation
        if (!eventId || !ticketTypeId || !fullName || !email || !phone || !quantity) {
            return res.status(400).json({ success: false, message: "All fields are required." });
        }

        const qty = parseInt(quantity, 10);
        if (isNaN(qty) || qty < 1) {
            return res.status(400).json({ success: false, message: "Quantity must be at least 1." });
        }

        // 2. Fetch Event
        const event = await Event.findById(eventId);
        if (!event) {
            return res.status(404).json({ success: false, message: "Event not found." });
        }

        if (!event.bookingOpen) {
            return res.status(400).json({ success: false, message: "Booking is currently closed for this event.", code: "BOOKING_CLOSED" });
        }

        // Check if event has ended
        const now = new Date();
        if (event.endDate && now > new Date(event.endDate)) {
            return res.status(400).json({ success: false, message: "Booking is closed because this event has ended.", code: "EVENT_ENDED" });
        }

        // 3. Check availability using atomic update
        const ticketType = await TicketType.findOneAndUpdate(
            { 
                _id: ticketTypeId, 
                eventId: eventId,
                status: 'active',
                $expr: { $gte: ["$quantity", { $add: ["$soldQuantity", qty] }] }
            },
            { $inc: { soldQuantity: qty } },
            { new: true }
        );

        if (!ticketType) {
            // Check why it failed
            const existingType = await TicketType.findOne({ _id: ticketTypeId, eventId: eventId });
            if (!existingType) {
                return res.status(400).json({ success: false, message: "Invalid ticket type for this event." });
            }
            if (existingType.status !== 'active') {
                return res.status(400).json({ success: false, message: "This ticket type is currently inactive." });
            }
            
            const available = existingType.quantity - existingType.soldQuantity;
            return res.status(400).json({ 
                success: false, 
                message: `Only ${available > 0 ? available : '0'} ${existingType.name} tickets are available.`, 
                code: "INSUFFICIENT_TICKET_AVAILABILITY",
                data: { availableQuantity: available > 0 ? available : 0 }
            });
        }

        logger.info("Ticket availability reserved", { module: 'BOOKING', eventId, qty });

        // 4. Create Booking
        const bookingCode = generateBookingCode();
        const totalAmount = ticketType.price * qty;

        const booking = new Booking({
            bookingCode,
            eventId: event._id,
            organizerId: event.organizerId,
            ticketTypeId: ticketType._id,
            buyer: { fullName, email: email.toLowerCase(), phone },
            quantity: qty,
            unitPrice: ticketType.price,
            totalAmount,
            paymentStatus: 'not_required',
            bookingStatus: 'confirmed'
        });

        await booking.save();

        // 5. Create Tickets
        const ticketsToInsert = [];
        const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';

        for (let i = 0; i < qty; i++) {
            const ticketCode = generateTicketCode();
            const qrData = ticketCode;

            ticketsToInsert.push({
                ticketCode,
                bookingId: booking._id,
                eventId: event._id,
                organizerId: event.organizerId,
                ticketTypeId: ticketType._id,
                buyer: booking.buyer,
                ticketTypeName: ticketType.name,
                price: ticketType.price,
                qrData,
                ticketStatus: 'valid',
                checkInStatus: 'not_checked_in'
            });
        }

        const createdTickets = await Ticket.insertMany(ticketsToInsert);
        logger.info("Tickets generated", { module: 'TICKET', count: qty, bookingCode });

        // 6. Generate PDF and send Email
        let emailStatus = 'pending';
        try {
            const pdfBuffer = await generateTicketsPDF(booking, event, createdTickets);
            logger.info("Ticket PDF generated", { module: 'BOOKING', bookingCode });

            await sendTicketEmail(
                booking.buyer.email,
                booking.buyer.fullName,
                event.title,
                bookingCode,
                qty,
                ticketType.name,
                totalAmount,
                pdfBuffer
            );
            emailStatus = 'sent';
            logger.info("Ticket email sent", { module: 'BOOKING', bookingCode });
        } catch (err) {
            emailStatus = 'failed';
            logger.error("Email/PDF generation failed", { module: 'BOOKING', bookingCode, error: err.message });
        }

        // Update email status
        booking.emailStatus = emailStatus;
        await booking.save();

        res.status(201).json({
            success: true,
            message: "Booking confirmed successfully. Your ticket has been sent to your email.",
            data: {
                bookingId: booking._id,
                bookingCode: booking.bookingCode,
                eventId: event._id,
                eventTitle: event.title,
                ticketType: ticketType.name,
                quantity: booking.quantity,
                unitPrice: booking.unitPrice,
                totalAmount: booking.totalAmount,
                email: booking.buyer.email,
                emailStatus: booking.emailStatus
            }
        });

    } catch (error) {
        logger.error("Booking creation failed", { module: 'BOOKING', error: error.message });
        res.status(500).json({ success: false, message: "Failed to process booking.", error: error.message });
    }
};
