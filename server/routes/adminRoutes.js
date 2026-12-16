const express = require('express');
const router = express.Router();
const { getStats, getAllUsers } = require('../controllers/adminController');
const { getDetailedAnalytics } = require('../controllers/analyticsController');
const { protect } = require('../middleware/authMiddleware');
const { admin } = require('../middleware/adminMiddleware');

// Everything below requires a logged-in ADMIN
router.use(protect, admin);

router.get('/stats', getStats);
router.get('/users', getAllUsers);
router.get('/analytics', getDetailedAnalytics);

module.exports = router;
