import React, { useState } from 'react';
import { View } from 'react-native';
import { Button } from '../../ui';
import { Chip } from '../Chip';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { isIndexPuzzle, itemValue, moveItem, orderIsCorrect } from '../../../game/puzzleLogic';
import type { Primitive } from '../../../shared/types/game';

/** "Tap the item at index N" and "put these in order" puzzles. */
export function GenericPuzzle({ stage, onSolved, onMistake }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const values = stage.initialState.map(itemValue);
  const [order, setOrder] = useState<Primitive[]>(values);
  const [wrong, setWrong] = useState<number | null>(null);

  if (isIndexPuzzle(stage)) {
    const tap = (i: number) => {
      if (solved) return;
      if (i === stage.correctAnswer) return solve(`Yes! Index ${i} holds ${values[i]}.`);
      setWrong(i);
      setFeedback({ kind: 'error', text: `Not quite. That is index ${i}.` });
      onMistake();
    };
    return (
      <View>
        <Prompt instruction={stage.instruction} hint={stage.hint} feedback={feedback} />
        <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10, justifyContent: 'center' }}>
          {values.map((v, i) => (
            <View key={i} style={{ alignItems: 'center' }}>
              <Chip label={String(v)} size={64} state={solved && i === stage.correctAnswer ? 'good' : wrong === i ? 'bad' : 'idle'} onPress={() => tap(i)} accessibilityLabel={`Item ${v}`} />
              <Button title={`[${i}]`} variant="ghost" onPress={() => tap(i)} style={{ minHeight: 28, paddingVertical: 2 }} />
            </View>
          ))}
        </View>
      </View>
    );
  }

  const check = () => {
    if (solved) return;
    if (orderIsCorrect(order, stage)) return solve('Perfect order!');
    setFeedback({ kind: 'error', text: 'That is not the right order yet.' });
    onMistake();
  };
  return (
    <View>
      <Prompt instruction={stage.instruction} hint={stage.hint} feedback={feedback} />
      {order.map((v, i) => (
        <View key={`${v}-${i}`} style={{ flexDirection: 'row', alignItems: 'center', gap: 8, marginBottom: 8 }}>
          <Chip label={String(v)} style={{ flex: 1 }} />
          <Button title="↑" variant="secondary" disabled={solved || i === 0} onPress={() => setOrder((o) => moveItem(o, i, -1))} style={{ minWidth: 48 }} />
          <Button title="↓" variant="secondary" disabled={solved || i === order.length - 1} onPress={() => setOrder((o) => moveItem(o, i, 1))} style={{ minWidth: 48 }} />
        </View>
      ))}
      <Button title="Check order" onPress={check} disabled={solved} />
    </View>
  );
}
