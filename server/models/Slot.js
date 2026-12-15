const mongoose = require('mongoose');

const slotSchema = new mongoose.Schema(
  {
    resource: { type: String, required: true, trim: true },
    startTime: { type: Date, required: true },
    status: {
      type: String,
      enum: ['available', 'held', 'booked'],
      default: 'available',
      required: true,
    },
    heldBy: { type: String, default: null },
    holdExpiresAt: { type: Date, default: null },
    bookedBy: { type: String, default: null },
  },
  { timestamps: true }
);

module.exports = mongoose.models.Slot || mongoose.model('Slot', slotSchema);
