/** Course order, shown on the skill tree. The server enforces the same order (a test checks they match). */
export const COURSE = [
  { id: 'arrays', title: 'Arrays Intro' },
  { id: 'linear-search', title: 'Linear Search' },
  { id: 'binary-search', title: 'Binary Search' },
  { id: 'bubble-sort', title: 'Bubble Sort' },
  { id: 'selection-sort', title: 'Selection Sort' },
  { id: 'linked-lists', title: 'Linked Lists' },
  { id: 'stacks', title: 'Stacks' },
  { id: 'hash-tables', title: 'Hash Tables' },
  { id: 'trees', title: 'Trees & BST' },
  { id: 'graphs', title: 'Graph Theory' },
];

const ALIASES: Record<string, string> = { 'stacks-queues': 'stacks', graph: 'graphs' };

export const canonicalTopic = (id: string): string => ALIASES[id] ?? id;

export function isUnlocked(topic: string, completed: string[]): boolean {
  const id = canonicalTopic(topic);
  const index = COURSE.findIndex((l) => l.id === id);
  if (index < 0) return false;
  return index === 0 || completed.includes(id) || completed.includes(COURSE[index - 1].id);
}
