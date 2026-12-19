import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../theme/colors';

interface Props {
  label: string;
  value: string;
  sub?: string;
  theme: ThemePalette;
}

// Tarjeta de resultado con dos capas detrás, como en la referencia de tarjetas apiladas.
export function StackResult({ label, value, sub, theme }: Props) {
  return (
    <View style={styles.wrap}>
      <View style={[styles.back, { bottom: -16, left: 20, right: 20, backgroundColor: theme.wire + '33' }]} />
      <View style={[styles.back, { bottom: -8, left: 10, right: 10, backgroundColor: theme.wire + '66' }]} />
      <View style={[styles.main, { backgroundColor: theme.wire }]}>
        <Text style={[styles.label, { color: theme.wireInk }]}>{label}</Text>
        <Text selectable style={[styles.value, { color: theme.wireInk }]}>
          {value}
        </Text>
        {sub ? <Text style={[styles.sub, { color: theme.wireInk }]}>{sub}</Text> : null}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { marginTop: 22, marginBottom: 24, marginHorizontal: 4 },
  back: { position: 'absolute', height: 44, borderRadius: 24 },
  main: { borderRadius: 24, paddingHorizontal: 18, paddingTop: 16, paddingBottom: 16 },
  label: { fontSize: 12, opacity: 0.75 },
  value: { fontSize: 38, fontWeight: '700', marginVertical: 2 },
  sub: { fontSize: 13, opacity: 0.8 },
});
