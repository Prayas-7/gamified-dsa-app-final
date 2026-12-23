import React from 'react';
import { Pressable, Text, ViewStyle } from 'react-native';
import { useTheme } from '../../theme/ThemeContext';

export type ChipState = 'idle' | 'selected' | 'good' | 'bad' | 'dim';

/** A tappable cell / node / bucket shared by most puzzles. */
export function Chip({
  label, onPress, state = 'idle', size = 56, disabled, style, accessibilityLabel, testID,
}: {
  label: string; onPress?: () => void; state?: ChipState; size?: number; disabled?: boolean; style?: ViewStyle;
  accessibilityLabel?: string; testID?: string;
}) {
  const { colors } = useTheme();
  const bg = { idle: colors.card, selected: colors.tintPrimary, good: colors.tintSuccess, bad: colors.tintDanger, dim: colors.background }[state];
  const border = { idle: colors.border, selected: colors.primary, good: colors.success, bad: colors.danger, dim: colors.border }[state];
  return (
    <Pressable
      testID={testID}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected: state === 'selected', disabled: !!disabled }}
      onPress={disabled ? undefined : onPress}
      style={[
        {
          minWidth: size, height: size, paddingHorizontal: 10, borderRadius: 12, borderWidth: 2, borderColor: border,
          backgroundColor: bg, alignItems: 'center', justifyContent: 'center', opacity: state === 'dim' ? 0.45 : 1,
        },
        style,
      ]}
    >
      <Text style={{ color: colors.text, fontSize: 18, fontWeight: '700' }}>{label}</Text>
    </Pressable>
  );
}
