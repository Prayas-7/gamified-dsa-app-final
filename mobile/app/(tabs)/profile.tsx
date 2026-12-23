import React, { useState } from 'react';
import { Text, View } from 'react-native';
import { Banner, Body, Button, Card, confirmAction, H1, Muted, ProgressBar, Screen, TextField } from '../../src/components/ui';
import { useAuth, useUser } from '../../src/auth/AuthContext';
import { authApi } from '../../src/api/endpoints';
import { errorMessage } from '../../src/api/client';
import { achievementsFor } from '../../src/game/achievements';
import { validateUsername } from '../../src/game/validation';
import { ThemeChoice, useTheme } from '../../src/theme/ThemeContext';
import { COURSE } from '../../src/shared/lib/curriculum';

const CHOICES: { id: ThemeChoice; label: string }[] = [
  { id: 'system', label: 'System' }, { id: 'light', label: 'Light' }, { id: 'dark', label: 'Dark' },
];

export default function Profile() {
  const user = useUser();
  const { logout, setUsername, deleteAccount } = useAuth();
  const { colors, choice, setChoice } = useTheme();
  const [name, setName] = useState(user.username);
  const [editing, setEditing] = useState(false);
  const [message, setMessage] = useState<{ kind: 'error' | 'success'; text: string } | null>(null);
  const [busy, setBusy] = useState(false);
  const badges = achievementsFor(user);

  const saveName = async () => {
    const problem = validateUsername(name);
    if (problem) return setMessage({ kind: 'error', text: problem });
    setBusy(true);
    try {
      const r = await authApi.rename(name.trim());
      setUsername(r.username);
      setName(r.username);
      setEditing(false);
      setMessage({ kind: 'success', text: 'Username updated.' });
    } catch (e) {
      setMessage({ kind: 'error', text: errorMessage(e) });
    } finally { setBusy(false); }
  };

  const remove = () =>
    confirmAction('Delete account?', 'This permanently deletes your account and all progress. It cannot be undone.', 'Delete', async () => {
      try { await deleteAccount(); } catch (e) { setMessage({ kind: 'error', text: errorMessage(e) }); }
    });

  return (
    <Screen>
      <H1>{user.username}</H1>
      <Muted style={{ marginBottom: 12 }}>{user.email}</Muted>
      {message ? <Banner kind={message.kind}>{message.text}</Banner> : null}

      <Card style={{ flexDirection: 'row', justifyContent: 'space-around', marginBottom: 12 }}>
        {[['Level', user.level], ['XP', user.xp], ['Streak', user.streak], ['Topics', `${user.completedLevels.length}/${COURSE.length}`]].map(([l, v]) => (
          <View key={String(l)} style={{ alignItems: 'center' }}>
            <Text style={{ color: colors.text, fontSize: 20, fontWeight: '800' }}>{v}</Text>
            <Muted style={{ fontSize: 12 }}>{l}</Muted>
          </View>
        ))}
      </Card>

      <Body style={{ fontWeight: '800', marginVertical: 8 }}>Achievements</Body>
      {badges.map((b) => (
        <Card key={b.id} style={{ marginBottom: 8, opacity: b.unlocked ? 1 : 0.7, borderColor: b.unlocked ? colors.success : colors.border }}>
          <View style={{ flexDirection: 'row', justifyContent: 'space-between' }}>
            <Text style={{ color: colors.text, fontWeight: '700' }}>{b.unlocked ? '🏆 ' : ''}{b.title}</Text>
            <Muted>{b.current}/{b.needed}</Muted>
          </View>
          <Muted style={{ marginBottom: 8 }}>{b.description}</Muted>
          <ProgressBar percent={(b.current / b.needed) * 100} color={b.unlocked ? colors.success : colors.primary} />
        </Card>
      ))}

      <Body style={{ fontWeight: '800', marginVertical: 8 }}>Settings</Body>
      <Card style={{ marginBottom: 12 }}>
        <Muted style={{ marginBottom: 8 }}>Theme</Muted>
        <View style={{ flexDirection: 'row', gap: 8 }}>
          {CHOICES.map((c) => (
            <Button key={c.id} title={c.label} variant={choice === c.id ? 'primary' : 'secondary'} onPress={() => setChoice(c.id)} style={{ flex: 1, paddingHorizontal: 4 }} />
          ))}
        </View>
      </Card>
      <Card style={{ marginBottom: 12 }}>
        {editing ? (
          <>
            <TextField label="New username" value={name} onChangeText={setName} autoCapitalize="words" />
            <View style={{ flexDirection: 'row', gap: 8 }}>
              <Button title="Save" onPress={saveName} loading={busy} style={{ flex: 1 }} />
              <Button title="Cancel" variant="secondary" onPress={() => { setEditing(false); setName(user.username); }} style={{ flex: 1 }} />
            </View>
          </>
        ) : (
          <Button title="Change username" variant="secondary" onPress={() => { setMessage(null); setEditing(true); }} />
        )}
      </Card>

      <View style={{ gap: 10 }}>
        <Button title="Sign out" variant="secondary" onPress={() => void logout()} testID="signout" />
        <Button title="Delete account" variant="danger" onPress={remove} />
      </View>
    </Screen>
  );
}
