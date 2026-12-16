const express = require('express');
const router = express.Router();
const { protect } = require('../middleware/authMiddleware');
const { authLimiter, otpLimiter } = require('../middleware/rateLimiters');
const {
  registerUser,
  loginUser,
  googleLogin,
  forgotPassword,
  resetPassword,
  logoutUser,
  deleteAccount,
  renameUser,
  getMe,
} = require('../controllers/authController');

router.post('/signup', authLimiter, registerUser);
router.post('/login', authLimiter, loginUser);
router.post('/google', authLimiter, googleLogin);

// Sending and guessing reset codes is strictly rate limited
router.post('/forgot-password', otpLimiter, forgotPassword);
router.post('/reset-password', otpLimiter, resetPassword);

router.post('/logout', logoutUser);
router.get('/me', protect, getMe);
router.put('/rename', protect, renameUser);
router.delete('/delete-account', protect, deleteAccount);

module.exports = router;
