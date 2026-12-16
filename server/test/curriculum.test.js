const { test } = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { CURRICULUM, XP_BY_LEVEL, canonicalLevelId } = require('../constants/curriculum');

const LEVELS_DIR = path.join(__dirname, '../../client/src/lib/levels');

// client level file -> server level id
const FILES = {
  'array.ts': 'arrays', 'linearSearch.ts': 'linear-search', 'binarySearch.ts': 'binary-search',
  'bubbleSort.ts': 'bubble-sort', 'selectionSort.ts': 'selection-sort', 'linkedLists.ts': 'linked-lists',
  'stack.ts': 'stacks', 'hashTable.ts': 'hash-tables', 'trees.ts': 'trees', 'graph.ts': 'graphs',
};

test('level ids are unique', () => {
  assert.equal(new Set(CURRICULUM.map((l) => l.id)).size, CURRICULUM.length);
});

test('aliases resolve, unknown ids do not', () => {
  assert.equal(canonicalLevelId('stacks-queues'), 'stacks');
  assert.equal(canonicalLevelId('graph'), 'graphs');
  assert.equal(canonicalLevelId('arrays'), 'arrays');
  assert.equal(canonicalLevelId('nope'), null);
  assert.equal(canonicalLevelId(undefined), null);
});

test('server XP table matches the xpReward in every client level file', (t) => {
  if (!fs.existsSync(LEVELS_DIR)) return t.skip('client folder not present (API deployed on its own)');
  for (const [file, id] of Object.entries(FILES)) {
    const src = fs.readFileSync(path.join(LEVELS_DIR, file), 'utf8');
    const match = src.match(/xpReward:?\s*(\d+)/);
    assert.ok(match, `${file}: no xpReward found`);
    assert.equal(XP_BY_LEVEL[id], Number(match[1]), `${id}: server XP differs from ${file}`);
  }
});

test('client course list matches the server order', (t) => {
  const file = path.join(__dirname, '../../client/src/lib/curriculum.ts');
  if (!fs.existsSync(file)) return t.skip('client folder not present');
  const ids = [...fs.readFileSync(file, 'utf8').matchAll(/\{ id: '([^']+)'/g)].map((m) => m[1]);
  assert.deepEqual(ids, CURRICULUM.map((l) => l.id));
});
