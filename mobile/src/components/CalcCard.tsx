import React, { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatOutput, runCalculator, scalesOf } from '../data/calculators';
import type { CalcDef, CalcExample, CalcResult, MultiInput, NumInput } from '../data/calculators';
import type { ThemePalette } from '../theme/colors';
import { ConnectionDiagram } from './ConnectionDiagram';

interface Props {
  calc: CalcDef;
  theme: ThemePalette;
  open: boolean;
  onToggle: () => void;
}

export function CalcCard({ calc, theme, open, onToggle }: Props) {
  const [text, setText] = useState<Record<string, string>>({});
  const [multi, setMulti] = useState<Record<string, string[]>>({});
  // Unidad elegida: "clave" para un campo, o "clave:fila" para cada valor de una lista.
  const [scale, setScale] = useState<Record<string, number>>({});
  const [choice, setChoice] = useState<Record<string, string>>({});
  const [result, setResult] = useState<CalcResult | null>(null);
  const [exOpen, setExOpen] = useState<number | null>(null);

  const rowsOf = (inp: MultiInput): string[] =>
    multi[inp.key] ?? Array.from({ length: inp.min }, () => '');

  const scaleIndex = (inp: NumInput | MultiInput, row?: number): number =>
    (row !== undefined ? scale[`${inp.key}:${row}`] : undefined) ?? scale[inp.key] ?? inp.scaleIdx ?? 0;

  const reset = () => {
    Keyboard.dismiss();
    setText({});
    setMulti({});
    setScale({});
    setChoice({});
    setResult(null);
  };

  const calculate = () => {
    Keyboard.dismiss();
    setResult(runCalculator(calc, { text, multi, scale, choice }));
  };

  const useExample = (ex: CalcExample) => {
    Keyboard.dismiss();
    const t = ex.text ?? {};
    const m = ex.multi ?? {};
    const s = ex.scale ?? {};
    const c = ex.choice ?? {};
    setText(t);
    setMulti(m);
    setScale(s);
    setChoice(c);
    setResult(runCalculator(calc, { text: t, multi: m, scale: s, choice: c }));
  };

  const unitChip = (inp: NumInput | MultiInput, row?: number) => {
    const scales = scalesOf(inp);
    const idx = scaleIndex(inp, row);
    const unitText = (scales[idx]?.p ?? '') + inp.unit;
    if (!unitText) return null;
    if (scales.length > 1) {
      const k = row !== undefined ? `${inp.key}:${row}` : inp.key;
      return (
        <Pressable
          onPress={() => {
            setScale((p) => ({ ...p, [k]: (idx + 1) % scales.length }));
            setResult(null);
          }}
          style={[styles.chip, { backgroundColor: theme.bg, borderColor: theme.wire }]}
        >
          <Text style={[styles.chipText, { color: theme.wire }]}>{unitText}</Text>
        </Pressable>
      );
    }
    return (
      <View style={styles.unitFixed}>
        <Text style={[styles.chipText, { color: theme.muted }]}>{unitText}</Text>
      </View>
    );
  };

  const input = (value: string, onChange: (t: string) => void, placeholder?: string) => (
    <TextInput
      value={value}
      onChangeText={(t) => {
        onChange(t);
        setResult(null);
      }}
      keyboardType="decimal-pad"
      placeholder={placeholder ?? ''}
      placeholderTextColor={theme.muted}
      returnKeyType="done"
      style={[styles.input, { backgroundColor: theme.bg, borderColor: theme.line, color: theme.ink }]}
    />
  );

  const addRow = (inp: MultiInput, rows: string[]) => {
    // El valor nuevo empieza con la misma unidad que el anterior.
    const inherited = scaleIndex(inp, rows.length - 1);
    setScale((p) => ({ ...p, [`${inp.key}:${rows.length}`]: inherited }));
    setMulti((p) => ({ ...p, [inp.key]: [...rows, ''] }));
    setResult(null);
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
          {calc.examples.length > 0 ? (
            <View style={styles.exWrap}>
              <Text style={[styles.exHeading, { color: theme.ink }]}>¿No sabes por dónde empezar?</Text>
              {calc.examples.map((ex, i) => {
                const isOpen = exOpen === i;
                return (
                  <View key={ex.title}>
                    <Pressable
                      onPress={() => setExOpen(isOpen ? null : i)}
                      style={[styles.exBtn, { backgroundColor: theme.bg, borderColor: theme.wire }]}
                    >
                      <Text style={[styles.exBtnText, { color: theme.wire }]}>
                        {isOpen ? '− ' : '+ '}Ejemplo: {ex.title}
                      </Text>
                    </Pressable>
                    {isOpen ? (
                      <View style={[styles.exBox, { backgroundColor: theme.bg, borderColor: theme.line }]}>
                        <Text style={[styles.exStory, { color: theme.ink }]}>{ex.story}</Text>
                        <Pressable onPress={() => useExample(ex)} style={[styles.exUse, { backgroundColor: theme.wire }]}>
                          <Text style={[styles.btnText, { color: theme.wireInk }]}>Usar estos valores</Text>
                        </Pressable>
                      </View>
                    ) : null}
                  </View>
                );
              })}
            </View>
          ) : null}

          {calc.inputs.map((inp) => {
            if (inp.kind === 'choice') {
              const current = choice[inp.key] ?? inp.default;
              const diagram = calc.diagram && inp.key === calc.diagram.modeKey ? calc.diagram : null;
              const diagramInput = diagram
                ? calc.inputs.find((x): x is MultiInput => x.kind === 'multi' && x.key === diagram.multiKey)
                : undefined;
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
                            { backgroundColor: on ? theme.wire : theme.bg, borderColor: on ? theme.wire : theme.line },
                          ]}
                        >
                          <Text style={{ color: on ? theme.wireInk : theme.ink, fontWeight: '600', fontSize: 14 }}>
                            {o.label}
                          </Text>
                        </Pressable>
                      );
                    })}
                  </View>
                  {inp.help?.[current] ? (
                    <Text style={[styles.help, { color: theme.muted }]}>{inp.help[current]}</Text>
                  ) : null}
                  {diagram && diagramInput ? (
                    <ConnectionDiagram
                      kind={current === 'paralelo' ? 'paralelo' : 'serie'}
                      count={rowsOf(diagramInput).length}
                      component={diagram.component}
                      prefix={diagram.prefix}
                      caption={diagram.captions[current] ?? ''}
                      theme={theme}
                    />
                  ) : null}
                </View>
              );
            }

            if (inp.kind === 'multi') {
              const rows = rowsOf(inp);
              const setRows = (next: string[]) => {
                setMulti((p) => ({ ...p, [inp.key]: next }));
                setResult(null);
              };
              return (
                <View key={inp.key} style={styles.field}>
                  <Text style={[styles.label, { color: theme.ink }]}>{inp.label}</Text>
                  <Text style={[styles.rowHint, { color: theme.muted }]}>
                    Cada valor tiene su propia unidad: toca la unidad para cambiarla.
                  </Text>
                  {rows.map((val, idx) => (
                    <View key={idx} style={[styles.inputRow, styles.multiRow]}>
                      <Text style={[styles.rowName, { color: theme.muted }]}>
                        {inp.itemLabel} {idx + 1}
                      </Text>
                      {input(val, (t) => setRows(rows.map((x, j) => (j === idx ? t : x))), inp.placeholder)}
                      {unitChip(inp, idx)}
                    </View>
                  ))}
                  <View style={styles.multiBtns}>
                    {rows.length < inp.max ? (
                      <Pressable onPress={() => addRow(inp, rows)} style={styles.linkBtn}>
                        <Text style={[styles.linkText, { color: theme.wire }]}>
                          + Agregar {inp.itemLabel.toLowerCase()}
                        </Text>
                      </Pressable>
                    ) : null}
                    {rows.length > inp.min ? (
                      <Pressable onPress={() => setRows(rows.slice(0, -1))} style={styles.linkBtn}>
                        <Text style={[styles.linkText, { color: theme.danger }]}>Quitar la última</Text>
                      </Pressable>
                    ) : null}
                  </View>
                </View>
              );
            }

            return (
              <View key={inp.key} style={styles.field}>
                <Text style={[styles.label, { color: theme.ink }]}>
                  {inp.label}
                  {inp.optional ? '  (opcional)' : ''}
                </Text>
                <View style={styles.inputRow}>
                  {input(text[inp.key] ?? '', (t) => setText((p) => ({ ...p, [inp.key]: t })), inp.placeholder)}
                  {unitChip(inp)}
                </View>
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
  exWrap: { marginTop: 4, marginBottom: 4 },
  exHeading: { fontSize: 13, fontWeight: '700', marginBottom: 6 },
  exBtn: { minHeight: 44, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, justifyContent: 'center', marginBottom: 6 },
  exBtnText: { fontSize: 14, fontWeight: '600' },
  exBox: { borderWidth: 1, borderRadius: 10, padding: 12, marginBottom: 8 },
  exStory: { fontSize: 14, lineHeight: 20 },
  exUse: { minHeight: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  field: { marginTop: 10 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  help: { fontSize: 13, lineHeight: 18, marginTop: 8 },
  rowHint: { fontSize: 12, marginBottom: 8 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  multiRow: { marginBottom: 6 },
  rowName: { width: 92, fontSize: 13 },
  multiBtns: { flexDirection: 'row', gap: 18, marginTop: 2 },
  linkBtn: { minHeight: 40, justifyContent: 'center' },
  linkText: { fontSize: 14, fontWeight: '600' },
  input: { flex: 1, minHeight: 46, borderWidth: 1, borderRadius: 10, paddingHorizontal: 12, fontSize: 16 },
  chip: { minWidth: 58, minHeight: 46, borderWidth: 1.5, borderRadius: 10, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  chipText: { fontSize: 15, fontWeight: '700' },
  unitFixed: { minWidth: 58, minHeight: 46, alignItems: 'center', justifyContent: 'center' },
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
