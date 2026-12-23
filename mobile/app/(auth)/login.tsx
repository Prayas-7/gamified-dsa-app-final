import React, { useState } from 'react';
import { Link } from 'expo-router';
import { View } from 'react-native';
import { Banner, Button, H1, Muted, Screen, TextField } from '../../src/components/ui';
import { useAuth } from '../../src/auth/AuthContext';
import { errorMessage } from '../../src/api/client';
import { validateEmail } from '../../src/game/validation';
import { useTheme } from '../../src/theme/ThemeContext';
import { Text } from 'react-native';

export default function Login() {
  const { login } = useAuth();
  const { colors } = useTheme();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const submit = async () => {
    const problem = validateEmail(email) ?? (password ? null : 'Enter your password');
    if (problem) return setError(problem);
    setBusy(true);
    setError(null);
    try {
      await login(email.trim(), password);
    } catch (e) {
      setError(errorMessage(e, 'Could not sign in.'));
      setBusy(false);
    }
  };

  return (
    <Screen>
      <View style={{ marginTop: 40, marginBottom: 24 }}>
        <H1>Welcome back</H1>
        <Muted>Sign in to keep your XP and streak.</Muted>
      </View>
      {error ? <Banner kind="error">{error}</Banner> : null}
      <TextField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" textContentType="emailAddress" />
      <TextField label="Password" value={password} onChangeText={setPassword} secureTextEntry autoComplete="password" textContentType="password" onSubmitEditing={submit} />
      <Button title="Sign in" onPress={submit} loading={busy} testID="login-submit" />
      <View style={{ marginTop: 16, gap: 12, alignItems: 'center' }}>
        <Link href="/forgot-password"><Text style={{ color: colors.primary, fontWeight: '600' }}>Forgot password?</Text></Link>
        <Link href="/signup"><Text style={{ color: colors.primary, fontWeight: '600' }}>New here? Create an account</Text></Link>
      </View>
    </Screen>
  );
}
