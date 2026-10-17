import Event from '../model/Event.js';
import Subscription from '../model/Subscription.js';
import QRCode from 'qrcode';
import { uploadQRImage, deleteQRImage, uploadBannerImage } from '../services/cloudinaryService.js';
import { logger } from '../utils/logger.js';
import crypto from 'crypto';

import TicketType from '../model/TicketType.js';

const generateEventCode = async () => {
  const currentYear = new Date().getFullYear();
  let unique = false;
  let eventCode = '';
  while (!unique) {
    const randomNum = Math.floor(1000 + Math.random() * 9000); // XXXX
    eventCode = `EVT-${currentYear}-${randomNum}`;
    const existing = await Event.findOne({ eventCode });
    if (!existing) {
      unique = true;
    }
  }
  return eventCode;
};

export const createEvent = async (req, res) => {
  const reqId = crypto.randomUUID();
  const organizerId = req.user.userId || req.user.id;
  const role = req.user.role;

  logger.info('Create event request received', { module: 'EVENT', operation: 'CREATE', reqId, organizerId });

  if (role !== 'organizer') {
    logger.warn('Unauthorized role attempted to create event', { module: 'EVENT', operation: 'CREATE_AUTH', reqId, organizerId, role });
    return res.status(403).json({ success: false, message: 'Only organizer accounts can create events.' });
  }

  // --- SUBSCRIPTION ENTITLEMENT CHECK ---
  let subscription = await Subscription.findOne({ organizerId });
  if (!subscription) {
      const usedEventCount = await Event.countDocuments({ organizerId });
      const totalEventLimit = Math.max(1, usedEventCount);
      subscription = new Subscription({
          organizerId,
          freeEventLimit: 1,
          paidEventLimit: totalEventLimit - 1,
          totalEventLimit: totalEventLimit,
          usedEventCount: usedEventCount,
          remainingEventCount: totalEventLimit - usedEventCount,
          status: totalEventLimit - usedEventCount > 0 ? 'active' : 'exhausted'
      });
      await subscription.save();
  }

  if (subscription.remainingEventCount <= 0) {
      logger.warn('Event creation rejected: Subscription limit reached', { module: 'EVENT', operation: 'CREATE_LIMIT_CHECK', reqId, organizerId });
      return res.status(403).json({
          success: false,
          message: "Your event limit has been reached. Please purchase additional event capacity to create a new event.",
          code: "EVENT_LIMIT_REACHED",
          data: {
              freeEventLimit: subscription.freeEventLimit,
              paidEventLimit: subscription.paidEventLimit,
              totalEventLimit: subscription.totalEventLimit,
              usedEventCount: subscription.usedEventCount,
              remainingEventCount: subscription.remainingEventCount,
              status: subscription.status
          }
      });
  }
  // ---------------------------------------

  const { title, description, venue, startDate, endDate, template, ticketTypes, category, contactEmail, contactPhone, status, bookingOpen, bannerImage } = req.body;

  if (!title || !venue || !venue.name || !venue.address || !startDate || !endDate || !category) {
    logger.warn('Validation failed: Missing required fields', { module: 'EVENT', operation: 'CREATE_VALIDATION', reqId });
    return res.status(400).json({ success: false, message: 'Missing required fields. title, venue.name, venue.address, startDate, endDate, category are required.' });
  }

  if (!ticketTypes || !Array.isArray(ticketTypes) || ticketTypes.length === 0) {
    logger.warn('Validation failed: Missing ticket types', { module: 'EVENT', operation: 'CREATE_VALIDATION', reqId });
    return res.status(400).json({ success: false, message: 'At least one ticket type is required.' });
  }

  // Validate ticket types
  const seenNames = new Set();
  for (const tt of ticketTypes) {
    if (!tt.name || typeof tt.name !== 'string' || tt.name.trim() === '') {
      return res.status(400).json({ success: false, message: 'Ticket type name is required.' });
    }
    if (tt.price === undefined || typeof tt.price !== 'number' || tt.price < 0) {
      return res.status(400).json({ success: false, message: 'Ticket price must be a valid number >= 0.' });
    }
    if (tt.quantity === undefined || typeof tt.quantity !== 'number' || tt.quantity <= 0 || !Number.isInteger(tt.quantity)) {
      return res.status(400).json({ success: false, message: 'Ticket quantity must be a positive integer.' });
    }
    
    const normalizedName = tt.name.trim().toLowerCase();
    if (seenNames.has(normalizedName)) {
      return res.status(400).json({ success: false, message: 'Duplicate ticket type names are not allowed.' });
    }
    seenNames.add(normalizedName);
  }

  logger.info('Ticket type validation completed', { module: 'EVENT', operation: 'CREATE_VALIDATION', reqId });

  const start = new Date(startDate);
  const end = new Date(endDate);

  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
     return res.status(400).json({ success: false, message: 'Invalid date format.' });
  }

  if (start >= end) {
    return res.status(400).json({ success: false, message: 'Start date must be before end date.' });
  }

  logger.info('Event validation completed', { module: 'EVENT', operation: 'CREATE_VALIDATION', reqId });

  let createdEvent = null;
  let createdTicketTypes = [];

  try {
    const eventCode = await generateEventCode();

    const newEvent = new Event({
      organizerId,
      eventCode,
      title,
      description,
      venue: { name: venue.name, address: venue.address },
      category: category || 'General',
      contactInfo: {
        email: contactEmail || '',
        phone: contactPhone || '',
      },
      startDate: start,
      endDate: end,
      template: template || 'modern',
      bookingOpen: typeof bookingOpen === 'boolean' ? bookingOpen : false,
      status: ['draft', 'live'].includes(status) ? status : 'draft',
    });

    createdEvent = await newEvent.save();
    logger.info('Event created', { module: 'EVENT', reqId, eventId: createdEvent._id });

    const ticketTypeDocs = ticketTypes.map(tt => ({
      eventId: createdEvent._id,
      name: tt.name.trim(),
      description: tt.description?.trim() || '',
      price: tt.price,
      quantity: tt.quantity,
      soldQuantity: 0,
      status: 'active'
    }));

    createdTicketTypes = await TicketType.insertMany(ticketTypeDocs);
    logger.info('Ticket types created', { module: 'EVENT', reqId, eventId: createdEvent._id, count: createdTicketTypes.length });

    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:3000';
    const bookingUrl = `${frontendUrl}/book?event=${createdEvent._id}`;

    logger.info('Generating event QR', { module: 'EVENT', reqId });
    const qrImageBase64 = await QRCode.toDataURL(bookingUrl);

    logger.info('Uploading event QR to Cloudinary', { module: 'EVENT', reqId });
    const eventQrUrl = await uploadQRImage(qrImageBase64, eventCode);
    logger.info('Event QR uploaded successfully', { module: 'EVENT', reqId });

    createdEvent.eventQrUrl = eventQrUrl;

    if (bannerImage) {
      logger.info('Uploading event banner to Cloudinary', { module: 'EVENT', reqId });
      const bannerUrl = await uploadBannerImage(bannerImage, eventCode);
      createdEvent.bannerUrl = bannerUrl;
      logger.info('Event banner uploaded successfully', { module: 'EVENT', reqId });
    }

    await createdEvent.save();

    // Consume 1 event slot
    subscription.usedEventCount += 1;
    subscription.remainingEventCount = subscription.totalEventLimit - subscription.usedEventCount;
    subscription.status = subscription.remainingEventCount > 0 ? 'active' : 'exhausted';
    await subscription.save();
    logger.info('Event entitlement consumed', { module: 'EVENT', operation: 'CREATE_LIMIT_CHECK', reqId, organizerId, used: subscription.usedEventCount });

    logger.info('Event creation completed', { module: 'EVENT', reqId, eventId: createdEvent._id });

    const responseTicketTypes = createdTicketTypes.map(tt => ({
      id: tt._id,
      name: tt.name,
      description: tt.description,
      price: tt.price,
      quantity: tt.quantity,
      soldQuantity: tt.soldQuantity,
      availableQuantity: tt.quantity - tt.soldQuantity,
      status: tt.status
    }));

    return res.status(201).json({
      success: true,
      message: 'Event created successfully.',
      data: {
        id: createdEvent._id,
        eventCode: createdEvent.eventCode,
        title: createdEvent.title,
        description: createdEvent.description,
        venue: createdEvent.venue,
        startDate: createdEvent.startDate,
        endDate: createdEvent.endDate,
        template: createdEvent.template,
        bookingOpen: createdEvent.bookingOpen,
        status: createdEvent.status,
        eventUrl: bookingUrl,
        eventQrUrl: createdEvent.eventQrUrl,
        bannerUrl: createdEvent.bannerUrl,
        ticketTypes: responseTicketTypes,
        createdAt: createdEvent.createdAt,
      },
    });
  } catch (error) {
    logger.error('Failed to create event', { module: 'EVENT', operation: 'CREATE', reqId, error: error.message });

    if (createdEvent) {
      await Event.findByIdAndDelete(createdEvent._id);
      logger.info('Rolled back event creation due to failure', { module: 'EVENT', reqId, eventId: createdEvent._id });
    }
    if (createdTicketTypes.length > 0) {
      await TicketType.deleteMany({ eventId: createdEvent._id });
      logger.info('Rolled back ticket types due to failure', { module: 'EVENT', reqId, eventId: createdEvent._id });
    }

    return res.status(500).json({ success: false, message: 'Internal server error during event creation.' });
  }
};

