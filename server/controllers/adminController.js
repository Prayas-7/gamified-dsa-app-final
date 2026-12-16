const User = require('../models/User');
const { CURRICULUM } = require('../constants/curriculum');
const { calculateLevel, effectiveStreak } = require('../utils/gameLogic');

// Overview numbers for the admin dashboard
exports.getStats = async (req, res) => {
  try {
    const [totalUsers, totals] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.aggregate([
        { $match: { role: 'student' } },
        {
          $group: {
            _id: null,
            totalXP: { $sum: '$xp' },
            totalCompletions: { $sum: { $size: { $ifNull: ['$completedLevels', []] } } },
          },
        },
      ]),
    ]);

    const totalCompletions = totals[0]?.totalCompletions || 0;
    const possible = totalUsers * CURRICULUM.length;

    res.status(200).json({
      success: true,
      stats: {
        totalUsers,
        totalCompletions,
        totalSystemXP: totals[0]?.totalXP || 0,
        // share of all (student x level) slots that are completed
        averageCompletion: possible ? Math.round((totalCompletions / possible) * 100) : 0,
      },
    });
  } catch (error) {
    console.error('Admin stats error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};

// Users for the management table (password / OTP fields are never selected)
exports.getAllUsers = async (req, res) => {
  try {
    const users = await User.find({ role: 'student' })
      .select('username email xp streak lastActiveDate completedLevels createdAt updatedAt')
      .sort({ xp: -1 })
      .limit(500)
      .lean();
    // level and streak are derived, so a lapsed streak does not show as still running
    res.status(200).json({
      success: true,
      users: users.map((u) => ({
        ...u,
        level: calculateLevel(u.xp),
        streak: effectiveStreak(u.streak, u.lastActiveDate),
      })),
    });
  } catch (error) {
    console.error('Admin users error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
