import mongoose from 'mongoose';
import Event from '../../model/Event.js';
import Booking from '../../model/Booking.js';
import Ticket from '../../model/Ticket.js';
import TicketType from '../../model/TicketType.js';
import EventScanner from '../../model/EventScanner.js';
import ScanLog from '../../model/ScanLog.js';
import User from '../../model/User.js';
import { resolveDateRange, getKolkataDayBounds, getCurrentKolkataDateParts } from '../../utils/dateTimeUtils.js';

/**
 * Validates whether an event belongs to the authenticated organizer.
 * @param {string} eventId 
 * @param {string|mongoose.Types.ObjectId} organizerId 
 * @returns {Promise<object|null>}
 */
export const verifyEventOwnership = async (eventId, organizerId) => {
  if (!eventId || !mongoose.Types.ObjectId.isValid(eventId)) return null;
  const event = await Event.findOne({
    _id: eventId,
    organizerId: new mongoose.Types.ObjectId(organizerId)
  }).lean();
  return event;
};

/**
 * Searches for an organizer's event by title / code substring
 * @param {string} searchName 
 * @param {string|mongoose.Types.ObjectId} organizerId 
 * @returns {Promise<object|null>}
 */
export const findEventByNameOrCode = async (searchName, organizerId) => {
  if (!searchName || typeof searchName !== 'string') return null;
  const trimmed = searchName.trim();
  if (trimmed.length < 2) return null;

  const orgId = new mongoose.Types.ObjectId(organizerId);

  // Exact or case-insensitive title match first
  let event = await Event.findOne({
    organizerId: orgId,
    title: { $regex: new RegExp(`^${trimmed}$`, 'i') }
  }).lean();

  if (!event) {
    // Partial title or eventCode match
    event = await Event.findOne({
      organizerId: orgId,
      $or: [
        { title: { $regex: new RegExp(trimmed, 'i') } },
        { eventCode: { $regex: new RegExp(trimmed, 'i') } }
      ]
    }).lean();
  }

  return event;
};

/**
 * Determine the actual operational status of an event based on its dates & DB status
 * @param {object} event 
 * @param {Date} [referenceDate=new Date()]
 * @returns {'draft' | 'cancelled' | 'live' | 'upcoming' | 'completed'}
 */
export const calculateEventOperationalStatus = (event, referenceDate = new Date()) => {
  if (event.status === 'draft') return 'draft';
  if (event.status === 'cancelled') return 'cancelled';

  const now = referenceDate.getTime();
  const start = new Date(event.startDate).getTime();
  const end = new Date(event.endDate).getTime();

  if (now >= start && now <= end) return 'live';
  if (now < start) return 'upcoming';
  return 'completed';
};

/**
 * Handler: Event Information & Lifecycle Status
 */
export const queryEventSummary = async ({ organizerId, eventId, dateRange, filter }) => {
  const orgId = new mongoose.Types.ObjectId(organizerId);
  const query = { organizerId: orgId };
  if (eventId) {
    query._id = new mongoose.Types.ObjectId(eventId);
  }

  const events = await Event.find(query).sort({ startDate: 1 }).lean();
  const now = new Date();

  // Annotate each event with operational status
  const analyzedEvents = events.map(ev => {
    const opStatus = calculateEventOperationalStatus(ev, now);
    return {
      id: ev._id.toString(),
      eventCode: ev.eventCode,
      title: ev.title,
      category: ev.category,
      venue: ev.venue,
      startDate: ev.startDate,
      endDate: ev.endDate,
      dbStatus: ev.status,
      operationalStatus: opStatus,
      bookingOpen: ev.bookingOpen
    };
  });

  // Apply filters if requested
  let filtered = analyzedEvents;
  if (filter === 'live') {
    filtered = analyzedEvents.filter(e => e.operationalStatus === 'live');
  } else if (filter === 'upcoming') {
    filtered = analyzedEvents.filter(e => e.operationalStatus === 'upcoming');
  } else if (filter === 'completed') {
    filtered = analyzedEvents.filter(e => e.operationalStatus === 'completed');
  } else if (filter === 'draft') {
    filtered = analyzedEvents.filter(e => e.operationalStatus === 'draft' || e.dbStatus === 'draft');
  } else if (dateRange && dateRange.start && dateRange.end) {
    // Events happening on or overlapping with the date range
    filtered = analyzedEvents.filter(e => {
      const eStart = new Date(e.startDate).getTime();
      const eEnd = new Date(e.endDate).getTime();
      return eStart <= dateRange.end.getTime() && eEnd >= dateRange.start.getTime();
    });
  }

  return {
    totalEvents: events.length,
    matchedCount: filtered.length,
    filter: filter || 'all',
    dateLabel: dateRange?.label || 'all_time',
    events: filtered.slice(0, 15) // limit payload size
  };
};

