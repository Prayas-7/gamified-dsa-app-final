import React, { useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { NodeCanvas } from './NodeCanvas';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { graphClick } from '../../../game/puzzleLogic';
import type { GraphNode, GraphStage } from '../../../shared/types/game';

/** Visit the nodes in a valid breadth-first order, starting from the first node of the target order. */
export function GraphPuzzle({ stage, onSolved, onMistake }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const { width } = useWindowDimensions();
  const graph = stage as unknown as GraphStage;
  const nodes = graph.initialState as GraphNode[];
  const order = graph.targetState;
  const [visited, setVisited] = useState<string[]>([]);

  const tap = (id: string) => {
    if (solved) return;
    const r = graphClick(nodes, order, visited, id);
    if (r.result === 'ignored') return;
    if (r.result === 'wrong') {
      setFeedback({ kind: 'error', text: visited.length === 0 ? `Breadth-first search starts at ${order[0]}.` : 'BFS visits every neighbour of the earliest visited node before going deeper.' });
      return onMistake();
    }
    setVisited((v) => [...v, id]);
    if (r.result === 'done') return solve('You visited every node in BFS order!');
    setFeedback({ kind: 'info', text: `Visited ${[...visited, id].join(' → ')}` });
  };

  const seen = new Set<string>();
  const edges = nodes.flatMap((n) => (n.neighbors ?? []).flatMap((m) => {
    const key = [n.id, m].sort().join('-');
    if (seen.has(key)) return [];
    seen.add(key);
    return [{ from: n.id, to: m }];
  }));

  return (
    <View>
      <Prompt instruction={stage.instruction} hint="Start at A. Tap nodes in the order BFS would visit them." feedback={feedback} />
      <NodeCanvas
        width={Math.min(width - 32, 420)} height={280} edges={edges} onTap={tap}
        nodes={nodes.map((n) => ({
          id: n.id, label: String(n.value), px: (n.x ?? 50) / 100, py: (n.y ?? 50) / 100,
          state: visited.includes(n.id) ? 'good' : 'idle',
        }))}
      />
    </View>
  );
}
