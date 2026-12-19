import React, { useEffect, useRef, useState } from 'react';
import {
  Animated,
  Keyboard,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { CalcCard } from '../components/CalcCard';
import { StackResult } from '../components/StackResult';
import { CALCULATORS, formatOutput } from '../data/calculators';
import { FORMULA_GROUPS, PREFIXES, SYMBOLS, solveOhmsLaw } from '../data/electricalData';
import type { SymbolEntry } from '../data/electricalData';
import type { ThemePalette } from '../theme/colors';
import { symbolColor } from '../theme/magnitude';

interface Props {
  theme: ThemePalette;
}

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

// Símbolo que se muestra en el círculo de cada calculadora.
const GLYPH: Record<string, string> = {
  ohm: 'Ω',
  'res-sp': 'R',
  'cap-sp': 'C',
  'pot-mono': 'P',
  'pot-tri': '3φ',
  'corr-fp': 'φ',
  rlc: 'Z',
  'trafo-i': 'a',
  'trafo-ef': 'η',
  rc: 'τ',
  'cap-e': 'E',
  'motor-vel': 'n',
  'motor-pot': 'HP',
  cable: 'ΔV',
  formulas: 'ƒ',
};

function Slide({ children }: { children: React.ReactNode }) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    Animated.timing(v, { toValue: 1, duration: 280, useNativeDriver: true }).start();
  }, [v]);
  return (
    <Animated.View
      style={{
        opacity: v,
        transform: [{ translateX: v.interpolate({ inputRange: [0, 1], outputRange: [26, 0] }) }],
      }}
    >
      {children}
    </Animated.View>
  );
}

function cardShadow(theme: ThemePalette) {
  return {
    backgroundColor: theme.card2,
    borderColor: theme.line,
    shadowColor: '#000',
    shadowOffset: { width: 5, height: 6 },
    shadowOpacity: 0.45,
    shadowRadius: 12,
    elevation: 6,
  };
}

// ---------------------------------------------------------------------------
// Ley de Ohm
// ---------------------------------------------------------------------------

type OhmKey = 'v' | 'i' | 'r' | 'p';

interface OhmField {
  key: OhmKey;
  label: string;
  tint: 'wire' | 'lil' | 'pea' | 'ros';
  scales: [string, number][];
}

const OHM_FIELDS: OhmField[] = [
  { key: 'v', label: 'Voltaje', tint: 'wire', scales: [['mV', 1e-3], ['V', 1], ['kV', 1e3]] },
  { key: 'i', label: 'Corriente', tint: 'lil', scales: [['mA', 1e-3], ['A', 1], ['kA', 1e3]] },
  { key: 'r', label: 'Resistencia', tint: 'pea', scales: [['mΩ', 1e-3], ['Ω', 1], ['kΩ', 1e3], ['MΩ', 1e6]] },
  { key: 'p', label: 'Potencia', tint: 'ros', scales: [['mW', 1e-3], ['W', 1], ['kW', 1e3], ['MW', 1e6]] },
];

const EMPTY_VALS: Record<OhmKey, string> = { v: '', i: '', r: '', p: '' };
const BASE_UNITS: Record<OhmKey, number> = { v: 1, i: 1, r: 1, p: 1 };

// null si está vacío, NaN si no es un número.
function parseNum(raw: string): number | null {
  const clean = raw.replace(',', '.').trim();
  if (!clean) return null;
  const n = Number(clean);
  return Number.isFinite(n) ? n : Number.NaN;
}

