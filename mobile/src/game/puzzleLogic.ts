/**
 * The rules of every puzzle, as plain functions with no UI.
 * The components call these and only render the result, which keeps the rules
 * easy to read and lets unit tests check them without a phone.
 */
import type { GraphNode, PuzzleStage, Primitive } from '../shared/types/game';
import { isValidBfsStep } from '../shared/lib/bfs';

export type Item = Primitive | GraphNode;
export const itemValue = (item: Item): Primitive => (typeof item === 'object' && item !== null ? item.value : item);

/* ---------- generic "tap the right index" and "put in order" puzzles ---------- */

export const isIndexPuzzle = (data: PuzzleStage): boolean =>
  typeof data.correctAnswer === 'number' && !Array.isArray(data.targetState);

export function moveItem<T>(list: T[], index: number, direction: -1 | 1): T[] {
  const to = index + direction;
  if (to < 0 || to >= list.length) return list;
  const next = [...list];
  [next[index], next[to]] = [next[to], next[index]];
  return next;
}

/** Target is `targetState`/`correctAnswer` when it is a list, otherwise "ascending". */
export function orderIsCorrect(current: Primitive[], data: PuzzleStage): boolean {
  const target = data.targetState ?? data.correctAnswer;
  const wanted = Array.isArray(target)
    ? target.map((v) => String(itemValue(v)))
    : [...current].map(String).sort((a, b) => Number(a) - Number(b));
  return JSON.stringify(current.map(String)) === JSON.stringify(wanted);
}

/* ---------- linear search ---------- */

export type LinearResult =
  | { result: 'wrong-order'; message: string }
  | { result: 'miss' }
  | { result: 'found' };

/** Linear search must look at the cells strictly left to right. */
export function linearClick(currentIndex: number, clicked: number, values: Primitive[], target: Primitive): LinearResult {
  if (clicked !== currentIndex) return { result: 'wrong-order', message: `Linear search checks in order. Check index ${currentIndex} first.` };
  return values[clicked] === target ? { result: 'found' } : { result: 'miss' };
}

/* ---------- binary search ---------- */

export const binaryMid = (low: number, high: number) => Math.floor((low + high) / 2);

export type BinaryResult =
  | { result: 'ignored' }
  | { result: 'not-mid'; message: string }
  | { result: 'found' }
  | { result: 'narrowed'; low: number; high: number; eliminated: [number, number] };

export function binaryClick(low: number, high: number, values: number[], target: number, clicked: number): BinaryResult {
  if (clicked < low || clicked > high) return { result: 'ignored' };
  const mid = binaryMid(low, high);
  if (clicked !== mid) return { result: 'not-mid', message: `Binary search always checks the middle: (${low} + ${high}) / 2 = ${mid}.` };
  if (values[mid] === target) return { result: 'found' };
  return values[mid] < target
    ? { result: 'narrowed', low: mid + 1, high, eliminated: [low, mid] }
    : { result: 'narrowed', low, high: mid - 1, eliminated: [mid, high] };
}

/* ---------- sorting ---------- */

export const isSorted = (items: number[]) => items.every((v, i) => i === 0 || items[i - 1] <= v);

export type SwapResult = { ok: true; items: number[]; message: string } | { ok: false; message: string };

/** Bubble sort: you may only compare neighbours, and only swap when they are out of order. */
export function bubbleSwap(items: number[], i: number, j: number): SwapResult {
  if (Math.abs(i - j) !== 1) return { ok: false, message: 'Bubble sort only compares neighbouring bars.' };
  const left = Math.min(i, j);
  const right = left + 1;
  if (items[left] <= items[right]) return { ok: false, message: `${items[left]} and ${items[right]} are already in order. No swap needed.` };
  const next = [...items];
  [next[left], next[right]] = [next[right], next[left]];
  return { ok: true, items: next, message: 'Good swap!' };
}

export type SelectionResult =
  | { ok: true; items: number[]; sortedIndex: number; message: string }
  | { ok: false; message: string };

/**
 * Selection sort: one of the two picks must be the first unsorted slot (`sortedIndex`),
 * the other must hold the smallest value of the unsorted part. Picking the slot twice
 * means "already in place".
 */
export function selectionPick(items: number[], sortedIndex: number, i: number, j: number): SelectionResult {
  if (i !== sortedIndex && j !== sortedIndex) return { ok: false, message: `One pick must be the first unsorted slot (index ${sortedIndex}).` };
  const candidate = i === sortedIndex ? j : i;
  const smallest = Math.min(...items.slice(sortedIndex));
  if (items[candidate] !== smallest) return { ok: false, message: `That is not the smallest. Look again; the smallest unsorted value is ${smallest}.` };
  const next = [...items];
  [next[i], next[j]] = [next[j], next[i]];
  return { ok: true, items: next, sortedIndex: sortedIndex + 1, message: 'Correct!' };
}

/* ---------- stack / queue ---------- */

export interface StackState {
  bank: Item[];
  container: Item[];
}

export const isQueuePuzzle = (data: PuzzleStage) =>
  data.type === 'queue' || data.instruction.toLowerCase().includes('queue');

