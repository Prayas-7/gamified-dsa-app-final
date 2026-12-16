/**
 * Which component a puzzle needs, decided by the SHAPE of its data first and the topic second.
 * (Routing by topic alone sent the hash-table "chaining" puzzle to the bucket picker,
 * which made that level impossible to finish.)
 */
export type PuzzleKind =
  | 'linked-list' | 'tree' | 'linear-search' | 'binary-search'
  | 'bubble-sort' | 'selection-sort' | 'hash-buckets' | 'stack' | 'generic';

interface PuzzleShape {
  initialState?: unknown[] | null;
}

const BY_TOPIC: Record<string, PuzzleKind> = {
  'linked-lists': 'linked-list',
  trees: 'tree',
  'linear-search': 'linear-search',
  'binary-search': 'binary-search',
  'bubble-sort': 'bubble-sort',
  'selection-sort': 'selection-sort',
  'hash-tables': 'hash-buckets',
  stacks: 'stack',
  'stacks-queues': 'stack',
};

const isNode = (item: unknown): item is Record<string, unknown> =>
  typeof item === 'object' && item !== null && 'id' in item;

export function puzzleKind(topic: string, data: PuzzleShape): PuzzleKind {
  const items = data.initialState ?? [];
  if (items.some((i) => isNode(i) && 'next' in i)) return 'linked-list';
  if (items.some((i) => isNode(i) && ('left' in i || 'right' in i))) return 'tree';
  return BY_TOPIC[topic] ?? 'generic';
}
