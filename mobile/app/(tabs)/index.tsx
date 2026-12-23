import React from 'react';
import { RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Body, Button, Card, ErrorState, H1, Loading, Muted, ProgressBar, Screen } from '../../src/components/ui';
import { useApi } from '../../src/hooks/useApi';
import { gameApi } from '../../src/api/endpoints';
import { COURSE } from '../../src/shared/lib/curriculum';
import { levelProgressPercent } from '../../src/shared/lib/xp';
import { useTheme } from '../../src/theme/ThemeContext';

export default function Home() {
  const router = useRouter();
  const { colors } = useTheme();
  const { data, error, loading, reload } = useApi(gameApi.dashboard);

  if (!data && loading) return <Loading label="Loading your progress…" />;
  if (!data) return <Screen><ErrorState message={error ?? 'Could not load your dashboard.'} onRetry={reload} /></Screen>;

  const next = COURSE.find((c) => c.id === data.nextTopic);
  const percent = levelProgressPercent(data.xp, data.level);
  const toNext = 100 * data.level ** 2 - data.xp;

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />}>
      <H1>Hi, {data.username}</H1>
      <Muted style={{ marginBottom: 16 }}>Keep your streak alive.</Muted>

      <Card style={{ marginBottom: 12 }}>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', marginBottom: 8 }}>
          <Body style={{ fontWeight: '800' }}>Level {data.level}</Body>
          <Muted>{data.xp} XP</Muted>
        </View>
        <ProgressBar percent={percent} />
        <Muted style={{ marginTop: 8 }}>{toNext} XP to level {data.level + 1}</Muted>
      </Card>

      <View style={{ flexDirection: 'row', gap: 12, marginBottom: 12 }}>
        <Card style={{ flex: 1 }}>
          <Text style={{ color: colors.warning, fontSize: 28, fontWeight: '800' }}>🔥 {data.streak}</Text>
          <Muted>day streak</Muted>
        </Card>
        <Card style={{ flex: 1 }}>
          <Text style={{ color: colors.success, fontSize: 28, fontWeight: '800' }}>{data.completedLevels.length}/{COURSE.length}</Text>
          <Muted>topics done</Muted>
        </Card>
      </View>

      <Card style={{ marginBottom: 12 }}>
        <Body style={{ fontWeight: '800', marginBottom: 10 }}>Last 7 days</Body>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
          {data.activityGraph.map((d) => (
            <View key={d.day} style={{ alignItems: 'center', gap: 6 }}>
              <View accessibilityLabel={`${d.day}: ${d.active ? 'active' : 'no activity'}`} style={{ width: 32, height: 32, borderRadius: 8, backgroundColor: d.active ? colors.success : colors.border }} />
              <Muted style={{ fontSize: 12 }}>{d.day}</Muted>
            </View>
          ))}
        </View>
      </Card>

      <Card>
        <Body style={{ fontWeight: '800', marginBottom: 4 }}>{next ? 'Up next' : 'Course complete 🎉'}</Body>
        {next ? (
          <>
            <Muted style={{ marginBottom: 12 }}>{next.title}</Muted>
            <Button title="Continue learning" onPress={() => router.push(`/level/${next.id}`)} testID="continue" />
          </>
        ) : (
          <Muted>You finished every topic. Replay any level from the Course tab or try Practice.</Muted>
        )}
      </Card>
    </Screen>
  );
}