export const getPublicEvent = async (req, res) => {
  const reqId = crypto.randomUUID();
  const { eventId } = req.params;

  logger.info('Public event request received', { module: 'EVENT', operation: 'PUBLIC_GET', reqId });

  if (!eventId) {
    return res.status(400).json({ success: false, message: 'Missing event ID.' });
  }

  if (!eventId.match(/^[0-9a-fA-F]{24}$/)) {
    return res.status(400).json({ success: false, message: 'Invalid event ID.' });
  }

  logger.info('Fetching event', { module: 'EVENT', operation: 'PUBLIC_GET', reqId, eventId });

  try {
    const event = await Event.findById(eventId);

    if (!event) {
      logger.warn('Event not found', { module: 'EVENT', operation: 'PUBLIC_GET', reqId, eventId });
      return res.status(404).json({ success: false, message: 'Event not found.' });
    }

    logger.info('Event fetched successfully', { module: 'EVENT', operation: 'PUBLIC_GET', reqId, eventId });

    const ticketTypes = await TicketType.find({ eventId, status: 'active' });
    const formattedTickets = ticketTypes.map(tt => ({
      id: tt._id,
      name: tt.name,
      description: tt.description,
      price: tt.price,
      availableQuantity: (tt.quantity - tt.soldQuantity) > 0 ? 1 : 0
    }));

    return res.status(200).json({
      success: true,
      message: 'Event fetched successfully.',
      data: {
        id: event._id,
        eventCode: event.eventCode,
        title: event.title,
        description: event.description,
        category: event.category,
        venue: event.venue,
        startDate: event.startDate,
        endDate: event.endDate,
        template: event.template,
        bookingOpen: event.bookingOpen,
        status: event.status,
        bannerUrl: event.bannerUrl,
        contactInfo: event.contactInfo,
        ticketTypes: formattedTickets,
      }
    });
  } catch (error) {
    logger.error('Failed to fetch public event', { module: 'EVENT', operation: 'PUBLIC_GET', reqId, eventId, error: error.message });
    return res.status(500).json({ success: false, message: 'Internal server error.' });
  }
};