/**
 * Handler: Ticket Sales & Categories
 */
export const queryTicketSales = async ({ organizerId, eventId, dateRange, categoryName, specificDateFuture }) => {
  const orgId = new mongoose.Types.ObjectId(organizerId);

  // If user asked about a future date (e.g. tomorrow), we must explain future sales cannot exist yet
  if (dateRange?.isFuture || specificDateFuture) {
    // Check if there are events scheduled for tomorrow / future date
    let futureEvents = [];
    if (dateRange?.start && dateRange?.end) {
      futureEvents = await Event.find({
        organizerId: orgId,
        startDate: { $lte: dateRange.end },
        endDate: { $gte: dateRange.start }
      }).select('title eventCode startDate endDate').lean();
    }

    return {
      isFutureNotice: true,
      futureDateLabel: dateRange?.label,
      actualSalesToDate: 0,
      futureEventsScheduled: futureEvents.map(e => ({
        id: e._id.toString(),
        title: e.title,
        startDate: e.startDate,
        endDate: e.endDate
      })),
      note: "Actual ticket sales cannot occur in the future. Advance bookings made to date for events occurring on that day are shown above."
    };
  }

  // Base Match for confirmed successful bookings
  const match = {
    organizerId: orgId,
    bookingStatus: 'confirmed',
    paymentStatus: { $in: ['paid', 'not_required'] }
  };

  if (eventId) {
    match.eventId = new mongoose.Types.ObjectId(eventId);
  }

  if (dateRange && dateRange.start && dateRange.end) {
    match.createdAt = {
      $gte: dateRange.start,
      $lte: dateRange.end
    };
  }

  // Aggregate bookings to distinguish bookings vs ticket quantity
  const bookingAgg = await Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalBookings: { $sum: 1 },
        totalTicketsSold: { $sum: '$quantity' },
        totalGrossRevenue: { $sum: '$totalAmount' }
      }
    }
  ]);

  const summary = bookingAgg[0] || {
    totalBookings: 0,
    totalTicketsSold: 0,
    totalGrossRevenue: 0
  };

  // Category breakdown from Ticket collection (or TicketType)
  const ticketMatch = {
    organizerId: orgId,
    ticketStatus: { $ne: 'cancelled' } // valid or used
  };

  if (eventId) {
    ticketMatch.eventId = new mongoose.Types.ObjectId(eventId);
  }

  if (dateRange && dateRange.start && dateRange.end) {
    ticketMatch.createdAt = {
      $gte: dateRange.start,
      $lte: dateRange.end
    };
  }

  if (categoryName) {
    ticketMatch.ticketTypeName = { $regex: new RegExp(categoryName.trim(), 'i') };
  }

  const categoryBreakdown = await Ticket.aggregate([
    { $match: ticketMatch },
    {
      $group: {
        _id: '$ticketTypeName',
        ticketsSold: { $sum: 1 },
        revenue: { $sum: '$price' }
      }
    },
    { $sort: { ticketsSold: -1 } }
  ]);

  // Event-wise breakdown if no specific event selected
  let eventBreakdown = [];
  if (!eventId) {
    eventBreakdown = await Booking.aggregate([
      { $match: match },
      {
        $group: {
          _id: '$eventId',
          bookingCount: { $sum: 1 },
          ticketsSold: { $sum: '$quantity' },
          revenue: { $sum: '$totalAmount' }
        }
      },
      {
        $lookup: {
          from: 'events',
          localField: '_id',
          foreignField: '_id',
          as: 'event'
        }
      },
      { $unwind: '$event' },
      {
        $project: {
          eventId: '$_id',
          eventTitle: '$event.title',
          bookingCount: 1,
          ticketsSold: 1,
          revenue: 1
        }
      },
      { $sort: { ticketsSold: -1 } },
      { $limit: 10 }
    ]);
  }

  // Remaining capacity calculation
  const ticketTypeQuery = {};
  if (eventId) {
    ticketTypeQuery.eventId = new mongoose.Types.ObjectId(eventId);
  } else {
    const orgEvents = await Event.find({ organizerId: orgId }).select('_id').lean();
    ticketTypeQuery.eventId = { $in: orgEvents.map(e => e._id) };
  }

  const ticketTypes = await TicketType.find(ticketTypeQuery).lean();
  let totalCapacity = 0;
  let totalSoldFromInventory = 0;
  ticketTypes.forEach(tt => {
    totalCapacity += (tt.quantity || 0);
    totalSoldFromInventory += (tt.soldQuantity || 0);
  });
  const totalRemainingTickets = Math.max(0, totalCapacity - totalSoldFromInventory);

  return {
    dateLabel: dateRange?.label || 'all_time',
    totalBookings: summary.totalBookings,
    totalTicketsSold: summary.totalTicketsSold,
    totalGrossRevenue: summary.totalGrossRevenue,
    totalCapacity,
    totalRemainingTickets,
    categoryBreakdown: categoryBreakdown.map(c => ({
      category: c._id,
      ticketsSold: c.ticketsSold,
      revenue: c.revenue
    })),
    eventBreakdown
  };
};

