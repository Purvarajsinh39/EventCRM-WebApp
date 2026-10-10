import mongoose from "mongoose";

const scanLogSchema = new mongoose.Schema(
  {
    eventId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Event",
    },
    ticketId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Ticket",
    },
    ticketCode: {
      type: String,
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
    },
    scanStatus: {
      type: String,
      required: true,
    },
    message: {
      type: String,
      required: true,
    },
    scannedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
    collection: "scanlogs",
  }
);

const ScanLog = mongoose.model("ScanLog", scanLogSchema);
export default ScanLog;
