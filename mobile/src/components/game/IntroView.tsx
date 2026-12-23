import React from 'react';
import { View } from 'react-native';
import Svg, { Circle, Line } from 'react-native-svg';
import { Body, Button, Card, H1 } from '../ui';
import { Chip } from './Chip';
import { useTheme } from '../../theme/ThemeContext';
import type { IntroStage } from '../../shared/types/game';

function Visual({ type }: { type?: IntroStage['visualType'] }) {
  const { colors } = useTheme();
  if (!type) return null;
  if (type === 'locker-row' || type === 'sequential-scan') {
    return (
      <View style={{ flexDirection: 'row', gap: 8, justifyContent: 'center', marginVertical: 16 }}>
        {[0, 1, 2, 3, 4].map((i) => (
          <View key={i} style={{ alignItems: 'center' }}>
            <Chip label={String(i * 7 + 3)} size={48} state={type === 'sequential-scan' && i < 3 ? 'selected' : 'idle'} />
            <Body style={{ color: colors.muted, fontSize: 12 }}>[{i}]</Body>
          </View>
        ))}
      </View>
    );
  }
  if (type === 'stack-visual') {
    return (
      <View style={{ alignItems: 'center', gap: 6, marginVertical: 16 }}>
        {['top', '', 'bottom'].map((l, i) => <Chip key={i} label={['15', '10', '5'][i]} size={44} style={{ width: 120 }} state={i === 0 ? 'selected' : 'idle'} accessibilityLabel={l} />)}
      </View>
    );
  }
  // tree and graph: a small fixed diagram
  const pts = type === 'tree'
    ? [[110, 20], [60, 70], [160, 70], [30, 120], [90, 120]]
    : [[40, 30], [110, 20], [180, 50], [70, 110], [150, 110]];
  const links = type === 'tree' ? [[0, 1], [0, 2], [1, 3], [1, 4]] : [[0, 1], [1, 2], [0, 3], [1, 3], [2, 4], [3, 4]];
  return (
    <View style={{ alignItems: 'center', marginVertical: 16 }}>
      <Svg width={220} height={140}>
        {links.map(([a, b], i) => <Line key={i} x1={pts[a][0]} y1={pts[a][1]} x2={pts[b][0]} y2={pts[b][1]} stroke={colors.border} strokeWidth={2} />)}
        {pts.map(([x, y], i) => <Circle key={i} cx={x} cy={y} r={14} fill={colors.tintPrimary} stroke={colors.primary} strokeWidth={2} />)}
      </Svg>
    </View>
  );
}

export function IntroView({ stage, onNext }: { stage: IntroStage; onNext: () => void }) {
  return (
    <Card>
      <H1>{stage.title}</H1>
      <Visual type={stage.visualType} />
      <Body style={{ marginBottom: 20 }}>{stage.content}</Body>
      <Button title="Continue" onPress={onNext} />
    </Card>
  );
}
