import fs from 'fs';
import path from 'path';
import { achievementsFor } from '../src/game/achievements';
import { getLevel, levelXp } from '../src/game/levels';
import { COURSE, isUnlocked } from '../src/shared/lib/curriculum';
import { puzzleKind } from '../src/shared/lib/puzzleKind';
import { validateEmail, validateOtp, validatePassword, validateUsername } from '../src/game/validation';

describe('achievements', () => {
  test('new player has nothing unlocked and 0 progress', () => {
    const a = achievementsFor({ xp: 0, level: 1, completedLevels: [] });
    expect(a.every((x) => !x.unlocked)).toBe(true);
    // everyone starts at level 1, so the level badge shows 1/5; everything else starts at 0
    expect(a.filter((x) => x.current !== 0).map((x) => x.id)).toEqual(['lvl5']);
  });
  test('progress is capped and unlocks at the threshold', () => {
    const a = achievementsFor({ xp: 1200, level: 4, completedLevels: ['arrays', 'linear-search', 'binary-search'] });
    const byId = Object.fromEntries(a.map((x) => [x.id, x]));
    expect(byId.xp500).toMatchObject({ unlocked: true, current: 500, needed: 500 });
    expect(byId.three.unlocked).toBe(true);
    expect(byId.arrays.unlocked).toBe(true);
    expect(byId.lvl5).toMatchObject({ unlocked: false, current: 4 });
    expect(byId.all).toMatchObject({ unlocked: false, current: 3, needed: 10 });
  });
});

describe('course content', () => {
  test('every course topic has a level with intro-to-summary stages', () => {
    for (const { id } of COURSE) {
      const stages = getLevel(id);
      expect(stages).toBeDefined();
      expect(stages![stages!.length - 1].type).toBe('summary');
    }
  });
  test('level XP matches the server table', () => {
    const server = fs.readFileSync(path.join(__dirname, '../../server/constants/curriculum.js'), 'utf8');
    const pairs = [...server.matchAll(/\{ id: '([^']+)', xp: (\d+) \}/g)].map((m) => [m[1], Number(m[2])]);
    if (!pairs.length) return; // server folder not present
    expect(pairs.map((p) => p[0])).toEqual(COURSE.map((c) => c.id));
    for (const [id, xp] of pairs) expect(levelXp(id as string)).toBe(xp);
  });
  test('aliases resolve to the same level', () => {
    expect(getLevel('graph')).toBe(getLevel('graphs'));
    expect(getLevel('stacks-queues')).toBe(getLevel('stacks'));
    expect(getLevel('nope')).toBeUndefined();
  });
  test('hash-table level ends with the linked-list puzzle, not bucket picking', () => {
    const puzzles = getLevel('hash-tables')!.filter((s) => s.type === 'puzzle' || s.type === 'algorithm-puzzle');
    expect(puzzles.map((s) => puzzleKind('hash-tables', s as any))).toEqual(['hash-buckets', 'linked-list']);
  });
  test('unlock order', () => {
    expect(isUnlocked('arrays', [])).toBe(true);
    expect(isUnlocked('linear-search', [])).toBe(false);
    expect(isUnlocked('linear-search', ['arrays'])).toBe(true);
  });
});

describe('form validation matches the server', () => {
  test('email', () => {
    expect(validateEmail('a@b.co')).toBeNull();
    expect(validateEmail('nope')).not.toBeNull();
  });
  test('username 3-30 chars, limited symbols', () => {
    expect(validateUsername('ab')).not.toBeNull();
    expect(validateUsername('Algo_Master 99')).toBeNull();
    expect(validateUsername('bad<name>')).not.toBeNull();
  });
  test('password 8+', () => {
    expect(validatePassword('1234567')).not.toBeNull();
    expect(validatePassword('12345678')).toBeNull();
  });
  test('otp is six digits', () => {
    expect(validateOtp('123456')).toBeNull();
    expect(validateOtp('12345')).not.toBeNull();
    expect(validateOtp('12345a')).not.toBeNull();
  });
});

test('shared files are in sync with client/src', () => {
  const clientSrc = path.join(__dirname, '../../client/src');
  if (!fs.existsSync(clientSrc)) return;
  const rels = ['types/game.ts', 'lib/curriculum.ts', 'lib/puzzleKind.ts', 'lib/bfs.ts', 'lib/xp.ts',
    ...fs.readdirSync(path.join(clientSrc, 'lib/levels')).map((f) => `lib/levels/${f}`)];
  for (const rel of rels) {
    const copy = fs.readFileSync(path.join(__dirname, '../src/shared', rel), 'utf8');
    expect(copy.endsWith(fs.readFileSync(path.join(clientSrc, rel), 'utf8'))).toBe(true);
  }
});
