import React, { useMemo, useState } from 'react';
import { useWindowDimensions, View } from 'react-native';
import { NodeCanvas } from './NodeCanvas';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { treeLayout, treeMove } from '../../../game/puzzleLogic';
import type { GraphNode } from '../../../shared/types/game';

/** Walk down a binary search tree from the root to the target value. */
export function TreePuzzle({ stage, onSolved }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const { width } = useWindowDimensions();
  const nodes = stage.initialState as GraphNode[];
  const target = Number(stage.targetValue);
  const points = useMemo(() => treeLayout(nodes), [nodes]);
  const root = points[0]?.id;
  const [path, setPath] = useState<string[]>(root ? [root] : []);
  const current = path[path.length - 1];

  const tap = (id: string) => {
    if (solved) return;
    const r = treeMove(nodes, current, id, target);
    if (r.result === 'illegal') return setFeedback({ kind: 'error', text: 'Move to a child of the highlighted node.' });
    if (r.result === 'violation') return setFeedback({ kind: 'error', text: r.message });
    setPath((p) => [...p, id]);
    if (r.result === 'found') return solve(`Found ${target}!`);
    setFeedback({ kind: 'info', text: 'Good step. Keep going.' });
  };

  const edges = points.flatMap((p) => [
    ...(p.left ? [{ from: p.id, to: p.left }] : []),
    ...(p.right ? [{ from: p.id, to: p.right }] : []),
  ]);

  return (
    <View>
      <Prompt instruction={`${stage.instruction} Target: ${target}`} hint={stage.hint ?? 'Smaller goes left, bigger goes right.'} feedback={feedback} />
      <NodeCanvas
        width={Math.min(width - 32, 420)} height={260} edges={edges} onTap={tap}
        nodes={points.map((p) => ({
          id: p.id, label: String(p.value), px: p.px, py: p.py,
          state: solved && p.id === current ? 'good' : p.id === current ? 'selected' : path.includes(p.id) ? 'dim' : 'idle',
        }))}
      />
    </View>
  );
}
