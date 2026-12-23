import React from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { ThemePalette } from '../../theme/colors';

interface Props {
  label: string;
  on: boolean;
  onPress: () => void;
  theme: ThemePalette;
  color?: string;
  dim?: boolean;
}

// Botón de filtro con forma de píldora (usado en todos los selectores de Normativa)
export function Chip({ label, on, onPress, theme, color, dim }: Props) {
  const c = color ?? theme.wire;
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[
        styles.chip,
        { backgroundColor: on ? c + '2E' : theme.glass, borderColor: on ? c : theme.glassLine, opacity: dim && !on ? 0.45 : 1 },
      ]}
    >
      <Text style={[styles.text, { color: on ? theme.ink : theme.muted }, on && styles.on]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  text: { fontSize: 13, fontWeight: '600' },
  on: { fontWeight: '800' },
});
