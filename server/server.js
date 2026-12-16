require('dotenv').config();
const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const cookieParser = require('cookie-parser');
const connectDB = require('./config/db');
const { errorHandler, notFound } = require('./middleware/errorMiddleware');

const authRoutes = require('./routes/authRoutes');
const gameRoutes = require('./routes/gameRoutes');
const adminRoutes = require('./routes/adminRoutes');

const REQUIRED_ENV = ['MONGO_URI', 'JWT_SECRET', 'CLIENT_URL'];

const app = express();

// Number of proxies in front of the API, so rate limits see the real client IP.
// 1 = Render only. Use 2 if requests also pass through the Next.js host (e.g. Vercel).
app.set('trust proxy', Number(process.env.TRUST_PROXY_HOPS) || 1);
app.use(helmet());
app.use(
  cors({
    origin: (process.env.CLIENT_URL || '').split(',').map((s) => s.trim()).filter(Boolean),
    credentials: true,
  })
);
app.use(express.json({ limit: '10kb' }));
app.use(cookieParser());
// Express 5 leaves req.body undefined without a JSON body; handlers expect an object
app.use((req, res, next) => {
  req.body = req.body || {};
  next();
});

app.get('/api/health', (req, res) => res.status(200).json({ status: 'ok' }));
app.use('/api/auth', authRoutes);
app.use('/api/game', gameRoutes);
app.use('/api/admin', adminRoutes);

app.use(notFound);
app.use(errorHandler); // must be last

// Only start listening when run directly (`node server.js`), so tests can import `app`
if (require.main === module) {
  const missing = REQUIRED_ENV.filter((name) => !process.env[name]);
  if (missing.length) {
    console.error(`Missing required environment variables: ${missing.join(', ')}`);
    process.exit(1);
  }
  connectDB();
  const PORT = process.env.PORT || 5000;
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

module.exports = app;
