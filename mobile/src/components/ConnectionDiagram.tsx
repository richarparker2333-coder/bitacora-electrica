import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../theme/colors';

interface Props {
  kind: 'serie' | 'paralelo';
  count: number;
  component: 'resistor' | 'capacitor';
  prefix: string;
  caption: string;
  theme: ThemePalette;
}

const WIRE = 2;

interface SymbolProps {
  component: 'resistor' | 'capacitor';
  label: string;
  width: number;
  small: boolean;
  color: string;
  theme: ThemePalette;
}

function Symbol({ component, label, width, small, color, theme }: SymbolProps) {
  const fontSize = small ? 10 : 12;
  if (component === 'resistor') {
    return (
      <View style={[styles.resistor, { width, borderColor: color, backgroundColor: theme.bg }]}>
        <Text style={{ color, fontSize, fontWeight: '700' }}>{label}</Text>
      </View>
    );
  }
  return (
    <View style={styles.capBox}>
      <Text style={[styles.capLabel, { color, fontSize }]}>{label}</Text>
      <View style={[styles.plate, { backgroundColor: color }]} />
      <View style={styles.plateGap} />
      <View style={[styles.plate, { backgroundColor: color }]} />
    </View>
  );
}

function Wire({ color, fixed }: { color: string; fixed?: number }) {
  return (
    <View
      style={[
        { height: WIRE, backgroundColor: color },
        fixed !== undefined ? { width: fixed } : { flex: 1, minWidth: 4 },
      ]}
    />
  );
}

export function ConnectionDiagram({ kind, count, component, prefix, caption, theme }: Props) {
  const items = Array.from({ length: count }, (_, i) => `${prefix}${i + 1}`);
  const palette = [theme.wire, theme.lil, theme.pea, theme.ros];
  const small = count > 5;
  const seriesWidth = count <= 3 ? 46 : count <= 5 ? 36 : 28;
  const wireColor = theme.ink;
  const dot = <View style={[styles.dot, { backgroundColor: theme.volt, borderColor: wireColor }]} />;
  const word = kind === 'serie' ? 'en serie' : 'en paralelo';
  const noun = component === 'resistor' ? 'resistencias' : 'capacitores';

  return (
    <View
      style={[styles.wrap, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}
      accessible
      accessibilityLabel={`Diagrama de ${count} ${noun} ${word}`}
    >
      {kind === 'serie' ? (
        <View style={styles.seriesRow}>
          {dot}
          {items.map((label, idx) => (
            <React.Fragment key={label}>
              <Wire color={wireColor} />
              <Symbol
                component={component}
                label={label}
                width={seriesWidth}
                small={small}
                color={palette[idx % 4]}
                theme={theme}
              />
            </React.Fragment>
          ))}
          <Wire color={wireColor} />
          {dot}
        </View>
      ) : (
        <View style={styles.parRow}>
          <View style={styles.termCol}>
            {dot}
            <Wire color={wireColor} fixed={12} />
          </View>
          <View style={styles.branches}>
            {items.map((label, idx) => {
              const railTop = idx === 0 ? '50%' : 0;
              const railBottom = idx === count - 1 ? '50%' : 0;
              return (
                <View key={label} style={[styles.branch, component === 'capacitor' && styles.branchCap]}>
                  <View style={[styles.rail, { left: 0, top: railTop, bottom: railBottom, backgroundColor: wireColor }]} />
                  <View style={[styles.rail, { right: 0, top: railTop, bottom: railBottom, backgroundColor: wireColor }]} />
                  <Wire color={wireColor} />
                  <Symbol
                    component={component}
                    label={label}
                    width={56}
                    small={small}
                    color={palette[idx % 4]}
                    theme={theme}
                  />
                  <Wire color={wireColor} />
                </View>
              );
            })}
          </View>
          <View style={styles.termCol}>
            <Wire color={wireColor} fixed={12} />
            {dot}
          </View>
        </View>
      )}
      <Text style={[styles.caption, { color: theme.muted }]}>{caption}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: { borderWidth: 1, borderRadius: 22, paddingHorizontal: 12, paddingTop: 14, paddingBottom: 12, marginTop: 10 },
  seriesRow: { flexDirection: 'row', alignItems: 'center', height: 54, paddingTop: 10 },
  parRow: { flexDirection: 'row', alignItems: 'center' },
  termCol: { flexDirection: 'row', alignItems: 'center' },
  branches: { flex: 1 },
  branch: { flexDirection: 'row', alignItems: 'center', height: 44 },
  branchCap: { height: 50 },
  rail: { position: 'absolute', width: WIRE },
  dot: { width: 12, height: 12, borderRadius: 6, borderWidth: 2 },
  resistor: { height: 22, borderWidth: 2, borderRadius: 6, alignItems: 'center', justifyContent: 'center' },
  capBox: { width: 17, height: 22, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  capLabel: { position: 'absolute', top: -16, left: -14, right: -14, textAlign: 'center', fontWeight: '700' },
  plate: { width: 3, height: 22 },
  plateGap: { flex: 1 },
  caption: { fontSize: 13, lineHeight: 18, marginTop: 10 },
});