export const getEvents = async (req, res) => {
  const reqId = crypto.randomUUID();
  const organizerId = req.user.userId || req.user.id;

  logger.info('Fetch events request received', { module: 'EVENT', operation: 'FETCH_ALL', reqId, organizerId });

  try {
    const events = await Event.find({ organizerId })
      .select('title description category venue.name startDate endDate status createdAt')
      .sort({ createdAt: -1 });

    const EventScanner = (await import('../model/EventScanner.js')).default;
    const User = (await import('../model/User.js')).default;
    const activeScanners = await User.find({ organizerId, role: 'scanner', isDelete: false }).select('_id');
    const activeScannerIds = activeScanners.map(s => s._id);

    const eventsWithTickets = await Promise.all(events.map(async (event) => {
      const ticketTypes = await TicketType.find({ eventId: event._id })
        .select('name quantity soldQuantity');
      const scannerCount = await EventScanner.countDocuments({ 
        eventId: event._id, 
        organizerId, 
        scannerId: { $in: activeScannerIds },
        status: { $in: [0, 1] } 
      });
      const Ticket = (await import('../model/Ticket.js')).default;
      const checkedInCount = await Ticket.countDocuments({ eventId: event._id, checkInStatus: 'checked_in' });
      return {
        ...event.toObject(),
        ticketTypes,
        scannerCount,
        checkedInCount
      };
    }));

    const responseData = eventsWithTickets.map(e => ({
      id: e._id,
      title: e.title,
      description: e.description,
      category: e.category,
      venue: {
        name: e.venue?.name
      },
      startDate: e.startDate,
      endDate: e.endDate,
      status: e.status,
      scannerCount: e.scannerCount,
      checkedInCount: e.checkedInCount,
      ticketTypes: e.ticketTypes.map(t => ({
        name: t.name,
        quantity: t.quantity,
        soldQuantity: t.soldQuantity
      })),
      createdAt: e.createdAt
    }));

    res.status(200).json({
      success: true,
      message: 'Events fetched successfully',
      data: responseData
    });
  } catch (error) {
    logger.error('Error fetching events', { module: 'EVENT', operation: 'FETCH_ALL', reqId, error: error.message });
    res.status(500).json({ success: false, message: 'Server error while fetching events.' });
  }
};

