import React, { useState } from 'react';
import {
  Keyboard,
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CalcCard } from '../components/CalcCard';
import { CALCULATORS } from '../data/calculators';
import { FORMULA_GROUPS, PREFIXES, SYMBOLS, solveOhmsLaw } from '../data/electricalData';
import type { SymbolEntry } from '../data/electricalData';
import type { ThemePalette } from '../theme/colors';

interface Props {
  theme: ThemePalette;
}

type Key = 'v' | 'i' | 'r' | 'p';

const FIELDS: { key: Key; label: string }[] = [
  { key: 'v', label: 'Voltaje (V)' },
  { key: 'i', label: 'Corriente (A)' },
  { key: 'r', label: 'Resistencia (Ω)' },
  { key: 'p', label: 'Potencia (W)' },
];

const EMPTY: Record<Key, string> = { v: '', i: '', r: '', p: '' };

// Devuelve null si el campo está vacío y NaN si lo escrito no es un número válido.
function parseInput(raw: string): number | null {
  const clean = raw.replace(',', '.').trim();
  if (!clean) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : Number.NaN;
}

export function CalculatorScreen({ theme }: Props) {
  const [vals, setVals] = useState<Record<Key, string>>(EMPTY);
  // Campos que llenó la calculadora. Se borran solos cuando cambias cualquier valor.
  const [auto, setAuto] = useState<Key[]>([]);
  const [msg, setMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [openGroup, setOpenGroup] = useState<number>(0);
  const [symOpen, setSymOpen] = useState(false);
  const [openCalc, setOpenCalc] = useState<string | null>(null);
  const [ohmExample, setOhmExample] = useState(false);

  const edit = (key: Key, text: string) => {
    setVals((prev) => {
      const next = { ...prev, [key]: text };
      for (const a of auto) {
        if (a !== key) next[a] = '';
      }
      return next;
    });
    setAuto([]);
    setMsg(null);
  };

  const handleCalculate = () => {
    Keyboard.dismiss();
    const res = solveOhmsLaw({
      v: parseInput(vals.v),
      i: parseInput(vals.i),
      r: parseInput(vals.r),
      p: parseInput(vals.p),
    });
    if (!res.ok) {
      setMsg({ text: res.message, isError: true });
      return;
    }
    const computed = FIELDS.filter((f) => vals[f.key].trim() === '').map((f) => f.key);
    setVals({ v: res.v, i: res.i, r: res.r, p: res.p });
    setAuto(computed);
    setMsg({ text: 'Listo. Cambia cualquier valor para calcular de nuevo.', isError: false });
  };

  const handleClear = () => {
    Keyboard.dismiss();
    setVals(EMPTY);
    setAuto([]);
    setMsg(null);
  };

  const renderEntries = (list: SymbolEntry[]) =>
    list.map((s) => (
      <View key={s.symbol + s.name} style={[styles.symRow, { borderBottomColor: theme.line }]}>
        <Text style={[styles.symSymbol, { color: theme.wire }]}>{s.symbol}</Text>
        <View style={styles.symInfo}>
          <Text style={[styles.symName, { color: theme.ink }]}>{s.name}</Text>
          <Text style={[styles.symUnit, { color: theme.muted }]}>{s.unit}</Text>
        </View>
      </View>
    ));

  return (
    <View>
      <Text style={[styles.heading, { color: theme.ink }]}>Ley de Ohm y potencia</Text>
      <Text style={[styles.hint, { color: theme.muted }]}>
        Escribe dos valores y toca Calcular. Se llenan los otros dos.
      </Text>

      <View style={styles.grid}>
        {FIELDS.map((f) => {
          const isAuto = auto.includes(f.key);
          return (
            <View key={f.key} style={styles.fieldBox}>
              <Text style={[styles.label, { color: theme.ink }]}>
                {f.label}
                {isAuto ? '  · resultado' : ''}
              </Text>
              <TextInput
                value={vals[f.key]}
                onChangeText={(t) => edit(f.key, t)}
                keyboardType="decimal-pad"
                placeholder="0"
                placeholderTextColor={theme.muted}
                returnKeyType="done"
                onSubmitEditing={handleCalculate}
                selectTextOnFocus
                style={[
                  styles.input,
                  {
                    backgroundColor: theme.surface,
                    borderColor: isAuto ? theme.gnd : theme.line,
                    borderWidth: isAuto ? 2 : 1,
                    color: theme.ink,
                  },
                ]}
              />
            </View>
          );
        })}
      </View>

      {msg ? (
        <Text style={[styles.msg, { color: msg.isError ? theme.danger : theme.gnd }]}>{msg.text}</Text>
      ) : null}

      <Pressable onPress={handleCalculate} style={[styles.btn, { backgroundColor: theme.wire }]}>
        <Text style={[styles.btnText, { color: theme.wireInk }]}>Calcular</Text>
      </Pressable>

      <Pressable
        onPress={handleClear}
        style={[styles.btn, { backgroundColor: theme.surface, borderColor: theme.line, borderWidth: 1 }]}
      >
        <Text style={[styles.btnText, { color: theme.ink }]}>Limpiar</Text>
      </Pressable>

      <Pressable
        onPress={() => setOhmExample(!ohmExample)}
        style={[styles.exBtn, { backgroundColor: theme.surface, borderColor: theme.wire }]}
      >
        <Text style={[styles.exBtnText, { color: theme.wire }]}>
          {ohmExample ? '− ' : '+ '}Ejemplo: una plancha
        </Text>
      </Pressable>
      {ohmExample ? (
        <View style={[styles.exBox, { backgroundColor: theme.surface, borderColor: theme.line }]}>
          <Text style={[styles.exStory, { color: theme.ink }]}>
            Una plancha se conecta a un tomacorriente de 120 V y consume 8 A. Escribes V = 120 e I = 8, y la
            calculadora te dice que su resistencia es de 15 Ω y que usa 960 W.
          </Text>
          <Pressable
            onPress={() => {
              Keyboard.dismiss();
              const res = solveOhmsLaw({ v: 120, i: 8, r: null, p: null });
              if (res.ok) {
                setVals({ v: '120', i: '8', r: res.r, p: res.p });
                setAuto(['r', 'p']);
                setMsg({ text: 'Listo. Cambia cualquier valor para calcular de nuevo.', isError: false });
              }
            }}
            style={[styles.exUse, { backgroundColor: theme.wire }]}
          >
            <Text style={[styles.btnText, { color: theme.wireInk }]}>Usar estos valores</Text>
          </Pressable>
        </View>
      ) : null}

      <Text style={[styles.subHeading, { color: theme.ink }]}>Otras calculadoras</Text>
      <Text style={[styles.hint, { color: theme.muted }]}>
        Toca una para abrirla. Toca la unidad de cada campo (mA, A, kA…) para cambiarla.
      </Text>
      {CALCULATORS.map((c) => (
        <CalcCard
          key={c.id}
          calc={c}
          theme={theme}
          open={openCalc === c.id}
          onToggle={() => setOpenCalc(openCalc === c.id ? null : c.id)}
        />
      ))}

      <Text style={[styles.subHeading, { color: theme.ink }]}>Fórmulas de ayuda</Text>

      <Pressable
        onPress={() => setSymOpen(true)}
        style={[styles.symBtn, { backgroundColor: theme.surface, borderColor: theme.line }]}
      >
        <Text style={[styles.symBtnText, { color: theme.wire }]}>¿Qué significa cada símbolo?</Text>
      </Pressable>

      {FORMULA_GROUPS.map((group, idx) => {
        const isOpen = openGroup === idx;
        return (
          <View
            key={group.title}
            style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}
          >
            <Pressable onPress={() => setOpenGroup(isOpen ? -1 : idx)} style={styles.cardHeader}>
              <Text style={[styles.cardTitle, { color: theme.ink }]}>{group.title}</Text>
              <Text style={[styles.cardToggle, { color: theme.muted }]}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen &&
              group.items.map((item) => (
                <View key={item.name} style={[styles.formulaRow, { borderTopColor: theme.line }]}>
                  <Text style={[styles.formulaName, { color: theme.muted }]}>{item.name}</Text>
                  <Text selectable style={[styles.formulaExpr, { color: theme.ink }]}>
                    {item.expr}
                  </Text>
                  {item.note ? (
                    <Text style={[styles.formulaNote, { color: theme.muted }]}>{item.note}</Text>
                  ) : null}
                </View>
              ))}
          </View>
        );
      })}

      <Modal visible={symOpen} animationType="slide" transparent onRequestClose={() => setSymOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={styles.backdropTap} onPress={() => setSymOpen(false)} />
          <View style={[styles.sheet, { backgroundColor: theme.surface }]}>
            <ScrollView contentContainerStyle={styles.sheetContent}>
              <Text style={[styles.heading, { color: theme.ink }]}>Simbología</Text>
              <Text style={[styles.hint, { color: theme.muted }]}>
                Las letras que verás en las fórmulas y lo que significan.
              </Text>
              {renderEntries(SYMBOLS)}
              <Text style={[styles.subHeading, { color: theme.ink }]}>Prefijos</Text>
              {renderEntries(PREFIXES)}
            </ScrollView>
            <Pressable onPress={() => setSymOpen(false)} style={[styles.btn, styles.closeBtn, { backgroundColor: theme.wire }]}>
              <Text style={[styles.btnText, { color: theme.wireInk }]}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  exBtn: { minHeight: 44, borderWidth: 1.5, borderRadius: 10, paddingHorizontal: 12, paddingVertical: 8, justifyContent: 'center', marginTop: 12 },
  exBtnText: { fontSize: 14, fontWeight: '600' },
  exBox: { borderWidth: 1, borderRadius: 10, padding: 12, marginTop: 8 },
  exStory: { fontSize: 14, lineHeight: 20 },
  exUse: { minHeight: 42, borderRadius: 10, alignItems: 'center', justifyContent: 'center', marginTop: 10 },
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  subHeading: { fontSize: 20, fontWeight: '700', marginTop: 22, marginBottom: 10 },
  hint: { fontSize: 14, marginBottom: 12 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  fieldBox: { width: '48%' },
  label: { fontSize: 13, fontWeight: '600', marginBottom: 4 },
  input: {
    minHeight: 46,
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
  symBtn: {
    minHeight: 46,
    borderWidth: 1,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  symBtnText: { fontSize: 15, fontWeight: '600' },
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
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.45)', justifyContent: 'flex-end' },
  backdropTap: { flex: 1 },
  sheet: { maxHeight: '85%', borderTopLeftRadius: 20, borderTopRightRadius: 20, paddingTop: 18, paddingHorizontal: 16 },
  sheetContent: { paddingBottom: 8 },
  closeBtn: { marginBottom: 28 },
  symRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 8, borderBottomWidth: 1 },
  symSymbol: { width: 74, fontSize: 18, fontWeight: '700' },
  symInfo: { flex: 1 },
  symName: { fontSize: 15 },
  symUnit: { fontSize: 13 },
});
