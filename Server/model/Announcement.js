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
  recipientType: {
    type: String,
    enum: ['event_scanners', 'specific_scanners'],
    required: true
  },
  scannerIds: [{
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  }],
  emailSent: {
    type: Boolean,
    default: false
  }
}, {
  timestamps: true
});

const Announcement = mongoose.model('Announcement', announcementSchema);
export default Announcement;