function OhmCalc({ theme }: Props) {
  const [vals, setVals] = useState<Record<OhmKey, string>>(EMPTY_VALS);
  const [units, setUnits] = useState<Record<OhmKey, number>>(BASE_UNITS);
  const [auto, setAuto] = useState<OhmKey[]>([]);
  const [msg, setMsg] = useState<{ text: string; isError: boolean } | null>(null);
  const [big, setBig] = useState<{ value: string; sub: string } | null>(null);
  const [exOpen, setExOpen] = useState(false);

  const clearAuto = (keep?: OhmKey) => {
    setVals((prev) => {
      const next = { ...prev };
      for (const a of auto) if (a !== keep) next[a] = '';
      return next;
    });
    setAuto([]);
    setMsg(null);
    setBig(null);
  };

  const calculate = (v: Record<OhmKey, string>, u: Record<OhmKey, number>) => {
    Keyboard.dismiss();
    const read = (f: OhmField) => {
      const n = parseNum(v[f.key]);
      return n === null ? null : n * f.scales[u[f.key]][1];
    };
    const res = solveOhmsLaw({ v: read(OHM_FIELDS[0]), i: read(OHM_FIELDS[1]), r: read(OHM_FIELDS[2]), p: read(OHM_FIELDS[3]) });
    if (!res.ok) {
      setMsg({ text: res.message, isError: true });
      setBig(null);
      return;
    }
    const base: Record<OhmKey, number> = { v: Number(res.v), i: Number(res.i), r: Number(res.r), p: Number(res.p) };
    const nextVals = { ...v };
    const nextUnits = { ...u };
    const computed: OhmKey[] = [];
    for (const f of OHM_FIELDS) {
      if (v[f.key].trim() !== '') continue;
      computed.push(f.key);
      // Elige la unidad más cómoda para el resultado (por ejemplo kW en vez de 1500 W).
      let best = 0;
      f.scales.forEach((s, idx) => {
        if (base[f.key] / s[1] >= 1) best = idx;
      });
      nextUnits[f.key] = best;
      nextVals[f.key] = String(Number((base[f.key] / f.scales[best][1]).toPrecision(5)));
    }
    setVals(nextVals);
    setUnits(nextUnits);
    setAuto(computed);
    setMsg({ text: 'Listo. Cambia cualquier valor para calcular de nuevo.', isError: false });
    setBig({
      value: formatOutput({ label: '', value: base.p, unit: 'W' }),
      sub: `${formatOutput({ label: '', value: base.v, unit: 'V' })} · ${formatOutput({ label: '', value: base.i, unit: 'A' })} · ${formatOutput({ label: '', value: base.r, unit: 'Ω' })}`,
    });
  };

  const clearAll = () => {
    Keyboard.dismiss();
    setVals(EMPTY_VALS);
    setUnits(BASE_UNITS);
    setAuto([]);
    setMsg(null);
    setBig(null);
  };

  return (
    <View>
      <View style={styles.legend}>
        {OHM_FIELDS.map((f) => (
          <View key={f.key} style={styles.legendItem}>
            <View style={[styles.legendDot, { backgroundColor: theme[f.tint] }]} />
            <Text style={[styles.legendText, { color: theme.muted }]}>{f.label}</Text>
          </View>
        ))}
      </View>

      <View style={styles.tiles}>
        {OHM_FIELDS.map((f) => {
          const isAuto = auto.includes(f.key);
          return (
            <View
              key={f.key}
              style={[
                styles.tile,
                { backgroundColor: theme[f.tint] },
                isAuto && { borderWidth: 3, borderColor: '#ffffff' },
              ]}
            >
              <Text style={styles.tileLabel}>{f.label}</Text>
              <Pressable
                onPress={() => {
                  clearAuto();
                  setUnits((p) => ({ ...p, [f.key]: (p[f.key] + 1) % f.scales.length }));
                }}
                accessibilityLabel={`Cambiar unidad de ${f.label}`}
                style={styles.tileUnit}
              >
                <Text style={styles.tileUnitText}>{f.scales[units[f.key]][0]}</Text>
              </Pressable>
              <TextInput
                value={vals[f.key]}
                onChangeText={(t) => {
                  setVals((p) => {
                    const next = { ...p, [f.key]: t };
                    for (const a of auto) if (a !== f.key) next[a] = '';
                    return next;
                  });
                  setAuto([]);
                  setMsg(null);
                  setBig(null);
                }}
                keyboardType="decimal-pad"
                keyboardAppearance="dark"
                placeholder="0"
                placeholderTextColor="rgba(27,27,34,0.3)"
                selectTextOnFocus
                accessibilityLabel={f.label}
                style={styles.tileInput}
              />
              {isAuto ? <Text style={styles.tileAuto}>resultado</Text> : null}
            </View>
          );
        })}
      </View>

      {msg ? (
        <Text style={[styles.msg, { color: msg.isError ? theme.danger : theme.wire }]}>{msg.text}</Text>
      ) : null}

      <Pressable onPress={() => calculate(vals, units)} style={[styles.bigBtn, { backgroundColor: theme.wire }]}>
        <Text style={[styles.bigBtnText, { color: theme.wireInk }]}>Calcular</Text>
      </Pressable>
      <Pressable
        onPress={clearAll}
        style={[styles.bigBtn, { backgroundColor: theme.glass, borderColor: theme.glassLine, borderWidth: 1 }]}
      >
        <Text style={[styles.bigBtnText, { color: theme.ink }]}>Limpiar</Text>
      </Pressable>
      <Pressable
        onPress={() => setExOpen(!exOpen)}
        style={[styles.exBtn, { backgroundColor: theme.wire + '12', borderColor: theme.wire + '80' }]}
      >
        <Text style={[styles.exBtnText, { color: theme.wire }]}>{exOpen ? '− ' : '+ '}Ejemplo: una plancha de 120 V y 8 A</Text>
      </Pressable>
      {exOpen ? (
        <View style={[styles.exBox, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
          <Text style={[styles.exStory, { color: theme.ink }]}>
            Una plancha se conecta a un tomacorriente de 120 V y consume 8 A. Escribes V = 120 e I = 8, y la calculadora te
            dice que su resistencia es de 15 Ω y que usa 960 W.
          </Text>
          <Pressable
            onPress={() => {
              const v = { v: '120', i: '8', r: '', p: '' };
              setVals(v);
              setUnits(BASE_UNITS);
              calculate(v, BASE_UNITS);
            }}
            style={[styles.bigBtn, { backgroundColor: theme.wire, marginTop: 12 }]}
          >
            <Text style={[styles.bigBtnText, { color: theme.wireInk }]}>Usar estos valores</Text>
          </Pressable>
        </View>
      ) : null}

      {big ? <StackResult label="Potencia que consume" value={big.value} sub={big.sub} theme={theme} /> : null}
    </View>
  );
}

// ---------------------------------------------------------------------------
// Fórmulas y simbología
// ---------------------------------------------------------------------------

function FormulasView({ theme }: Props) {
  const [openGroup, setOpenGroup] = useState(0);
  const [symOpen, setSymOpen] = useState(false);

  const renderEntries = (list: SymbolEntry[]) =>
    list.map((s) => (
      <View key={s.symbol + s.name} style={[styles.symRow, { borderBottomColor: theme.line }]}>
        <Text style={[styles.symSymbol, { color: symbolColor(theme, s.symbol) }]}>{s.symbol}</Text>
        <View style={styles.symInfo}>
          <Text style={[styles.symName, { color: theme.ink }]}>{s.name}</Text>
          <Text style={[styles.symUnit, { color: theme.muted }]}>{s.unit}</Text>
        </View>
      </View>
    ));

  return (
    <View>
      <Pressable
        onPress={() => setSymOpen(true)}
        style={[styles.bigBtn, { backgroundColor: theme.glass, borderColor: theme.glassLine, borderWidth: 1, marginTop: 0 }]}
      >
        <Text style={[styles.bigBtnText, { color: theme.ink }]}>¿Qué significa cada símbolo?</Text>
      </Pressable>

      {FORMULA_GROUPS.map((group, idx) => {
        const isOpen = openGroup === idx;
        return (
          <View key={group.title} style={[styles.glassCard, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
            <Pressable onPress={() => setOpenGroup(isOpen ? -1 : idx)} style={styles.groupHeader}>
              <Text style={[styles.groupTitle, { color: theme.ink }]}>{group.title}</Text>
              <Text style={[styles.groupToggle, { color: theme.wire }]}>{isOpen ? '−' : '+'}</Text>
            </Pressable>
            {isOpen &&
              group.items.map((item) => (
                <View key={item.name} style={[styles.formulaRow, { borderTopColor: theme.line }]}>
                  <Text style={[styles.formulaName, { color: theme.muted }]}>{item.name}</Text>
                  <Text selectable style={[styles.formulaExpr, { color: theme.ink }]}>
                    {item.expr}
                  </Text>
                  {item.note ? <Text style={[styles.formulaNote, { color: theme.muted }]}>{item.note}</Text> : null}
                </View>
              ))}
          </View>
        );
      })}

      <Modal visible={symOpen} animationType="slide" transparent onRequestClose={() => setSymOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={styles.backdropTap} onPress={() => setSymOpen(false)} />
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <ScrollView contentContainerStyle={styles.sheetContent}>
              <Text style={[styles.sheetTitle, { color: theme.ink }]}>Simbología</Text>
              <Text style={[styles.hint, { color: theme.muted }]}>
                Las letras que verás en las fórmulas y lo que significan. Cada magnitud tiene su color.
              </Text>
              {renderEntries(SYMBOLS)}
              <Text style={[styles.sheetTitle, { color: theme.ink, marginTop: 18 }]}>Prefijos</Text>
              {renderEntries(PREFIXES)}
            </ScrollView>
            <Pressable onPress={() => setSymOpen(false)} style={[styles.bigBtn, { backgroundColor: theme.wire, marginBottom: 28 }]}>
              <Text style={[styles.bigBtnText, { color: theme.wireInk }]}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// ---------------------------------------------------------------------------
// Pantalla principal de la calculadora: lista y pantallas independientes
// ---------------------------------------------------------------------------

export function CalculatorScreen({ theme }: Props) {
  const [view, setView] = useState<string>('list');
  const [last, setLast] = useState<string>('ohm');

  const open = (v: string) => {
    Keyboard.dismiss();
    setLast(v);
    setView(v);
  };

  const calc = CALCULATORS.find((c) => c.id === view);
  const title =
    view === 'list' ? 'Calculadora' : view === 'ohm' ? 'Ley de Ohm' : view === 'formulas' ? 'Fórmulas de ayuda' : calc?.title ?? '';

  const row = (id: string, name: string, sub: string) => {
    const on = last === id;
    return (
      <Pressable
        key={id}
        onPress={() => open(id)}
        style={[styles.row, cardShadow(theme), on && { backgroundColor: theme.wire, borderColor: theme.wire }]}
      >
        <View style={[styles.rowIcon, { backgroundColor: on ? 'rgba(255,255,255,0.35)' : theme.wire }]}>
          <Text style={[styles.rowGlyph, { color: theme.wireInk }]}>{GLYPH[id] ?? '⚡'}</Text>
        </View>
        <View style={styles.rowText}>
          <Text style={[styles.rowTitle, { color: on ? theme.wireInk : theme.ink }]}>{name}</Text>
          <Text style={[styles.rowSub, { color: on ? theme.wireInk : theme.muted }]}>{sub}</Text>
        </View>
        <Text style={[styles.chev, { color: on ? theme.wireInk : theme.muted }]}>›</Text>
      </Pressable>
    );
  };

  return (
    <View>
      <View style={styles.top}>
        {view !== 'list' ? (
          <Pressable
            onPress={() => setView('list')}
            accessibilityLabel="Volver a la lista de calculadoras"
            style={[styles.round, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}
          >
            <Text style={[styles.roundText, { color: theme.ink }]}>‹</Text>
          </Pressable>
        ) : null}
        <Text style={[styles.h1, { color: theme.ink }]}>{title}</Text>
      </View>

      <Slide key={view}>
        {view === 'list' ? (
          <View>
            <View style={styles.stats}>
              <View style={[styles.stat, cardShadow(theme)]}>
                <Text style={[styles.statValue, { color: theme.wire }]}>{CALCULATORS.length + 1}</Text>
                <Text style={[styles.statLabel, { color: theme.muted }]}>calculadoras</Text>
              </View>
              <View style={[styles.stat, cardShadow(theme)]}>
                <Text style={[styles.statValue, { color: theme.wire }]}>{FORMULA_GROUPS.length}</Text>
                <Text style={[styles.statLabel, { color: theme.muted }]}>grupos de fórmulas</Text>
              </View>
            </View>
            {row('ohm', 'Ley de Ohm y potencia', 'V, I, R y P: escribe dos valores')}
            {CALCULATORS.map((c) => row(c.id, c.title, c.subtitle))}
            {row('formulas', 'Fórmulas de ayuda', 'Cinco grupos y la simbología')}
          </View>
        ) : null}
        {view === 'ohm' ? <OhmCalc theme={theme} /> : null}
        {view === 'formulas' ? <FormulasView theme={theme} /> : null}
        {calc ? <CalcCard key={calc.id} calc={calc} theme={theme} /> : null}
      </Slide>
    </View>
  );
}

const styles = StyleSheet.create({
  top: { flexDirection: 'row', alignItems: 'center', gap: 12, marginBottom: 14, marginTop: 4 },
  h1: { flex: 1, fontSize: 22, fontWeight: '700' },
  round: { width: 42, height: 42, borderRadius: 21, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 26, lineHeight: 28, fontWeight: '600', marginTop: -2 },
  hint: { fontSize: 14, marginBottom: 12 },
  stats: { flexDirection: 'row', gap: 12, marginBottom: 16 },
  stat: { flex: 1, borderWidth: 1, borderRadius: 22, padding: 14 },
  statValue: { fontSize: 28, fontWeight: '700' },
  statLabel: { fontSize: 12 },
  row: { flexDirection: 'row', alignItems: 'center', gap: 14, borderWidth: 1, borderRadius: 22, padding: 12, marginBottom: 12 },
  rowIcon: { width: 46, height: 46, borderRadius: 23, alignItems: 'center', justifyContent: 'center' },
  rowGlyph: { fontSize: 16, fontWeight: '800' },
  rowText: { flex: 1 },
  rowTitle: { fontSize: 15, fontWeight: '700' },
  rowSub: { fontSize: 12, marginTop: 1 },
  chev: { fontSize: 26 },
  legend: { flexDirection: 'row', flexWrap: 'wrap', gap: 12, marginBottom: 12 },
  legendItem: { flexDirection: 'row', alignItems: 'center', gap: 5 },
  legendDot: { width: 10, height: 10, borderRadius: 5 },
  legendText: { fontSize: 12 },
  tiles: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  tile: { width: '47.5%', minHeight: 118, borderRadius: 24, padding: 14, borderWidth: 0 },
  tileLabel: { fontSize: 13, fontWeight: '700', color: '#1b1b22', opacity: 0.75 },
  tileUnit: { position: 'absolute', right: 10, top: 10, minHeight: 28, paddingHorizontal: 10, borderRadius: 14, backgroundColor: 'rgba(255,255,255,0.55)', justifyContent: 'center' },
  tileUnitText: { fontSize: 12, fontWeight: '800', color: '#1b1b22' },
  tileInput: { fontSize: 30, fontWeight: '700', color: '#1b1b22', paddingVertical: 4, marginTop: 6 },
  tileAuto: { fontSize: 11, fontWeight: '700', color: '#1b1b22', opacity: 0.65 },
  msg: { fontSize: 13, fontWeight: '600', marginTop: 12 },
  bigBtn: { minHeight: 50, borderRadius: 16, alignItems: 'center', justifyContent: 'center', marginTop: 12, paddingHorizontal: 16 },
  bigBtnText: { fontSize: 16, fontWeight: '700' },
  exBtn: { minHeight: 46, borderWidth: 1.5, borderRadius: 16, paddingHorizontal: 14, paddingVertical: 10, justifyContent: 'center', marginTop: 12 },
  exBtnText: { fontSize: 14, fontWeight: '600' },
  exBox: { borderWidth: 1, borderRadius: 18, padding: 14, marginTop: 8 },
  exStory: { fontSize: 14, lineHeight: 21 },
  glassCard: { borderWidth: 1, borderRadius: 20, marginTop: 12, overflow: 'hidden' },
  groupHeader: { minHeight: 54, paddingHorizontal: 16, flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between' },
  groupTitle: { fontSize: 15, fontWeight: '700', flex: 1 },
  groupToggle: { fontSize: 24, marginLeft: 8 },
  formulaRow: { paddingHorizontal: 16, paddingVertical: 11, borderTopWidth: 1 },
  formulaName: { fontSize: 12 },
  formulaExpr: { fontSize: 18, fontWeight: '600', marginVertical: 2, fontFamily: SERIF },
  formulaNote: { fontSize: 12 },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  backdropTap: { flex: 1 },
  sheet: { maxHeight: '86%', borderTopLeftRadius: 26, borderTopRightRadius: 26, borderWidth: 1, paddingTop: 20, paddingHorizontal: 18 },
  sheetContent: { paddingBottom: 8 },
  sheetTitle: { fontSize: 20, fontWeight: '700', marginBottom: 4 },
  symRow: { flexDirection: 'row', alignItems: 'center', paddingVertical: 9, borderBottomWidth: 1 },
  symSymbol: { width: 76, fontSize: 19, fontWeight: '700', fontFamily: SERIF },
  symInfo: { flex: 1 },
  symName: { fontSize: 15 },
  symUnit: { fontSize: 12 },
});
