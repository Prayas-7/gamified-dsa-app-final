const crypto = require('crypto');
const bcrypt = require('bcryptjs');
const { OAuth2Client } = require('google-auth-library');
const User = require('../models/User');
const { canonicalList } = require('../constants/curriculum');
const generateToken = require('../utils/generateToken');
const sendEmail = require('../utils/sendEmail');
const { calculateLevel, effectiveStreak } = require('../utils/gameLogic');
const {
  normalizeEmail,
  validateEmail,
  validateUsername,
  validatePassword,
  validateRegister,
  validateOtp,
} = require('../utils/validators');

const googleClient = new OAuth2Client(process.env.GOOGLE_CLIENT_ID);

const OTP_TTL_MS = 10 * 60 * 1000;
const OTP_MAX_ATTEMPTS = 5;
const GENERIC_RESET_MESSAGE = 'If an account exists for that email, a code has been sent.';

const hashOtp = (otp) => crypto.createHash('sha256').update(otp).digest('hex');

// Case-insensitive lookup so accounts created before emails were lowercased still work
const findByEmail = (email) =>
  User.findOne({ email: normalizeEmail(email) }).collation({ locale: 'en', strength: 2 });

const publicUser = (user) => ({
  _id: user._id,
  username: user.username,
  email: user.email,
  role: user.role,
  xp: user.xp,
  level: calculateLevel(user.xp),
  streak: effectiveStreak(user.streak, user.lastActiveDate),
  completedLevels: canonicalList(user.completedLevels),
});

// Browsers get an httpOnly cookie. The native app cannot rely on a cookie jar, so when it
// identifies itself (X-Client: mobile) it receives the token in the body and stores it in
// secure storage. Browsers never get the token in the body, so page scripts still cannot read it.
const sendTokenResponse = (user, statusCode, res) => {
  const token = generateToken(user._id);

  if (res.req.get('x-client') === 'mobile') {
    return res.status(statusCode).json({ success: true, token, ...publicUser(user) });
  }

  res
    .status(statusCode)
    .cookie('token', token, {
      expires: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      // 'strict' is right when the browser only talks to the Next.js origin (rewrite proxy).
      // For a cross-site deploy set COOKIE_SAMESITE=none (requires HTTPS).
      sameSite: process.env.COOKIE_SAMESITE || 'strict',
    })
    .json({ success: true, ...publicUser(user) });
};

const duplicateKeyMessage = (err) =>
  err.code === 11000 ? 'That username or email is already taken' : null;

