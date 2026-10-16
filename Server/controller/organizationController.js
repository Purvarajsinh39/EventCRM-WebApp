import User from "../model/User.js";
import { logger } from "../utils/logger.js";
import crypto from "crypto";

const generateReqId = () => crypto.randomBytes(4).toString("hex");

export const getActiveScanners = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'GET_ACTIVE_SCANNERS', reqId };
    logger.info("Request received to fetch active scanners", logCtx);

    try {
        const { id, role } = req.user;
        let { page = 1, limit = 10, search } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        let query = {
            role: "scanner",
            organizerId: id,
            isApproved: true,
            isDelete: false
        };

        if (search) {
            query['$or'] = [
                { fullName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const totalScanners = await User.countDocuments(query);
        const activeScanners = await User.find(query)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        logger.info(`Successfully fetched ${activeScanners.length} active scanners`, logCtx);
        
        const EventScanner = (await import("../model/EventScanner.js")).default;
        const Event = (await import("../model/Event.js")).default;
        
        const scannerIds = activeScanners.map(s => s._id);
        const assignments = await EventScanner.find({ scannerId: { $in: scannerIds }, status: { $in: [1, 0] } }).populate('eventId', 'title');
        
        const assignmentMap = {};
        assignments.forEach(a => {
            if (a.eventId) {
                assignmentMap[a.scannerId.toString()] = {
                    event: a.eventId.title,
                    assignmentId: a._id,
                    assignmentStatus: a.status
                };
            }
        });

        const formattedScanners = await Promise.all(activeScanners.map(async (scanner) => {
            const assignmentInfo = assignmentMap[scanner._id.toString()] || {};
            
            const Ticket = (await import("../model/Ticket.js")).default;
            const todayStart = new Date();
            todayStart.setHours(0, 0, 0, 0);
            
            const totalScans = await Ticket.countDocuments({ checkedInBy: scanner._id, checkInStatus: 'checked_in' });
            const scansToday = await Ticket.countDocuments({ checkedInBy: scanner._id, checkInStatus: 'checked_in', checkedInAt: { $gte: todayStart } });
            const lastScanTicket = await Ticket.findOne({ checkedInBy: scanner._id, checkInStatus: 'checked_in' }).sort({ checkedInAt: -1 }).lean();
            
            return {
                id: scanner._id,
                fullName: scanner.fullName,
                email: scanner.email,
                mobile: scanner.mobile,
                role: scanner.role,
                orgCode: scanner.orgCode,
                organizerId: scanner.organizerId,
                isEmailVerified: scanner.isEmailVerified,
                isApproved: scanner.isApproved,
                event: assignmentInfo.event || null,
                assignmentId: assignmentInfo.assignmentId || null,
                assignmentStatus: assignmentInfo.assignmentStatus || null,
                totalScans,
                scansToday,
                lastScan: lastScanTicket ? lastScanTicket.checkedInAt : null
            };
        }));

        return res.status(200).json({
            success: true,
            message: "Active scanners fetched successfully.",
            data: formattedScanners,
            pagination: {
                total: totalScanners,
                page,
                limit,
                totalPages: Math.ceil(totalScanners / limit)
            }
        });

    } catch (error) {
        logger.error("Failed to fetch active scanners", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to fetch active scanners." });
    }
};

export const getPendingScanners = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'GET_PENDING_SCANNERS', reqId };
    logger.info("Request received to fetch pending scanners", logCtx);

    try {
        const { id, role } = req.user;
        let { page = 1, limit = 10, search } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        let query = {
            role: "scanner",
            organizerId: id,
            isApproved: false,
            isDelete: false
        };

        if (search) {
            query['$or'] = [
                { fullName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const totalScanners = await User.countDocuments(query);
        const pendingScanners = await User.find(query)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        logger.info(`Successfully fetched ${pendingScanners.length} pending scanners`, logCtx);
        
        const formattedScanners = pendingScanners.map(scanner => ({
            id: scanner._id,
            fullName: scanner.fullName,
            email: scanner.email,
            mobile: scanner.mobile,
            role: scanner.role,
            orgCode: scanner.orgCode,
            organizerId: scanner.organizerId,
            isEmailVerified: scanner.isEmailVerified,
            isApproved: scanner.isApproved,
            createdAt: scanner.createdAt
        }));

        return res.status(200).json({
            success: true,
            message: "Pending scanners fetched successfully.",
            data: formattedScanners,
            pagination: {
                total: totalScanners,
                page,
                limit,
                totalPages: Math.ceil(totalScanners / limit)
            }
        });

    } catch (error) {
        logger.error("Failed to fetch pending scanners", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to fetch pending scanners." });
    }
};

export const approveScanner = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'APPROVE_SCANNER', reqId };
    logger.info("Request received to approve scanner", logCtx);

    try {
        const { id, role } = req.user;
        const scannerId = req.params.id;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        const scanner = await User.findOne({
            _id: scannerId,
            role: "scanner",
            organizerId: id,
            isDelete: false
        });

        if (!scanner) {
            logger.warn(`Scanner not found or not belonging to organizer. ScannerId: ${scannerId}`, logCtx);
            return res.status(404).json({ success: false, message: "Scanner not found or access denied." });
        }

        if (scanner.isApproved) {
            return res.status(400).json({ success: false, message: "Scanner is already approved." });
        }

        scanner.isApproved = true;
        await scanner.save();

        logger.info(`Scanner ${scannerId} approved successfully`, logCtx);
        
        return res.status(200).json({
            success: true,
            message: "Scanner approved successfully."
        });

    } catch (error) {
        logger.error("Failed to approve scanner", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to approve scanner." });
    }
};

export const getTrashedScanners = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'GET_TRASHED_SCANNERS', reqId };
    logger.info("Request received to fetch trashed scanners", logCtx);

    try {
        const { id, role } = req.user;
        let { page = 1, limit = 10, search } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        let query = {
            role: "scanner",
            organizerId: id,
            isDelete: true
        };

        if (search) {
            query['$or'] = [
                { fullName: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } }
            ];
        }

        const totalScanners = await User.countDocuments(query);
        const trashedScanners = await User.find(query)
            .select("-password")
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        logger.info(`Successfully fetched ${trashedScanners.length} trashed scanners`, logCtx);
        
        const formattedScanners = trashedScanners.map(scanner => ({
            id: scanner._id,
            fullName: scanner.fullName,
            email: scanner.email,
            mobile: scanner.mobile,
            role: scanner.role,
            orgCode: scanner.orgCode,
            organizerId: scanner.organizerId,
            isEmailVerified: scanner.isEmailVerified,
            isApproved: scanner.isApproved
        }));

        return res.status(200).json({
            success: true,
            message: "Trashed scanners fetched successfully.",
            data: formattedScanners,
            pagination: {
                total: totalScanners,
                page,
                limit,
                totalPages: Math.ceil(totalScanners / limit)
            }
        });

    } catch (error) {
        logger.error("Failed to fetch trashed scanners", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to fetch trashed scanners." });
    }
};

export const deleteScanner = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'DELETE_SCANNER', reqId };
    logger.info("Request received to delete scanner", logCtx);

    try {
        const { id, role } = req.user;
        const scannerId = req.params.id;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        const scanner = await User.findOne({
            _id: scannerId,
            role: "scanner",
            organizerId: id,
            isDelete: false
        });

        if (!scanner) {
            logger.warn(`Scanner not found or not belonging to organizer. ScannerId: ${scannerId}`, logCtx);
            return res.status(404).json({ success: false, message: "Scanner not found or access denied." });
        }

        scanner.isDelete = true;
        await scanner.save();

        logger.info(`Scanner ${scannerId} moved to trash successfully`, logCtx);
        
        return res.status(200).json({
            success: true,
            message: "Scanner moved to trash successfully."
        });

    } catch (error) {
        logger.error("Failed to delete scanner", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to delete scanner." });
    }
};

export const restoreScanner = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'RESTORE_SCANNER', reqId };
    logger.info("Request received to restore scanner", logCtx);

    try {
        const { id, role } = req.user;
        const scannerId = req.params.id;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        const scanner = await User.findOne({
            _id: scannerId,
            role: "scanner",
            organizerId: id,
            isDelete: true
        });

        if (!scanner) {
            logger.warn(`Trashed scanner not found or not belonging to organizer. ScannerId: ${scannerId}`, logCtx);
            return res.status(404).json({ success: false, message: "Trashed scanner not found or access denied." });
        }

        scanner.isDelete = false;
        await scanner.save();

        logger.info(`Scanner ${scannerId} restored successfully`, logCtx);
        
        return res.status(200).json({
            success: true,
            message: "Scanner restored successfully."
        });

    } catch (error) {
        logger.error("Failed to restore scanner", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to restore scanner." });
    }
};

