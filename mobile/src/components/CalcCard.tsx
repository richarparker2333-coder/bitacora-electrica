import React, { useState } from 'react';
import { Keyboard, Pressable, StyleSheet, Text, TextInput, View } from 'react-native';
import { formatOutput, runCalculator, scalesOf } from '../data/calculators';
import type { CalcDef, CalcExample, CalcResult, MultiInput, NumInput } from '../data/calculators';
import type { ThemePalette } from '../theme/colors';
import { magnitudeColor } from '../theme/magnitude';
import { ConnectionDiagram } from './ConnectionDiagram';
import { Gauge } from './Gauge';
import { StackResult } from './StackResult';

interface Props {
  calc: CalcDef;
  theme: ThemePalette;
}

// Pantalla de una calculadora (v1.5): ejemplos, campos con unidad, dibujo y resultado.
export function CalcCard({ calc, theme }: Props) {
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
          accessibilityLabel={`Cambiar unidad, ahora ${unitText}`}
          style={[styles.chip, { backgroundColor: theme.glass, borderColor: theme.wire }]}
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

  const input = (value: string, onChange: (t: string) => void, label: string, placeholder?: string, bar?: string) => (
    <TextInput
      value={value}
      onChangeText={(t) => {
        onChange(t);
        setResult(null);
      }}
      keyboardType="decimal-pad"
      keyboardAppearance="dark"
      placeholder={placeholder ?? ''}
      placeholderTextColor={theme.muted}
      accessibilityLabel={label}
      returnKeyType="done"
      style={[
        styles.input,
        { backgroundColor: theme.glass, borderColor: theme.glassLine, color: theme.ink },
        bar ? { borderLeftWidth: 4, borderLeftColor: bar } : null,
      ]}
    />
  );

  const addRow = (inp: MultiInput, rows: string[]) => {
    // El valor nuevo empieza con la misma unidad que el anterior.
    const inherited = scaleIndex(inp, rows.length - 1);
    setScale((p) => ({ ...p, [`${inp.key}:${rows.length}`]: inherited }));
    setMulti((p) => ({ ...p, [inp.key]: [...rows, ''] }));
    setResult(null);
  };

  const fpValue = Number((text.fp ?? '').replace(',', '.'));
  const showGauge = calc.inputs.some((i) => i.kind === 'number' && i.key === 'fp') && fpValue > 0 && fpValue <= 1;
  const palette = [theme.wire, theme.lil, theme.pea, theme.ros];

  return (
    <View>
      <Text style={[styles.subtitle, { color: theme.muted }]}>{calc.subtitle}</Text>

      {calc.examples.length > 0 ? (
        <View style={styles.exWrap}>
          <Text style={[styles.sectionLabel, { color: theme.muted }]}>¿No sabes por dónde empezar?</Text>
          {calc.examples.map((ex, i) => {
            const isOpen = exOpen === i;
            return (
              <View key={ex.title}>
                <Pressable
                  onPress={() => setExOpen(isOpen ? null : i)}
                  style={[styles.exBtn, { backgroundColor: theme.wire + '12', borderColor: theme.wire + '80' }]}
                >
                  <Text style={[styles.exBtnText, { color: theme.wire }]}>
                    {isOpen ? '− ' : '+ '}Ejemplo: {ex.title}
                  </Text>
                </Pressable>
                {isOpen ? (
                  <View style={[styles.exBox, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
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
              <View style={[styles.segment, { backgroundColor: theme.glass }]}>
                {inp.options.map((o) => {
                  const on = current === o.value;
                  return (
                    <Pressable
                      key={o.value}
                      onPress={() => {
                        setChoice((p) => ({ ...p, [inp.key]: o.value }));
                        setResult(null);
                      }}
                      style={[styles.segBtn, on && { backgroundColor: theme.wire }]}
                    >
                      <Text style={{ color: on ? theme.wireInk : theme.muted, fontWeight: '700', fontSize: 14 }}>
                        {o.label}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
              {inp.help?.[current] ? <Text style={[styles.help, { color: theme.muted }]}>{inp.help[current]}</Text> : null}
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
              <Text style={[styles.sectionLabel, { color: theme.muted, marginTop: 8 }]}>
                {inp.label}: cada valor tiene su propia unidad, toca la unidad para cambiarla.
              </Text>
              {rows.map((val, idx) => (
                <View key={idx} style={[styles.inputRow, styles.multiRow]}>
                  <View style={[styles.tag, { backgroundColor: palette[idx % 4] }]}>
                    <Text style={styles.tagText}>
                      {inp.itemLabel.charAt(0)}
                      {idx + 1}
                    </Text>
                  </View>
                  {input(val, (t) => setRows(rows.map((x, j) => (j === idx ? t : x))), `${inp.itemLabel} ${idx + 1}`, inp.placeholder)}
                  {unitChip(inp, idx)}
                </View>
              ))}
              <View style={styles.multiBtns}>
                {rows.length < inp.max ? (
                  <Pressable onPress={() => addRow(inp, rows)} style={[styles.linkChip, { borderColor: theme.wire + '80', backgroundColor: theme.wire + '14' }]}>
                    <Text style={[styles.linkText, { color: theme.wire }]}>+ Agregar {inp.itemLabel.toLowerCase()}</Text>
                  </Pressable>
                ) : null}
                {rows.length > inp.min ? (
                  <Pressable onPress={() => setRows(rows.slice(0, -1))} style={[styles.linkChip, { borderColor: theme.danger + '66', backgroundColor: theme.danger + '1A' }]}>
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
              {input(text[inp.key] ?? '', (t) => setText((p) => ({ ...p, [inp.key]: t })), inp.label, inp.placeholder, magnitudeColor(theme, inp.unit))}
              {unitChip(inp)}
            </View>
          </View>
        );
      })}

      {result && !result.ok ? <Text style={[styles.error, { color: theme.danger }]}>{result.message}</Text> : null}

      <View style={styles.btnRow}>
        <Pressable onPress={calculate} style={[styles.btn, styles.btnMain, { backgroundColor: theme.wire }]}>
          <Text style={[styles.btnText, { color: theme.wireInk }]}>Calcular</Text>
        </Pressable>
        <Pressable onPress={reset} style={[styles.btn, { backgroundColor: theme.glass, borderColor: theme.glassLine, borderWidth: 1 }]}>
          <Text style={[styles.btnText, { color: theme.ink }]}>Limpiar</Text>
        </Pressable>
      </View>

      {result && result.ok ? (
        <View>
          {showGauge ? <Gauge value={fpValue} label="factor de potencia" theme={theme} /> : null}
          <StackResult label={result.outputs[0].label} value={formatOutput(result.outputs[0])} theme={theme} />
          {result.outputs.length > 1 ? (
            <View style={[styles.restBox, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
              {result.outputs.slice(1).map((o, i, arr) => (
                <View key={o.label} style={[styles.resRow, i < arr.length - 1 && { borderBottomWidth: 1, borderBottomColor: theme.line }]}>
                  <Text style={[styles.resLabel, { color: theme.muted }]}>{o.label}</Text>
                  <Text selectable style={[styles.resValue, { color: theme.ink }]}>
                    {formatOutput(o)}
                  </Text>
                </View>
              ))}
            </View>
          ) : null}
        </View>
      ) : null}

      <Text selectable style={[styles.formula, { color: theme.muted }]}>
        {calc.formula}
      </Text>
      {calc.note ? <Text style={[styles.note, { color: theme.muted }]}>{calc.note}</Text> : null}
    </View>
  );
}

const styles = StyleSheet.create({
  subtitle: { fontSize: 14, marginBottom: 4 },
  exWrap: { marginTop: 6 },
  sectionLabel: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  exBtn: { minHeight: 46, borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, justifyContent: 'center', marginBottom: 8 },
  exBtnText: { fontSize: 14, fontWeight: '600' },
  exBox: { borderWidth: 1, borderRadius: 18, padding: 14, marginBottom: 10 },
  exStory: { fontSize: 14, lineHeight: 21 },
  exUse: { minHeight: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center', marginTop: 12 },
  field: { marginTop: 14 },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 6 },
  help: { fontSize: 13, lineHeight: 19, marginTop: 10 },
  inputRow: { flexDirection: 'row', alignItems: 'center', gap: 8 },
  multiRow: { marginBottom: 8 },
  tag: { width: 42, height: 46, borderRadius: 14, alignItems: 'center', justifyContent: 'center' },
  tagText: { color: '#1b1b22', fontWeight: '700', fontSize: 13 },
  multiBtns: { flexDirection: 'row', gap: 10, flexWrap: 'wrap', marginTop: 2 },
  linkChip: { minHeight: 40, borderWidth: 1, borderRadius: 20, paddingHorizontal: 14, justifyContent: 'center' },
  linkText: { fontSize: 13, fontWeight: '600' },
  input: { flex: 1, minWidth: 0, minHeight: 48, borderWidth: 1, borderRadius: 14, paddingHorizontal: 12, fontSize: 17, fontWeight: '600' },
  chip: { minWidth: 60, minHeight: 48, borderWidth: 1.5, borderRadius: 14, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 8 },
  chipText: { fontSize: 15, fontWeight: '700' },
  unitFixed: { minWidth: 60, minHeight: 48, alignItems: 'center', justifyContent: 'center' },
  segment: { flexDirection: 'row', padding: 4, borderRadius: 16, gap: 4 },
  segBtn: { flex: 1, minHeight: 42, borderRadius: 12, alignItems: 'center', justifyContent: 'center' },
  error: { fontSize: 14, fontWeight: '600', marginTop: 12 },
  btnRow: { flexDirection: 'row', gap: 10, marginTop: 16 },
  btn: { minHeight: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 20 },
  btnMain: { flex: 1 },
  btnText: { fontSize: 16, fontWeight: '700' },
  restBox: { borderWidth: 1, borderRadius: 22, paddingHorizontal: 16, paddingVertical: 6 },
  resRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', gap: 12, paddingVertical: 11 },
  resLabel: { fontSize: 13, flex: 1 },
  resValue: { fontSize: 17, fontWeight: '700' },
  formula: { fontSize: 14, marginTop: 18, fontStyle: 'italic' },
  note: { fontSize: 12, marginTop: 6, lineHeight: 17 },
});
