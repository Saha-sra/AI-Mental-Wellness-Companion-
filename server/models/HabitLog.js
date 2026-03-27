const mongoose = require('mongoose');

const habitLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  habit: {
    type: String,
    required: true,
    enum: [
      'meditation', 'exercise', 'deep-breathing', 'journaling',
      'gratitude', 'reading', 'hydration', 'sleep-8h', 'no-phone-morning',
      'nature-walk', 'social-connection', 'healthy-eating', 'stretching', 'custom'
    ],
  },
  customName: { type: String, default: '' },
  category: {
    type: String,
    enum: ['mindfulness', 'physical', 'social', 'cognitive', 'lifestyle'],
    default: 'lifestyle',
  },
  date: {
    type: Date,
    default: Date.now,
  },
  completed: { type: Boolean, default: false },
  duration: { type: Number, default: 0 }, // minutes
  notes: { type: String, maxlength: 200 },
  streak: { type: Number, default: 0 },
  xpEarned: { type: Number, default: 10 },
}, { timestamps: true });

habitLogSchema.index({ userId: 1, date: -1 });
habitLogSchema.index({ userId: 1, habit: 1, date: -1 });

module.exports = mongoose.model('HabitLog', habitLogSchema);