/* ================= SIGN UP / LOGIN ================= */
exports.registerUser = async (req, res) => {
  try {
    const invalid = validateRegister(req.body);
    if (invalid) return res.status(400).json({ message: invalid });

    const { username, password } = req.body;
    const email = normalizeEmail(req.body.email);

    if (await findByEmail(email)) {
      return res.status(400).json({ message: 'User already exists' });
    }

    const user = await User.create({
      username: username.trim(),
      email,
      password: await bcrypt.hash(password, 10),
    });
    sendTokenResponse(user, 201, res);
  } catch (error) {
    const dup = duplicateKeyMessage(error);
    if (dup) return res.status(400).json({ message: dup });
    console.error('Register error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (validateEmail(email) || typeof password !== 'string') {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await findByEmail(email).select('+password');
    if (user && (await bcrypt.compare(password, user.password))) {
      return sendTokenResponse(user, 200, res);
    }
    res.status(401).json({ message: 'Invalid email or password' });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/* ================= GOOGLE ================= */
exports.googleLogin = async (req, res) => {
  try {
    const { token } = req.body;
    if (typeof token !== 'string') return res.status(400).json({ message: 'Missing Google token' });

    const ticket = await googleClient.verifyIdToken({
      idToken: token,
      audience: process.env.GOOGLE_CLIENT_ID,
    });
    const { name, email, email_verified: emailVerified } = ticket.getPayload();

    // Never log someone into an existing account on an unverified email address
    if (!email || !emailVerified) {
      return res.status(400).json({ message: 'Google account email is not verified' });
    }

    const existing = await findByEmail(email);
    if (existing) return sendTokenResponse(existing, 200, res);

    let username = (name || email.split('@')[0]).trim().slice(0, 26);
    if (validateUsername(username)) username = `player${crypto.randomInt(1000, 10000)}`;
    if (await User.exists({ username })) {
      username = `${username}${crypto.randomInt(1000, 10000)}`;
    }

    const user = await User.create({
      username,
      email: normalizeEmail(email),
      password: await bcrypt.hash(crypto.randomBytes(16).toString('hex'), 10),
    });
    sendTokenResponse(user, 201, res);
  } catch (error) {
    console.error('Google Auth Error:', error.message);
    res.status(400).json({ message: 'Google authentication failed' });
  }
};

/* ================= PASSWORD RESET ================= */
exports.forgotPassword = async (req, res) => {
  try {
    const invalid = validateEmail(req.body.email);
    if (invalid) return res.status(400).json({ message: invalid });

    const user = await findByEmail(req.body.email);

    if (user) {
      const otp = String(crypto.randomInt(100000, 1000000)); // cryptographically secure
      user.otp = hashOtp(otp);
      user.otpExpires = new Date(Date.now() + OTP_TTL_MS);
      user.otpAttempts = 0;
      await user.save();

      try {
        await sendEmail({
          email: user.email,
          subject: 'Your Gamified DSA password reset code',
          message: `Your verification code is: ${otp}\nIt expires in 10 minutes. If you did not ask for this, ignore this email.`,
        });
      } catch (err) {
        console.error('Reset email failed:', err.message);
      }
    }

    // Same answer whether or not the account exists, so emails cannot be enumerated
    res.status(200).json({ message: GENERIC_RESET_MESSAGE });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;
    const invalid = validateEmail(email) || validateOtp(otp) || validatePassword(newPassword);
    if (invalid) return res.status(400).json({ message: invalid });

    const user = await findByEmail(email).select('+otp +otpExpires +otpAttempts');
    const invalidCode = { message: 'Invalid or expired code' };

    if (!user || !user.otp || !user.otpExpires || user.otpExpires.getTime() < Date.now()) {
      return res.status(400).json(invalidCode);
    }
    // Count the guess atomically BEFORE checking it, so parallel requests cannot get extra guesses
    const counted = await User.findOneAndUpdate(
      { _id: user._id, otpAttempts: { $lt: OTP_MAX_ATTEMPTS } },
      { $inc: { otpAttempts: 1 } },
      { new: true }
    );
    if (!counted) {
      return res.status(429).json({ message: 'Too many wrong codes. Request a new code.' });
    }

    const given = Buffer.from(hashOtp(otp));
    const stored = Buffer.from(user.otp);
    if (given.length !== stored.length || !crypto.timingSafeEqual(given, stored)) {
      return res.status(400).json(invalidCode);
    }

    user.password = await bcrypt.hash(newPassword, 10);
    user.otp = undefined;
    user.otpExpires = undefined;
    user.otpAttempts = 0;
    await user.save();

    res.status(200).json({ message: 'Password reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

/* ================= ACCOUNT ================= */
exports.getMe = (req, res) => {
  res.status(200).json({ success: true, ...publicUser(req.user) });
};

exports.logoutUser = (req, res) => {
  res.cookie('token', '', {
    httpOnly: true,
    expires: new Date(0),
    secure: process.env.NODE_ENV === 'production',
    sameSite: process.env.COOKIE_SAMESITE || 'strict',
  });
  res.status(200).json({ message: 'Logged out successfully' });
};

exports.renameUser = async (req, res) => {
  try {
    const invalid = validateUsername(req.body.newUsername);
    if (invalid) return res.status(400).json({ message: invalid });

    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    user.username = req.body.newUsername.trim();
    await user.save();
    res.status(200).json({ success: true, username: user.username });
  } catch (error) {
    if (error.code === 11000) return res.status(409).json({ message: 'That username is taken' });
    console.error('Rename error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

exports.deleteAccount = async (req, res) => {
  try {
    const user = await User.findByIdAndDelete(req.user._id);
    if (!user) return res.status(404).json({ message: 'User not found' });

    res.cookie('token', '', { httpOnly: true, expires: new Date(0) });
    res.status(200).json({ success: true, message: 'Account deleted' });
  } catch (error) {
    console.error('Delete account error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};
