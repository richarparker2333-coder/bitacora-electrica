import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../theme/colors';

interface Props {
  value: number; // 0 a 1
  label: string;
  theme: ThemePalette;
}

const N = 30;
const R = 88;
const W = 220;
const H = 124;
const CX = W / 2;
const CY = 108;

// Medidor semicircular hecho con marcas, sin librerías de dibujo.
export function Gauge({ value, label, theme }: Props) {
  const ticks = Array.from({ length: N }, (_, i) => {
    const ang = Math.PI + (i / (N - 1)) * Math.PI;
    const x = CX + R * Math.cos(ang);
    const y = CY + R * Math.sin(ang);
    const on = (i + 0.5) / N <= value;
    return (
      <View
        key={i}
        style={{
          position: 'absolute',
          left: x - 3,
          top: y - 10,
          width: 6,
          height: 20,
          borderRadius: 3,
          backgroundColor: on ? theme.wire : theme.glassLine,
          transform: [{ rotate: `${ang + Math.PI / 2}rad` }],
        }}
      />
    );
  });
  return (
    <View
      style={[styles.panel, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}
      accessible
      accessibilityLabel={`${label}: ${Math.round(value * 100)} por ciento`}
    >
      <View style={{ width: W, height: H }}>
        {ticks}
        <View style={styles.center}>
          <Text style={[styles.pct, { color: theme.ink }]}>{Math.round(value * 100)}%</Text>
          <Text style={[styles.label, { color: theme.muted }]}>{label}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { borderWidth: 1, borderRadius: 22, alignItems: 'center', paddingVertical: 14, marginTop: 14 },
  center: { position: 'absolute', left: 0, right: 0, top: 54, alignItems: 'center' },
  pct: { fontSize: 34, fontWeight: '700' },
  label: { fontSize: 12 },
});
