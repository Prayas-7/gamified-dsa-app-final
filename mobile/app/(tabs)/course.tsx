import React from 'react';
import { Pressable, RefreshControl, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Banner, Card, H1, Muted, Screen } from '../../src/components/ui';
import { useAuth } from '../../src/auth/AuthContext';
import { COURSE, isUnlocked } from '../../src/shared/lib/curriculum';
import { levelXp } from '../../src/game/levels';
import { useTheme } from '../../src/theme/ThemeContext';
import { useFocusEffect } from 'expo-router';
import { useCallback, useState } from 'react';

export default function Course() {
  const router = useRouter();
  const { colors } = useTheme();
  const { user, refresh } = useAuth();
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);
  const completed = user?.completedLevels ?? [];

  const reload = useCallback(async () => {
    setRefreshing(true);
    try { await refresh(); } catch { /* keep showing what we have */ }
    setRefreshing(false);
  }, [refresh]);
  useFocusEffect(useCallback(() => { void reload(); }, [reload]));

  return (
    <Screen refreshControl={<RefreshControl refreshing={refreshing} onRefresh={reload} tintColor={colors.primary} />}>
      <H1>Course</H1>
      <Muted style={{ marginBottom: 12 }}>Finish each topic to unlock the next one.</Muted>
      {notice ? <Banner kind="info">{notice}</Banner> : null}
      {COURSE.map((topic, i) => {
        const done = completed.includes(topic.id);
        const open = isUnlocked(topic.id, completed);
        return (
          <Pressable
            key={topic.id}
            accessibilityRole="button"
            accessibilityLabel={`${topic.title}, ${done ? 'completed' : open ? 'unlocked' : 'locked'}`}
            onPress={() => {
              if (open) { setNotice(null); router.push(`/level/${topic.id}`); }
              else setNotice(`Finish "${COURSE[i - 1].title}" to unlock "${topic.title}".`);
            }}
            style={{ marginBottom: 10 }}
          >
            <Card style={{ flexDirection: 'row', alignItems: 'center', gap: 14, opacity: open ? 1 : 0.55, borderColor: done ? colors.success : colors.border }}>
              <View style={{ width: 44, height: 44, borderRadius: 22, alignItems: 'center', justifyContent: 'center', backgroundColor: done ? colors.tintSuccess : open ? colors.tintPrimary : colors.border }}>
                <Text style={{ fontSize: 18, color: colors.text }}>{done ? '✓' : open ? i + 1 : '🔒'}</Text>
              </View>
              <View style={{ flex: 1 }}>
                <Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{topic.title}</Text>
                <Muted>{done ? 'Completed' : open ? `Up to ${levelXp(topic.id)} XP` : 'Locked'}</Muted>
              </View>
            </Card>
          </Pressable>
        );
      })}
    </Screen>
  );
}
