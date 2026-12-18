import React, { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatOutput, runCalculator, scalesOf } from '../data/calculators';
import type { CalcDef, CalcResult } from '../data/calculators';
import type { ThemePalette } from '../theme/colors';

interface Props {
  calc: CalcDef;
  theme: ThemePalette;
  open: boolean;
  onToggle: () => void;
}

export function CalcCard({ calc, theme, open, onToggle }: Props) {
  const [text, setText] = useState<Record<string, string>>({});
  const [scale, setScale] = useState<Record<string, number>>({});
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalcResult | null>(null);

  const reset = () => {
    Keyboard.dismiss();
    setText({});
    setScale({});
    setChoice({});
    setResult(null);
  };

  const calculate = () => {
    Keyboard.dismiss();
    setResult(runCalculator(calc, { text, scale, choice }));
  };

  return (
    <View style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}>
      <Pressable onPress={onToggle} style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.title, { color: theme.ink }]}>{calc.title}</Text>
          <Text style={[styles.subtitle, { color: theme.muted }]}>{calc.subtitle}</Text>
        </View>
        <Text style={[styles.toggle, { color: theme.muted }]}>{open ? '−' : '+'}</Text>
      </Pressable>

      {open ? (
        <View style={[styles.body, { borderTopColor: theme.line }]}>
          {calc.inputs.map((inp) => {
            if (inp.kind === 'choice') {
              const current = choice[inp.key] ?? inp.default;
              return (
                <View key={inp.key} style={styles.field}>
                  <Text style={[styles.label, { color: theme.ink }]}>{inp.label}</Text>
                  <View style={styles.segment}>
                    {inp.options.map((o) => {
                      const on = current === o.value;
                      return (
                        <Pressable
                          key={o.value}
                          onPress={() => {
                            setChoice((p) => ({ ...p, [inp.key]: o.value }));
                            setResult(null);
                          }}
                          style={[
                            styles.segBtn,
                            {
                              backgroundColor: on ? theme.wire : theme.bg,
                              borderColor: on ? theme.wire : theme.line,
                            },
                          ]}
                        >
                          <Text style={{ color: on ? theme.wireInk : theme.ink, fontWeight: '600', fontSize: 14 }}>
                            {o.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                </View>
              );
            }

            const scales = scalesOf(inp);
            const idx = scale[inp.key] ?? inp.scaleIdx ?? 0;
            const unitText = (scales[idx]?.p ?? '') + inp.unit;
            const canCycle = scales.length > 1;
            return (
              <View key={inp.key} style={styles.field}>
                <Text style={[styles.label, { color: theme.ink }]}>
                  {inp.label}
                  {inp.kind === 'number' && inp.optional ? '  (opcional)' : ''}
                </Text>
                <View style={styles.inputRow}>
                  <TextInput
                    value={text[inp.key] ?? ''}
                    onChangeText={(t) => {
                      setText((p) => ({ ...p, [inp.key]: t }));
                      setResult(null);
                    }}
                    keyboardType={inp.kind === 'list' ? 'numbers-and-punctuation' : 'decimal-pad'}
                    placeholder={inp.placeholder ?? ''}
                    placeholderTextColor={theme.muted}
                    returnKeyType="done"
                    style={[
                      styles.input,
                      { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink },
                    ]}
                  />
                  {unitText ? (
                    canCycle ? (
                      <Pressable
                        onPress={() => {
                          setScale((p) => ({ ...p, [inp.key]: (idx + 1) % scales.length }));
                          setResult(null);
                        }}
                        style={[styles.chip, { backgroundColor: theme.bg, borderColor: theme.wire }]}
                      >
                        <Text style={[styles.chipText, { color: theme.wire }]}>{unitText}</Text>
                      </Pressable>
                    ) : (
                      <View style={styles.unitFixed}>
                        <Text style={[styles.chipText, { color: theme.muted }]}>{unitText}</Text>
                      </View>
                    )
                  ) : null}
                </View>
                {inp.kind === 'list' && inp.hint ? (
                  <Text style={[styles.fieldHint, { color: theme.muted }]}>{inp.hint}</Text>
                ) : null}
              </View>
            );
          })}

          {result && !result.ok ? (
            <Text style={[styles.error, { color: theme.danger }]}>{result.message}</Text>
          ) : null}

          <View style={styles.btnRow}>
            <Pressable onPress={calculate} style={[styles.btn, styles.btnMain, { backgroundColor: theme.wire }]}>
              <Text style={[styles.btnText, { color: theme.wireInk }]}>Calcular</Text>
            </Pressable>
            <Pressable
              onPress={reset}
              style={[styles.btn, { backgroundColor: theme.bg, borderColor: theme.line, borderWidth: 1 }]}
            >
              <Text style={[styles.btnText, { color: theme.ink }]}>Limpiar</Text>
            </Pressable>
          </View>

          {result && result.ok ? (
            <View style={[styles.results, { borderColor: theme.gnd }]}>
              {result.outputs.map((o) => (
                <View key={o.label} style={styles.resRow}>
                  <Text style={[styles.resLabel, { color: theme.muted }]}>{o.label}</Text>
                  <Text selectable style={[styles.resValue, { color: theme.ink }]}>
                    {formatOutput(o)}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}

          <Text selectable style={[styles.formula, { color: theme.muted }]}>
            {calc.formula}
          </Text>
          {calc.note ? <Text style={[styles.note, { color: theme.muted }]}>{calc.note}</Text> : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderRadius: 12, marginBottom: 10, overflow: 'hidden' },
  header: { minHeight: 56, paddingHorizontal: 14, paddingVertical: 8, flexDirection: 'row', alignItems: 'center' },
  headerText: { flex: 1 },
  title: { fontSize: 15, fontWeight: '600' },
  subtitle: { fontSize: 13, marginTop: 1 },
  toggle: { fontSize: 22, marginLeft: 8 },
  body: { borderTopWidth: 1, paddingHorizontal: 14, paddingTop: 8, paddingBottom: 14 },
  field: { marginTop: 8 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  input: { flex: 1, minHeight: 46, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 16 },
  chip: { minWidth: 58, minHeight: 46, borderWidth: 1.5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  chipText: { fontSize: 15, fontWeight: '700' },
  unitFixed: { minWidth: 58, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
  fieldHint: { fontSize: 12, marginTop: 4 },
  segment: { flexDirection: 'row', gap: 8, flexWrap: 'wrap' },
  segBtn: { minHeight: 42, borderWidth: 1, borderRadius: 10, paddingHorizontal: 14, alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 14, fontWeight: '600', marginTop: 10 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  btn: { minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 18 },
  btnMain: { flex: 1 },
  btnText: { fontSize: 16, fontWeight: '600' },
  results: { borderWidth: 2, borderRadius: 12, padding: 12, marginTop: 12 },
  resRow: { marginBottom: 8 },
  resLabel: { fontSize: 13 },
  resValue: { fontSize: 22, fontWeight: '700' },
  formula: { fontSize: 13, marginTop: 12, fontStyle: 'italic' },
  note: { fontSize: 12, marginTop: 6 },
});
