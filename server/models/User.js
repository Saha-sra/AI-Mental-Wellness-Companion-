const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Name is required'],
    trim: true,
    maxlength: [50, 'Name cannot exceed 50 characters'],
  },
  email: {
    type: String,
    required: [true, 'Email is required'],
    unique: true,
    lowercase: true,
    match: [/^\S+@\S+\.\S+$/, 'Invalid email address'],
  },
  password: {
    type: String,
    required: [true, 'Password is required'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false,
  },
  avatar: {
    type: String,
    default: '',
  },
  preferences: {
    theme: { type: String, enum: ['dark', 'light'], default: 'dark' },
    aiTone: { type: String, enum: ['calm', 'motivating', 'friendly', 'therapist'], default: 'friendly' },
    notifications: { type: Boolean, default: true },
    language: { type: String, default: 'en' },
  },
  wellness: {
    level: { type: Number, default: 1 },
    xp: { type: Number, default: 0 },
    streak: { type: Number, default: 0 },
    longestStreak: { type: Number, default: 0 },
    lastCheckIn: { type: Date, default: null },
    totalSessions: { type: Number, default: 0 },
  },
  badges: [
    {
      id: String,
      name: String,
      description: String,
      icon: String,
      unlockedAt: Date,
    },
  ],
  mindGarden: {
    stage: { type: Number, default: 0 }, // 0=seed, 1=sprout, 2=bloom, 3=tree, 4=forest
    plants: { type: Number, default: 0 },
    lastGrowth: { type: Date, default: null },
  },
  isActive: { type: Boolean, default: true },
}, { timestamps: true });

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  const salt = await bcrypt.genSalt(12);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password
userSchema.methods.comparePassword = async function (candidatePassword) {
  return await bcrypt.compare(candidatePassword, this.password);
};

// Calculate level from XP
userSchema.methods.calculateLevel = function () {
  const xpPerLevel = 100;
  this.wellness.level = Math.floor(this.wellness.xp / xpPerLevel) + 1;
};

module.exports = mongoose.model('User', userSchema);
