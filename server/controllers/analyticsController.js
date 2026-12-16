const User = require('../models/User');

exports.getDetailedAnalytics = async (req, res) => {
  try {
    const monthAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const [totalStudents, activeStudents, avgXPResult, levelDist, activityData] = await Promise.all([
      User.countDocuments({ role: 'student' }),
      User.countDocuments({ role: 'student', lastActiveDate: { $gte: monthAgo } }),
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: null, avgXP: { $avg: '$xp' } } },
      ]),
      // How many students are at each level
      User.aggregate([
        { $match: { role: 'student' } },
        { $group: { _id: '$level', count: { $sum: 1 } } },
        { $sort: { _id: 1 } },
      ]),
      User.find({ role: 'student' }).select('username xp').sort({ xp: -1 }).limit(50).lean(),
    ]);

    res.status(200).json({
      success: true,
      totalStudents,
      participationRate: totalStudents ? Math.round((activeStudents / totalStudents) * 100) : 0,
      averageXP: Math.round(avgXPResult[0]?.avgXP || 0),
      levelDistribution: levelDist.map((item) => ({ level: `Lvl ${item._id}`, students: item.count })),
      performanceTrend: activityData.map((u) => ({ name: u.username, xp: u.xp })),
    });
  } catch (error) {
    console.error('Analytics error:', error);
    res.status(500).json({ success: false, message: 'Server error' });
  }
};
