import mongoose from 'mongoose';

const counterSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  seq: {
    type: Number,
    default: 0
  }
});

const Counter = mongoose.model('Counter', counterSchema);

/**
 * Atomically increments and gets the next sequence number for a given counter name.
 * Generates formatted invoice number like: INV-2026-000101
 */
export const getNextInvoiceNumber = async () => {
  const currentYear = new Date().getFullYear();
  const counterName = `invoice_${currentYear}`;
  
  const counter = await Counter.findOneAndUpdate(
    { name: counterName },
    { $inc: { seq: 1 } },
    { new: true, upsert: true }
  );

  const paddedSeq = String(counter.seq).padStart(6, '0');
  return `INV-${currentYear}-${paddedSeq}`;
};

export default Counter;
