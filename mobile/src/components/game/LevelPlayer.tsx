import React, { useCallback, useState } from 'react';
import { Text, View } from 'react-native';
import { Banner, Body, Button, Card, H1, Muted, ProgressBar } from '../ui';
import { IntroView } from './IntroView';
import { QuizView } from './QuizView';
import { PuzzleHost } from './PuzzleHost';
import { SummaryView } from './SummaryView';
import { useTheme } from '../../theme/ThemeContext';
import type { LevelStage } from '../../shared/types/game';

export const MAX_HEARTS = 5;

/** Runs the stages of one level in order. Hearts are lost on wrong answers; at 0 the level restarts. */
export function LevelPlayer({ levelId, topic, stages, mode }: { levelId: string; topic: string; stages: LevelStage[]; mode: 'story' | 'practice' }) {
  const { colors } = useTheme();
  const [index, setIndex] = useState(0);
  const [hearts, setHearts] = useState(MAX_HEARTS);
  const [run, setRun] = useState(0); // changing this remounts the stage when replaying
  const stage = stages[index];
  const next = useCallback(() => setIndex((i) => Math.min(i + 1, stages.length - 1)), [stages.length]);
  const lose = useCallback(() => setHearts((h) => Math.max(0, h - 1)), []);
  const restart = () => { setIndex(0); setHearts(MAX_HEARTS); setRun((r) => r + 1); };

  if (hearts === 0) {
    return (
      <Card>
        <H1>Out of hearts</H1>
        <Body style={{ marginBottom: 16 }}>Do not worry, mistakes are how you learn. Start the level again when you are ready.</Body>
        <Button title="Try again" onPress={restart} />
      </Card>
    );
  }

  const progress = ((index + 1) / stages.length) * 100;
  return (
    <View>
      <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14 }}>
        <View style={{ flex: 1 }}><ProgressBar percent={progress} /></View>
        <Text accessibilityLabel={`${hearts} hearts left`} style={{ color: colors.danger, fontWeight: '800', fontSize: 16 }}>♥ {hearts}</Text>
      </View>
      {stage.type === 'intro' ? <IntroView key={`${run}-${stage.id}`} stage={stage} onNext={next} /> : null}
      {stage.type === 'quiz' ? <QuizView key={`${run}-${stage.id}`} stage={stage} onCorrect={next} onMistake={lose} /> : null}
      {stage.type === 'summary' ? <SummaryView key={`${run}-${stage.id}`} levelId={levelId} mode={mode} onReplay={restart} /> : null}
      {stage.type !== 'intro' && stage.type !== 'quiz' && stage.type !== 'summary' ? (
        <Card key={`${run}-${stage.id}`}>
          <PuzzleHost topic={topic} stage={stage} onSolved={next} onMistake={lose} />
        </Card>
      ) : null}
      {hearts <= 2 ? <Banner kind="info">Careful, only {hearts} heart{hearts === 1 ? '' : 's'} left.</Banner> : null}
      <Muted style={{ textAlign: 'center', marginTop: 8 }}>Stage {index + 1} of {stages.length}</Muted>
    </View>
  );
}
