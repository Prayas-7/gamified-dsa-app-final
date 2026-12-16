const { test, describe } = require('node:test');
const assert = require('node:assert/strict');
const v = require('../utils/validators');

describe('validators', () => {
  test('normalizeEmail trims and lowercases', () => {
    assert.equal(v.normalizeEmail('  Foo@Example.COM '), 'foo@example.com');
    assert.equal(v.normalizeEmail(undefined), '');
  });
  test('validateEmail', () => {
    assert.equal(v.validateEmail('a@b.co'), null);
    assert.ok(v.validateEmail('nope'));
    assert.ok(v.validateEmail('a@b'));
    assert.ok(v.validateEmail(''));
  });
  test('validateUsername', () => {
    assert.equal(v.validateUsername('Prayas_7'), null);
    assert.ok(v.validateUsername('ab'));
    assert.ok(v.validateUsername('x'.repeat(31)));
    assert.ok(v.validateUsername('<script>'));
    assert.ok(v.validateUsername(42));
  });
  test('validatePassword', () => {
    assert.equal(v.validatePassword('longenough'), null);
    assert.ok(v.validatePassword('short'));
    assert.ok(v.validatePassword('x'.repeat(73)));
  });
  test('validateRegister checks everything, in order', () => {
    const ok = { username: 'prayas', email: 'p@x.com', password: 'password1', confirmPassword: 'password1' };
    assert.equal(v.validateRegister(ok), null);
    assert.equal(v.validateRegister({ ...ok, confirmPassword: 'different1' }), 'Passwords do not match');
    assert.ok(v.validateRegister({ ...ok, email: 'bad' }));
    assert.ok(v.validateRegister(undefined));
  });
  test('validateOtp wants exactly 6 digits', () => {
    assert.equal(v.validateOtp('123456'), null);
    assert.ok(v.validateOtp('12345'));
    assert.ok(v.validateOtp('abcdef'));
    assert.ok(v.validateOtp(123456));
  });
});
