import React, { useState } from 'react';
import { View } from 'react-native';
import { Chip } from '../Chip';
import { Prompt } from './Prompt';
import { usePuzzle } from './usePuzzle';
import type { PuzzleProps } from '../types';
import { HASH_BUCKETS } from '../../../game/puzzleLogic';

export function HashPuzzle({ stage, onSolved, onMistake }: PuzzleProps) {
  const { feedback, setFeedback, solved, solve } = usePuzzle(onSolved);
  const [wrong, setWrong] = useState<number | null>(null);

  const tap = (i: number) => {
    if (solved) return;
    if (i === stage.targetValue) return solve(`Correct! It goes in bucket ${i}.`);
    setWrong(i);
    setFeedback({ kind: 'error', text: `Bucket ${i} is not right. Work out Key % ${HASH_BUCKETS}.` });
    onMistake();
  };
  return (
    <View>
      <Prompt instruction={stage.instruction} hint={stage.hint} feedback={feedback} />
      <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'center', flexWrap: 'wrap' }}>
        {Array.from({ length: HASH_BUCKETS }, (_, i) => (
          <Chip key={i} label={String(i)} size={60} accessibilityLabel={`Bucket ${i}`}
            state={solved && i === stage.targetValue ? 'good' : wrong === i ? 'bad' : 'idle'} onPress={() => tap(i)} />
        ))}
      </View>
    </View>
  );
}
