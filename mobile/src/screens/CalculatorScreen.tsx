import React, { useState } from 'react';
import {
  Pressable,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { FORMULA_GROUPS, solveOhmsLaw } from '../data/electricalData';
import type { ThemePalette } from '../theme/colors';

interface Props {
  theme: ThemePalette;
}

function parseInput(raw: string): number | null {
  const clean = raw.replace(',', '.').trim();
  if (!clean) return null;
  const parsed = Number.parseFloat(clean);
  return Number.isNaN(parsed) ? null : parsed;
}

export function CalculatorScreen({ theme }: Props) {
  const [v, setV] = useState('');
  const [i, setI] = useState('');
  const [r, setR] = useState('');
  const [p, setP] = useState('');
  const [msg, setMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [openGroup, setOpenGroup] = useState<number>(0);

  const handleCalculate = () => {
    const res = solveOhmsLaw({
      v: parseInput(v),
      i: parseInput(i),
      r: parseInput(r),
      p: parseInput(p),
    });
    if (!res.ok) {
      setMsg({ text: res.message, isError: true });
      return;
    }
    setV(res.v);
    setI(res.i);
    setR(res.r);
    setP(res.p);
    setMsg({ text: 'Listo.', isError: false });
  };

  const handleClear = () => {
    setV('');
    setI('');
    setR('');
    setP('');
    setMsg(null);
  };

  const fields = [
    { label: 'Voltaje (V)', value: v, onChange: setV },
    { label: 'Corriente (A)', value: i, onChange: setI },
    { label: 'Resistencia (Ω)', value: r, onChange: setR },
    { label: 'Potencia (W)', value: p, onChange: setP },
  ];

  return (
    <View>
      <Text style={[styles.heading, { color: theme.ink }]}>Ley de Ohm y potencia</Text>
      <Text style={[styles.hint, { color: theme.muted }]}>
        Escribe dos valores y toca Calcular. Se llenan los otros dos.
      </Text>

      <View style={styles.grid}>
        {fields.map((f) => (
          <View key={f.label} style={styles.fieldBox}>
            <Text style={[styles.label, { color: theme.ink }]}>{f.label}</Text>
            <TextInput
              value={f.value}
              onChangeText={f.onChange}
              keyboardType="decimal-pad"
              placeholder="0"
              placeholderTextColor={theme.muted}
              style={[
                styles.input,
                {
                  backgroundColor: theme.surface,
                  borderColor: theme.line,
                  color: theme.ink,
                },
              ]}
            />
          </View>
        ))}
      </View>

      {msg ? (
        <Text style={[styles.msg, { color: msg.isError ? theme.danger : theme.gnd }]}>
          {msg.text}
        </Text>
      ) : null}

      <Pressable
        onPress={handleCalculate}
        style={[styles.btn, { backgroundColor: theme.wire }]}
      >
        <Text style={[styles.btnText, { color: theme.wireInk }]}>Calcular</Text>
      </Pressable>

      <Pressable
        onPress={handleClear}
        style={[
          styles.btn,
          { backgroundColor: theme.surface, borderColor: theme.line, borderWidth: 1 },
        ]}
      >
        <Text style={[styles.btnText, { color: theme.ink }]}>Limpiar</Text>
      </Pressable>

      <Text style={[styles.subHeading, { color: theme.ink }]}>Fórmulas de ayuda</Text>
      {FORMULA_GROUPS.map((group, idx) => {
        const isOpen = openGroup === idx;
        return (
          <View
            key={group.title}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}
          >
            <Pressable
              onPress={() => setOpenGroup(isOpen ? -1 : idx)}
              style={styles.cardHeader}
            >
              <Text style={[styles.cardTitle, { color: theme.ink }]}>{group.title}</Text>
              <Text style={[styles.cardToggle, { color: theme.muted }]}>
                {isOpen ? '−' : '+'}
              </Text>
            </Pressable>
            {isOpen &&
              group.items.map((item) => (
                <View key={item.name} style={[styles.formulaRow, { borderTopColor: theme.line }]}>
                  <Text style={[styles.formulaName, { color: theme.muted }]}>{item.name}</Text>
                  <Text style={[styles.formulaExpr, { color: theme.ink }]}>{item.expr}</Text>
                  {item.note ? (
                    <Text style={[styles.formulaNote, { color: theme.muted }]}>{item.note}</Text>
                  ) : null}
                </View>
              ))}
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  subHeading: { fontSize: 20, fontWeight: '700', marginTop: 22, marginBottom: 10 },
  hint: { fontSize: 14, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  fieldBox: { width: '48%' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  input: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    fontSize: 16,
  },
  msg: { fontSize: 14, fontWeight: '600', marginTop: 10 },
  btn: {
    minHeight: 48,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 10,
  },
  btnText: { fontSize: 16, fontWeight: '600' },
  card: { borderWidth: 1, borderRadius: 12, marginBottom: 10, overflow: 'hidden' },
  cardHeader: {
    minHeight: 48,
    paddingHorizontal: 14,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: { fontSize: 15, fontWeight: '600', flex: 1 },
  cardToggle: { fontSize: 22, marginLeft: 8 },
  formulaRow: { paddingHorizontal: 14, paddingVertical: 10, borderTopWidth: 1 },
  formulaName: { fontSize: 13 },
  formulaExpr: { fontSize: 17, fontWeight: '600', marginVertical: 2 },
  formulaNote: { fontSize: 13 },
});
