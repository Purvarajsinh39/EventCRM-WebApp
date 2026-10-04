import mongoose from 'mongoose';

const subscriptionSchema = new mongoose.Schema({
  organizerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    unique: true
  },
  freeEventLimit: {
    type: Number,
    default: 1
  },
  paidEventLimit: {
    type: Number,
    default: 0
  },
  totalEventLimit: {
    type: Number,
    default: 1
  },
  usedEventCount: {
    type: Number,
    default: 0
  },
  remainingEventCount: {
    type: Number,
    default: 1
  },
  status: {
    type: String,
    enum: ['active', 'exhausted'],
    default: 'active'
  }
}, {
  timestamps: true
});

const Subscription = mongoose.model('Subscription', subscriptionSchema);
export default Subscription;
