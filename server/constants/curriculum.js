/**
 * Single source of truth for the course on the server.
 * Order = order on the skill tree. XP values must match the `xpReward`
 * of each level file in client/src/lib/levels (a test checks this).
 */
const CURRICULUM = [
  { id: 'arrays', xp: 100 },
  { id: 'linear-search', xp: 150 },
  { id: 'binary-search', xp: 200 },
  { id: 'bubble-sort', xp: 250 },
  { id: 'selection-sort', xp: 250 },
  { id: 'linked-lists', xp: 150 },
  { id: 'stacks', xp: 200 },
  { id: 'hash-tables', xp: 300 },
  { id: 'trees', xp: 150 },
  { id: 'graphs', xp: 150 },
];

// The client accepts a few alternative URLs for the same level.
const ALIASES = { 'stacks-queues': 'stacks', graph: 'graphs' };

const XP_BY_LEVEL = Object.fromEntries(CURRICULUM.map((l) => [l.id, l.xp]));

const PRACTICE_XP = 50;
const PRACTICE_COOLDOWN_MS = 60 * 1000;

/** Returns the canonical level id, or null if the id is not part of the course. */
function canonicalLevelId(id) {
  if (typeof id !== 'string') return null;
  const key = ALIASES[id] || id;
  return XP_BY_LEVEL[key] !== undefined ? key : null;
}

/** A level opens once the one before it in CURRICULUM is completed. */
function isUnlocked(id, completed) {
  const index = CURRICULUM.findIndex((l) => l.id === id);
  return index === 0 || (index > 0 && completed.includes(CURRICULUM[index - 1].id));
}

/** Older accounts may hold alias ids (e.g. "graph"); report each level once under its real id. */
const canonicalList = (ids = []) => [...new Set(ids.map((i) => canonicalLevelId(i) || i))];

module.exports = {
  isUnlocked,
  canonicalList,
  CURRICULUM,
  XP_BY_LEVEL,
  PRACTICE_XP,
  PRACTICE_COOLDOWN_MS,
  canonicalLevelId,
};
