import mongoose from 'mongoose';

const eventSchema = new mongoose.Schema(
  {
    organizerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    eventCode: {
      type: String,
      required: true,
      unique: true,
    },
    title: {
      type: String,
      required: true,
    },
    description: {
      type: String,
      default: '',
    },
    venue: {
      name: { type: String, required: true },
      address: { type: String, required: true },
    },
    category: {
      type: String,
      required: true,
      default: 'General',
    },
    contactInfo: {
      email: { type: String, default: '' },
      phone: { type: String, default: '' },
    },
    startDate: {
      type: Date,
      required: true,
    },
    endDate: {
      type: Date,
      required: true,
    },
    template: {
      type: String,
      default: 'modern',
    },
    bannerUrl: {
      type: String,
      default: null,
    },
    eventQrUrl: {
      type: String,
      default: null,
    },
    bookingOpen: {
      type: Boolean,
      default: false,
    },
    status: {
      type: String,
      enum: ['draft', 'live', 'completed', 'cancelled'],
      default: 'draft',
    },
  },
  {
    timestamps: true,
    collection: 'events',
  }
);

const Event = mongoose.model('Event', eventSchema);
export default Event;
