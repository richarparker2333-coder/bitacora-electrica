import React from 'react';
import { Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../../theme/colors';
import type { FactCategory, LibraryFact } from '../../types/facts';

interface Props {
  fact: LibraryFact;
  category: FactCategory | undefined;
  theme: ThemePalette;
  fav: boolean;
  onNext: () => void;
  onToggleFav: () => void;
}

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

// Dato del día: tarjeta apilada de turquesa que cambia cada día.
export function FeaturedFact({ fact, category, theme, fav, onNext, onToggleFav }: Props) {
  const kind = fact.tipo === 'ficha_tecnica' ? '📋 FICHA TÉCNICA' : '💡 CURIOSIDAD';
  return (
    <View style={styles.wrap}>
      <View style={[styles.back, { bottom: -16, left: 20, right: 20, backgroundColor: theme.wire + '33' }]} />
      <View style={[styles.back, { bottom: -8, left: 10, right: 10, backgroundColor: theme.wire + '66' }]} />
      <View style={[styles.main, { backgroundColor: theme.wire }]}>
        <Text style={[styles.label, { color: theme.wireInk }]}>
          DATO DEL DÍA · {kind}
          {category ? ` · ${category.nombre.toUpperCase()}` : ''}
        </Text>
        <Text style={[styles.title, { color: theme.wireInk, fontFamily: SERIF }]}>{fact.titulo}</Text>
        <Text style={[styles.text, { color: theme.wireInk }]} numberOfLines={4}>
          {fact.texto}
        </Text>
        <View style={styles.btns}>
          <Pressable onPress={onNext} style={styles.btn} accessibilityLabel="Ver otro dato">
            <Text style={[styles.btnText, { color: theme.wireInk }]}>↻ Otro dato</Text>
          </Pressable>
          <Pressable onPress={onToggleFav} style={styles.btn} accessibilityLabel="Guardar dato">
            <Text style={[styles.btnText, { color: theme.wireInk }]}>{fav ? '★ Guardado' : '☆ Guardar'}</Text>
          </Pressable>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 20, marginBottom: 30, marginHorizontal: 4 },
  back: { position: 'absolute', height: 48, borderRadius: 26 },
  main: { borderRadius: 26, padding: 18 },
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 1.1, opacity: 0.8 },
  title: { fontSize: 23, lineHeight: 29, fontWeight: '700', marginTop: 10 },
  text: { fontSize: 14, lineHeight: 21, marginTop: 8, opacity: 0.85 },
  btns: { flexDirection: 'row', gap: 10, marginTop: 14 },
  btn: { minHeight: 40, borderRadius: 20, paddingHorizontal: 16, justifyContent: 'center', backgroundColor: 'rgba(6,35,31,0.14)' },
  btnText: { fontSize: 14, fontWeight: '700' },
});