export const getEventDetails = async (req, res) => {
  const reqId = crypto.randomUUID();
  const organizerId = req.user.userId || req.user.id;
  const eventId = req.params.id;

  try {
    const event = await Event.findOne({ _id: eventId, organizerId });
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found or unauthorized' });
    }

    const ticketTypes = await TicketType.find({ eventId });
    
    const Ticket = (await import('../model/Ticket.js')).default;
    const checkedInCount = await Ticket.countDocuments({ eventId, checkInStatus: 'checked_in' });
    
    const ticketTypesWithStats = await Promise.all(ticketTypes.map(async (tt) => {
      const checkedIn = await Ticket.countDocuments({ ticketTypeId: tt._id, checkInStatus: 'checked_in' });
      return {
        ...tt.toObject(),
        checkedInCount: checkedIn
      };
    }));

    return res.status(200).json({
      success: true,
      data: {
        ...event.toObject(),
        ticketTypes: ticketTypesWithStats,
        checkedInCount
      }
    });
  } catch (error) {
    logger.error('Error in getEventDetails', { error: error.message });
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};

export const updateEvent = async (req, res) => {
  const reqId = crypto.randomUUID();
  const organizerId = req.user.userId || req.user.id;
  const eventId = req.params.id;
  
  const { title, description, venue, startDate, endDate, template, category, contactEmail, contactPhone, status, bookingOpen, ticketTypes, bannerImage, removeBanner } = req.body;

  try {
    const event = await Event.findOne({ _id: eventId, organizerId });
    if (!event) {
      return res.status(404).json({ success: false, message: 'Event not found or unauthorized' });
    }

    // Update fields
    if (title) event.title = title;
    if (description !== undefined) event.description = description;
    if (venue && venue.name) event.venue.name = venue.name;
    if (venue && venue.address) event.venue.address = venue.address;
    if (category) event.category = category;
    if (contactEmail !== undefined) event.contactInfo.email = contactEmail;
    if (contactPhone !== undefined) event.contactInfo.phone = contactPhone;
    if (startDate) event.startDate = new Date(startDate);
    if (endDate) event.endDate = new Date(endDate);
    if (template) event.template = template;
    if (status) event.status = status;
    if (typeof bookingOpen === 'boolean') event.bookingOpen = bookingOpen;

    if (bannerImage) {
      logger.info('Uploading updated event banner to Cloudinary', { module: 'EVENT', reqId });
      const bannerUrl = await uploadBannerImage(bannerImage, event.eventCode);
      event.bannerUrl = bannerUrl;
      logger.info('Updated Event banner uploaded successfully', { module: 'EVENT', reqId });
    } else if (removeBanner) {
      event.bannerUrl = '';
    }

    await event.save();

    // Handle ticket types if provided
    if (ticketTypes && Array.isArray(ticketTypes)) {
      const existingTickets = await TicketType.find({ eventId });
      
      for (const tt of ticketTypes) {
        if (tt.id) {
          // Update existing
          const existing = existingTickets.find(e => e._id.toString() === tt.id);
          if (existing) {
            // Validate changes
            if (existing.soldQuantity > 0 && Number(existing.price) !== Number(tt.price)) {
              return res.status(400).json({ success: false, message: `Cannot change price for ${existing.name} because it has sold tickets.` });
            }
            if (Number(tt.quantity) < existing.soldQuantity) {
              return res.status(400).json({ success: false, message: `Cannot reduce quantity for ${existing.name} below sold quantity (${existing.soldQuantity}).` });
            }
            if (tt.name) existing.name = tt.name;
            if (tt.description !== undefined) existing.description = tt.description;
            if (tt.price !== undefined) existing.price = Number(tt.price);
            if (tt.quantity !== undefined) {
              existing.quantity = Number(tt.quantity);
              existing.availableQuantity = existing.quantity - existing.soldQuantity;
            }
            await existing.save();
          }
        } else {
          // Create new
          if (tt.name && tt.price !== undefined && tt.quantity !== undefined) {
             const newTT = new TicketType({
               eventId,
               name: tt.name,
               description: tt.description || '',
               price: Number(tt.price),
               quantity: Number(tt.quantity),
               availableQuantity: Number(tt.quantity)
             });
             await newTT.save();
          }
        }
      }
    }

    return res.status(200).json({ success: true, message: 'Event updated successfully' });
  } catch (error) {
    logger.error('Error in updateEvent', { error: error.message });
    return res.status(500).json({ success: false, message: 'Server error' });
  }
};
