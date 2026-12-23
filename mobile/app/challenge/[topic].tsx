import React, { useMemo } from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { View } from 'react-native';
import { Banner, Button, ErrorState, H1, Loading, Muted, Screen } from '../../src/components/ui';
import { LevelPlayer } from '../../src/components/game/LevelPlayer';
import { useApi } from '../../src/hooks/useApi';
import { getChallengesByTopic, PRACTICE_TOPICS } from '../../src/cms/strapi';
import type { LevelStage } from '../../src/shared/types/game';

export default function ChallengeScreen() {
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const router = useRouter();
  const id = String(topic);
  const info = PRACTICE_TOPICS.find((t) => t.id === id);
  const { data, error, loading, reload } = useApi(() => getChallengesByTopic(id));

  const stages = useMemo<LevelStage[]>(
    () => (data ? [...data, { id: 'practice-summary', type: 'summary', xpReward: 50, mode: 'practice' }] : []),
    [data],
  );
  const exit = () => (router.canGoBack() ? router.back() : router.replace('/practice'));

  if (!info) return <Screen><H1>Not found</H1><Button title="Back" variant="secondary" onPress={exit} /></Screen>;
  if (!data && loading) return <Loading label="Loading challenges…" />;
  if (!data) return <Screen><ErrorState message={error ?? 'Could not load challenges.'} onRetry={reload} /><Button title="Back" variant="ghost" onPress={exit} /></Screen>;
  if (data.length === 0) {
    return <Screen><H1>{info.name}</H1><Banner kind="info">No challenges have been published for this topic yet.</Banner><Button title="Back" variant="secondary" onPress={exit} /></Screen>;
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 4 }}>
        <H1>{info.name}</H1>
        <Button title="Exit" variant="ghost" onPress={exit} />
      </View>
      <Muted style={{ marginBottom: 12 }}>Practice challenge</Muted>
      <LevelPlayer levelId={id} topic={id} stages={stages} mode="practice" />
    </Screen>
  );
}
