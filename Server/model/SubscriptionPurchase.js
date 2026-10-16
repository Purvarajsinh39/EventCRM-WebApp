import mongoose from 'mongoose';

const subscriptionPurchaseSchema = new mongoose.Schema({
  organizerId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  additionalEvents: {
    type: Number,
    required: true
  },
  pricePerEvent: {
    type: Number,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  paymentStatus: {
    type: String,
    enum: ['not_required', 'pending', 'paid', 'failed'],
    default: 'not_required'
  },
  paymentProvider: {
    type: String,
    default: null
  },
  paymentId: {
    type: String,
    default: null
  },
  razorpayOrderId: {
    type: String,
    default: null
  },
  razorpaySignature: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

const SubscriptionPurchase = mongoose.model('SubscriptionPurchase', subscriptionPurchaseSchema);
export default SubscriptionPurchase;
