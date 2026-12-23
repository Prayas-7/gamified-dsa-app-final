import React from 'react';
import { View } from 'react-native';
import { Banner, Body, Muted } from '../../ui';

export function Prompt({
  instruction, hint, feedback,
}: {
  instruction: string; hint?: string; feedback: { kind: 'error' | 'success' | 'info'; text: string } | null;
}) {
  return (
    <View>
      <Body style={{ fontWeight: '700', marginBottom: 6 }}>{instruction}</Body>
      {hint ? <Muted>Hint: {hint}</Muted> : null}
      <View style={{ minHeight: 56 }}>{feedback ? <Banner kind={feedback.kind}>{feedback.text}</Banner> : null}</View>
    </View>
  );
}
