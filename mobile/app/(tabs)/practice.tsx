import React from 'react';
import { Pressable, Text, View } from 'react-native';
import { useRouter } from 'expo-router';
import { Banner, Card, H1, Muted, Screen } from '../../src/components/ui';
import { cmsConfigured, PRACTICE_TOPICS } from '../../src/cms/strapi';
import { useTheme } from '../../src/theme/ThemeContext';

export default function Practice() {
  const router = useRouter();
  const { colors } = useTheme();
  const available = cmsConfigured();
  return (
    <Screen>
      <H1>Practice</H1>
      <Muted style={{ marginBottom: 12 }}>Extra challenges from the content server. Each one pays 50 XP (once a minute).</Muted>
      {!available ? (
        <Banner kind="info">Practice challenges are not available: this build has no content server (EXPO_PUBLIC_STRAPI_URL) configured. The course works without it.</Banner>
      ) : null}
      {PRACTICE_TOPICS.map((t) => (
        <Pressable key={t.id} accessibilityRole="button" accessibilityState={{ disabled: !available }} onPress={() => available && router.push(`/challenge/${t.id}`)} style={{ marginBottom: 10 }}>
          <Card style={{ flexDirection: 'row', alignItems: 'center', opacity: available ? 1 : 0.5 }}>
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{t.name}</Text></View>
            <Text style={{ color: colors.muted, fontSize: 20 }}>›</Text>
          </Card>
        </Pressable>
      ))}
    </Screen>
  );
}
