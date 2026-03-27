const asyncHandler = require('express-async-handler');
const HabitLog = require('../models/HabitLog');
const MoodLog = require('../models/MoodLog');
const User = require('../models/User');

const BADGE_DEFINITIONS = [
  { id: 'first-habit', name: 'First Step', description: 'Completed your first habit', icon: '🌱', threshold: 1 },
  { id: 'streak-7', name: 'Week Warrior', description: '7-day streak achieved', icon: '🔥', threshold: 7 },
  { id: 'streak-30', name: 'Monthly Master', description: '30-day streak achieved', icon: '💎', threshold: 30 },
  { id: 'meditation-10', name: 'Inner Peace', description: 'Meditated 10 times', icon: '🧘', threshold: 10 },
  { id: 'journal-5', name: 'Story Teller', description: 'Journaled 5 times', icon: '📖', threshold: 5 },
  { id: 'exercise-20', name: 'Body Builder', description: 'Exercised 20 times', icon: '💪', threshold: 20 },
];

// @desc  Log habit completion
// @route POST /api/habits
const logHabit = asyncHandler(async (req, res) => {
  const { habit, customName, category, completed, duration, notes } = req.body;

  if (!habit) {
    res.status(400);
    throw new Error('Habit name is required');
  }

  // Calculate streak for this habit
  const lastLog = await HabitLog.findOne({
    userId: req.user._id,
    habit,
    completed: true,
  }).sort({ date: -1 });

  let streak = 1;
  if (lastLog) {
    const yesterday = new Date();
    yesterday.setDate(yesterday.getDate() - 1);
    yesterday.setHours(0, 0, 0, 0);

    const lastDate = new Date(lastLog.date);
    lastDate.setHours(0, 0, 0, 0);

    if (lastDate.getTime() === yesterday.getTime()) {
      streak = (lastLog.streak || 0) + 1;
    }
  }

  const xpEarned = completed ? (10 + Math.min(streak * 2, 30)) : 0;

  const habitLog = await HabitLog.create({
    userId: req.user._id,
    habit,
    customName: customName || '',
    category: category || 'lifestyle',
    completed: completed !== undefined ? completed : true,
    duration: duration || 0,
    notes: notes || '',
    streak,
    xpEarned,
  });

  // Award XP and check badges
  const user = await User.findById(req.user._id);
  if (completed) {
    user.wellness.xp += xpEarned;
    user.calculateLevel();

    // Check and award new badges
    const newBadges = [];
    const totalCompleted = await HabitLog.countDocuments({ userId: req.user._id, completed: true });

    for (const badge of BADGE_DEFINITIONS) {
      const alreadyHas = user.badges.some(b => b.id === badge.id);
      if (!alreadyHas) {
        if (badge.id === 'first-habit' && totalCompleted >= 1) newBadges.push(badge);
        if (badge.id === 'streak-7' && streak >= 7) newBadges.push(badge);
        if (badge.id === 'streak-30' && streak >= 30) newBadges.push(badge);
      }
    }

    for (const badge of newBadges) {
      user.badges.push({ ...badge, unlockedAt: new Date() });
    }

    // Update mind garden
    if (user.wellness.streak >= 3 && user.mindGarden.stage < 4) {
      const newStage = Math.min(Math.floor(user.wellness.streak / 7), 4);
      if (newStage > user.mindGarden.stage) {
        user.mindGarden.stage = newStage;
        user.mindGarden.plants += 1;
        user.mindGarden.lastGrowth = new Date();
      }
    }

    await user.save();
  }

  res.status(201).json({
    success: true,
    data: habitLog,
    xpEarned,
    newBadges: user.badges.slice(-3),
    userLevel: user.wellness.level,
    gardenStage: user.mindGarden.stage,
  });
});

// @desc  Get habit history + streaks
// @route GET /api/habits
const getHabits = asyncHandler(async (req, res) => {
  const { days = 30 } = req.query;

  const startDate = new Date();
  startDate.setDate(startDate.getDate() - Number(days));

  const habitLogs = await HabitLog.find({
    userId: req.user._id,
    date: { $gte: startDate },
  }).sort({ date: -1 });

  // Group by habit for streaks summary
  const habitSummary = {};
  habitLogs.forEach(log => {
    if (!habitSummary[log.habit]) {
      habitSummary[log.habit] = { habit: log.habit, category: log.category, currentStreak: 0, totalCompleted: 0, logs: [] };
    }
    if (log.completed) habitSummary[log.habit].totalCompleted += 1;
    habitSummary[log.habit].currentStreak = log.streak;
    habitSummary[log.habit].logs.push({ date: log.date, completed: log.completed });
  });

  res.json({
    success: true,
    data: habitLogs,
    summary: Object.values(habitSummary),
  });
});

// @desc  Get today's habits status
// @route GET /api/habits/today
const getTodayHabits = asyncHandler(async (req, res) => {
  const startOfDay = new Date();
  startOfDay.setHours(0, 0, 0, 0);
  const endOfDay = new Date();
  endOfDay.setHours(23, 59, 59, 999);

  const todayLogs = await HabitLog.find({
    userId: req.user._id,
    date: { $gte: startOfDay, $lte: endOfDay },
  });

  res.json({ success: true, data: todayLogs });
});

module.exports = { logHabit, getHabits, getTodayHabits };
