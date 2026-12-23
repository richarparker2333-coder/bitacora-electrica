import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../../theme/colors';
import type { FactCategory, LibraryFact } from '../../types/facts';
import { categoryColor } from './style';

interface Props {
  fact: LibraryFact;
  category: FactCategory | undefined;
  theme: ThemePalette;
  fav: boolean;
  open: boolean;
  onToggleFav: () => void;
  onToggleOpen: () => void;
  onShare: () => void;
}

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });
const LONG_TEXT = 150;

// Tarjeta de un dato. Las curiosidades y las fichas técnicas se ven distintas.
export function FactCard({ fact, category, theme, fav, open, onToggleFav, onToggleOpen, onShare }: Props) {
  const color = categoryColor(theme, fact.categoria);
  const long = fact.texto.length > LONG_TEXT;
  const catLabel = category ? `${category.icono ?? '📌'} ${category.nombre}` : 'Sin categoría';
  const star = (
    <Pressable onPress={onToggleFav} accessibilityLabel={fav ? 'Quitar de guardados' : 'Guardar dato'} style={styles.starBtn}>
      <Text style={[styles.star, { color: fav ? theme.volt : theme.muted }]}>{fav ? '★' : '☆'}</Text>
    </Pressable>
  );
  const footer = (
    <View style={styles.foot}>
      {long ? (
        <Pressable onPress={onToggleOpen} accessibilityLabel={open ? 'Ver menos' : 'Leer más'}>
          <Text style={[styles.more, { color: theme.wire }]}>{open ? 'Ver menos ▴' : 'Leer más ▾'}</Text>
        </Pressable>
      ) : (
        <View />
      )}
      <Pressable onPress={onShare} accessibilityLabel="Compartir dato">
        <Text style={[styles.more, { color: theme.muted }]}>Compartir ↗</Text>
      </Pressable>
    </View>
  );
  const body = (
    <Text style={[styles.text, { color: theme.ink }]} numberOfLines={open || !long ? undefined : 3}>
      {fact.texto}
    </Text>
  );

  if (fact.tipo === 'ficha_tecnica') {
    return (
      <View style={[styles.ficha, { backgroundColor: theme.surface, borderColor: color + '99' }]}>
        <View style={[styles.fichaHead, { backgroundColor: color + '22', borderBottomColor: color + '55' }]}>
          <View style={styles.fichaHeadText}>
            <Text style={[styles.fichaTag, { color }]}>📋 FICHA TÉCNICA</Text>
            <Text style={[styles.fichaCat, { color: theme.muted }]} numberOfLines={1}>
              {catLabel}
            </Text>
          </View>
          {star}
        </View>
        <View style={styles.fichaBody}>
          <Text style={[styles.fichaTitle, { color: theme.ink }]}>{fact.titulo}</Text>
          {body}
          {footer}
          {fact.origen ? <Text style={[styles.origin, { color: theme.muted }]}>{fact.origen}</Text> : null}
        </View>
      </View>
    );
  }

  return (
    <View style={[styles.curio, { backgroundColor: theme.card2, borderColor: theme.line, borderLeftColor: color }]}>
      <View style={styles.curioTop}>
        <View style={[styles.pill, { backgroundColor: color + '26', borderColor: color + '66' }]}>
          <Text style={[styles.pillText, { color }]} numberOfLines={1}>
            💡 Curiosidad · {catLabel}
          </Text>
        </View>
        {star}
      </View>
      <Text style={[styles.curioTitle, { color: theme.ink, fontFamily: SERIF }]}>{fact.titulo}</Text>
      {body}
      {footer}
      {fact.origen ? <Text style={[styles.origin, { color: theme.muted }]}>{fact.origen}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  curio: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 20, padding: 16, marginTop: 14 },
  curioTop: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 },
  pill: { borderWidth: 1, borderRadius: 14, paddingHorizontal: 10, paddingVertical: 4, flexShrink: 1 },
  pillText: { fontSize: 12, fontWeight: '800' },
  curioTitle: { fontSize: 19, lineHeight: 25, fontWeight: '700', marginTop: 8 },
  ficha: { borderWidth: 1.5, borderRadius: 14, marginTop: 14, overflow: 'hidden' },
  fichaHead: { flexDirection: 'row', alignItems: 'center', paddingLeft: 14, paddingRight: 8, paddingVertical: 8, borderBottomWidth: 1 },
  fichaHeadText: { flex: 1 },
  fichaTag: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  fichaCat: { fontSize: 12, marginTop: 2 },
  fichaBody: { padding: 14 },
  fichaTitle: { fontSize: 17, lineHeight: 23, fontWeight: '800' },
  text: { fontSize: 15, lineHeight: 22, marginTop: 8 },
  foot: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginTop: 12 },
  more: { fontSize: 13, fontWeight: '700' },
  origin: { fontSize: 12, marginTop: 8 },
  starBtn: { width: 40, height: 36, alignItems: 'flex-end', justifyContent: 'center' },
  star: { fontSize: 24 },
});
