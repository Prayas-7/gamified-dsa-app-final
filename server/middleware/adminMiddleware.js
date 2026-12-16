// Must run AFTER `protect`, which attaches req.user
const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') return next();
  res.status(403).json({ success: false, message: 'Access denied: Admin privileges required.' });
};

module.exports = { admin };
