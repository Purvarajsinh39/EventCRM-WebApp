import EventScanner from "../model/EventScanner.js";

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
