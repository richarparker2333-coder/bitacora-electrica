import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../../theme/colors';
import type { FactType } from '../../types/facts';

export type TypeFilter = 'todo' | FactType;

interface Props {
  value: TypeFilter;
  onChange: (v: TypeFilter) => void;
  counts: Record<TypeFilter, number>;
  theme: ThemePalette;
}

const OPTIONS: { key: TypeFilter; label: string }[] = [
  { key: 'todo', label: 'Todo' },
  { key: 'curiosidad', label: 'Curiosidades' },
  { key: 'ficha_tecnica', label: 'Fichas técnicas' },
];

// Selector de tipo: Todo, Curiosidades y Fichas técnicas.
export function TypeSelector({ value, onChange, counts, theme }: Props) {
  return (
    <View style={[styles.wrap, { backgroundColor: theme.glass, borderColor: theme.glassLine }]} accessibilityRole="tablist">
      {OPTIONS.map((o) => {
        const on = value === o.key;
        return (
          <Pressable
            key={o.key}
            onPress={() => onChange(o.key)}
            accessibilityRole="tab"
            accessibilityState={{ selected: on }}
            style={[styles.btn, on && { backgroundColor: theme.wire }]}
          >
            <Text style={[styles.label, { color: on ? theme.wireInk : theme.muted }]} numberOfLines={1}>
              {o.label}
            </Text>
            <Text style={[styles.count, { color: on ? theme.wireInk : theme.muted }]}>{counts[o.key]}</Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { flexDirection: 'row', borderWidth: 1, borderRadius: 18, padding: 4, gap: 4, marginTop: 12 },
  btn: { flex: 1, minHeight: 50, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 4 },
  label: { fontSize: 13, fontWeight: '800' },
  count: { fontSize: 11, fontWeight: '600', marginTop: 1, opacity: 0.85 },
});
