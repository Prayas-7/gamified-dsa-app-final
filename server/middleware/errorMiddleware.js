const notFound = (req, res) => {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
};

// Express passes thrown errors here. res.statusCode is 200 unless a handler
// already set an error code, so never trust it blindly.
const errorHandler = (err, req, res, next) => { // eslint-disable-line no-unused-vars
  const statusCode = err.status || err.statusCode || (res.statusCode >= 400 ? res.statusCode : 500);
  const isProd = process.env.NODE_ENV === 'production';

  if (statusCode >= 500) console.error(err);

  res.status(statusCode).json({
    message: statusCode >= 500 && isProd ? 'Internal server error' : err.message,
    stack: isProd ? undefined : err.stack,
  });
};

module.exports = { errorHandler, notFound };
