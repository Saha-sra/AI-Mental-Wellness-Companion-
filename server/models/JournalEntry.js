const mongoose = require('mongoose');

const journalEntrySchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: { type: String, default: '' },
  content: {
    type: String,
    required: [true, 'Journal content is required'],
    maxlength: [10000, 'Entry cannot exceed 10000 characters'],
  },
  promptUsed: { type: String, default: '' },
  isVoice: { type: Boolean, default: false },
  // AI-generated fields
  aiSummary: { type: String, default: '' },
  aiInsights: [String],
  suggestedActions: [String],
  detectedEmotions: [
    {
      emotion: String,
      confidence: Number,
    },
  ],
  dominantEmotion: { type: String, default: 'neutral' },
  sentimentScore: { type: Number, default: 0 }, // -1 to 1
  patterns: [String], // detected negative patterns
  moodScore: { type: Number, min: 1, max: 10, default: 5 },
  tags: [String],
  wordCount: { type: Number, default: 0 },
  isFavorite: { type: Boolean, default: false },
  isAnalyzed: { type: Boolean, default: false },
}, { timestamps: true });

journalEntrySchema.index({ userId: 1, createdAt: -1 });

// Auto-set wordCount
journalEntrySchema.pre('save', function (next) {
  if (this.content) {
    this.wordCount = this.content.trim().split(/\s+/).filter(Boolean).length;
  }
  next();
});

module.exports = mongoose.model('JournalEntry', journalEntrySchema);
