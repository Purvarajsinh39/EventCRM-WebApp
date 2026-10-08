import mongoose from "mongoose";

const eventScannerSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
      required: true,
    },
    scannerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    assignedAt: {
      type: Date,
      default: Date.now,
    },
    status: {
      type: Number,
      default: 1, // 1 for active, 0 for inactive/unassigned
    },
  },
  {
    timestamps: true,
    collection: "eventscanners",
  }
);

// Prevent duplicate assignments
eventScannerSchema.index({ eventId: 1, scannerId: 1 }, { unique: true });

const EventScanner = mongoose.model("EventScanner", eventScannerSchema);
export default EventScanner;
