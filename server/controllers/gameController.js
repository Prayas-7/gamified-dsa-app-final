const User = require('../models/User');
const { CURRICULUM, canonicalList } = require('../constants/curriculum');
const { calculateLevel, effectiveStreak, recentActivity, computeProgress } = require('../utils/gameLogic');

// 1. DASHBOARD
exports.getDashboardData = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).lean();
    if (!user) return res.status(404).json({ message: 'User not found' });

    const completed = canonicalList(user.completedLevels);
    const next = CURRICULUM.find((l) => !completed.includes(l.id));

    res.status(200).json({
      username: user.username,
      xp: user.xp,
      level: calculateLevel(user.xp),
      streak: effectiveStreak(user.streak, user.lastActiveDate),
      completedLevels: completed,
      nextTopic: next ? next.id : 'course-completed',
      activityGraph: recentActivity(user.activityLog),
    });
  } catch (error) {
    console.error('Dashboard error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 2. LEVEL FINISHED
// The client only says WHICH level and in WHICH mode ("story" | "practice").
// The server decides the XP, so it cannot be inflated from the browser, and
// replaying a level never pays twice. A compare-and-swap on `xp` keeps two
// simultaneous requests (double click, two tabs) from both being paid.
exports.updateProgress = async (req, res) => {
  try {
    const { levelId, mode } = req.body;
    const now = new Date();

    for (let attempt = 0; attempt < 3; attempt++) {
      const user = await User.findById(req.user._id).lean();
      if (!user) return res.status(404).json({ message: 'User not found' });

      const result = computeProgress(user, { levelId, mode }, now);
      if (result.error) return res.status(result.status).json({ message: result.error });

      const set = {
        xp: result.xp,
        level: result.level,
        streak: result.streak,
        lastActiveDate: now,
        activityLog: result.activityLog,
        completedLevels: result.completedLevels,
      };
      if (result.practiceAwarded) set.lastPracticeAt = now;

      const updated = await User.findOneAndUpdate(
        { _id: user._id, xp: user.xp },
        { $set: set },
        { new: true }
      ).lean();

      if (!updated) continue; // someone else changed this user first: re-read and recompute

      return res.status(200).json({
        success: true,
        xpAwarded: result.xpAwarded,
        leveledUp: result.leveledUp,
        xp: updated.xp,
        level: updated.level,
        streak: updated.streak,
        completedLevels: updated.completedLevels,
      });
    }

    res.status(409).json({ message: 'Progress is being updated, please try again' });
  } catch (error) {
    console.error('Update progress error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};

// 3. LEADERBOARD
exports.getLeaderboard = async (req, res) => {
  try {
    const users = await User.find({ role: 'student' })
      .select('username xp')
      .sort({ xp: -1, createdAt: 1 })
      .limit(10)
      .lean();

    res.status(200).json(users);
  } catch (error) {
    console.error('Leaderboard error:', error);
    res.status(500).json({ message: 'Server Error' });
  }
};
