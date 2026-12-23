import React, { useState } from 'react';
import { Link } from 'expo-router';
import { Text, View } from 'react-native';
import { Banner, Button, H1, Muted, Screen, TextField } from '../../src/components/ui';
import { authApi } from '../../src/api/endpoints';
import { errorMessage } from '../../src/api/client';
import { validateEmail, validateOtp, validatePassword } from '../../src/game/validation';
import { useTheme } from '../../src/theme/ThemeContext';

/** Two steps, same as the website: ask for a 6-digit code by email, then set a new password. */
export default function ForgotPassword() {
  const { colors } = useTheme();
  const [step, setStep] = useState<'email' | 'reset' | 'done'>('email');
  const [email, setEmail] = useState('');
  const [otp, setOtp] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const run = async (fn: () => Promise<void>) => {
    setBusy(true);
    setError(null);
    try { await fn(); } catch (e) { setError(errorMessage(e)); } finally { setBusy(false); }
  };

  const sendCode = () => {
    const problem = validateEmail(email);
    if (problem) return setError(problem);
    void run(async () => {
      const r = await authApi.forgotPassword(email.trim());
      setInfo(r.message);
      setStep('reset');
    });
  };
  const reset = () => {
    const problem = validateOtp(otp) ?? validatePassword(password);
    if (problem) return setError(problem);
    void run(async () => {
      await authApi.resetPassword(email.trim(), otp, password);
      setStep('done');
    });
  };

  return (
    <Screen>
      <View style={{ marginTop: 24, marginBottom: 24 }}>
        <H1>Reset password</H1>
        <Muted>{step === 'email' ? 'We will email you a 6-digit code.' : step === 'reset' ? 'Enter the code we emailed and choose a new password.' : 'All set.'}</Muted>
      </View>
      {error ? <Banner kind="error">{error}</Banner> : null}
      {info && step === 'reset' ? <Banner kind="info">{info}</Banner> : null}
      {step === 'email' ? (
        <>
          <TextField label="Email" value={email} onChangeText={setEmail} keyboardType="email-address" />
          <Button title="Send code" onPress={sendCode} loading={busy} />
        </>
      ) : null}
      {step === 'reset' ? (
        <>
          <TextField label="6-digit code" value={otp} onChangeText={setOtp} keyboardType="number-pad" maxLength={6} />
          <TextField label="New password (8+ characters)" value={password} onChangeText={setPassword} secureTextEntry />
          <Button title="Set new password" onPress={reset} loading={busy} />
        </>
      ) : null}
      {step === 'done' ? <Banner kind="success">Your password was changed. You can sign in now.</Banner> : null}
      <View style={{ marginTop: 16, alignItems: 'center' }}>
        <Link href="/login"><Text style={{ color: colors.primary, fontWeight: '600' }}>Back to sign in</Text></Link>
      </View>
    </Screen>
  );
}
