import React from 'react';
import { StatusBar } from 'expo-status-bar';
import { Stack } from 'expo-router';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { View } from 'react-native';
import { AuthProvider, useAuth } from '../src/auth/AuthContext';
import { ThemeProvider, useTheme } from '../src/theme/ThemeContext';
import { Banner, Button, H1, Loading, Muted } from '../src/components/ui';
import { API_URL } from '../src/config';

function Unreachable() {
  const { retryBoot, logout } = useAuth();
  const { colors } = useTheme();
  return (
    <View style={{ flex: 1, justifyContent: 'center', padding: 24, backgroundColor: colors.background }}>
      <H1>Can't reach the server</H1>
      <Muted style={{ marginBottom: 12 }}>Check your internet connection. If you are on a free host the server may be waking up, which can take up to a minute.</Muted>
      <Banner kind="info">Server: {API_URL}</Banner>
      <Button title="Try again" onPress={retryBoot} style={{ marginBottom: 10 }} />
      <Button title="Sign out" variant="ghost" onPress={() => void logout()} />
    </View>
  );
}

function RootNavigator() {
  const { status } = useAuth();
  const { isDark, colors } = useTheme();
  if (status === 'loading') return <Loading label="Starting…" />;
  if (status === 'unreachable') return <Unreachable />;
  const signedIn = status === 'signedIn';
  return (
    <>
      <StatusBar style={isDark ? 'light' : 'dark'} />
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.background } }}>
        <Stack.Protected guard={signedIn}>
          <Stack.Screen name="(tabs)" />
          <Stack.Screen name="level/[topic]" />
          <Stack.Screen name="challenge/[topic]" />
        </Stack.Protected>
        <Stack.Protected guard={!signedIn}>
          <Stack.Screen name="(auth)" />
        </Stack.Protected>
      </Stack>
    </>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <ThemeProvider>
        <AuthProvider>
          <RootNavigator />
        </AuthProvider>
      </ThemeProvider>
    </SafeAreaProvider>
  );
}
