import EventScanner from "../model/EventScanner.js";
import Ticket from "../model/Ticket.js";
import ScanLog from "../model/ScanLog.js";

// @desc    Get all events assigned to the logged-in scanner
// @route   GET /api/scanner/events
// @access  Private (Scanner)
export const getMyAssignedEvents = async (req, res) => {
  try {
    const scannerId = req.user.id || req.user._id;

    const assignments = await EventScanner.find({ scannerId })
      .populate("eventId")
      .populate("organizerId", "name email profileImage")
      .sort({ assignedAt: -1 });

    res.status(200).json({
      success: true,
      count: assignments.length,
      data: assignments,
    });
  } catch (error) {
    console.error("Error fetching assigned events:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Get details of a specific assigned event
// @route   GET /api/scanner/events/:eventId
// @access  Private (Scanner)
export const getAssignedEventById = async (req, res) => {
  try {
    const scannerId = req.user.id || req.user._id;
    const { eventId } = req.params;

    const assignment = await EventScanner.findOne({ scannerId, eventId })
      .populate("eventId")
      .populate("organizerId", "name email profileImage");

    if (!assignment) {
      return res.status(404).json({ success: false, message: "Event not found or not assigned to you." });
    }

    res.status(200).json({
      success: true,
      data: assignment,
    });
  } catch (error) {
    console.error("Error fetching assigned event details:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Scan a ticket QR code
// @route   POST /api/scanner/scan-ticket
// @access  Private (Scanner)
export const scanTicket = async (req, res) => {
  try {
    const scannerId = req.user.id || req.user._id;
    const { ticketCode } = req.body;

    if (!ticketCode) {
      return res.status(400).json({ success: false, message: "Ticket code is required." });
    }

    // Find the ticket
    const ticket = await Ticket.findOne({ ticketCode });

    if (!ticket) {
      await ScanLog.create({
        ticketCode: ticketCode,
        scannerId: scannerId,
        scanStatus: "invalid",
        message: "Invalid ticket QR code. Ticket not found."
      });

      return res.status(404).json({ 
        success: false, 
        message: "Ticket not found.",
        data: {
          ticketCode,
          scanStatus: "invalid"
        }
      });
    }

    // Check scanner assignment
    const assignment = await EventScanner.findOne({ 
      scannerId, 
      eventId: ticket.eventId,
      status: 1 // Active assignment
    });

    if (!assignment) {
      await ScanLog.create({
        eventId: ticket.eventId,
        ticketId: ticket._id,
        ticketCode: ticket.ticketCode,
        scannerId: scannerId,
        organizerId: ticket.organizerId,
        scanStatus: "unauthorized_event",
        message: "You are not assigned to this event."
      });

      return res.status(400).json({
        success: false,
        message: "You are not assigned to this event.",
        data: { scanStatus: "unauthorized_event" }
      });
    }

    // Check if ticket is already scanned
    if (ticket.checkInStatus === 'checked_in') {
      await ScanLog.create({
        eventId: ticket.eventId,
        ticketId: ticket._id,
        ticketCode: ticket.ticketCode,
        scannerId: scannerId,
        organizerId: ticket.organizerId,
        scanStatus: "already_scanned",
        message: "This ticket has already been scanned."
      });

      return res.status(400).json({
        success: false,
        message: "This ticket has already been scanned.",
        data: {
          ticketCode: ticket.ticketCode,
          scanStatus: "already_scanned"
        }
      });
    }

    // Check if ticket is valid
    if (ticket.ticketStatus !== 'valid') {
      await ScanLog.create({
        eventId: ticket.eventId,
        ticketId: ticket._id,
        ticketCode: ticket.ticketCode,
        scannerId: scannerId,
        organizerId: ticket.organizerId,
        scanStatus: "invalid_ticket",
        message: `Ticket is ${ticket.ticketStatus}.`
      });

      return res.status(400).json({
        success: false,
        message: `Ticket is ${ticket.ticketStatus}.`,
        data: {
          ticketCode: ticket.ticketCode,
          scanStatus: "invalid_ticket"
        }
      });
    }

    // Update ticket
    ticket.checkInStatus = 'checked_in';
    ticket.checkedInAt = new Date();
    ticket.checkedInBy = scannerId;
    await ticket.save();

    // Create scan log
    const scanLog = new ScanLog({
      eventId: ticket.eventId,
      ticketId: ticket._id,
      ticketCode: ticket.ticketCode,
      scannerId: scannerId,
      organizerId: ticket.organizerId,
      scanStatus: "success",
      message: "Ticket validated successfully. Check-in completed."
    });
    await scanLog.save();

    res.status(200).json({
      success: true,
      message: "Ticket validated successfully. Check-in completed.",
      data: {
        ticketCode: ticket.ticketCode,
        eventId: ticket.eventId,
        ticketTypeName: ticket.ticketTypeName,
        attendeeName: ticket.buyer.fullName,
        checkInStatus: ticket.checkInStatus,
        checkedInAt: ticket.checkedInAt
      }
    });

  } catch (error) {
    console.error("Error scanning ticket:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};

// @desc    Get paginated scan logs (attendees) for the logged-in scanner
// @route   GET /api/scanner/attendees
// @access  Private (Scanner)
export const getScannerAttendees = async (req, res) => {
  try {
    const scannerId = req.user.id || req.user._id;
    let { page = 1, limit = 10, search = '', eventId = '', status = '' } = req.query;
    
    page = parseInt(page);
    limit = parseInt(limit);
    const skip = (page - 1) * limit;

    let query = { scannerId };

    if (eventId && eventId !== 'All Events') {
      query.eventId = eventId;
    }

    if (status && status !== 'All') {
      query.scanStatus = status;
    }

    if (search) {
      // To search by ticketCode (string)
      query.ticketCode = { $regex: search, $options: 'i' };
    }

    const totalLogs = await ScanLog.countDocuments(query);
    const scanLogs = await ScanLog.find(query)
      .populate('eventId', 'title')
      .populate({
        path: 'ticketId',
        select: 'buyer.fullName buyer.email ticketTypeName checkInStatus'
      })
      .sort({ scannedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean();

    res.status(200).json({
      success: true,
      data: scanLogs,
      pagination: {
        total: totalLogs,
        page,
        limit,
        totalPages: Math.ceil(totalLogs / limit)
      }
    });
  } catch (error) {
    console.error("Error fetching scanner attendees:", error);
    res.status(500).json({ success: false, message: "Server Error", error: error.message });
  }
};
