const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema({
  role: { type: String, enum: ['user', 'assistant', 'system'], required: true },
  content: { type: String, required: true },
  emotion: {
    dominant: { type: String, default: 'neutral' },
    score: { type: Number, default: 0 },
    isCrisis: { type: Boolean, default: false },
  },
  timestamp: { type: Date, default: Date.now },
});

const conversationSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true,
    index: true,
  },
  title: { type: String, default: 'New Conversation' },
  messages: [messageSchema],
  summary: { type: String, default: '' },
  dominantEmotion: { type: String, default: 'neutral' },
  sessionDuration: { type: Number, default: 0 }, // minutes
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Auto-generate title from first user message
conversationSchema.pre('save', function (next) {
  if (this.messages.length > 0 && this.title === 'New Conversation') {
    const firstUserMsg = this.messages.find(m => m.role === 'user');
    if (firstUserMsg) {
      this.title = firstUserMsg.content.substring(0, 40) + (firstUserMsg.content.length > 40 ? '...' : '');
    }
  }
  next();
});

module.exports = mongoose.model('Conversation', conversationSchema);
