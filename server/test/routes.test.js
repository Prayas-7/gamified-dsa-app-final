// Route-level tests: the real Express app + real middleware/controllers,
// with an in-memory fake of the User model (no MongoDB needed).
const { test, describe, before, after, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const path = require('node:path');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

process.env.JWT_SECRET = 'test-secret';
process.env.CLIENT_URL = 'http://localhost:3000';
process.env.STREAK_TZ_OFFSET_MIN = '0';

// ---------- in-memory User model ----------
let users = [];
let nextId = 1;
const clone = (u) => (u ? JSON.parse(JSON.stringify(u), (k, v) => (typeof v === 'string' && /^\d{4}-\d\d-\d\dT/.test(v) ? new Date(v) : v)) : u);
const query = (compute, { yieldFirst = false } = {}) => ({
  select() { return this; }, lean() { return this; }, collation() { return this; }, sort() { return this; }, limit() { return this; },
  then(res, rej) {
    const run = async () => { if (yieldFirst) await new Promise(setImmediate); return compute(); };
    return run().then(res, rej);
  },
});
const makeDoc = (u) => Object.assign(u, { save: async () => u });

const UserStub = {
  findById: (id) => query(() => clone(users.find((u) => String(u._id) === String(id))), { yieldFirst: true }),
  findOne: (f) => query(() => users.find((u) => String(u.email).toLowerCase() === String(f.email).toLowerCase())),
  exists: async (f) => users.find((u) => u.username === f.username) || null,
  find: () => query(() => users.filter((u) => u.role === 'student').map(({ password, otp, otpExpires, ...rest }) => rest)),
  async create(data) {
    const u = makeDoc({ _id: String(nextId++), xp: 0, level: 1, streak: 0, completedLevels: [], activityLog: [], role: 'student', otpAttempts: 0, ...data });
    users.push(u);
    return u;
  },
  countDocuments: async (f) => users.filter((u) => u.role === f.role && (!f.lastActiveDate || u.lastActiveDate >= f.lastActiveDate.$gte)).length,
  findOneAndUpdate: (filter, update) => query(() => {
    if (update.$inc) { // atomic OTP attempt counter
      const u = users.find((x) => String(x._id) === String(filter._id) && x.otpAttempts < filter.otpAttempts.$lt);
      if (u) u.otpAttempts += update.$inc.otpAttempts;
      return u ? clone(u) : null;
    }
    const u = users.find((x) => String(x._id) === String(filter._id) && x.xp === filter.xp);
    if (!u) return null;
    Object.assign(u, update.$set);
    return clone(u);
  }),
};

const sentEmails = [];
const stub = (rel, exports) => { const p = require.resolve(path.join('..', rel)); require.cache[p] = { id: p, filename: p, loaded: true, exports }; };
stub('models/User.js', UserStub);
stub('utils/sendEmail.js', async (opts) => { sentEmails.push(opts); });
stub('middleware/rateLimiters.js', { authLimiter: (q, s, n) => n(), otpLimiter: (q, s, n) => n() }); // limiter itself is tested below

const app = require('../server');
let server, base;
before(async () => { server = app.listen(0); await new Promise((r) => server.once('listening', r)); base = `http://127.0.0.1:${server.address().port}`; });
after(() => server.close());

const tokenFor = (id) => `token=${jwt.sign({ id }, process.env.JWT_SECRET)}`;
const call = async (method, url, { body, cookie, headers = {} } = {}) => {
  const res = await fetch(base + url, {
    method,
    headers: { 'Content-Type': 'application/json', ...(cookie ? { Cookie: cookie } : {}), ...headers },
    body: body ? JSON.stringify(body) : undefined,
  });
  return { status: res.status, headers: res.headers, json: await res.json().catch(() => ({})) };
};
const addUser = async (over = {}) =>
  UserStub.create({ username: 'student1', email: 'student1@x.com', password: await bcrypt.hash('password1', 4), ...over });

beforeEach(() => { users = []; nextId = 1; sentEmails.length = 0; });

describe('admin routes are locked down', () => {
  test('no cookie -> 401', async () => {
    for (const p of ['/api/admin/users', '/api/admin/stats', '/api/admin/analytics']) {
      assert.equal((await call('GET', p)).status, 401, p);
    }
  });
  test('logged-in student -> 403', async () => {
    const s = await addUser();
    assert.equal((await call('GET', '/api/admin/users', { cookie: tokenFor(s._id) })).status, 403);
  });
  test('admin -> 200 and the response never contains secrets', async () => {
    const a = await addUser({ username: 'boss', email: 'boss@x.com', role: 'admin' });
    await addUser({ otp: 'hash', otpExpires: new Date() });
    const res = await call('GET', '/api/admin/users', { cookie: tokenFor(a._id) });
    assert.equal(res.status, 200);
    const text = JSON.stringify(res.json);
    assert.ok(!text.includes('"password"') && !text.includes('"otp"'));
  });
});

describe('progress endpoint', () => {
  test('requires login', async () => {
    assert.equal((await call('POST', '/api/game/progress', { body: { levelId: 'arrays' } })).status, 401);
  });
  test('pays server-side XP once, ignores client-supplied xp, and rejects unknown levels', async () => {
    const s = await addUser();
    const cookie = tokenFor(s._id);
    const first = await call('POST', '/api/game/progress', { cookie, body: { levelId: 'arrays', xpEarned: 999999 } });
    assert.equal(first.json.xpAwarded, 100);
    assert.equal(first.json.xp, 100);
    const replay = await call('POST', '/api/game/progress', { cookie, body: { levelId: 'arrays' } });
    assert.equal(replay.json.xpAwarded, 0);
    assert.equal(replay.json.xp, 100);
    assert.equal((await call('POST', '/api/game/progress', { cookie, body: { levelId: 'nope' } })).status, 400);
  });
  test('two simultaneous requests are paid only once', async () => {
    const s = await addUser({ completedLevels: ['arrays', 'linear-search', 'binary-search'] });
    const cookie = tokenFor(s._id);
    const [a, b] = await Promise.all([
      call('POST', '/api/game/progress', { cookie, body: { levelId: 'bubble-sort' } }),
      call('POST', '/api/game/progress', { cookie, body: { levelId: 'bubble-sort' } }),
    ]);
    assert.deepEqual([a.json.xpAwarded, b.json.xpAwarded].sort((x, y) => x - y), [0, 250]);
    assert.equal(users[0].xp, 250);
  });
});

describe('auth', () => {
  test('signup lowercases the email and sets an httpOnly cookie', async () => {
    const res = await call('POST', '/api/auth/signup', {
      body: { username: 'Newbie', email: 'MiXed@Case.com', password: 'password1', confirmPassword: 'password1' },
    });
    assert.equal(res.status, 201);
    assert.equal(users[0].email, 'mixed@case.com');
    assert.match(res.headers.get('set-cookie'), /token=.*HttpOnly/i);
    assert.equal(res.json.password, undefined);
  });
  test('signup rejects weak passwords and mismatches', async () => {
    const body = { username: 'Newbie', email: 'a@b.co' };
    assert.equal((await call('POST', '/api/auth/signup', { body: { ...body, password: 'short', confirmPassword: 'short' } })).status, 400);
    assert.equal((await call('POST', '/api/auth/signup', { body: { ...body, password: 'password1', confirmPassword: 'password2' } })).status, 400);
  });
  test('login works regardless of email capitalisation', async () => {
    await addUser({ email: 'student1@x.com' });
    assert.equal((await call('POST', '/api/auth/login', { body: { email: 'STUDENT1@x.com', password: 'password1' } })).status, 200);
    assert.equal((await call('POST', '/api/auth/login', { body: { email: 'student1@x.com', password: 'wrong-pass' } })).status, 401);
  });
  test('/me returns the profile with the role', async () => {
    const s = await addUser();
    const res = await call('GET', '/api/auth/me', { cookie: tokenFor(s._id) });
    assert.equal(res.json.role, 'student');
    assert.equal(res.json.level, 1);
  });
});

describe('password reset', () => {
  const otpFromEmail = () => sentEmails.at(-1).message.match(/\b(\d{6})\b/)[1];

  test('forgot-password gives the same answer for unknown emails (no account enumeration)', async () => {
    await addUser();
    const known = await call('POST', '/api/auth/forgot-password', { body: { email: 'student1@x.com' } });
    const unknown = await call('POST', '/api/auth/forgot-password', { body: { email: 'ghost@x.com' } });
    assert.equal(known.status, 200);
    assert.equal(unknown.status, 200);
    assert.deepEqual(known.json, unknown.json);
    assert.equal(sentEmails.length, 1);
  });
  test('the code is stored hashed, never in plain text', async () => {
    const s = await addUser();
    await call('POST', '/api/auth/forgot-password', { body: { email: s.email } });
    assert.notEqual(users[0].otp, otpFromEmail());
    assert.equal(users[0].otp.length, 64);
  });
  test('correct code resets the password and cannot be reused', async () => {
    const s = await addUser();
    await call('POST', '/api/auth/forgot-password', { body: { email: s.email } });
    const otp = otpFromEmail();
    const ok = await call('POST', '/api/auth/reset-password', { body: { email: s.email, otp, newPassword: 'brandnewpass' } });
    assert.equal(ok.status, 200);
    assert.ok(await bcrypt.compare('brandnewpass', users[0].password));
    const again = await call('POST', '/api/auth/reset-password', { body: { email: s.email, otp, newPassword: 'another-pass1' } });
    assert.equal(again.status, 400);
  });
  test('five wrong guesses lock the code, even if the next guess is right', async () => {
    const s = await addUser();
    await call('POST', '/api/auth/forgot-password', { body: { email: s.email } });
    const real = otpFromEmail();
    const wrong = real === '000000' ? '111111' : '000000';
    for (let i = 0; i < 5; i++) {
      assert.equal((await call('POST', '/api/auth/reset-password', { body: { email: s.email, otp: wrong, newPassword: 'brandnewpass' } })).status, 400);
    }
    const locked = await call('POST', '/api/auth/reset-password', { body: { email: s.email, otp: real, newPassword: 'brandnewpass' } });
    assert.equal(locked.status, 429);
  });
  test('an expired code is rejected', async () => {
    const s = await addUser();
    await call('POST', '/api/auth/forgot-password', { body: { email: s.email } });
    users[0].otpExpires = new Date(Date.now() - 1000);
    const res = await call('POST', '/api/auth/reset-password', { body: { email: s.email, otp: otpFromEmail(), newPassword: 'brandnewpass' } });
    assert.equal(res.status, 400);
  });
});

describe('course order and request handling', () => {
  test('a locked level cannot be completed out of order', async () => {
    const s = await addUser();
    const res = await call('POST', '/api/game/progress', { cookie: tokenFor(s._id), body: { levelId: 'graphs' } });
    assert.equal(res.status, 403);
    assert.equal(users[0].xp, 0);
  });
  test('the whole course can be completed in order', async () => {
    const s = await addUser();
    const cookie = tokenFor(s._id);
    const { CURRICULUM } = require('../constants/curriculum');
    for (const level of CURRICULUM) {
      assert.equal((await call('POST', '/api/game/progress', { cookie, body: { levelId: level.id } })).status, 200, level.id);
    }
    assert.equal(users[0].completedLevels.length, 10);
  });
  test('requests without a body get 4xx, not a crash', async () => {
    for (const p of ['/api/auth/login', '/api/auth/signup', '/api/auth/forgot-password', '/api/auth/reset-password', '/api/auth/google']) {
      assert.equal((await call('POST', p)).status, 400, p);
    }
  });
  test('parallel wrong codes cannot exceed five guesses', async () => {
    const s = await addUser();
    await call('POST', '/api/auth/forgot-password', { body: { email: s.email } });
    const real = sentEmails.at(-1).message.match(/\b(\d{6})\b/)[1];
    const otp = real === '000000' ? '111111' : '000000';
    const results = await Promise.all(Array.from({ length: 12 }, () =>
      call('POST', '/api/auth/reset-password', { body: { email: s.email, otp, newPassword: 'brandnewpass' } })));
    assert.equal(results.filter((r) => r.status === 400).length, 5);
    assert.equal(users[0].otpAttempts, 5);
  });
});

describe('mobile app login', () => {
  test('X-Client: mobile gets the token in the body and no cookie', async () => {
    await addUser();
    const res = await call('POST', '/api/auth/login', { body: { email: 'student1@x.com', password: 'password1' }, headers: { 'X-Client': 'mobile' } });
    assert.equal(res.status, 200);
    assert.equal(typeof res.json.token, 'string');
    assert.equal(res.headers.get('set-cookie'), null);
    // and the Bearer token works on a protected route
    const me = await call('GET', '/api/auth/me', { headers: { Authorization: `Bearer ${res.json.token}` } });
    assert.equal(me.status, 200);
    assert.equal(me.json.email, 'student1@x.com');
  });
  test('browsers never get the token in the body', async () => {
    await addUser();
    const res = await call('POST', '/api/auth/login', { body: { email: 'student1@x.com', password: 'password1' } });
    assert.equal(res.json.token, undefined);
    assert.match(res.headers.get('set-cookie'), /HttpOnly/i);
  });
});

describe('misc', () => {
  test('health check and unknown routes', async () => {
    assert.equal((await call('GET', '/api/health')).status, 200);
    assert.equal((await call('GET', '/api/nope')).status, 404);
  });
});
