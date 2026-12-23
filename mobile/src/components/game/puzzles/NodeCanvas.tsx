import React from 'react';
import { View } from 'react-native';
import Svg, { Line } from 'react-native-svg';
import { Chip, ChipState } from '../Chip';
import { useTheme } from '../../../theme/ThemeContext';

export interface CanvasNode { id: string; label: string; px: number; py: number; state?: ChipState }
export interface CanvasEdge { from: string; to: string }

const NODE = 44;

/** Draws edges with SVG and puts a tappable node on top of each point (px,py are 0..1). */
export function NodeCanvas({
  nodes, edges, width, height, onTap,
}: { nodes: CanvasNode[]; edges: CanvasEdge[]; width: number; height: number; onTap: (id: string) => void }) {
  const { colors } = useTheme();
  const inner = { w: width - NODE, h: height - NODE };
  const pos = (n: CanvasNode) => ({ x: NODE / 2 + n.px * inner.w, y: NODE / 2 + n.py * inner.h });
  const byId = new Map(nodes.map((n) => [n.id, n]));
  return (
    <View style={{ width, height, alignSelf: 'center' }}>
      <Svg width={width} height={height} style={{ position: 'absolute' }}>
        {edges.map((e, i) => {
          const a = byId.get(e.from); const b = byId.get(e.to);
          if (!a || !b) return null;
          const p = pos(a); const q = pos(b);
          return <Line key={i} x1={p.x} y1={p.y} x2={q.x} y2={q.y} stroke={colors.border} strokeWidth={2} />;
        })}
      </Svg>
      {nodes.map((n) => {
        const p = pos(n);
        return (
          <Chip key={n.id} label={n.label} size={NODE} state={n.state} onPress={() => onTap(n.id)}
            accessibilityLabel={`Node ${n.label}`}
            style={{ position: 'absolute', left: p.x - NODE / 2, top: p.y - NODE / 2, paddingHorizontal: 0 }} />
        );
      })}
    </View>
  );
}
