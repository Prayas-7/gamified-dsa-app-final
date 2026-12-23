import React, { useState } from 'react';
import { View } from 'react-native';
import { Banner, Body, Card } from '../ui';
import { quizIsCorrect } from '../../game/puzzleLogic';
import { useSafeTimeout } from '../../hooks/useSafeTimeout';
import type { QuizStage } from '../../shared/types/game';
import { Pressable, Text } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export function QuizView({ stage, onCorrect, onMistake }: { stage: QuizStage; onCorrect: () => void; onMistake: () => void }) {
  const { colors } = useTheme();
  const later = useSafeTimeout();
  const [wrong, setWrong] = useState<string[]>([]);
  const [right, setRight] = useState<string | null>(null);

  const choose = (option: string) => {
    if (right || wrong.includes(option)) return;
    if (quizIsCorrect(option, stage.correctAnswer)) {
      setRight(option);
      later(onCorrect, 900);
    } else {
      setWrong((w) => [...w, option]);
      onMistake();
    }
  };

  return (
    <Card>
      <Body style={{ fontWeight: '800', fontSize: 18, marginBottom: 14 }}>{stage.question}</Body>
      {stage.options.map((o) => {
        const state = right === o ? 'good' : wrong.includes(o) ? 'bad' : 'idle';
        const border = { good: colors.success, bad: colors.danger, idle: colors.border }[state];
        const bg = { good: colors.tintSuccess, bad: colors.tintDanger, idle: colors.background }[state];
        return (
          <Pressable key={o} accessibilityRole="button" accessibilityLabel={o} onPress={() => choose(o)}
            style={{ borderWidth: 2, borderColor: border, backgroundColor: bg, borderRadius: 12, padding: 14, marginBottom: 10, opacity: wrong.includes(o) ? 0.6 : 1 }}>
            <Text style={{ color: colors.text, fontSize: 16, fontWeight: '600' }}>{o}</Text>
          </Pressable>
        );
      })}
      <View style={{ minHeight: 48 }}>
        {right ? <Banner kind="success">Correct!</Banner> : wrong.length ? <Banner kind="error">Not quite. Try another answer.</Banner> : null}
      </View>
    </Card>
  );
}

