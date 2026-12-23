import React, { useState } from 'react';
import { View } from 'react-native';
import { Chip, ChipState } from '../Chip';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { binaryClick, linearClick, itemValue } from '../../../game/puzzleLogic';

export function LinearSearchPuzzle({ stage, onSolved }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const values = stage.initialState.map(itemValue);
  const target = stage.targetValue as string | number;
  const [current, setCurrent] = useState(0);
  const [checked, setChecked] = useState<number[]>([]);

  const tap = (i: number) => {
    if (solved) return;
    const r = linearClick(current, i, values, target);
    if (r.result === 'wrong-order') return setFeedback({ kind: 'error', text: r.message });
    setChecked((c) => [...c, i]);
    if (r.result === 'found') return solve(`Found ${target} at index ${i}!`);
    setFeedback({ kind: 'info', text: `${values[i]} is not ${target}. Check the next one.` });
    setCurrent(i + 1);
  };

  return (
    <View>
      <Prompt instruction={stage.instruction} hint={stage.hint} feedback={feedback} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {values.map((v, i) => {
          const state: ChipState = solved && values[i] === target && checked.includes(i) ? 'good' : checked.includes(i) ? 'dim' : 'idle';
          return <Chip key={i} label={checked.includes(i) || solved ? String(v) : '?'} state={state} onPress={() => tap(i)} accessibilityLabel={`Cell ${i}`} />;
        })}
      </View>
    </View>
  );
}

export function BinarySearchPuzzle({ stage, onSolved }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const values = stage.initialState.map(itemValue) as number[];
  const target = Number(stage.targetValue);
  const [range, setRange] = useState({ low: 0, high: values.length - 1 });

  const tap = (i: number) => {
    if (solved) return;
    const r = binaryClick(range.low, range.high, values, target, i);
    if (r.result === 'ignored') return;
    if (r.result === 'not-mid') return setFeedback({ kind: 'error', text: r.message });
    if (r.result === 'found') return solve(`Found ${target} at index ${i}!`);
    setRange({ low: r.low, high: r.high });
    setFeedback({ kind: 'info', text: `${values[i]} ${values[i] < target ? 'is too small: keep the right half.' : 'is too big: keep the left half.'}` });
  };

  return (
    <View>
      <Prompt instruction={stage.instruction} hint={stage.hint} feedback={feedback} />
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, justifyContent: 'center' }}>
        {values.map((v, i) => {
          const inRange = i >= range.low && i <= range.high;
          return <Chip key={i} label={String(v)} size={52} state={solved && v === target ? 'good' : inRange ? 'idle' : 'dim'} onPress={() => tap(i)} accessibilityLabel={`Cell ${i}, value ${v}`} />;
        })}
      </View>
    </View>
  );
}
