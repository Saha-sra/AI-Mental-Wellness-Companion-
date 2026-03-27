const asyncHandler = require('express-async-handler');
const JournalEntry = require('../models/JournalEntry');
const User = require('../models/User');
const { generateJournalInsight, generateDailyPrompt } = require('../services/aiService');

// @desc  Create journal entry
// @route POST /api/journal
const createEntry = asyncHandler(async (req, res) => {
  const { title, content, promptUsed, isVoice, tags } = req.body;

  if (!content || content.trim().length < 10) {
    res.status(400);
    throw new Error('Journal entry must be at least 10 characters');
  }

  // Fetch recent entries for context
  const recentEntries = await JournalEntry.find({ userId: req.user._id })
    .sort({ createdAt: -1 }).limit(3).select('aiSummary content');

  // AI analysis
  let aiData = {};
  try {
    aiData = await generateJournalInsight(content, recentEntries);
  } catch (err) {
    console.error('Journal AI analysis failed:', err.message);
    aiData = { summary: '', insights: [], suggestedActions: [], patterns: [], dominantEmotion: 'neutral', sentimentScore: 0, moodScore: 5 };
  }

  const entry = await JournalEntry.create({
    userId: req.user._id,
    title: title || `Journal — ${new Date().toLocaleDateString()}`,
    content,
    promptUsed: promptUsed || '',
    isVoice: isVoice || false,
    tags: tags || [],
    aiSummary: aiData.summary || '',
    aiInsights: aiData.insights || [],
    suggestedActions: aiData.suggestedActions || [],
    patterns: aiData.patterns || [],
    detectedEmotions: Array.isArray(aiData.emotions) ? aiData.emotions : [],
    dominantEmotion: aiData.dominantEmotion || 'neutral',
    sentimentScore: aiData.sentimentScore || 0,
    moodScore: aiData.moodScore || 5,
    isAnalyzed: true,
  });

  // Award XP
  const user = await User.findById(req.user._id);
  user.wellness.xp += 20;
  user.calculateLevel();
  await user.save();

  res.status(201).json({ success: true, data: entry });
});

// @desc  Get all journal entries
// @route GET /api/journal
const getEntries = asyncHandler(async (req, res) => {
  const { page = 1, limit = 10, search } = req.query;

  const query = { userId: req.user._id };
  if (search) {
    query.$or = [
      { content: { $regex: search, $options: 'i' } },
      { title: { $regex: search, $options: 'i' } },
    ];
  }

  const entries = await JournalEntry.find(query)
    .sort({ createdAt: -1 })
    .limit(Number(limit))
    .skip((Number(page) - 1) * Number(limit))
    .select('-content'); // exclude full content for list view

  const total = await JournalEntry.countDocuments(query);

  res.json({
    success: true,
    data: entries,
    pagination: { total, page: Number(page), limit: Number(limit) },
  });
});

// @desc  Get single journal entry
// @route GET /api/journal/:id
const getEntry = asyncHandler(async (req, res) => {
  const entry = await JournalEntry.findOne({ _id: req.params.id, userId: req.user._id });
  if (!entry) {
    res.status(404);
    throw new Error('Journal entry not found');
  }
  res.json({ success: true, data: entry });
});

// @desc  Update journal entry
// @route PUT /api/journal/:id
const updateEntry = asyncHandler(async (req, res) => {
  const { title, content, tags, isFavorite } = req.body;

  const entry = await JournalEntry.findOne({ _id: req.params.id, userId: req.user._id });
  if (!entry) {
    res.status(404);
    throw new Error('Journal entry not found');
  }

  if (title !== undefined) entry.title = title;
  if (content !== undefined) entry.content = content;
  if (tags !== undefined) entry.tags = tags;
  if (isFavorite !== undefined) entry.isFavorite = isFavorite;

  await entry.save();
  res.json({ success: true, data: entry });
});

// @desc  Delete journal entry
// @route DELETE /api/journal/:id
const deleteEntry = asyncHandler(async (req, res) => {
  const entry = await JournalEntry.findOne({ _id: req.params.id, userId: req.user._id });
  if (!entry) {
    res.status(404);
    throw new Error('Journal entry not found');
  }
  await entry.deleteOne();
  res.json({ success: true, message: 'Entry deleted' });
});

// @desc  Get daily AI prompt
// @route GET /api/journal/prompt
const getDailyPrompt = asyncHandler(async (req, res) => {
  const { mood } = req.query;
  const prompt = await generateDailyPrompt(mood || null);
  res.json({ success: true, data: { prompt } });
});

module.exports = { createEntry, getEntries, getEntry, updateEntry, deleteEntry, getDailyPrompt };
