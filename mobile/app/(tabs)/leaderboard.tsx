import React from 'react';
import { RefreshControl, Text, View } from 'react-native';
import { Card, ErrorState, H1, Loading, Muted, Screen } from '../../src/components/ui';
import { useApi } from '../../src/hooks/useApi';
import { gameApi } from '../../src/api/endpoints';
import { useAuth } from '../../src/auth/AuthContext';
import { useTheme } from '../../src/theme/ThemeContext';

export default function Leaderboard() {
  const { colors } = useTheme();
  const { user } = useAuth();
  const { data, error, loading, reload } = useApi(gameApi.leaderboard);

  if (!data && loading) return <Loading label="Loading ranks…" />;
  if (!data) return <Screen><ErrorState message={error ?? 'Could not load the leaderboard.'} onRetry={reload} /></Screen>;

  return (
    <Screen refreshControl={<RefreshControl refreshing={loading} onRefresh={reload} tintColor={colors.primary} />}>
      <H1>Leaderboard</H1>
      <Muted style={{ marginBottom: 12 }}>Top 10 players by XP.</Muted>
      {data.length === 0 ? <Muted>No one has earned XP yet. Be the first!</Muted> : null}
      {data.map((p, i) => {
        const me = p._id === user?._id;
        return (
          <Card key={p._id} style={{ flexDirection: 'row', alignItems: 'center', marginBottom: 8, borderColor: me ? colors.primary : colors.border, backgroundColor: me ? colors.tintPrimary : colors.card }}>
            <Text style={{ width: 36, color: i < 3 ? colors.warning : colors.muted, fontWeight: '800', fontSize: 18 }}>{i + 1}</Text>
            <View style={{ flex: 1 }}><Text style={{ color: colors.text, fontWeight: '700', fontSize: 16 }}>{p.username}{me ? ' (you)' : ''}</Text></View>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{p.xp} XP</Text>
          </Card>
        );
      })}
    </Screen>
  );
}
