// Game rules that do not need React. Run: npm test (Node 22.18+, which reads .ts directly)
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { puzzleKind } from '../src/lib/puzzleKind.ts';
import { isValidBfsStep } from '../src/lib/bfs.ts';
import { isUnlocked } from '../src/lib/curriculum.ts';
import { hashTableLevelData } from '../src/lib/levels/hashTable.ts';
import { graphLevelData } from '../src/lib/levels/graph.ts';
import { treeLevelData } from '../src/lib/levels/trees.ts';

const puzzles = (level) => level.filter((s) => s.type === 'puzzle' || s.type === 'algorithm-puzzle');

test('hash-table level: bucket puzzle, then linked-list puzzle', () => {
  assert.deepEqual(puzzles(hashTableLevelData).map((s) => puzzleKind('hash-tables', s)), ['hash-buckets', 'linked-list']);
});

test('tree level uses the tree puzzle', () => {
  assert.deepEqual(puzzles(treeLevelData).map((s) => puzzleKind('trees', s)), ['tree']);
});

const graph = graphLevelData.find((s) => s.type === 'graph');
const play = (order) => {
  const visited = [];
  for (const id of order) {
    if (!isValidBfsStep(graph.initialState, 'A', visited, id)) return false;
    visited.push(id);
  }
  return true;
};

test('graph level accepts every correct BFS order', () => {
  assert.ok(play(['A', 'C', 'D', 'E', 'B', 'F', 'G']));
  assert.ok(play(['A', 'D', 'E', 'C', 'G', 'F', 'B']));
});

test('graph level rejects non-BFS orders', () => {
  assert.equal(play(['C']), false, 'must start at A');
  assert.equal(play(['A', 'C', 'B']), false, 'went deeper before finishing A');
});

test('levels unlock in order, including aliases', () => {
  assert.equal(isUnlocked('arrays', []), true);
  assert.equal(isUnlocked('linear-search', []), false);
  assert.equal(isUnlocked('graph', ['trees']), true);
  assert.equal(isUnlocked('nope', []), false);
});