/**
 * Handler: Attendee Check-In Statistics
 */
export const queryAttendanceStats = async ({ organizerId, eventId, dateRange }) => {
  const orgId = new mongoose.Types.ObjectId(organizerId);

  const ticketQuery = {
    organizerId: orgId,
    ticketStatus: { $ne: 'cancelled' }
  };

  if (eventId) {
    ticketQuery.eventId = new mongoose.Types.ObjectId(eventId);
  }

  // Count total valid tickets issued
  const totalValidTickets = await Ticket.countDocuments(ticketQuery);

  // Check-in filter
  const checkedInQuery = {
    ...ticketQuery,
    checkInStatus: 'checked_in'
  };

  if (dateRange && dateRange.start && dateRange.end) {
    checkedInQuery.checkedInAt = {
      $gte: dateRange.start,
      $lte: dateRange.end
    };
  }

  const checkedInCount = await Ticket.countDocuments(checkedInQuery);
  const pendingCheckIn = Math.max(0, totalValidTickets - checkedInCount);
  const attendanceRate = totalValidTickets > 0 
    ? Math.round((checkedInCount / totalValidTickets) * 100) 
    : 0;

  // Scan logs analysis for scan attempts vs unique check-ins
  const scanLogQuery = { organizerId: orgId };
  if (eventId) {
    scanLogQuery.eventId = new mongoose.Types.ObjectId(eventId);
  }
  if (dateRange && dateRange.start && dateRange.end) {
    scanLogQuery.scannedAt = {
      $gte: dateRange.start,
      $lte: dateRange.end
    };
  }

  const scanStats = await ScanLog.aggregate([
    { $match: scanLogQuery },
    {
      $group: {
        _id: '$scanStatus',
        count: { $sum: 1 }
      }
    }
  ]);

  let successfulScans = 0;
  let alreadyScannedAttempts = 0;
  let invalidOrUnauthorizedScans = 0;

  scanStats.forEach(s => {
    if (s._id === 'success') successfulScans += s.count;
    else if (s._id === 'already_scanned') alreadyScannedAttempts += s.count;
    else invalidOrUnauthorizedScans += s.count;
  });

  return {
    dateLabel: dateRange?.label || 'all_time',
    totalValidTicketsIssued: totalValidTickets,
    uniqueAttendeesCheckedIn: checkedInCount,
    ticketsNotYetCheckedIn: pendingCheckIn,
    attendanceRatePercent: attendanceRate,
    scanAttempts: {
      successfulValidations: successfulScans,
      duplicateAttempts: alreadyScannedAttempts,
      rejectedOrInvalidAttempts: invalidOrUnauthorizedScans
    }
  };
};

/**
 * Handler: Scanner Information & Activity
 */
export const queryScannerStats = async ({ organizerId, eventId, dateRange }) => {
  const orgId = new mongoose.Types.ObjectId(organizerId);

  // Registered scanners for this organization
  const allOrgScanners = await User.find({
    role: 'scanner',
    organizerId: orgId,
    isDelete: false
  }).select('_id fullName email mobile isApproved isEmailVerified createdAt').lean();

  const totalRegistered = allOrgScanners.length;
  const approvedScanners = allOrgScanners.filter(s => s.isApproved);
  const pendingScanners = allOrgScanners.filter(s => !s.isApproved);

  // Event assignments
  const assignmentQuery = { organizerId: orgId, status: 1 };
  if (eventId) {
    assignmentQuery.eventId = new mongoose.Types.ObjectId(eventId);
  }

  const activeAssignments = await EventScanner.find(assignmentQuery)
    .populate('scannerId', 'fullName email isApproved')
    .populate('eventId', 'title eventCode')
    .lean();

  // Scanners who have actually performed check-ins
  const checkInQuery = {
    organizerId: orgId,
    checkInStatus: 'checked_in',
    checkedInBy: { $ne: null }
  };
  if (eventId) {
    checkInQuery.eventId = new mongoose.Types.ObjectId(eventId);
  }
  if (dateRange && dateRange.start && dateRange.end) {
    checkInQuery.checkedInAt = {
      $gte: dateRange.start,
      $lte: dateRange.end
    };
  }

  const scannerCheckInAgg = await Ticket.aggregate([
    { $match: checkInQuery },
    {
      $group: {
        _id: '$checkedInBy',
        checkInsPerformed: { $sum: 1 }
      }
    },
    {
      $lookup: {
        from: 'users',
        localField: '_id',
        foreignField: '_id',
        as: 'scanner'
      }
    },
    { $unwind: { path: '$scanner', preserveNullAndEmptyArrays: true } },
    {
      $project: {
        scannerId: '$_id',
        scannerName: '$scanner.fullName',
        checkInsPerformed: 1
      }
    },
    { $sort: { checkInsPerformed: -1 } }
  ]);

  return {
    dateLabel: dateRange?.label || 'all_time',
    totalRegisteredScanners: totalRegistered,
    approvedScannersCount: approvedScanners.length,
    pendingApprovalCount: pendingScanners.length,
    activeAssignmentsCount: activeAssignments.length,
    assignedScanners: activeAssignments.map(a => ({
      scannerName: a.scannerId?.fullName || 'Unknown',
      eventTitle: a.eventId?.title || 'Unknown',
      assignedAt: a.assignedAt
    })),
    activityByScanner: scannerCheckInAgg.map(s => ({
      scannerName: s.scannerName || 'Unknown Scanner',
      validCheckIns: s.checkInsPerformed
    }))
  };
};

