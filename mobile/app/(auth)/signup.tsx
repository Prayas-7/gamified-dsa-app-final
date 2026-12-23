import React, { useState } from 'react';
import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { Banner, Button, H1, Muted, Screen, TextField } from '../../src/components/ui';
import { useAuth } from '../../src/auth/AuthContext';
import { errorMessage } from '../../src/api/client';
import { validateEmail, validatePassword, validateUsername } from '../../src/game/validation';
import { useTheme } from '../../src/theme/ThemeContext';

export default function Signup() {
  const { signup } = useAuth();
  const { colors } = useTheme();
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const problem = validateUsername(username) ?? validateEmail(email) ?? validatePassword(password)
      ?? (password !== confirm ? 'Passwords do not match' : null);
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      await signup(username.trim(), email.trim(), password, confirm);
    } catch (e) {
      setError(errorMessage(e, 'Could not create the account.'));
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ marginTop: 24, marginBottom: 24 }}>
        <H1>Create your account</H1>
        <Muted>Start with Arrays and work your way up.</Muted>
      </View>
      {error ? <Banner kind="error">{error}</Banner> : null}
      <TextField label="Username" value={username} onChangeText={setUsername} autoCapitalize="words" />
      <TextField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" />
      <TextField label="Password (8+ characters)" value={password} onChangeText={setPassword} secureTextEntry />
      <TextField label="Confirm password" value={confirm} onChangeText={setConfirm} secureTextEntry onSubmitEditing={submit} />
      <Button title="Create account" onPress={submit} loading={busy} testID="signup-submit" />
      <View style={{ marginTop: 16, alignItems: 'center' }}>
        <Link href="/login"><Text style={{ color: colors.primary, fontWeight: '600' }}>Already have an account? Sign in</Text></Link>
      </View>
    </Screen>
  );
}
