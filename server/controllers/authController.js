const asyncHandler = require('express-async-handler');
const User = require('../models/User');
const { generateToken } = require('../middleware/auth');

// @desc  Register new user
// @route POST /api/auth/register
const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  if (!name || !email || !password) {
    res.status(400);
    throw new Error('Please provide name, email, and password');
  }

  const userExists = await User.findOne({ email });
  if (userExists) {
    res.status(409);
    throw new Error('An account with this email already exists');
  }

  const user = await User.create({ name, email, password });

  res.status(201).json({
    success: true,
    message: 'Account created successfully',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      preferences: user.preferences,
      wellness: user.wellness,
      badges: user.badges,
      mindGarden: user.mindGarden,
      token: generateToken(user._id),
    },
  });
});

// @desc  Login user
// @route POST /api/auth/login
const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    res.status(400);
    throw new Error('Please provide email and password');
  }

  const user = await User.findOne({ email }).select('+password');
  if (!user || !(await user.comparePassword(password))) {
    res.status(401);
    throw new Error('Invalid email or password');
  }

  // Update streak
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  if (user.wellness.lastCheckIn) {
    const lastCheck = new Date(user.wellness.lastCheckIn);
    lastCheck.setHours(0, 0, 0, 0);
    const diffDays = Math.floor((today - lastCheck) / (1000 * 60 * 60 * 24));
    if (diffDays === 1) {
      user.wellness.streak += 1;
      if (user.wellness.streak > user.wellness.longestStreak) {
        user.wellness.longestStreak = user.wellness.streak;
      }
    } else if (diffDays > 1) {
      user.wellness.streak = 1;
    }
  } else {
    user.wellness.streak = 1;
  }
  user.wellness.lastCheckIn = new Date();
  await user.save();

  res.json({
    success: true,
    message: 'Login successful',
    data: {
      _id: user._id,
      name: user.name,
      email: user.email,
      preferences: user.preferences,
      wellness: user.wellness,
      badges: user.badges,
      mindGarden: user.mindGarden,
      token: generateToken(user._id),
    },
  });
});

// @desc  Get current user
// @route GET /api/auth/me
const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user._id);
  res.json({ success: true, data: user });
});

// @desc  Update preferences
// @route PUT /api/auth/preferences
const updatePreferences = asyncHandler(async (req, res) => {
  const { theme, aiTone, notifications } = req.body;

  const user = await User.findById(req.user._id);
  if (theme) user.preferences.theme = theme;
  if (aiTone) user.preferences.aiTone = aiTone;
  if (notifications !== undefined) user.preferences.notifications = notifications;

  await user.save();
  res.json({ success: true, data: user.preferences });
});

module.exports = { register, login, getMe, updatePreferences };
