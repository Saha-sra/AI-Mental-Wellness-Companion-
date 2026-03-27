const mongoose = require('mongoose');

const moodLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  date: {
    type: Date,
    default: Date.now,
    index: true,
  },
  score: {
    type: Number,
    required: true,
    min: 1,
    max: 10,
  },
  emotion: {
    type: String,
    enum: ['happy', 'calm', 'sad', 'anxious', 'stressed', 'angry', 'neutral', 'excited', 'tired', 'grateful'],
    required: true,
  },
  emotions: [String], // multiple emotions
  energy: {
    type: Number,
    min: 1,
    max: 5,
    default: 3,
  },
  activities: [
    {
      type: String,
      enum: ['meditation', 'exercise', 'reading', 'sleep', 'socializing', 'work', 'hobbies', 'nature', 'eating', 'other'],
    },
  ],
  notes: { type: String, maxlength: 500 },
  aiInsight: { type: String, default: '' },
  weather: { type: String, default: '' },
  triggers: [String],
}, { timestamps: true });

// Compound index for efficient date-range queries per user
moodLogSchema.index({ userId: 1, date: -1 });

module.exports = mongoose.model('MoodLog', moodLogSchema);
