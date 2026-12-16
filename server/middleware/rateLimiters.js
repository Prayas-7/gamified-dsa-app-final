const rateLimit = require('express-rate-limit');

const make = (limit, extra = {}) =>
  rateLimit({
    windowMs: 15 * 60 * 1000,
    limit,
    standardHeaders: 'draft-7',
    legacyHeaders: false,
    message: { message: 'Too many attempts, please try again later.' },
    ...extra,
  });

// Failed logins / signups per IP (successful requests do not count)
const authLimiter = make(20, { skipSuccessfulRequests: true });
// Password-reset codes: sending and guessing are both tightly limited
const otpLimiter = make(5);

module.exports = { authLimiter, otpLimiter };