export const getScannerDetails = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'GET_SCANNER_DETAILS', reqId };
    logger.info(`Request received to fetch scanner details for: ${req.params.id}`, logCtx);

    try {
        const { id, role } = req.user;
        const scannerId = req.params.id;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        const scanner = await User.findOne({
            _id: scannerId,
            role: "scanner",
            organizerId: id
        }).select("-password").lean();

        if (!scanner) {
            logger.warn(`Scanner not found: ${scannerId}`, logCtx);
            return res.status(404).json({ success: false, message: "Scanner not found." });
        }

        logger.info(`Successfully fetched scanner details for: ${scannerId}`, logCtx);
        
        const Ticket = (await import("../model/Ticket.js")).default;
        const todayStart = new Date();
        todayStart.setHours(0, 0, 0, 0);

        const ScanLog = (await import("../model/ScanLog.js")).default;

        const totalScans = await Ticket.countDocuments({ checkedInBy: scannerId, checkInStatus: 'checked_in' });
        const scansToday = await Ticket.countDocuments({ checkedInBy: scannerId, checkInStatus: 'checked_in', checkedInAt: { $gte: todayStart } });
        const lastScanTicket = await Ticket.findOne({ checkedInBy: scannerId, checkInStatus: 'checked_in' }).sort({ checkedInAt: -1 }).lean();
        
        const recentScans = await ScanLog.find({ scannerId })
            .populate('eventId', 'title')
            .sort({ scannedAt: -1 })
            .limit(5)
            .lean();

        scanner.totalScans = totalScans;
        scanner.scansToday = scansToday;
        scanner.lastScan = lastScanTicket ? lastScanTicket.checkedInAt : null;
        scanner.recentScans = recentScans;

        return res.status(200).json({
            success: true,
            message: "Scanner details fetched successfully.",
            data: scanner
        });

    } catch (error) {
        logger.error("Failed to fetch scanner details", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: error.message });
    }
};

