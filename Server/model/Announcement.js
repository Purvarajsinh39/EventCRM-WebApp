import mongoose from 'mongoose';

const announcementSchema = new mongoose.Schema({
  eventId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true
  },
  organizerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: true
  },
  message: {
    type: String,
    required: true
  },
  type: {
    type: String,
    default: 'event_update'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high'],
    default: 'medium'
  },
  targetAudience: {
    type: String,
    enum: ['scanners', 'attendees'],
    default: 'scanners'
  },
  recipientType: {
    type: String,
    enum: ['event_scanners', 'specific_scanners', 'all_attendees', 'specific_attendees'],
    required: true
  },
  scannerIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  attendeeIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Ticket'
  }],
  attendeeEmails: [{
    type: String
  }],
  recipientCount: {
    type: Number,
    default: 0
  },
  emailSent: {
    type: Boolean,
    default: false
  },
  sendSms: {
    type: Boolean,
    default: false
  },
  smsStatus: {
    type: String,
    enum: ['not_requested', 'queued', 'partially_queued', 'failed', 'no_valid_recipients'],
    default: 'not_requested'
  },
  smsStats: {
    totalRequested: { type: Number, default: 0 },
    validRecipients: { type: Number, default: 0 },
    acceptedCount: { type: Number, default: 0 },
    failedCount: { type: Number, default: 0 },
    skippedCount: { type: Number, default: 0 }
  },
  smsSentAt: {
    type: Date
  }
}, {
  timestamps: true
});

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;
