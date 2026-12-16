interface BfsNode {
  id: string;
  neighbors: string[];
}

/**
 * Is `candidate` a legal next node of SOME breadth-first traversal that started with `visited`?
 * BFS expands nodes in the order they were visited, so the next node must be an unvisited
 * neighbour of the earliest visited node that still has one. Neighbours of the same node
 * may be taken in any order, so several answers can be correct.
 */
export function isValidBfsStep(nodes: BfsNode[], start: string, visited: string[], candidate: string): boolean {
  if (visited.includes(candidate)) return false;
  if (visited.length === 0) return candidate === start;
  for (const id of visited) {
    const open = (nodes.find((n) => n.id === id)?.neighbors ?? []).filter((n) => !visited.includes(n));
    if (open.length) return open.includes(candidate);
  }
  return false;
}
