const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    username: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    // Sensitive fields are excluded from queries unless explicitly requested
    // with .select('+field'), so they can never leak through a normal find().
    password: { type: String, required: true, select: false },

    // --- GAMIFICATION ---
    xp: { type: Number, default: 0, min: 0 },
    level: { type: Number, default: 1 },

    // --- STREAK & ACTIVITY ---
    streak: { type: Number, default: 0 },
    lastActiveDate: { type: Date },
    lastPracticeAt: { type: Date },
    activityLog: [{ type: Date }], // one entry per active day, last 90 days

    // --- PROGRESS --- e.g. ["arrays", "linked-lists"]
    completedLevels: { type: [String], default: [] },

    // --- PASSWORD RESET (OTP is stored hashed) ---
    otp: { type: String, select: false },
    otpExpires: { type: Date, select: false },
    otpAttempts: { type: Number, default: 0, select: false },

    role: { type: String, enum: ['student', 'admin'], default: 'student' },
  },
  { timestamps: true }
);

UserSchema.index({ xp: -1 }); // leaderboard

module.exports = mongoose.model('User', UserSchema);
