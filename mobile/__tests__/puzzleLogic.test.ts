import {
  binaryClick, bubbleSwap, graphClick, hashKeyFor, isIndexPuzzle, isQueuePuzzle, linearClick, linkNodes, moveItem,
  orderIsCorrect, selectionPick, stackPush, stackRemove, treeLayout, treeMove, StackState,
} from '../src/game/puzzleLogic';
import { graphLevelData } from '../src/shared/lib/levels/graph';
import { treeLevelData } from '../src/shared/lib/levels/trees';
import { linkedListLevelData } from '../src/shared/lib/levels/linkedLists';
import type { GraphNode, PuzzleStage } from '../src/shared/types/game';

const stage = (over: Partial<PuzzleStage>): PuzzleStage => ({ id: 'x', type: 'puzzle', instruction: 'x', initialState: [], ...over });

describe('linear search', () => {
  const values = [4, 9, 2, 7];
  test('must go in order', () => expect(linearClick(0, 2, values, 2).result).toBe('wrong-order'));
  test('miss moves on, hit finishes', () => {
    expect(linearClick(0, 0, values, 2).result).toBe('miss');
    expect(linearClick(2, 2, values, 2).result).toBe('found');
  });
});

describe('binary search', () => {
  const v = [1, 3, 5, 7, 9, 11, 13];
  test('only the middle can be picked', () => expect(binaryClick(0, 6, v, 11, 5).result).toBe('not-mid'));
  test('ignores cells that are already eliminated', () => expect(binaryClick(4, 6, v, 11, 0).result).toBe('ignored'));
  test('goes right when the middle is too small', () => {
    expect(binaryClick(0, 6, v, 11, 3)).toMatchObject({ result: 'narrowed', low: 4, high: 6 });
  });
  test('goes left when the middle is too big', () => {
    expect(binaryClick(0, 6, v, 1, 3)).toMatchObject({ result: 'narrowed', low: 0, high: 2 });
  });
  test('finds the target', () => expect(binaryClick(0, 6, v, 7, 3).result).toBe('found'));
});

describe('bubble sort', () => {
  test('refuses non-neighbours', () => expect(bubbleSwap([3, 2, 1], 0, 2).ok).toBe(false));
  test('refuses a swap that is not needed', () => expect(bubbleSwap([1, 2, 3], 0, 1).ok).toBe(false));
  test('swaps out-of-order neighbours in either click order', () => {
    expect(bubbleSwap([3, 1, 2], 1, 0)).toMatchObject({ ok: true, items: [1, 3, 2] });
  });
});

describe('selection sort', () => {
  test('one pick must be the first unsorted slot', () => expect(selectionPick([5, 2, 9], 0, 1, 2).ok).toBe(false));
  test('rejects a value that is not the minimum', () => expect(selectionPick([5, 2, 9], 0, 0, 2).ok).toBe(false));
  test('swaps the minimum into place', () => {
    expect(selectionPick([5, 2, 9], 0, 0, 1)).toMatchObject({ ok: true, items: [2, 5, 9], sortedIndex: 1 });
  });
  test('picking the slot twice accepts a value already in place', () => {
    expect(selectionPick([1, 5, 9], 0, 0, 0)).toMatchObject({ ok: true, items: [1, 5, 9], sortedIndex: 1 });
  });
});

describe('stack and queue', () => {
  const target = [5, 10, 15];
  const start: StackState = { bank: [10, 5, 15], container: [] };
  test('rejects the wrong item for the next slot', () => expect(stackPush(start, 0, target).ok).toBe(false));
  test('builds the target and reports solved', () => {
    let s = start;
    for (const idx of [1, 0, 0]) {
      const r = stackPush(s, idx, target);
      expect(r.ok).toBe(true);
      if (r.ok) s = r.state;
    }
    expect(s.container).toEqual([5, 10, 15]);
    expect(s.bank).toEqual([]);
    const last = stackPush({ bank: [15], container: [5, 10] }, 0, target);
    expect(last.ok && last.solved).toBe(true);
  });
  test('pop takes the top, dequeue takes the front, item returns to the bank', () => {
    const s = { bank: [], container: [1, 2, 3] };
    expect(stackRemove(s, false)).toEqual({ bank: [3], container: [1, 2] });
    expect(stackRemove(s, true)).toEqual({ bank: [1], container: [2, 3] });
  });
  test('detects queue puzzles from the wording', () => {
    expect(isQueuePuzzle(stage({ instruction: 'Build a queue' }))).toBe(true);
    expect(isQueuePuzzle(stage({ instruction: 'Build a stack' }))).toBe(false);
  });
});