/**
 * Handler: Revenue and Sales Performance
 */
export const queryRevenueStats = async ({ organizerId, eventId, dateRange, categoryName }) => {
  const orgId = new mongoose.Types.ObjectId(organizerId);

  const match = {
    organizerId: orgId,
    bookingStatus: 'confirmed',
    paymentStatus: { $in: ['paid', 'not_required'] }
  };

  if (eventId) {
    match.eventId = new mongoose.Types.ObjectId(eventId);
  }

  if (dateRange && dateRange.start && dateRange.end) {
    match.createdAt = {
      $gte: dateRange.start,
      $lte: dateRange.end
    };
  }

  const revenueAgg = await Booking.aggregate([
    { $match: match },
    {
      $group: {
        _id: null,
        totalRevenue: { $sum: '$totalAmount' },
        ticketsSold: { $sum: '$quantity' },
        bookingsCount: { $sum: 1 }
      }
    }
  ]);

  const summary = revenueAgg[0] || {
    totalRevenue: 0,
    ticketsSold: 0,
    bookingsCount: 0
  };

  const avgRevenuePerTicket = summary.ticketsSold > 0 
    ? Math.round((summary.totalRevenue / summary.ticketsSold) * 100) / 100 
    : 0;

  // Revenue by Category
  const ticketMatch = {
    organizerId: orgId,
    ticketStatus: { $ne: 'cancelled' }
  };
  if (eventId) {
    ticketMatch.eventId = new mongoose.Types.ObjectId(eventId);
  }
  if (dateRange && dateRange.start && dateRange.end) {
    ticketMatch.createdAt = {
      $gte: dateRange.start,
      $lte: dateRange.end
    };
  }
  if (categoryName) {
    ticketMatch.ticketTypeName = { $regex: new RegExp(categoryName.trim(), 'i') };
  }

  const categoryRevenue = await Ticket.aggregate([
    { $match: ticketMatch },
    {
      $group: {
        _id: '$ticketTypeName',
        revenue: { $sum: '$price' },
        ticketsSold: { $sum: 1 }
      }
    },
    { $sort: { revenue: -1 } }
  ]);

  return {
    dateLabel: dateRange?.label || 'all_time',
    currency: 'INR',
    grossConfirmedRevenue: summary.totalRevenue,
    totalTicketsSold: summary.ticketsSold,
    averageRevenuePerTicket: avgRevenuePerTicket,
    categoryRevenue: categoryRevenue.map(c => ({
      category: c._id,
      revenue: c.revenue,
      ticketsSold: c.ticketsSold
    }))
  };
};

/**
 * Handler: Date Comparison (e.g. today vs yesterday)
 */
export const querySalesComparison = async ({ organizerId, eventId, date1 = 'today', date2 = 'yesterday' }) => {
  const range1 = resolveDateRange(date1);
  const range2 = resolveDateRange(date2);

  const stats1 = await queryTicketSales({ organizerId, eventId, dateRange: range1 });
  const stats2 = await queryTicketSales({ organizerId, eventId, dateRange: range2 });

  return {
    comparison: {
      period1: {
        label: date1,
        date: range1.label,
        ticketsSold: stats1.totalTicketsSold,
        bookings: stats1.totalBookings,
        revenue: stats1.totalGrossRevenue
      },
      period2: {
        label: date2,
        date: range2.label,
        ticketsSold: stats2.totalTicketsSold,
        bookings: stats2.totalBookings,
        revenue: stats2.totalGrossRevenue
      },
      difference: {
        ticketDifference: stats1.totalTicketsSold - stats2.totalTicketsSold,
        revenueDifference: stats1.totalGrossRevenue - stats2.totalGrossRevenue
      }
    }
  };
};
