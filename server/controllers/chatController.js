const asyncHandler = require('express-async-handler');
const Conversation = require('../models/Conversation');
const User = require('../models/User');
const { getChatResponse, analyzeEmotions, detectCrisis } = require('../services/aiService');

// @desc  Send a message to the AI
// @route POST /api/chat/message
const sendMessage = asyncHandler(async (req, res) => {
  const { message, conversationId } = req.body;

  if (!message || !message.trim()) {
    res.status(400);
    throw new Error('Message cannot be empty');
  }

  const user = await User.findById(req.user._id);
  const tone = user.preferences.aiTone || 'friendly';

  let conversation;
  if (conversationId) {
    conversation = await Conversation.findOne({ _id: conversationId, userId: req.user._id });
  }

  if (!conversation) {
    conversation = new Conversation({ userId: req.user._id, messages: [] });
  }

  // Crisis detection
  const isCrisis = detectCrisis(message);

  // Add user message
  conversation.messages.push({
    role: 'user',
    content: message,
    emotion: { isCrisis },
  });

  // Get AI response
  const recentMessages = conversation.messages.slice(-20); // last 20 msgs for context
  const aiContent = await getChatResponse(recentMessages, { tone, userName: user.name });

  // Analyze emotion of user message
  const emotionData = await analyzeEmotions(message);

  // Update user message emotion
  const lastUserMsg = conversation.messages[conversation.messages.length - 1];
  lastUserMsg.emotion = {
    dominant: emotionData.dominant,
    score: emotionData.sentimentScore,
    isCrisis: emotionData.isCrisis || isCrisis,
  };

  // Add AI response
  conversation.messages.push({
    role: 'assistant',
    content: aiContent,
    emotion: { dominant: 'supportive', score: 0.8 },
  });

  // Update conversation metadata
  conversation.dominantEmotion = emotionData.dominant;
  await conversation.save();

  // Award XP
  user.wellness.xp += 5;
  user.wellness.totalSessions += 1;
  user.calculateLevel();
  await user.save();

  res.json({
    success: true,
    data: {
      conversationId: conversation._id,
      reply: aiContent,
      emotion: emotionData,
      isCrisis: emotionData.isCrisis || isCrisis,
      userXp: user.wellness.xp,
      userLevel: user.wellness.level,
    },
  });
});

// @desc  Get conversation history
// @route GET /api/chat/history
const getHistory = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10 } = req.query;

  const conversations = await Conversation.find({ userId: req.user._id })
    .sort({ updatedAt: -1 })
    .limit(limit)
    .skip((page - 1) * limit)
    .select('title dominantEmotion updatedAt messages');

  const total = await Conversation.countDocuments({ userId: req.user._id });

  res.json({
    success: true,
    data: conversations,
    pagination: { total, page: Number(page), limit: Number(limit) },
  });
});

// @desc  Get single conversation
// @route GET /api/chat/history/:id
const getConversation = asyncHandler(async (req, res) => {
  const conversation = await Conversation.findOne({
    _id: req.params.id,
    userId: req.user._id,
  });

  if (!conversation) {
    res.status(404);
    throw new Error('Conversation not found');
  }

  res.json({ success: true, data: conversation });
});

// @desc  Delete conversation history
// @route DELETE /api/chat/history
const clearHistory = asyncHandler(async (req, res) => {
  await Conversation.deleteMany({ userId: req.user._id });
  res.json({ success: true, message: 'Conversation history cleared' });
});

module.exports = { sendMessage, getHistory, getConversation, clearHistory };
