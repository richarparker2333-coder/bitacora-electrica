import React from 'react';
import { Pressable, ScrollView, StyleSheet, Text } from 'react-native';
import type { ThemePalette } from '../../theme/colors';
import type { FactCategory } from '../../types/facts';
import { categoryColor } from './style';

interface Props {
  categories: FactCategory[];
  counts: Record<string, number>; // por slug de categoría
  uncategorized: number;
  selected: string; // 'todas', 'sin-categoria' o un slug
  onSelect: (slug: string) => void;
  favCount: number;
  onlyFavs: boolean;
  onToggleFavs: () => void;
  theme: ThemePalette;
}

// Selector de categorías. Las que no tienen datos con los filtros actuales se ven atenuadas.
export function CategoryChips({
  categories,
  counts,
  uncategorized,
  selected,
  onSelect,
  favCount,
  onlyFavs,
  onToggleFavs,
  theme,
}: Props) {
  const chip = (key: string, label: string, color: string, count: number | null, on: boolean, onPress: () => void) => (
    <Pressable
      key={key}
      onPress={onPress}
      accessibilityRole="button"
      accessibilityState={{ selected: on }}
      style={[
        styles.chip,
        {
          backgroundColor: on ? color + '2E' : theme.glass,
          borderColor: on ? color : theme.glassLine,
          opacity: count === 0 && !on ? 0.42 : 1,
        },
      ]}
    >
      <Text style={[styles.text, { color: on ? theme.ink : theme.muted }, on && styles.textOn]}>
        {label}
        {count !== null ? `  ${count}` : ''}
      </Text>
    </Pressable>
  );

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
      {chip('favs', `★ Guardados`, theme.volt, favCount, onlyFavs, onToggleFavs)}
      {chip('todas', 'Todas las categorías', theme.wire, null, selected === 'todas', () => onSelect('todas'))}
      {categories.map((c) =>
        chip(
          c.slug,
          `${c.icono ?? '📌'} ${c.nombre}`,
          categoryColor(theme, c.slug),
          counts[c.slug] ?? 0,
          selected === c.slug,
          () => onSelect(selected === c.slug ? 'todas' : c.slug),
        ),
      )}
      {uncategorized > 0
        ? chip('sin-categoria', 'Sin categoría', theme.muted, uncategorized, selected === 'sin-categoria', () =>
            onSelect(selected === 'sin-categoria' ? 'todas' : 'sin-categoria'),
          )
        : null}
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { gap: 8, paddingTop: 12, paddingBottom: 2 },
  chip: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center' },
  text: { fontSize: 13, fontWeight: '600' },
  textOn: { fontWeight: '800' },
});
