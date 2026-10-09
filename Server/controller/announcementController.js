import Announcement from '../model/Announcement.js';
import EventScanner from '../model/EventScanner.js';
import User from '../model/User.js';
import Event from '../model/Event.js';
import { sendAnnouncementEmail } from '../services/emailService.js';

// Organizer creates announcement
export const createAnnouncement = async (req, res) => {
    try {
        const { eventId, title, message, type, priority, recipientType, scannerIds, sendEmail } = req.body;
        
        // Basic validation
        if (!eventId || !title || !message || !recipientType) {
            return res.status(400).json({ success: false, message: 'Missing required fields' });
        }

        let targetScannerIds = scannerIds || [];

        // If recipientType is 'event_scanners', fetch all scanners assigned to this event
        if (recipientType === 'event_scanners') {
            const assignments = await EventScanner.find({ eventId, status: 1 });
            targetScannerIds = assignments.map(a => a.scannerId);
        }

        const announcement = new Announcement({
            eventId,
            organizerId: req.user.id,
            title,
            message,
            type,
            priority,
            recipientType,
            scannerIds: targetScannerIds,
            emailSent: !!sendEmail
        });

        await announcement.save();

        if (sendEmail && targetScannerIds.length > 0) {
            const event = await Event.findById(eventId);
            const scanners = await User.find({ _id: { $in: targetScannerIds }, isDelete: false });
            const emails = scanners.map(s => s.email).filter(Boolean);
            
            if (emails.length > 0 && event) {
                // Send email asynchronously without blocking the response
                sendAnnouncementEmail(emails, title, message, event.title, priority).catch(err => {
                    console.error("Background email sending failed:", err);
                });
            }
        }

        res.status(201).json({
            success: true,
            message: 'Announcement created successfully',
            data: announcement
        });
    } catch (error) {
        console.error('Create announcement error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Organizer gets announcements for an event
export const getEventAnnouncements = async (req, res) => {
    try {
        const { eventId } = req.params;
        const announcements = await Announcement.find({ 
            eventId, 
            organizerId: req.user.id 
        })
        .populate('scannerIds', 'fullName email')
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
