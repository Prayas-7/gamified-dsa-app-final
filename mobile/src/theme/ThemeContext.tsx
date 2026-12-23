import React, { createContext, useContext, useEffect, useMemo, useState } from 'react';
import { useColorScheme } from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';

export interface Colors {
  background: string;
  card: string;
  border: string;
  text: string;
  muted: string;
  primary: string;
  onPrimary: string;
  success: string;
  danger: string;
  warning: string;
  tintPrimary: string;
  tintSuccess: string;
  tintDanger: string;
}

const dark: Colors = {
  background: '#09090b', card: '#131316', border: '#27272a', text: '#fafafa', muted: '#a1a1aa',
  primary: '#6366f1', onPrimary: '#ffffff', success: '#10b981', danger: '#ef4444', warning: '#f59e0b',
  tintPrimary: 'rgba(99,102,241,0.15)', tintSuccess: 'rgba(16,185,129,0.15)', tintDanger: 'rgba(239,68,68,0.15)',
};
const light: Colors = {
  background: '#f8fafc', card: '#ffffff', border: '#e2e8f0', text: '#0f172a', muted: '#64748b',
  primary: '#4f46e5', onPrimary: '#ffffff', success: '#059669', danger: '#dc2626', warning: '#d97706',
  tintPrimary: 'rgba(79,70,229,0.10)', tintSuccess: 'rgba(5,150,105,0.12)', tintDanger: 'rgba(220,38,38,0.10)',
};

export type ThemeChoice = 'system' | 'light' | 'dark';
const STORAGE_KEY = 'theme-choice';

interface ThemeValue {
  colors: Colors;
  isDark: boolean;
  choice: ThemeChoice;
  setChoice: (c: ThemeChoice) => void;
}

const ThemeContext = createContext<ThemeValue>({ colors: dark, isDark: true, choice: 'system', setChoice: () => {} });

export function ThemeProvider({ children }: { children: React.ReactNode }) {
  const system = useColorScheme();
  const [choice, setChoiceState] = useState<ThemeChoice>('system');

  useEffect(() => {
    AsyncStorage.getItem(STORAGE_KEY)
      .then((saved) => {
        if (saved === 'light' || saved === 'dark' || saved === 'system') setChoiceState(saved);
      })
      .catch(() => {});
  }, []);

  const value = useMemo<ThemeValue>(() => {
    const isDark = choice === 'system' ? system !== 'light' : choice === 'dark';
    return {
      colors: isDark ? dark : light,
      isDark,
      choice,
      setChoice: (c) => {
        setChoiceState(c);
        AsyncStorage.setItem(STORAGE_KEY, c).catch(() => {});
      },
    };
  }, [choice, system]);

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export const useTheme = () => useContext(ThemeContext);
