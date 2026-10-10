import mongoose from 'mongoose';
import Ticket from '../model/Ticket.js';
import { logger } from '../utils/logger.js';

// Get all attendees for an organizer
export const getAllAttendees = async (req, res) => {
    try {
        const organizerId = req.user.id || req.user.userId;
        let { page = 1, limit = 10, search, checkInStatus, ticketType } = req.query;
        
        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        let query = { organizerId };

        if (search) {
            query['$or'] = [
                { 'buyer.fullName': { $regex: search, $options: 'i' } },
                { 'buyer.email': { $regex: search, $options: 'i' } },
                { ticketCode: { $regex: search, $options: 'i' } }
            ];
        }

        if (checkInStatus) {
            query.checkInStatus = checkInStatus;
        }

        if (ticketType) {
            query.ticketTypeName = ticketType;
        }

        const totalAttendees = await Ticket.countDocuments(query);
        const checkedInCount = await Ticket.countDocuments({ ...query, checkInStatus: 'checked_in' });
        const notCheckedInCount = totalAttendees - checkedInCount;

        const attendees = await Ticket.find(query)
            .populate('eventId', 'title startDate')
            .populate('checkedInBy', 'fullName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            success: true,
            data: attendees,
            stats: {
                total: totalAttendees,
                checkedIn: checkedInCount,
                notCheckedIn: notCheckedInCount
            },
            pagination: {
                total: totalAttendees,
                page,
                limit,
                totalPages: Math.ceil(totalAttendees / limit)
            }
        });
    } catch (error) {
        logger.error("Error fetching attendees", { module: 'ATTENDEE', error: error.message });
        res.status(500).json({ success: false, message: "Failed to fetch attendees." });
    }
};

// Get attendees for a specific event
export const getEventAttendees = async (req, res) => {
    try {
        const { eventId } = req.params;
        const organizerId = req.user.id || req.user.userId;
        let { page = 1, limit = 10, search, checkInStatus, ticketType } = req.query;
        
        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        let query = { eventId, organizerId };

        if (search) {
            query['$or'] = [
                { 'buyer.fullName': { $regex: search, $options: 'i' } },
                { 'buyer.email': { $regex: search, $options: 'i' } },
                { ticketCode: { $regex: search, $options: 'i' } }
            ];
        }

        if (checkInStatus) {
            query.checkInStatus = checkInStatus;
        }

        if (ticketType) {
            query.ticketTypeName = ticketType;
        }

        const totalAttendees = await Ticket.countDocuments(query);
        const checkedInCount = await Ticket.countDocuments({ ...query, checkInStatus: 'checked_in' });
        const notCheckedInCount = totalAttendees - checkedInCount;

        const attendees = await Ticket.find(query)
            .populate('eventId', 'title startDate')
            .populate('checkedInBy', 'fullName')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);

        res.status(200).json({
            success: true,
            data: attendees,
            stats: {
                total: totalAttendees,
                checkedIn: checkedInCount,
                notCheckedIn: notCheckedInCount
            },
            pagination: {
                total: totalAttendees,
                page,
                limit,
                totalPages: Math.ceil(totalAttendees / limit)
            }
        });
    } catch (error) {
        logger.error("Error fetching event attendees", { module: 'ATTENDEE', error: error.message });
        res.status(500).json({ success: false, message: "Failed to fetch event attendees." });
    }
};
