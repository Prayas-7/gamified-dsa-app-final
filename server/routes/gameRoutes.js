const express = require('express');
const router = express.Router();
const { updateProgress, getLeaderboard, getDashboardData } = require('../controllers/gameController');
const { protect } = require('../middleware/authMiddleware');

router.post('/progress', protect, updateProgress);
router.get('/dashboard', protect, getDashboardData);
router.get('/leaderboard', getLeaderboard); // public

module.exports = router;
