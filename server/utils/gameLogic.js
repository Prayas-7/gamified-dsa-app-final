const {
  XP_BY_LEVEL,
  PRACTICE_XP,
  PRACTICE_COOLDOWN_MS,
  canonicalLevelId,
  isUnlocked,
} = require('../constants/curriculum');

const DAY_MS = 24 * 60 * 60 * 1000;
const ACTIVITY_LOG_DAYS = 90;

/**
 * Streaks are counted in the learners' local calendar day, not the server's
 * (Render runs in UTC). Default is Nepal time (UTC+5:45); override with
 * STREAK_TZ_OFFSET_MIN.
 */
const tzOffsetMs = () => {
  const minutes = Number(process.env.STREAK_TZ_OFFSET_MIN);
  return (Number.isFinite(minutes) && process.env.STREAK_TZ_OFFSET_MIN !== undefined ? minutes : 345) * 60 * 1000;
};

const dayIndex = (date) => Math.floor((new Date(date).getTime() + tzOffsetMs()) / DAY_MS);
const isSameDay = (a, b) => dayIndex(a) === dayIndex(b);

/** level L starts at 100 * (L - 1)^2 XP */
const calculateLevel = (xp) => Math.floor(Math.sqrt(Math.max(0, xp) / 100)) + 1;

/** Streak after being active at `now`. */
function nextStreak(currentStreak, lastActive, now = new Date()) {
  if (!lastActive) return 1;
  const diff = dayIndex(now) - dayIndex(lastActive);
  if (diff <= 0) return Math.max(1, currentStreak || 0);
  if (diff === 1) return (currentStreak || 0) + 1;
  return 1;
}

/** Streak to DISPLAY: a streak that was not continued yesterday or today is broken. */
function effectiveStreak(streak, lastActive, now = new Date()) {
  if (!lastActive) return 0;
  const diff = dayIndex(now) - dayIndex(lastActive);
  return diff <= 1 ? streak || 0 : 0;
}

/** One entry per active day, newest last, capped to the last 90 days. */
function appendActivity(log = [], now = new Date()) {
  const cutoff = dayIndex(now) - ACTIVITY_LOG_DAYS;
  const kept = log.filter((d) => dayIndex(d) > cutoff);
  const last = kept[kept.length - 1];
  if (!last || !isSameDay(last, now)) kept.push(now);
  return kept;
}

/** Last `n` days (oldest first) as { day: 'Mon', active: true } */
function recentActivity(log = [], n = 7, now = new Date()) {
  const active = new Set(log.map((d) => dayIndex(d)));
  const today = dayIndex(now);
  const out = [];
  for (let i = n - 1; i >= 0; i--) {
    const idx = today - i;
    const label = new Date(idx * DAY_MS).toLocaleDateString('en-US', { weekday: 'short', timeZone: 'UTC' });
    out.push({ day: label, active: active.has(idx) });
  }
  return out;
}

/**
 * Decide what a "level finished" request is worth. Pure function: the server
 * decides the XP, the client only says WHICH level and in WHICH mode.
 *   story    -> XP once, the first time the level is completed
 *   practice -> flat XP, at most once per cooldown, never completes a level
 */
function computeProgress(user, { levelId, mode } = {}, now = new Date()) {
  const id = canonicalLevelId(levelId);
  if (!id) return { error: 'Unknown level', status: 400 };

  const practice = mode === 'practice';
  const completed = (user.completedLevels || []).map((l) => canonicalLevelId(l) || l);

  let xpAwarded = 0;
  let newlyCompleted = false;
  let practiceAwarded = false;

  if (practice) {
    const last = user.lastPracticeAt ? new Date(user.lastPracticeAt).getTime() : 0;
    if (now.getTime() - last >= PRACTICE_COOLDOWN_MS) {
      xpAwarded = PRACTICE_XP;
      practiceAwarded = true;
    }
  } else if (!completed.includes(id)) {
    // same rule the skill tree shows, enforced here so it cannot be skipped
    if (!isUnlocked(id, completed)) return { error: 'Finish the previous topic first', status: 403 };
    xpAwarded = XP_BY_LEVEL[id];
    newlyCompleted = true;
  }

  const xp = (user.xp || 0) + xpAwarded;
  const completedLevels = newlyCompleted ? [...completed, id] : completed;

  return {
    levelId: id,
    xpAwarded,
    newlyCompleted,
    practiceAwarded,
    xp,
    level: calculateLevel(xp),
    leveledUp: calculateLevel(xp) > calculateLevel(user.xp || 0),
    streak: nextStreak(user.streak, user.lastActiveDate, now),
    activityLog: appendActivity(user.activityLog || [], now),
    completedLevels,
  };
}

module.exports = {
  calculateLevel,
  isSameDay,
  nextStreak,
  effectiveStreak,
  appendActivity,
  recentActivity,
  computeProgress,
};
