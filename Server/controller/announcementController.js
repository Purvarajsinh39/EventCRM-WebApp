import Announcement from '../model/Announcement.js';
import EventScanner from '../model/EventScanner.js';
import User from '../model/User.js';
import Event from '../model/Event.js';
import Ticket from '../model/Ticket.js';
import { sendAnnouncementEmail } from '../services/emailService.js';

// Organizer creates announcement
export const createAnnouncement = async (req, res) => {
    try {
        const organizerId = req.user.id || req.user.userId;
        const {
            eventId,
            title,
            message,
            type,
            priority,
            targetAudience = 'scanners',
            recipientType,
            scannerIds,
            attendeeIds,
            sendEmail = true // Default to true for attendees as requested
        } = req.body;
        
        // Basic validation
        if (!eventId || !title || !message || !recipientType) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        const event = await Event.findOne({ _id: eventId, organizerId });
        if (!event) {
            return res.status(404).json({ success: false, message: 'Event not found or unauthorized' });
        }

        let targetScannerIds = [];
        let targetAttendeeIds = [];
        let recipientEmails = [];

        if (targetAudience === 'attendees') {
            if (recipientType === 'all_attendees') {
                // Fetch all valid tickets for this event
                const tickets = await Ticket.find({
                    eventId,
                    organizerId,
                    ticketStatus: { $in: ['valid', 'used'] }
                }).select('_id buyer.email buyer.fullName');

                targetAttendeeIds = tickets.map(t => t._id);
                // Deduplicate emails in case an attendee bought multiple tickets
                const emailSet = new Set();
                tickets.forEach(t => {
                    if (t.buyer?.email) emailSet.add(t.buyer.email.trim().toLowerCase());
                });
                recipientEmails = Array.from(emailSet);

                if (targetAttendeeIds.length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'No registered attendees found for this event to send an announcement to.'
                    });
                }
            } else if (recipientType === 'specific_attendees') {
                if (!attendeeIds || attendeeIds.length === 0) {
                    return res.status(400).json({
                        success: false,
                        message: 'Please select at least one attendee for this announcement.'
                    });
                }

                const tickets = await Ticket.find({
                    _id: { $in: attendeeIds },
                    eventId,
                    organizerId
                }).select('_id buyer.email buyer.fullName');

                targetAttendeeIds = tickets.map(t => t._id);
                const emailSet = new Set();
                tickets.forEach(t => {
                    if (t.buyer?.email) emailSet.add(t.buyer.email.trim().toLowerCase());
                });
                recipientEmails = Array.from(emailSet);
            }
        } else {
            // Target audience: scanners
            targetScannerIds = scannerIds || [];

            if (recipientType === 'event_scanners') {
                const assignments = await EventScanner.find({ eventId, status: 1 });
                targetScannerIds = assignments.map(a => a.scannerId);
            }

            if (sendEmail && targetScannerIds.length > 0) {
                const scanners = await User.find({ _id: { $in: targetScannerIds }, isDelete: false });
                recipientEmails = scanners.map(s => s.email).filter(Boolean);
            }
        }

        const announcement = new Announcement({
            eventId,
            organizerId,
            title,
            message,
            type: type || 'event_update',
            priority: priority || 'medium',
            targetAudience,
            recipientType,
            scannerIds: targetScannerIds,
            attendeeIds: targetAttendeeIds,
            attendeeEmails: recipientEmails,
            recipientCount: targetAudience === 'attendees' ? recipientEmails.length : targetScannerIds.length,
            emailSent: Boolean(sendEmail && recipientEmails.length > 0)
        });

        await announcement.save();

        // Send email asynchronously without blocking the response
        if (sendEmail && recipientEmails.length > 0) {
            sendAnnouncementEmail(
                recipientEmails,
                title,
                message,
                event.title,
                priority || 'medium',
                targetAudience
            ).catch(err => {
                console.error("Background announcement email sending failed:", err);
            });
        }

        res.status(201).json({
            success: true,
            message: targetAudience === 'attendees'
                ? `Announcement broadcasted to ${recipientEmails.length} attendee email(s) successfully.`
                : 'Announcement created successfully for scanners.',
            data: announcement
        });
    } catch (error) {
        console.error('Create announcement error:', error);
        res.status(500).json({ success: false, message: error.message || 'Server error' });
    }
};

// Organizer gets announcements for an event
export const getEventAnnouncements = async (req, res) => {
    try {
        const { eventId } = req.params;
        const organizerId = req.user.id || req.user.userId;
        const announcements = await Announcement.find({ 
            eventId, 
            organizerId 
        })
        .populate('scannerIds', 'fullName email')
        .populate('attendeeIds', 'buyer ticketCode ticketTypeName')
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: announcements
        });
    } catch (error) {
        console.error('Get event announcements error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Scanner gets their announcements
export const getScannerAnnouncements = async (req, res) => {
    try {
        const scannerId = req.user.id;
        
        // Find announcements where scannerId is in the scannerIds array
        const announcements = await Announcement.find({
            scannerIds: scannerId
        })
        .populate('eventId', 'title bannerUrl startDate')
        .populate('organizerId', 'fullName')
        .sort({ createdAt: -1 });

        res.status(200).json({
            success: true,
            data: announcements
        });
    } catch (error) {
        console.error('Get scanner announcements error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