export const getScannerLogs = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'GET_SCANNER_LOGS', reqId };
    
    try {
        const { id, role } = req.user;
        const scannerId = req.params.id;
        let { page = 1, limit = 5, eventId } = req.query;

        page = parseInt(page);
        limit = parseInt(limit);
        const skip = (page - 1) * limit;

        if (role !== "organizer") {
            return res.status(403).json({ success: false, message: "Unauthorized." });
        }

        const User = (await import("../model/User.js")).default;
        const scanner = await User.findOne({ _id: scannerId, role: "scanner", organizerId: id });
        if (!scanner) return res.status(404).json({ success: false, message: "Scanner not found." });

        const ScanLog = (await import("../model/ScanLog.js")).default;
        
        let query = { scannerId };
        if (eventId && eventId !== 'All Events') {
            query.eventId = eventId;
        }

        const totalScans = await ScanLog.countDocuments(query);
        const recentScans = await ScanLog.find(query)
            .populate('eventId', 'title')
            .sort({ scannedAt: -1 })
            .skip(skip)
            .limit(limit)
            .lean();

        return res.status(200).json({
            success: true,
            data: recentScans,
            pagination: {
                total: totalScans,
                page,
                limit,
                totalPages: Math.ceil(totalScans / limit)
            }
        });
    } catch (error) {
        logger.error("Failed to fetch scanner logs", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to fetch scanner logs." });
    }
};

