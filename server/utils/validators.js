const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[\p{L}\p{N} ._-]+$/u;

const normalizeEmail = (email) => (typeof email === 'string' ? email.trim().toLowerCase() : '');

const validateEmail = (email) => {
  const e = normalizeEmail(email);
  if (!e || e.length > 254 || !EMAIL_RE.test(e)) return 'Please enter a valid email address';
  return null;
};

const validateUsername = (username) => {
  if (typeof username !== 'string') return 'Username is required';
  const u = username.trim();
  if (u.length < 3 || u.length > 30) return 'Username must be 3-30 characters';
  if (!USERNAME_RE.test(u)) return 'Username can only contain letters, numbers, spaces, dots, dashes and underscores';
  return null;
};

// bcrypt only uses the first 72 bytes, so longer passwords add nothing
const validatePassword = (password) => {
  if (typeof password !== 'string' || password.length < 8) return 'Password must be at least 8 characters';
  if (Buffer.byteLength(password) > 72) return 'Password must be at most 72 bytes';
  return null;
};

const validateRegister = ({ username, email, password, confirmPassword } = {}) =>
  validateUsername(username) ||
  validateEmail(email) ||
  validatePassword(password) ||
  (password !== confirmPassword ? 'Passwords do not match' : null);

const validateOtp = (otp) => (typeof otp === 'string' && /^\d{6}$/.test(otp) ? null : 'Code must be 6 digits');

module.exports = {
  normalizeEmail,
  validateEmail,
  validateUsername,
  validatePassword,
  validateRegister,
  validateOtp,
};
