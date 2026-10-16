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
  }
}, {
  timestamps: true
});

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;