export const assignEventToScanner = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'ASSIGN_EVENT_SCANNER', reqId };
    logger.info("Request received to assign event to scanner", logCtx);

    try {
        const { id, role } = req.user;
        const { eventId, scannerId } = req.body;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        if (!eventId || !scannerId) {
            return res.status(400).json({ success: false, message: "eventId and scannerId are required." });
        }

        // Verify that the event belongs to the organizer
        const Event = (await import("../model/Event.js")).default;
        const event = await Event.findOne({ _id: eventId, organizerId: id });
        if (!event) {
            logger.warn(`Event not found or not belonging to organizer. EventId: ${eventId}`, logCtx);
            return res.status(404).json({ success: false, message: "Event not found or access denied." });
        }

        // Verify that the scanner belongs to the organizer
        const scanner = await User.findOne({ _id: scannerId, role: "scanner", organizerId: id, isDelete: false });
        if (!scanner) {
            logger.warn(`Scanner not found or not belonging to organizer. ScannerId: ${scannerId}`, logCtx);
            return res.status(404).json({ success: false, message: "Scanner not found or access denied." });
        }

        // Assign the event to the scanner
        const EventScanner = (await import("../model/EventScanner.js")).default;
        
        // Check if already assigned
        const existingAssignment = await EventScanner.findOne({ eventId, scannerId });
        if (existingAssignment) {
            if (existingAssignment.status === 0) {
                existingAssignment.status = 1;
                existingAssignment.assignedAt = new Date();
                await existingAssignment.save();
                logger.info(`Reassigned event ${eventId} to scanner ${scannerId}`, logCtx);
                return res.status(200).json({ success: true, message: "Event reassigned to scanner successfully.", data: existingAssignment });
            }
            return res.status(400).json({ success: false, message: "Event is already assigned to this scanner." });
        }

        const newAssignment = new EventScanner({
            eventId,
            scannerId,
            organizerId: id
        });
        
        await newAssignment.save();

        logger.info(`Successfully assigned event ${eventId} to scanner ${scannerId}`, logCtx);
        return res.status(201).json({
            success: true,
            message: "Event assigned to scanner successfully.",
            data: newAssignment
        });

    } catch (error) {
        logger.error("Failed to assign event to scanner", { ...logCtx, error: error.message });
        if (error.code === 11000) {
            return res.status(400).json({ success: false, message: "Event is already assigned to this scanner." });
        }
        return res.status(500).json({ success: false, message: "Failed to assign event to scanner." });
    }
};

export const updateEventScannerStatus = async (req, res) => {
    const reqId = generateReqId();
    const logCtx = { module: 'ORGANIZATION', operation: 'UPDATE_SCANNER_STATUS', reqId };
    logger.info("Request received to update event scanner status", logCtx);

    try {
        const { id, role } = req.user;
        const assignmentId = req.params.id;
        const { status } = req.body;

        if (role !== "organizer") {
            logger.warn("Unauthorized access attempt: Not an organizer", logCtx);
            return res.status(403).json({ success: false, message: "Unauthorized: Only organizers can access this." });
        }

        if (status !== 1 && status !== 0) {
            return res.status(400).json({ success: false, message: "Invalid status. Must be 1 (active) or 0 (inactive)." });
        }

        const EventScanner = (await import("../model/EventScanner.js")).default;
        const assignment = await EventScanner.findOne({ _id: assignmentId, organizerId: id });

        if (!assignment) {
            logger.warn(`Event scanner assignment not found or access denied. AssignmentId: ${assignmentId}`, logCtx);
            return res.status(404).json({ success: false, message: "Assignment not found or access denied." });
        }

        assignment.status = status;
        await assignment.save();

        logger.info(`Successfully updated status to ${status} for assignment ${assignmentId}`, logCtx);
        return res.status(200).json({
            success: true,
            message: "Scanner status updated successfully.",
            data: assignment
        });

    } catch (error) {
        logger.error("Failed to update event scanner status", { ...logCtx, error: error.message });
        return res.status(500).json({ success: false, message: "Failed to update status." });
    }
};

export const getScannerAssignments = async (req, res) => {
    try {
        const EventScanner = (await import('../model/EventScanner.js')).default;
        const assignments = await EventScanner.find({ scannerId: req.params.id, status: { $in: [1, 0] } }).populate('eventId', 'title');
        res.status(200).json({ success: true, data: assignments });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch assignments.' });
    }
};

export const getEventAssignments = async (req, res) => {
    try {
        const EventScanner = (await import('../model/EventScanner.js')).default;
        let assignments = await EventScanner.find({ eventId: req.params.id, status: { $in: [1, 0] } }).populate('scannerId', 'fullName email mobile _id isDelete');
        assignments = assignments.filter(a => a.scannerId && !a.scannerId.isDelete);
        res.status(200).json({ success: true, data: assignments });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Failed to fetch event assignments.' });
    }
};
