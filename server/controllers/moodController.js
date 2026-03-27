const asyncHandler = require('express-async-handler');
const MoodLog = require('../models/MoodLog');
const { analyzeEmotions, predictMood } = require('../services/aiService');

// @desc  Log a mood entry
// @route POST /api/mood
const logMood = asyncHandler(async (req, res) => {
  const { score, emotion, emotions, energy, activities, notes, triggers } = req.body;

  if (!score || !emotion) {
    res.status(400);
    throw new Error('Mood score and emotion are required');
  }

  // Get AI insight for the mood entry
  let aiInsight = '';
  if (notes) {
    const analysis = await analyzeEmotions(notes);
    aiInsight = `Based on your note, I sense you're feeling ${analysis.dominant}. ${
      analysis.sentimentScore < -0.3
        ? 'Remember it\'s okay to have tough days. Be gentle with yourself.'
        : 'Keep nurturing those positive feelings!'
    }`;
  }

  const moodLog = await MoodLog.create({
    userId: req.user._id,
    score,
    emotion,
    emotions: emotions || [emotion],
    energy: energy || 3,
    activities: activities || [],
    notes: notes || '',
    triggers: triggers || [],
    aiInsight,
  });

  res.status(201).json({ success: true, data: moodLog });
});

// @desc  Get mood history
// @route GET /api/mood
const getMoodHistory = asyncHandler(async (req, res) => {
  const { days = 30, limit = 100 } = req.query;

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - Number(days));

  const moodLogs = await MoodLog.find({
    userId: req.user._id,
    date: { $gte: startDate },
  }).sort({ date: -1 }).limit(Number(limit));

  res.json({ success: true, data: moodLogs, count: moodLogs.length });
});

// @desc  Get mood analytics
// @route GET /api/mood/analytics
const getMoodAnalytics = asyncHandler(async (req, res) => {
  const { period = 'week' } = req.query;

  const days = period === 'month' ? 30 : period === 'year' ? 365 : 7;
  const startDate = new Date();
  startDate.setDate(startDate.getDate() - days);

  const moodLogs = await MoodLog.find({
    userId: req.user._id,
    date: { $gte: startDate },
  }).sort({ date: 1 });

  // Aggregated stats
  const totalLogs = moodLogs.length;
  const avgScore = totalLogs > 0
    ? (moodLogs.reduce((sum, m) => sum + m.score, 0) / totalLogs).toFixed(2)
    : 0;

  // Emotion frequency
  const emotionCounts = {};
  moodLogs.forEach(m => {
    emotionCounts[m.emotion] = (emotionCounts[m.emotion] || 0) + 1;
  });

  // Activity correlation
  const activityMoods = {};
  moodLogs.forEach(m => {
    (m.activities || []).forEach(act => {
      if (!activityMoods[act]) activityMoods[act] = { total: 0, count: 0 };
      activityMoods[act].total += m.score;
      activityMoods[act].count += 1;
    });
  });
  const activityCorrelation = Object.entries(activityMoods).map(([activity, data]) => ({
    activity,
    avgMood: (data.total / data.count).toFixed(2),
    count: data.count,
  })).sort((a, b) => b.avgMood - a.avgMood);

  // Heatmap data (date → score)
  const heatmapData = moodLogs.map(m => ({
    date: m.date,
    score: m.score,
    emotion: m.emotion,
  }));

  res.json({
    success: true,
    data: {
      totalLogs,
      avgScore: Number(avgScore),
      emotionCounts,
      activityCorrelation,
      heatmapData,
      trend: moodLogs.map(m => ({
        date: m.date,
        score: m.score,
        emotion: m.emotion,
      })),
    },
  });
});

// @desc  Predict next-day mood
// @route GET /api/mood/predict
const getMoodPrediction = asyncHandler(async (req, res) => {
  const moodHistory = await MoodLog.find({ userId: req.user._id })
    .sort({ date: -1 }).limit(30);

  const prediction = await predictMood(moodHistory);
  res.json({ success: true, data: prediction });
});

// @desc  Delete a mood log
// @route DELETE /api/mood/:id
const deleteMoodLog = asyncHandler(async (req, res) => {
  const log = await MoodLog.findOne({ _id: req.params.id, userId: req.user._id });
  if (!log) {
    res.status(404);
    throw new Error('Mood log not found');
  }
  await log.deleteOne();
  res.json({ success: true, message: 'Mood log deleted' });
});

module.exports = { logMood, getMoodHistory, getMoodAnalytics, getMoodPrediction, deleteMoodLog };
