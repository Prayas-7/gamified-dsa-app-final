import React, { useCallback, useEffect, useRef, useState } from 'react';
import { View } from 'react-native';
import { useRouter } from 'expo-router';
import { Banner, Body, Button, Card, H1, Muted } from '../ui';
import { gameApi } from '../../api/endpoints';
import { errorMessage } from '../../api/client';
import { useAuth } from '../../auth/AuthContext';
import type { ProgressResult } from '../../api/types';

/**
 * Finishing a level. The app only reports WHICH level and mode; the server decides the XP
 * and the numbers it sends back are what we show. Saving runs once, with a retry button if it fails.
 */
export function SummaryView({ levelId, mode, onReplay }: { levelId: string; mode: 'story' | 'practice'; onReplay: () => void }) {
  const router = useRouter();
  const { applyProgress } = useAuth();
  const [result, setResult] = useState<ProgressResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(true);
  const started = useRef(false);

  const save = useCallback(async () => {
    setSaving(true);
    setError(null);
    try {
      const r = await gameApi.saveProgress(levelId, mode);
      setResult(r);
      applyProgress(r);
    } catch (e) {
      setError(errorMessage(e, 'Could not save your progress.'));
    } finally {
      setSaving(false);
    }
  }, [levelId, mode, applyProgress]);

  useEffect(() => {
    if (started.current) return;
    started.current = true;
    void save();
  }, [save]);

  return (
    <Card>
      <H1>{mode === 'practice' ? 'Challenge complete!' : 'Level complete!'}</H1>
      {saving ? <Muted>Saving your progress…</Muted> : null}
      {error ? (
        <View>
          <Banner kind="error">{error}</Banner>
          <Button title="Retry saving" onPress={save} />
        </View>
      ) : null}
      {result ? (
        <View style={{ marginVertical: 12 }}>
          <Body style={{ fontSize: 28, fontWeight: '800' }} testID="xp-awarded">
            {result.xpAwarded > 0 ? `+${result.xpAwarded} XP` : 'No new XP'}
          </Body>
          {result.xpAwarded === 0 ? (
            <Muted>{mode === 'practice' ? 'Practice XP has a short cooldown. Try again in a minute.' : 'You already completed this level, so replaying does not pay twice.'}</Muted>
          ) : null}
          {result.leveledUp ? <Banner kind="success">You reached level {result.level}!</Banner> : null}
          <Muted style={{ marginTop: 8 }}>Total {result.xp} XP · Level {result.level} · {result.streak} day streak</Muted>
        </View>
      ) : null}
      {result ? (
        <View style={{ gap: 10, marginTop: 8 }}>
          <Button title="Back to course" onPress={() => router.replace(mode === 'practice' ? '/practice' : '/course')} />
          <Button title="Play again" variant="secondary" onPress={onReplay} />
        </View>
      ) : null}
    </Card>
  );
}
