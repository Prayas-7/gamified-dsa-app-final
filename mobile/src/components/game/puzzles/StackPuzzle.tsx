import React, { useState } from 'react';
import { View } from 'react-native';
import { Button, Muted } from '../../ui';
import { Chip } from '../Chip';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { isQueuePuzzle, itemValue, stackPush, stackRemove, StackState } from '../../../game/puzzleLogic';

export function StackPuzzle({ stage, onSolved }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const isQueue = isQueuePuzzle(stage);
  const [state, setState] = useState<StackState>({ bank: [...stage.initialState], container: [] });

  const push = (i: number) => {
    if (solved) return;
    const r = stackPush(state, i, stage.targetState);
    if (!r.ok) return setFeedback({ kind: 'error', text: r.message });
    setState(r.state);
    setFeedback(null);
    // Without a target list, emptying the bank is the goal
    if (r.solved || (!stage.targetState && r.state.bank.length === 0)) solve(isQueue ? 'Queue built!' : 'Stack built!');
  };
  const remove = () => {
    if (solved || !state.container.length) return;
    setState(stackRemove(state, isQueue));
    setFeedback(null);
  };

  return (
    <View>
      <Prompt instruction={stage.instruction} hint={stage.hint} feedback={feedback} />
      <Muted style={{ marginBottom: 6 }}>Items to {isQueue ? 'enqueue' : 'push'}:</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, minHeight: 56, marginBottom: 12 }}>
        {state.bank.map((item, i) => <Chip key={`${itemValue(item)}-${i}`} label={String(itemValue(item))} onPress={() => push(i)} accessibilityLabel={`${isQueue ? 'Enqueue' : 'Push'} ${itemValue(item)}`} />)}
      </View>
      <Muted style={{ marginBottom: 6 }}>{isQueue ? 'Queue (front → back):' : 'Stack (bottom → top):'}</Muted>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, minHeight: 56, marginBottom: 12 }}>
        {state.container.map((item, i) => <Chip key={`${itemValue(item)}-${i}`} label={String(itemValue(item))} state={solved ? 'good' : 'selected'} />)}
      </View>
      <Button title={isQueue ? 'Dequeue (take from front)' : 'Pop (take from top)'} variant="secondary" onPress={remove} disabled={solved || !state.container.length} />
    </View>
  );
}
