const { test, describe, beforeEach } = require('node:test');
const assert = require('node:assert/strict');
const {
  calculateLevel, nextStreak, effectiveStreak, appendActivity, recentActivity, computeProgress, isSameDay,
} = require('../utils/gameLogic');

const at = (iso) => new Date(iso);

describe('calculateLevel', () => {
  test('follows floor(sqrt(xp/100)) + 1', () => {
    assert.equal(calculateLevel(0), 1);
    assert.equal(calculateLevel(99), 1);
    assert.equal(calculateLevel(100), 2);
    assert.equal(calculateLevel(399), 2);
    assert.equal(calculateLevel(400), 3);
    assert.equal(calculateLevel(900), 4);
    assert.equal(calculateLevel(1600), 5);
  });
  test('never goes below level 1', () => assert.equal(calculateLevel(-50), 1));
});

describe('streaks (UTC day boundaries)', () => {
  beforeEach(() => { process.env.STREAK_TZ_OFFSET_MIN = '0'; });

  test('first activity starts a streak of 1', () => assert.equal(nextStreak(0, null, at('2026-12-05T10:00:00Z')), 1));
  test('same day keeps the streak', () =>
    assert.equal(nextStreak(4, at('2026-12-05T01:00:00Z'), at('2026-12-05T23:00:00Z')), 4));
  test('next day extends the streak', () =>
    assert.equal(nextStreak(4, at('2026-12-04T23:59:00Z'), at('2026-12-05T00:01:00Z')), 5));
  test('a missed day resets to 1', () =>
    assert.equal(nextStreak(9, at('2026-12-02T10:00:00Z'), at('2026-12-05T10:00:00Z')), 1));

  test('displayed streak is 0 once it has been broken', () => {
    const last = at('2026-12-02T10:00:00Z');
    assert.equal(effectiveStreak(9, last, at('2026-12-03T10:00:00Z')), 9); // yesterday: still alive
    assert.equal(effectiveStreak(9, last, at('2026-12-05T10:00:00Z')), 0); // 3 days ago: broken
    assert.equal(effectiveStreak(9, null), 0);
  });
});

describe('streaks use the learner timezone (default Nepal UTC+5:45)', () => {
  beforeEach(() => { delete process.env.STREAK_TZ_OFFSET_MIN; });

  test('same UTC day can be two different days in Nepal', () => {
    const a = at('2026-12-05T18:00:00Z'); // 23:45 on 5 Dec in Nepal
    const b = at('2026-12-05T18:30:00Z'); // 00:15 on 6 Dec in Nepal
    assert.equal(isSameDay(a, b), false);
    assert.equal(nextStreak(3, a, b), 4);
  });
});

describe('activity log', () => {
  beforeEach(() => { process.env.STREAK_TZ_OFFSET_MIN = '0'; });

  test('keeps one entry per day', () => {
    let log = appendActivity([], at('2026-12-05T08:00:00Z'));
    log = appendActivity(log, at('2026-12-05T20:00:00Z'));
    assert.equal(log.length, 1);
    log = appendActivity(log, at('2026-12-06T08:00:00Z'));
    assert.equal(log.length, 2);
  });
  test('drops entries older than 90 days', () => {
    const log = appendActivity([at('2026-01-01T00:00:00Z')], at('2026-12-05T00:00:00Z'));
    assert.equal(log.length, 1);
  });
  test('recentActivity returns the last 7 days, oldest first', () => {
    const now = at('2026-12-05T12:00:00Z'); // a Saturday
    const days = recentActivity([at('2026-12-05T01:00:00Z'), at('2026-12-03T01:00:00Z')], 7, now);
    assert.equal(days.length, 7);
    assert.deepEqual(days.map((d) => d.day), ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']);
    assert.deepEqual(days.map((d) => d.active), [false, false, false, false, true, false, true]); // Thu 3rd and Sat 5th
  });
});

describe('computeProgress', () => {
  const now = at('2026-12-05T10:00:00Z');
  beforeEach(() => { process.env.STREAK_TZ_OFFSET_MIN = '0'; });

  test('story: pays the SERVER-side XP, once', () => {
    const first = computeProgress({ xp: 0, completedLevels: [] }, { levelId: 'arrays' }, now);
    assert.equal(first.xpAwarded, 100);
    assert.equal(first.newlyCompleted, true);
    assert.deepEqual(first.completedLevels, ['arrays']);

    const replay = computeProgress({ xp: 100, completedLevels: ['arrays'] }, { levelId: 'arrays' }, now);
    assert.equal(replay.xpAwarded, 0);
    assert.equal(replay.xp, 100);
  });

  test('story: a locked level is refused', () => {
    const r = computeProgress({ xp: 0, completedLevels: [] }, { levelId: 'bubble-sort' }, now);
    assert.equal(r.status, 403);
  });

  test('ignores any xp the client tries to send', () => {
    const r = computeProgress({ xp: 0, completedLevels: [] }, { levelId: 'arrays', xpEarned: 999999 }, now);
    assert.equal(r.xpAwarded, 100);
  });

  test('aliases map to the canonical level', () => {
    const r = computeProgress({ xp: 0, completedLevels: ['graphs'] }, { levelId: 'graph' }, now);
    assert.equal(r.levelId, 'graphs');
    assert.equal(r.xpAwarded, 0);
  });

  test('rejects unknown levels', () => {
    assert.equal(computeProgress({ xp: 0 }, { levelId: 'hack-the-planet' }, now).status, 400);
    assert.equal(computeProgress({ xp: 0 }, {}, now).status, 400);
  });

  test('practice: flat XP, cooldown, and it never completes a level', () => {
    const a = computeProgress({ xp: 0, completedLevels: [] }, { levelId: 'arrays', mode: 'practice' }, now);
    assert.equal(a.xpAwarded, 50);
    assert.equal(a.practiceAwarded, true);
    assert.deepEqual(a.completedLevels, []);

    const tooSoon = computeProgress(
      { xp: 50, completedLevels: [], lastPracticeAt: at('2026-12-05T09:59:30Z') },
      { levelId: 'arrays', mode: 'practice' }, now);
    assert.equal(tooSoon.xpAwarded, 0);

    const later = computeProgress(
      { xp: 50, completedLevels: [], lastPracticeAt: at('2026-12-05T09:58:00Z') },
      { levelId: 'arrays', mode: 'practice' }, now);
    assert.equal(later.xpAwarded, 50);
  });

  test('reports a level-up only when the level number changes', () => {
    assert.equal(computeProgress({ xp: 0, completedLevels: [] }, { levelId: 'arrays' }, now).leveledUp, true); // 0 -> 100 XP
    assert.equal(computeProgress({ xp: 100, completedLevels: [] }, { levelId: 'arrays' }, now).leveledUp, false); // 100 -> 200
  });
});
