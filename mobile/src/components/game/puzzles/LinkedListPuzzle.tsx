import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Muted } from '../../ui';
import { Chip } from '../Chip';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { linkNodes } from '../../../game/puzzleLogic';
import type { GraphNode } from '../../../shared/types/game';
import { useTheme } from '../../../theme/ThemeContext';
import { Text } from 'react-native';

/** Tap a node, then the node it should point to (or "nothing") to set its next pointer. */
export function LinkedListPuzzle({ stage, onSolved, onMistake }: PuzzleProps) {
  const { colors } = useTheme();
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const target = stage.targetState as GraphNode[] | undefined;
  const [nodes, setNodes] = useState(stage.initialState as GraphNode[]);
  const [source, setSource] = useState<string | null>(null);
  const label = (id: string | null | undefined) => (id ? String(nodes.find((n) => n.id === id)?.value ?? id) : 'nothing (null)');

  const pickDest = (destId: string | null) => {
    if (!source || solved) return;
    if (destId === source) return setFeedback({ kind: 'error', text: 'A node cannot point at itself.' });
    const r = linkNodes(nodes, source, destId, target);
    setSource(null);
    if (!r.matchesTarget) {
      setFeedback({ kind: 'error', text: `${label(source)} should not point to ${label(destId)}. Try a different link.` });
      return onMistake();
    }
    setNodes(r.nodes);
    if (r.solved) solve('Linked correctly!');
    else setFeedback({ kind: 'info', text: `${label(source)} now points to ${label(destId)}.` });
  };

  return (
    <View>
      <Prompt instruction={stage.instruction} hint={stage.hint ?? 'Tap the node that should point somewhere, then the node it should point to.'} feedback={feedback} />
      {nodes.map((n) => (
        <View key={n.id} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, marginBottom: 10 }}>
          <Chip
            label={String(n.value)} size={56}
            state={solved ? 'good' : source === n.id ? 'selected' : source ? 'idle' : 'idle'}
            onPress={() => (source && source !== n.id ? pickDest(n.id) : !solved && setSource(source === n.id ? null : n.id))}
            accessibilityLabel={source && source !== n.id ? `Point to ${n.value}` : `Select ${n.value}`}
          />
          <Text style={{ color: colors.muted, fontSize: 16 }}>next →</Text>
          <Text style={{ color: colors.text, fontSize: 16, fontWeight: '700' }}>{label(n.next)}</Text>
        </View>
      ))}
      {source ? (
        <View style={{ marginTop: 6 }}>
          <Muted style={{ marginBottom: 8 }}>Now tap the node {label(source)} should point to:</Muted>
          <Button title="Point to nothing (null)" variant="secondary" onPress={() => pickDest(null)} />
        </View>
      ) : null}
    </View>
  );
}
