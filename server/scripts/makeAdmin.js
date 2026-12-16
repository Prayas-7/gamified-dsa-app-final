// Usage: npm run make-admin -- you@example.com
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

(async () => {
  const email = (process.argv[2] || '').trim().toLowerCase();
  if (!email || !process.env.MONGO_URI) {
    console.error('Usage: npm run make-admin -- <email>   (MONGO_URI must be set in server/.env)');
    process.exit(1);
  }
  await mongoose.connect(process.env.MONGO_URI);
  const { matchedCount } = await User.updateOne({ email }, { $set: { role: 'admin' } })
    .collation({ locale: 'en', strength: 2 });
  console.log(matchedCount ? `${email} is now an admin` : `No account found for ${email}`);
  await mongoose.disconnect();
})().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
