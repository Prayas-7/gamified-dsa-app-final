import React from 'react';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { Button, H1, Muted, Screen } from '../../src/components/ui';
import { LevelPlayer } from '../../src/components/game/LevelPlayer';
import { useAuth } from '../../src/auth/AuthContext';
import { getLevel } from '../../src/game/levels';
import { canonicalTopic, COURSE, isUnlocked } from '../../src/shared/lib/curriculum';
import { View } from 'react-native';

export default function LevelScreen() {
  const { topic } = useLocalSearchParams<{ topic: string }>();
  const router = useRouter();
  const { user } = useAuth();
  const id = canonicalTopic(String(topic));
  const stages = getLevel(id);
  const info = COURSE.find((c) => c.id === id);
  const back = <Button title="Back" variant="secondary" onPress={() => (router.canGoBack() ? router.back() : router.replace('/course'))} />;

  if (!stages || !info) {
    return <Screen><H1>Level not found</H1><Muted style={{ marginBottom: 16 }}>There is no level called "{String(topic)}".</Muted>{back}</Screen>;
  }
  if (!isUnlocked(id, user?.completedLevels ?? [])) {
    return <Screen><H1>Locked</H1><Muted style={{ marginBottom: 16 }}>Finish the previous topic to unlock {info.title}.</Muted>{back}</Screen>;
  }
  return (
    <Screen edges={['top', 'bottom']}>
      <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
        <H1>{info.title}</H1>
        <Button title="Exit" variant="ghost" onPress={() => (router.canGoBack() ? router.back() : router.replace('/course'))} />
      </View>
      <LevelPlayer key={id} levelId={id} topic={id} stages={stages} mode="story" />
    </Screen>
  );
}
