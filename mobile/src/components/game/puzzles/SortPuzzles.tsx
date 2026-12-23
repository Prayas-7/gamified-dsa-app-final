import React, { useState } from 'react';
import { View } from 'react-native';
import { Chip } from '../Chip';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { bubbleSwap, isSorted, itemValue, selectionPick } from '../../../game/puzzleLogic';
import { useTheme } from '../../../theme/ThemeContext';

function Bars({ items, picked, sortedUpTo, onTap }: { items: number[]; picked: number | null; sortedUpTo: number; onTap: (i: number) => void }) {
  const { colors } = useTheme();
  const max = Math.max(...items);
  return (
    <View style={{ flexDirection: 'row', alignItems: 'flex-end', justifyContent: 'center', gap: 8, height: 190 }}>
      {items.map((v, i) => (
        <View key={i} style={{ alignItems: 'center', justifyContent: 'flex-end' }}>
          <Chip
            label={String(v)} size={48}
            accessibilityLabel={`Bar ${i}, value ${v}`}
            state={picked === i ? 'selected' : i < sortedUpTo ? 'good' : 'idle'}
            style={{ height: 40 + (v / max) * 110, alignItems: 'center', justifyContent: 'flex-start', paddingTop: 8 }}
            onPress={() => onTap(i)}
          />
        </View>
      ))}
      <View style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: 1, backgroundColor: colors.border }} />
    </View>
  );
}

/** Tap two neighbouring bars to swap them when they are out of order. */
export function BubbleSortPuzzle({ stage, onSolved }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const [items, setItems] = useState(stage.initialState.map(itemValue) as number[]);
  const [picked, setPicked] = useState<number | null>(null);

  const tap = (i: number) => {
    if (solved) return;
    if (picked === null) return setPicked(i);
    if (picked === i) return setPicked(null);
    const r = bubbleSwap(items, picked, i);
    setPicked(null);
    if (!r.ok) return setFeedback({ kind: 'error', text: r.message });
    setItems(r.items);
    if (isSorted(r.items)) solve('Sorted! Bubble sort done.');
    else setFeedback({ kind: 'info', text: r.message });
  };
  return (
    <View>
      <Prompt instruction={stage.instruction} hint="Tap one bar, then the bar next to it." feedback={feedback} />
      <Bars items={items} picked={picked} sortedUpTo={solved ? items.length : 0} onTap={tap} />
    </View>
  );
}

/** Tap the first unsorted slot and the smallest value to swap them. */
export function SelectionSortPuzzle({ stage, onSolved }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const [items, setItems] = useState(stage.initialState.map(itemValue) as number[]);
  const [sortedIndex, setSortedIndex] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);

  const tap = (i: number) => {
    if (solved) return;
    if (picked === null) return setPicked(i);
    const first = picked;
    setPicked(null);
    const r = selectionPick(items, sortedIndex, first, i);
    if (!r.ok) return setFeedback({ kind: 'error', text: r.message });
    setItems(r.items);
    setSortedIndex(r.sortedIndex);
    if (isSorted(r.items)) solve('Sorted! Selection sort done.');
    else setFeedback({ kind: 'info', text: `${r.message} The first ${r.sortedIndex} bar(s) are now in place.` });
  };
  return (
    <View>
      <Prompt instruction={stage.instruction} hint={`Tap the first unsorted bar (green bars are done), then the smallest bar. Tap the same bar twice if it is already in place.`} feedback={feedback} />
      <Bars items={items} picked={picked} sortedUpTo={sortedIndex} onTap={tap} />
    </View>
  );
}