export type PushResult =
  | { ok: false; message: string }
  | { ok: true; state: StackState; solved: boolean };

/** Move bank[bankIndex] into the stack. With a target, items must go in the target order. */
export function stackPush(state: StackState, bankIndex: number, target?: Item[]): PushResult {
  const item = state.bank[bankIndex];
  if (item === undefined) return { ok: false, message: 'That item is not available.' };
  if (target && itemValue(item) !== itemValue(target[state.container.length])) {
    return { ok: false, message: 'Incorrect order! Think about which item must go in first.' };
  }
  const container = [...state.container, item];
  const bank = state.bank.filter((_, i) => i !== bankIndex);
  const solved = !!target && container.length === target.length && container.every((c, i) => itemValue(c) === itemValue(target[i]));
  return { ok: true, state: { bank, container }, solved };
}

/** Pop removes from the top (end); dequeue removes from the front. */
export function stackRemove(state: StackState, isQueue: boolean): StackState {
  if (!state.container.length) return state;
  const container = [...state.container];
  const removed = isQueue ? container.shift()! : container.pop()!;
  return { bank: [...state.bank, removed], container };
}

/* ---------- linked list ---------- */

const nextOf = (n: GraphNode) => n.next ?? null;

/** Point `sourceId` at `destId` (or at null). `matchesTarget` tells whether this one link is right. */
export function linkNodes(nodes: GraphNode[], sourceId: string, destId: string | null, target?: GraphNode[]) {
  const updated = nodes.map((n) => (n.id === sourceId ? { ...n, next: destId } : n));
  const wanted = target?.find((n) => n.id === sourceId);
  return {
    nodes: updated,
    matchesTarget: wanted ? nextOf(wanted) === destId : true,
    solved: !!target && target.every((t) => nextOf(updated.find((n) => n.id === t.id) ?? { id: '', value: '' }) === nextOf(t)),
  };
}

/* ---------- binary search tree ---------- */

export interface TreePoint extends GraphNode {
  /** 0..1 across the width and 0..1 down the height */
  px: number;
  py: number;
}

/** Lay the tree out: root on top in the middle, each level halves the sideways step. */
export function treeLayout(nodes: GraphNode[]): TreePoint[] {
  if (!nodes.length) return [];
  const clean = nodes.map((n) => ({ ...n, id: n.id.trim(), left: n.left?.trim() || null, right: n.right?.trim() || null }));
  const out: TreePoint[] = [];
  const depth = (id: string | null | undefined): number => {
    const n = clean.find((c) => c.id === id);
    return n ? 1 + Math.max(depth(n.left), depth(n.right)) : 0;
  };
  const levels = Math.max(depth(clean[0].id), 2);
  const place = (id: string, px: number, level: number, step: number) => {
    const n = clean.find((c) => c.id === id);
    if (!n) return;
    out.push({ ...n, px, py: 0.1 + (level * 0.8) / (levels - 1) });
    if (n.left) place(n.left, px - step, level + 1, step / 2);
    if (n.right) place(n.right, px + step, level + 1, step / 2);
  };
  place(clean[0].id, 0.5, 0, 0.25);
  return out;
}

export type TreeMove =
  | { result: 'illegal' }
  | { result: 'violation'; message: string }
  | { result: 'moved' }
  | { result: 'found' };

/** From the current node you may only step to a child, and only in the direction the BST rule gives. */
export function treeMove(nodes: GraphNode[], currentId: string, clickedId: string, target: number): TreeMove {
  const current = nodes.find((n) => n.id === currentId);
  const clicked = nodes.find((n) => n.id === clickedId);
  if (!current || !clicked) return { result: 'illegal' };
  const isLeft = current.left === clickedId;
  const isRight = current.right === clickedId;
  if (!isLeft && !isRight) return { result: 'illegal' };
  if (isLeft && target > Number(current.value)) return { result: 'violation', message: `${target} is bigger than ${current.value}, so go RIGHT.` };
  if (isRight && target < Number(current.value)) return { result: 'violation', message: `${target} is smaller than ${current.value}, so go LEFT.` };
  return Number(clicked.value) === target ? { result: 'found' } : { result: 'moved' };
}

/* ---------- graph (breadth-first search) ---------- */

export function graphClick(nodes: GraphNode[], order: string[], visited: string[], clicked: string) {
  if (visited.includes(clicked)) return { result: 'ignored' as const };
  const bfsNodes = nodes.map((n) => ({ id: n.id, neighbors: n.neighbors ?? [] }));
  if (!isValidBfsStep(bfsNodes, order[0], visited, clicked)) return { result: 'wrong' as const };
  return { result: visited.length + 1 === order.length ? ('done' as const) : ('ok' as const) };
}

/* ---------- hash table ---------- */

export const HASH_BUCKETS = 5;
/** The level data stores only the answer bucket; the key shown to the player follows from it. */
export const hashKeyFor = (targetBucket: unknown) => (targetBucket === 3 ? 13 : 17);

/* ---------- quiz ---------- */

export const quizIsCorrect = (selected: string, correct: string) => String(selected) === String(correct);
