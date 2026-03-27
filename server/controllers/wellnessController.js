const asyncHandler = require('express-async-handler');
const MoodLog = require('../models/MoodLog');
const HabitLog = require('../models/HabitLog');
const User = require('../models/User');
const { getWellnessRecommendations } = require('../services/aiService');

// @desc  Get personalized wellness recommendations
// @route GET /api/wellness/recommendations
const getRecommendations = asyncHandler(async (req, res) => {
  const moodHistory = await MoodLog.find({ userId: req.user._id })
    .sort({ date: -1 }).limit(14);
  const habitHistory = await HabitLog.find({ userId: req.user._id })
    .sort({ date: -1 }).limit(30);

  let recommendations;
  try {
    recommendations = await getWellnessRecommendations(moodHistory, habitHistory);
  } catch {
    // Fallback static recommendations
    recommendations = [
      { id: '1', title: 'Morning Meditation', description: 'Start your day with 5 minutes of mindfulness', duration: '5 min', category: 'mindfulness', urgency: 'high', emoji: '🧘' },
      { id: '2', title: 'Take a Walk', description: 'Fresh air and movement boosts serotonin', duration: '15 min', category: 'physical', urgency: 'medium', emoji: '🚶' },
      { id: '3', title: 'Gratitude Journal', description: 'Write 3 things you\'re grateful for today', duration: '5 min', category: 'cognitive', urgency: 'medium', emoji: '🙏' },
      { id: '4', title: 'Deep Breathing', description: '4-7-8 breathing technique for instant calm', duration: '5 min', category: 'mindfulness', urgency: 'high', emoji: '🌬️' },
      { id: '5', title: 'Call a Friend', description: 'Social connection is vital for mental health', duration: '15 min', category: 'social', urgency: 'low', emoji: '📞' },
    ];
  }

  res.json({ success: true, data: recommendations });
});

// @desc  Get mind garden state
// @route GET /api/wellness/garden
const getMindGarden = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  const habitLogs = await HabitLog.find({ userId: req.user._id, completed: true })
    .sort({ date: -1 }).limit(30);

  const stageNames = ['Seed', 'Sprout', 'Sapling', 'Blooming Tree', 'Enchanted Forest'];
  const stageDescriptions = [
    'Your journey begins. Plant the seed of mindfulness.',
    'You\'ve taken your first steps. A tiny sprout is emerging.',
    'Growing strong! Keep nurturing your wellness habits.',
    'Your garden is beautiful! You\'re thriving with consistency.',
    'A magnificent forest of wellness! You\'re an inspiration.',
  ];

  res.json({
    success: true,
    data: {
      stage: user.mindGarden.stage,
      stageName: stageNames[user.mindGarden.stage],
      stageDescription: stageDescriptions[user.mindGarden.stage],
      plants: user.mindGarden.plants,
      lastGrowth: user.mindGarden.lastGrowth,
      streak: user.wellness.streak,
      nextStageAt: (user.mindGarden.stage + 1) * 7,
      recentHabits: habitLogs.slice(0, 7).map(h => h.habit),
    },
  });
});

// @desc  Get user badges and gamification state
// @route GET /api/wellness/badges
const getBadges = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);

  const allBadges = [
    { id: 'first-habit', name: 'First Step', description: 'Completed your first habit', icon: '🌱' },
    { id: 'first-chat', name: 'Open Heart', description: 'Had your first AI conversation', icon: '💬' },
    { id: 'first-journal', name: 'Story Teller', description: 'Wrote your first journal entry', icon: '📖' },
    { id: 'streak-7', name: 'Week Warrior', description: '7-day wellness streak', icon: '🔥' },
    { id: 'streak-30', name: 'Monthly Master', description: '30-day wellness streak', icon: '💎' },
    { id: 'meditation-10', name: 'Inner Peace', description: 'Meditated 10 times', icon: '🧘' },
    { id: 'exercise-20', name: 'Body Builder', description: 'Exercised 20 times', icon: '💪' },
    { id: 'level-5', name: 'Rising Star', description: 'Reached Level 5', icon: '⭐' },
    { id: 'level-10', name: 'Wellness Champion', description: 'Reached Level 10', icon: '🏆' },
    { id: 'garden-bloom', name: 'Garden Keeper', description: 'Grew your Mind Garden to bloom', icon: '🌸' },
  ];

  const userBadgeIds = user.badges.map(b => b.id);
  const badgesWithStatus = allBadges.map(b => ({
    ...b,
    unlocked: userBadgeIds.includes(b.id),
    unlockedAt: user.badges.find(ub => ub.id === b.id)?.unlockedAt || null,
  }));

  res.json({
    success: true,
    data: {
      badges: badgesWithStatus,
      level: user.wellness.level,
      xp: user.wellness.xp,
      xpToNextLevel: (user.wellness.level * 100) - user.wellness.xp,
      streak: user.wellness.streak,
      longestStreak: user.wellness.longestStreak,
      totalSessions: user.wellness.totalSessions,
    },
  });
});

module.exports = { getRecommendations, getMindGarden, getBadges };
