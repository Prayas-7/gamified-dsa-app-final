const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const express = require('express');
const { errorHandler } = require('../middleware/errorMiddleware');
const { admin } = require('../middleware/adminMiddleware');

const listen = async (app) => {
  const server = app.listen(0);
  await new Promise((r) => server.once('listening', r));
  return { server, base: `http://127.0.0.1:${server.address().port}` };
};

describe('errorHandler', () => {
  test('returns a 5xx for thrown errors (not 200)', async () => {
    const app = express();
    app.get('/boom', () => { throw new Error('kaboom'); });
    app.use(errorHandler);
    const { server, base } = await listen(app);
    const orig = console.error; console.error = () => {};
    const res = await fetch(`${base}/boom`);
    console.error = orig;
    server.close();
    assert.equal(res.status, 500);
  });
  test('hides internals in production', async () => {
    process.env.NODE_ENV = 'production';
    const app = express();
    app.get('/boom', () => { throw new Error('db password is hunter2'); });
    app.use(errorHandler);
    const { server, base } = await listen(app);
    const orig = console.error; console.error = () => {};
    const body = await (await fetch(`${base}/boom`)).json();
    console.error = orig;
    server.close();
    process.env.NODE_ENV = 'test';
    assert.equal(body.message, 'Internal server error');
    assert.equal(body.stack, undefined);
  });
});

describe('admin middleware', () => {
  const run = (user) => {
    let status, nexted = false;
    admin({ user }, { status(c) { status = c; return this; }, json() {} }, () => { nexted = true; });
    return { status, nexted };
  };
  test('lets admins through', () => assert.equal(run({ role: 'admin' }).nexted, true));
  test('blocks students and anonymous', () => {
    assert.equal(run({ role: 'student' }).status, 403);
    assert.equal(run(undefined).status, 403);
  });
});

describe('rate limiter (the real one)', () => {
  test('the OTP limiter blocks the 6th request', async () => {
    const { otpLimiter } = require('../middleware/rateLimiters');
    const app = express();
    app.post('/otp', otpLimiter, (req, res) => res.json({ ok: true }));
    const { server, base } = await listen(app);
    const codes = [];
    for (let i = 0; i < 6; i++) codes.push((await fetch(`${base}/otp`, { method: 'POST' })).status);
    server.close();
    assert.deepEqual(codes, [200, 200, 200, 200, 200, 429]);
  });
});