describe('linked list level', () => {
  const puzzle = linkedListLevelData.find((s) => s.id === 'puzzle-ll-fix') as PuzzleStage;
  const nodes = puzzle.initialState as GraphNode[];
  const target = puzzle.targetState as GraphNode[];
  test('linking B to C solves it', () => {
    const r = linkNodes(nodes, 'node-b', 'node-c', target);
    expect(r.matchesTarget).toBe(true);
    expect(r.solved).toBe(true);
  });
  test('a wrong link is flagged and does not solve it', () => {
    const r = linkNodes(nodes, 'node-b', 'node-d', target);
    expect(r.matchesTarget).toBe(false);
    expect(r.solved).toBe(false);
  });
  test('does not change the original nodes', () => {
    linkNodes(nodes, 'node-b', 'node-c', target);
    expect(nodes.find((n) => n.id === 'node-b')!.next).toBeNull();
  });
});

describe('binary search tree level', () => {
  const puzzle = treeLevelData.find((s) => s.type === 'algorithm-puzzle') as PuzzleStage;
  const nodes = puzzle.initialState as GraphNode[];
  const target = Number(puzzle.targetValue);
  test('finds 7 via 10 -> 5 -> 7', () => {
    expect(treeMove(nodes, 'r', 'l1', target).result).toBe('moved');
    expect(treeMove(nodes, 'l1', 'r2', target).result).toBe('found');
  });
  test('going the wrong way breaks the BST rule', () => {
    expect(treeMove(nodes, 'r', 'r1', target).result).toBe('violation');
  });
  test('cannot jump to a node that is not a child', () => {
    expect(treeMove(nodes, 'r', 'r2', target).result).toBe('illegal');
  });
  test('layout places every node inside the box, children below parents', () => {
    const pts = treeLayout(nodes);
    expect(pts).toHaveLength(nodes.length);
    for (const p of pts) {
      expect(p.px).toBeGreaterThanOrEqual(0);
      expect(p.px).toBeLessThanOrEqual(1);
      expect(p.py).toBeGreaterThan(0);
      expect(p.py).toBeLessThan(1);
    }
    const root = pts.find((p) => p.id === 'r')!;
    expect(pts.find((p) => p.id === 'l1')!.py).toBeGreaterThan(root.py);
  });
});

describe('graph level (BFS)', () => {
  const g = graphLevelData.find((s) => s.type === 'graph') as any;
  const play = (order: string[]) => {
    const visited: string[] = [];
    for (const id of order) {
      const r = graphClick(g.initialState, g.targetState, visited, id);
      if (r.result === 'wrong') return false;
      visited.push(id);
    }
    return true;
  };
  test('accepts the listed order and other valid BFS orders', () => {
    expect(play(['A', 'C', 'D', 'E', 'B', 'F', 'G'])).toBe(true);
    expect(play(['A', 'D', 'E', 'C', 'G', 'F', 'B'])).toBe(true);
  });
  test('rejects going deeper too early or not starting at A', () => {
    expect(play(['C'])).toBe(false);
    expect(play(['A', 'C', 'B'])).toBe(false);
  });
  test('reports done on the last node', () => {
    const order = ['A', 'C', 'D', 'E', 'B', 'F'];
    expect(graphClick(g.initialState, g.targetState, order, 'G').result).toBe('done');
  });
});

describe('generic puzzles', () => {
  test('index puzzle detection', () => {
    expect(isIndexPuzzle(stage({ correctAnswer: 2 }))).toBe(true);
    expect(isIndexPuzzle(stage({ targetState: [1, 2] }))).toBe(false);
  });
  test('ordering: explicit target and default ascending', () => {
    expect(orderIsCorrect([3, 1, 2], stage({ targetState: [3, 1, 2] }))).toBe(true);
    expect(orderIsCorrect([1, 2, 3], stage({}))).toBe(true);
    expect(orderIsCorrect([2, 1, 3], stage({}))).toBe(false);
  });
  test('moveItem stays inside the list', () => {
    expect(moveItem([1, 2, 3], 0, -1)).toEqual([1, 2, 3]);
    expect(moveItem([1, 2, 3], 0, 1)).toEqual([2, 1, 3]);
  });
  test('hash key follows the answer bucket', () => {
    expect(hashKeyFor(3)).toBe(13);
    expect(hashKeyFor(2)).toBe(17);
  });
});
