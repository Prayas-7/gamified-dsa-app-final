// Same rules as server/utils/validators.js, so mistakes are caught before a network call.
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const USERNAME_RE = /^[\p{L}\p{N} ._-]+$/u;

export const validateEmail = (email: string): string | null =>
  EMAIL_RE.test(email.trim()) && email.trim().length <= 254 ? null : 'Enter a valid email address';

export const validateUsername = (username: string): string | null => {
  const u = username.trim();
  if (u.length < 3 || u.length > 30) return 'Username must be 3-30 characters';
  if (!USERNAME_RE.test(u)) return 'Use letters, numbers, spaces, dots, dashes or underscores';
  return null;
};

export const validatePassword = (password: string): string | null =>
  password.length < 8 ? 'Password must be at least 8 characters' : null;

export const validateOtp = (otp: string): string | null => (/^\d{6}$/.test(otp) ? null : 'The code is 6 digits');
