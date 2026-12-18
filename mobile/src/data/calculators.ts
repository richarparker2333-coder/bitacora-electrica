// Calculadoras de fórmulas eléctricas (v1.2).
// Cada calculadora declara sus campos y una función que calcula. El motor `runCalculator`
// se encarga de leer lo escrito, aplicar las unidades (mA, kΩ, µF...) y validar.

export interface Scale {
  p: string; // prefijo que se muestra: 'm', 'k', 'µ'...
  f: number; // factor para pasar a la unidad base
}

const S_ONE: Scale[] = [{ p: '', f: 1 }];
const S_STD: Scale[] = [
  { p: 'm', f: 1e-3 },
  { p: '', f: 1 },
  { p: 'k', f: 1e3 },
  { p: 'M', f: 1e6 },
];
const S_CAP: Scale[] = [
  { p: 'p', f: 1e-12 },
  { p: 'n', f: 1e-9 },
  { p: 'µ', f: 1e-6 },
  { p: 'm', f: 1e-3 },
  { p: '', f: 1 },
];
const S_IND: Scale[] = [
  { p: 'µ', f: 1e-6 },
  { p: 'm', f: 1e-3 },
  { p: '', f: 1 },
];
const S_TIME: Scale[] = [
  { p: 'm', f: 1e-3 },
  { p: '', f: 1 },
];

export interface NumInput {
  kind: 'number';
  key: string;
  label: string;
  unit: string;
  scales?: Scale[];
  scaleIdx?: number;
  optional?: boolean;
  default?: number; // en unidad base, se usa si el campo opcional está vacío
  allowZero?: boolean;
  placeholder?: string;
}

export interface ListInput {
  kind: 'list';
  key: string;
  label: string;
  unit: string;
  scales?: Scale[];
  scaleIdx?: number;
  placeholder?: string;
  hint?: string;
}

export interface ChoiceInput {
  kind: 'choice';
  key: string;
  label: string;
  options: { value: string; label: string }[];
  default: string;
}

export type CalcInput = NumInput | ListInput | ChoiceInput;

export interface Output {
  label: string;
  value: number;
  unit: string;
  eng?: boolean; // true (por defecto): usa prefijos, por ejemplo 18.8 mW
}

export type CalcResult =
  | { ok: true; outputs: Output[] }
  | { ok: false; message: string };

export interface Vals {
  n: Record<string, number | undefined>;
  l: Record<string, number[]>;
  c: Record<string, string>;
}

export interface CalcDef {
  id: string;
  title: string;
  subtitle: string;
  formula: string;
  note?: string;
  inputs: CalcInput[];
  compute: (v: Vals) => CalcResult;
}

const fail = (message: string): CalcResult => ({ ok: false, message });
const done = (outputs: Output[]): CalcResult => ({ ok: true, outputs });
const SQRT3 = Math.sqrt(3);
const deg = (rad: number) => (rad * 180) / Math.PI;

const fpInput = (label = 'Factor de potencia (cos φ)', key = 'fp', optional = false): NumInput => ({
  kind: 'number',
  key,
  label,
  unit: '',
  scales: S_ONE,
  placeholder: '0.86',
  optional,
});

export const CALCULATORS: CalcDef[] = [
  {
    id: 'res-sp',
    title: 'Resistencias en serie y paralelo',
    subtitle: 'Resistencia total de varias resistencias',
    formula: 'Serie: RT = R₁ + R₂ + …    Paralelo: 1/RT = 1/R₁ + 1/R₂ + …',
    inputs: [
      {
        kind: 'list',
        key: 'r',
        label: 'Resistencias',
        unit: 'Ω',
        scales: S_STD,
        scaleIdx: 1,
        placeholder: '100, 220, 330',
        hint: 'Separa con espacios o comas. Usa punto para los decimales.',
      },
    ],
    compute: ({ l }) => {
      const r = l.r;
      if (r.length < 2) return fail('Escribe al menos dos resistencias.');
      const serie = r.reduce((a, b) => a + b, 0);
      const paralelo = 1 / r.reduce((a, b) => a + 1 / b, 0);
      return done([
        { label: 'En serie', value: serie, unit: 'Ω' },
        { label: 'En paralelo', value: paralelo, unit: 'Ω' },
      ]);
    },
  },
  {
    id: 'cap-sp',
    title: 'Capacitores en serie y paralelo',
    subtitle: 'Capacitancia total de varios capacitores',
    formula: 'Serie: 1/CT = 1/C₁ + 1/C₂ + …    Paralelo: CT = C₁ + C₂ + …',
    inputs: [
      {
        kind: 'list',
        key: 'c',
        label: 'Capacitores',
        unit: 'F',
        scales: S_CAP,
        scaleIdx: 2,
        placeholder: '100, 47, 10',
        hint: 'Separa con espacios o comas. Usa punto para los decimales.',
      },
    ],
    compute: ({ l }) => {
      const c = l.c;
      if (c.length < 2) return fail('Escribe al menos dos capacitores.');
      const serie = 1 / c.reduce((a, b) => a + 1 / b, 0);
      const paralelo = c.reduce((a, b) => a + b, 0);
      return done([
        { label: 'En serie', value: serie, unit: 'F' },
        { label: 'En paralelo', value: paralelo, unit: 'F' },
      ]);
    },
  },
  {
    id: 'pot-mono',
    title: 'Potencia monofásica (CA)',
    subtitle: 'Potencia activa, reactiva y aparente',
    formula: 'P = V · I · cos φ    S = V · I    Q = V · I · sen φ',
    inputs: [
      { kind: 'number', key: 'v', label: 'Tensión', unit: 'V', scales: S_STD, scaleIdx: 1, placeholder: '120' },
      { kind: 'number', key: 'i', label: 'Corriente', unit: 'A', scales: S_STD, scaleIdx: 1, placeholder: '10' },
      fpInput(),
    ],
    compute: ({ n }) => {
      const { v, i, fp } = n as Record<string, number>;
      if (fp > 1) return fail('El factor de potencia no puede ser mayor que 1.');
      const phi = Math.acos(fp);
      const s = v * i;
      return done([
        { label: 'Potencia activa (P)', value: s * fp, unit: 'W' },
        { label: 'Potencia reactiva (Q)', value: s * Math.sin(phi), unit: 'VAR' },
        { label: 'Potencia aparente (S)', value: s, unit: 'VA' },
        { label: 'Ángulo φ', value: deg(phi), unit: '°', eng: false },
      ]);
    },
  },
  {
    id: 'pot-tri',
    title: 'Potencia trifásica (CA)',
    subtitle: 'Con tensión y corriente de línea',
    formula: 'P = √3 · VL · IL · cos φ    S = √3 · VL · IL',
    inputs: [
      { kind: 'number', key: 'v', label: 'Tensión de línea (VL)', unit: 'V', scales: S_STD, scaleIdx: 1, placeholder: '220' },
      { kind: 'number', key: 'i', label: 'Corriente de línea (IL)', unit: 'A', scales: S_STD, scaleIdx: 1, placeholder: '13.5' },
      fpInput(),
    ],
    compute: ({ n }) => {
      const { v, i, fp } = n as Record<string, number>;
      if (fp > 1) return fail('El factor de potencia no puede ser mayor que 1.');
      const phi = Math.acos(fp);
      const s = SQRT3 * v * i;
      return done([
        { label: 'Potencia activa (P)', value: s * fp, unit: 'W' },
        { label: 'Potencia reactiva (Q)', value: s * Math.sin(phi), unit: 'VAR' },
        { label: 'Potencia aparente (S)', value: s, unit: 'VA' },
        { label: 'Ángulo φ', value: deg(phi), unit: '°', eng: false },
      ]);
    },
  },
  {
    id: 'corr-fp',
    title: 'Corrección del factor de potencia',
    subtitle: 'Capacitores para mejorar el factor de potencia',
    formula: 'Qc = P · (tan φ₁ − tan φ₂)    C = Qc / (2π · f · V²)',
    note: 'En trifásico en delta, cada capacitor ve la tensión de línea, y el cálculo usa Qc / (3 · 2π · f · VL²).',
    inputs: [
      { kind: 'number', key: 'p', label: 'Potencia activa de la carga', unit: 'W', scales: S_STD, scaleIdx: 2, placeholder: '50' },
      fpInput('Factor de potencia actual', 'fp1'),
      { ...fpInput('Factor de potencia deseado', 'fp2', true), default: 0.95, placeholder: '0.95' },
      { kind: 'number', key: 'v', label: 'Tensión (de línea en trifásico)', unit: 'V', scales: S_STD, scaleIdx: 1, placeholder: '220' },
      { kind: 'number', key: 'f', label: 'Frecuencia', unit: 'Hz', scales: S_ONE, optional: true, default: 60, placeholder: '60' },
      {
        kind: 'choice',
        key: 'con',
        label: 'Conexión del banco',
        options: [
          { value: 'mono', label: 'Monofásico' },
          { value: 'delta', label: 'Delta' },
          { value: 'estrella', label: 'Estrella' },
        ],
        default: 'mono',
      },
    ],
    compute: ({ n, c }) => {
      const { p, fp1, fp2, v, f } = n as Record<string, number>;
      if (fp1 >= 1) return fail('El factor actual ya es 1: no hace falta corregir.');
      if (fp2 > 1) return fail('El factor deseado no puede ser mayor que 1.');
      if (fp2 <= fp1) return fail('El factor deseado debe ser mayor que el actual.');
      const qc = p * (Math.tan(Math.acos(fp1)) - Math.tan(Math.acos(fp2)));
      const w = 2 * Math.PI * f;
      const cap = c.con === 'delta' ? qc / (3 * w * v * v) : qc / (w * v * v);
      return done([
        { label: 'Potencia reactiva a compensar (Qc)', value: qc, unit: 'VAR' },
        {
          label: c.con === 'mono' ? 'Capacitancia necesaria' : 'Capacitancia por fase',
          value: cap,
          unit: 'F',
        },
      ]);
    },
  },
  {
    id: 'rlc',
    title: 'Reactancia, impedancia y resonancia',
    subtitle: 'Circuito RLC en serie',
    formula: 'XL = 2π·f·L    XC = 1/(2π·f·C)    Z = √(R² + (XL − XC)²)    f₀ = 1/(2π·√(L·C))',
    note: 'Escribe al menos uno entre R, L y C. Lo que dejes vacío no se toma en cuenta.',
    inputs: [
      { kind: 'number', key: 'r', label: 'Resistencia (R)', unit: 'Ω', scales: S_STD, scaleIdx: 1, optional: true, allowZero: true },
      { kind: 'number', key: 'l', label: 'Inductancia (L)', unit: 'H', scales: S_IND, scaleIdx: 1, optional: true },
      { kind: 'number', key: 'c', label: 'Capacitancia (C)', unit: 'F', scales: S_CAP, scaleIdx: 2, optional: true },
      { kind: 'number', key: 'f', label: 'Frecuencia', unit: 'Hz', scales: S_ONE, optional: true, default: 60, placeholder: '60' },
    ],
    compute: ({ n }) => {
      const { r, l, c, f } = n as Record<string, number | undefined>;
      if (r === undefined && l === undefined && c === undefined) {
        return fail('Escribe al menos uno entre R, L y C.');
      }
      const w = 2 * Math.PI * (f as number);
      const xl = l !== undefined ? w * l : 0;
      const xc = c !== undefined ? 1 / (w * c) : 0;
      const z = Math.sqrt((r ?? 0) ** 2 + (xl - xc) ** 2);
      const out: Output[] = [];
      if (l !== undefined) out.push({ label: 'Reactancia inductiva (XL)', value: xl, unit: 'Ω' });
      if (c !== undefined) out.push({ label: 'Reactancia capacitiva (XC)', value: xc, unit: 'Ω' });
      out.push({ label: 'Impedancia (Z)', value: z, unit: 'Ω' });
      if (l !== undefined && c !== undefined) {
        out.push({ label: 'Frecuencia de resonancia (f₀)', value: 1 / (2 * Math.PI * Math.sqrt(l * c)), unit: 'Hz' });
      }
      return done(out);
    },
  },
  {
    id: 'trafo-i',
    title: 'Transformador: relación y corrientes',
    subtitle: 'Corriente nominal del primario y del secundario',
    formula: 'a = V₁ / V₂    Monofásico: I = S / V    Trifásico: I = S / (√3 · VL)',
    inputs: [
      { kind: 'number', key: 'v1', label: 'Tensión del primario (V₁)', unit: 'V', scales: S_STD, scaleIdx: 1, placeholder: '13800' },
      { kind: 'number', key: 'v2', label: 'Tensión del secundario (V₂)', unit: 'V', scales: S_STD, scaleIdx: 1, placeholder: '220' },
      { kind: 'number', key: 's', label: 'Potencia del transformador (S)', unit: 'VA', scales: S_STD, scaleIdx: 2, placeholder: '75' },
      {
        kind: 'choice',
        key: 'sis',
        label: 'Sistema',
        options: [
          { value: 'mono', label: 'Monofásico' },
          { value: 'tri', label: 'Trifásico' },
        ],
        default: 'tri',
      },
    ],
    compute: ({ n, c }) => {
      const { v1, v2, s } = n as Record<string, number>;
      const k = c.sis === 'tri' ? SQRT3 : 1;
      return done([
        { label: 'Relación de transformación (a)', value: v1 / v2, unit: '', eng: false },
        { label: 'Corriente del primario (I₁)', value: s / (k * v1), unit: 'A' },
        { label: 'Corriente del secundario (I₂)', value: s / (k * v2), unit: 'A' },
      ]);
    },
  },
  {
    id: 'trafo-ef',
    title: 'Transformador: eficiencia y regulación',
    subtitle: 'Con las pérdidas en el hierro y en el cobre',
    formula: 'η = Psal / (Psal + PFe + PCu) × 100    Reg = (Vvacío − Vcarga) / Vcarga × 100',
    note: 'Para la regulación escribe las dos tensiones del secundario; si no, solo se calcula la eficiencia.',
    inputs: [
      { kind: 'number', key: 'pout', label: 'Potencia de salida (Psal)', unit: 'W', scales: S_STD, scaleIdx: 2, placeholder: '60' },
      { kind: 'number', key: 'pfe', label: 'Pérdidas en el hierro (PFe)', unit: 'W', scales: S_STD, scaleIdx: 1, allowZero: true, placeholder: '300' },
      { kind: 'number', key: 'pcu', label: 'Pérdidas en el cobre (PCu)', unit: 'W', scales: S_STD, scaleIdx: 1, allowZero: true, placeholder: '800' },
      { kind: 'number', key: 'vvac', label: 'Tensión del secundario en vacío', unit: 'V', scales: S_STD, scaleIdx: 1, optional: true },
      { kind: 'number', key: 'vcar', label: 'Tensión del secundario a plena carga', unit: 'V', scales: S_STD, scaleIdx: 1, optional: true },
    ],
    compute: ({ n }) => {
      const { pout, pfe, pcu, vvac, vcar } = n as Record<string, number | undefined>;
      const out: Output[] = [
        { label: 'Eficiencia (η)', value: ((pout as number) / ((pout as number) + (pfe as number) + (pcu as number))) * 100, unit: '%', eng: false },
        { label: 'Pérdidas totales', value: (pfe as number) + (pcu as number), unit: 'W' },
      ];
      if ((vvac === undefined) !== (vcar === undefined)) {
        return fail('Para la regulación escribe las dos tensiones del secundario.');
      }
      if (vvac !== undefined && vcar !== undefined) {
        out.push({ label: 'Regulación de tensión', value: ((vvac - vcar) / vcar) * 100, unit: '%', eng: false });
      }
      return done(out);
    },
  },
  {
    id: 'rc',
    title: 'Capacitor: constante de tiempo RC',
    subtitle: 'Cuánto tarda en cargarse un capacitor',
    formula: 'τ = R · C    v(t) = V · (1 − e^(−t/τ))',
    note: 'Con el tiempo t calcula cuánto se ha cargado. Con la tensión V también da la tensión del capacitor.',
    inputs: [
      { kind: 'number', key: 'r', label: 'Resistencia (R)', unit: 'Ω', scales: S_STD, scaleIdx: 2, placeholder: '10' },
      { kind: 'number', key: 'c', label: 'Capacitancia (C)', unit: 'F', scales: S_CAP, scaleIdx: 2, placeholder: '100' },
      { kind: 'number', key: 'v', label: 'Tensión de la fuente (V)', unit: 'V', scales: S_STD, scaleIdx: 1, optional: true },
      { kind: 'number', key: 't', label: 'Tiempo transcurrido (t)', unit: 's', scales: S_TIME, scaleIdx: 1, optional: true },
    ],
    compute: ({ n }) => {
      const { r, c, v, t } = n as Record<string, number | undefined>;
      const tau = (r as number) * (c as number);
      const out: Output[] = [
        { label: 'Constante de tiempo (τ)', value: tau, unit: 's' },
        { label: 'Carga casi completa (5τ)', value: 5 * tau, unit: 's' },
      ];
      if (t !== undefined) {
        const frac = 1 - Math.exp(-t / tau);
        out.push({ label: 'Carga en ese instante', value: frac * 100, unit: '%', eng: false });
        if (v !== undefined) out.push({ label: 'Tensión del capacitor', value: v * frac, unit: 'V' });
      }
      return done(out);
    },
  },
  {
    id: 'cap-e',
    title: 'Capacitor: carga y energía',
    subtitle: 'Cuánto almacena un capacitor',
    formula: 'Q = C · V    E = ½ · C · V²',
    inputs: [
      { kind: 'number', key: 'c', label: 'Capacitancia (C)', unit: 'F', scales: S_CAP, scaleIdx: 2, placeholder: '1000' },
      { kind: 'number', key: 'v', label: 'Tensión (V)', unit: 'V', scales: S_STD, scaleIdx: 1, placeholder: '25' },
    ],
    compute: ({ n }) => {
      const { c, v } = n as Record<string, number>;
      return done([
        { label: 'Carga almacenada (Q)', value: c * v, unit: 'C' },
        { label: 'Energía almacenada (E)', value: 0.5 * c * v * v, unit: 'J' },
      ]);
    },
  },
  {
    id: 'motor-vel',
    title: 'Motor: velocidad y deslizamiento',
    subtitle: 'Velocidad síncrona y frecuencia en el rotor',
    formula: 'ns = 120 · f / p    s = (ns − n) / ns    f₂ = s · f',
    note: 'Con la velocidad real también calcula el deslizamiento y la frecuencia que ve el rotor.',
    inputs: [
      { kind: 'number', key: 'f', label: 'Frecuencia', unit: 'Hz', scales: S_ONE, optional: true, default: 60, placeholder: '60' },
      { kind: 'number', key: 'p', label: 'Número de polos', unit: '', scales: S_ONE, placeholder: '4' },
      { kind: 'number', key: 'n', label: 'Velocidad real del rotor', unit: 'rpm', scales: S_ONE, optional: true, placeholder: '1750' },
    ],
    compute: ({ n }) => {
      const { f, p, n: rpm } = n as Record<string, number | undefined>;
      const poles = p as number;
      if (!Number.isInteger(poles) || poles % 2 !== 0) return fail('Los polos deben ser un número par (2, 4, 6…).');
      const ns = (120 * (f as number)) / poles;
      const out: Output[] = [{ label: 'Velocidad síncrona (ns)', value: ns, unit: 'rpm', eng: false }];
      if (rpm !== undefined) {
        if (rpm > ns) return fail('La velocidad real no puede superar la síncrona.');
        const s = (ns - rpm) / ns;
        out.push({ label: 'Deslizamiento (s)', value: s * 100, unit: '%', eng: false });
        out.push({ label: 'Frecuencia en el rotor (f₂)', value: s * (f as number), unit: 'Hz' });
      }
      return done(out);
    },
  },
  {
    id: 'motor-pot',
    title: 'Motor: potencia y eficiencia',
    subtitle: 'Potencia eléctrica de entrada y mecánica de salida',
    formula: 'Pent = √3 · VL · IL · cos φ    Psal = Pent · η    1 HP ≈ 746 W',
    inputs: [
      { kind: 'number', key: 'v', label: 'Tensión (de línea en trifásico)', unit: 'V', scales: S_STD, scaleIdx: 1, placeholder: '220' },
      { kind: 'number', key: 'i', label: 'Corriente', unit: 'A', scales: S_STD, scaleIdx: 1, placeholder: '13.5' },
      fpInput(),
      { kind: 'number', key: 'eta', label: 'Eficiencia', unit: '%', scales: S_ONE, placeholder: '90' },
      {
        kind: 'choice',
        key: 'sis',
        label: 'Sistema',
        options: [
          { value: 'mono', label: 'Monofásico' },
          { value: 'tri', label: 'Trifásico' },
        ],
        default: 'tri',
      },
    ],
    compute: ({ n, c }) => {
      const { v, i, fp, eta } = n as Record<string, number>;
      if (fp > 1) return fail('El factor de potencia no puede ser mayor que 1.');
      if (eta > 100) return fail('La eficiencia no puede ser mayor que 100 %.');
      const pin = (c.sis === 'tri' ? SQRT3 : 1) * v * i * fp;
      const pout = (pin * eta) / 100;
      return done([
        { label: 'Potencia eléctrica de entrada', value: pin, unit: 'W' },
        { label: 'Potencia mecánica de salida', value: pout, unit: 'W' },
        { label: 'Potencia de salida en HP', value: pout / 746, unit: 'HP', eng: false },
        { label: 'Pérdidas', value: pin - pout, unit: 'W' },
      ]);
    },
  },
  {
    id: 'cable',
    title: 'Cable: caída de tensión',
    subtitle: 'Resistencia y caída de tensión de un conductor',
    formula: 'R = ρ · L / A    Monofásico: ΔV = 2 · I · R    Trifásico: ΔV = √3 · I · R',
    note: 'Cálculo de referencia: no incluye la reactancia ni el efecto de la temperatura. Revisa la norma eléctrica de tu instalación.',
    inputs: [
      {
        kind: 'choice',
        key: 'mat',
        label: 'Material',
        options: [
          { value: 'cu', label: 'Cobre' },
          { value: 'al', label: 'Aluminio' },
        ],
        default: 'cu',
      },
      {
        kind: 'choice',
        key: 'sis',
        label: 'Sistema',
        options: [
          { value: 'mono', label: 'Monofásico' },
          { value: 'tri', label: 'Trifásico' },
        ],
        default: 'mono',
      },
      { kind: 'number', key: 'l', label: 'Longitud (un solo sentido)', unit: 'm', scales: S_ONE, placeholder: '30' },
      { kind: 'number', key: 'a', label: 'Sección del conductor', unit: 'mm²', scales: S_ONE, placeholder: '4' },
      { kind: 'number', key: 'i', label: 'Corriente', unit: 'A', scales: S_STD, scaleIdx: 1, placeholder: '20' },
      { kind: 'number', key: 'v', label: 'Tensión del sistema (para el porcentaje)', unit: 'V', scales: S_STD, scaleIdx: 1, optional: true, placeholder: '120' },
    ],
    compute: ({ n, c }) => {
      const { l, a, i, v } = n as Record<string, number | undefined>;
      const rho = c.mat === 'al' ? 0.0282 : 0.0172;
      const r = (rho * (l as number)) / (a as number);
      const dv = (c.sis === 'tri' ? SQRT3 : 2) * (i as number) * r;
      const out: Output[] = [
        { label: 'Resistencia del conductor (un sentido)', value: r, unit: 'Ω' },
        { label: 'Caída de tensión (ΔV)', value: dv, unit: 'V' },
      ];
      if (v !== undefined) out.push({ label: 'Caída de tensión', value: (dv / v) * 100, unit: '%', eng: false });
      return done(out);
    },
  },
];

// ---------------------------------------------------------------------------
// Motor de cálculo
// ---------------------------------------------------------------------------

export interface RawState {
  text: Record<string, string>;
  scale: Record<string, number>;
  choice: Record<string, string>;
}

export function scalesOf(inp: NumInput | ListInput): Scale[] {
  return inp.scales ?? S_ONE;
}

export function runCalculator(calc: CalcDef, raw: RawState): CalcResult {
  const n: Record<string, number | undefined> = {};
  const l: Record<string, number[]> = {};
  const c: Record<string, string> = {};

  for (const inp of calc.inputs) {
    if (inp.kind === 'choice') {
      c[inp.key] = raw.choice[inp.key] ?? inp.default;
      continue;
    }
    const scales = scalesOf(inp);
    const factor = scales[raw.scale[inp.key] ?? inp.scaleIdx ?? 0]?.f ?? 1;
    const text = (raw.text[inp.key] ?? '').trim();

    if (inp.kind === 'list') {
      const parts = text.split(/[\s,;]+/).filter(Boolean);
      if (parts.length === 0) return fail(`Escribe los valores de "${inp.label}".`);
      const nums = parts.map((x) => Number(x));
      if (nums.some((x) => !Number.isFinite(x))) return fail(`Revisa "${inp.label}": hay un valor que no es un número.`);
      if (nums.some((x) => x <= 0)) return fail(`Los valores de "${inp.label}" deben ser mayores que 0.`);
      l[inp.key] = nums.map((x) => x * factor);
      continue;
    }

    if (text === '') {
      if (!inp.optional) return fail(`Falta "${inp.label}".`);
      n[inp.key] = inp.default;
      continue;
    }
    const value = Number(text.replace(',', '.'));
    if (!Number.isFinite(value)) return fail(`Revisa "${inp.label}": no es un número válido.`);
    if (value < 0) return fail(`Usa valores positivos en "${inp.label}".`);
    if (value === 0 && !inp.allowZero) return fail(`"${inp.label}" no puede ser 0.`);
    n[inp.key] = value * factor;
  }

  const res = calc.compute({ n, l, c });
  if (res.ok && res.outputs.some((o) => !Number.isFinite(o.value))) {
    return fail('No se pudo calcular con esos valores. Revisa que no haya ceros donde se divide.');
  }
  return res;
}

// ---------------------------------------------------------------------------
// Formato de resultados
// ---------------------------------------------------------------------------

const ENG: [number, string][] = [
  [1e9, 'G'],
  [1e6, 'M'],
  [1e3, 'k'],
  [1, ''],
  [1e-3, 'm'],
  [1e-6, 'µ'],
  [1e-9, 'n'],
  [1e-12, 'p'],
];

export function formatOutput(o: Output): string {
  const x = o.value;
  if (o.eng === false) {
    const txt = x === 0 ? '0' : String(Number(x.toPrecision(5)));
    return o.unit ? `${txt} ${o.unit}` : txt;
  }
  if (x === 0) return `0 ${o.unit}`;
  const abs = Math.abs(x);
  let chosen = ENG[ENG.length - 1];
  for (const pf of ENG) {
    if (abs >= pf[0] * 0.9995) {
      chosen = pf;
      break;
    }
  }
  const mant = String(Number((x / chosen[0]).toPrecision(4)));
  return `${mant} ${chosen[1]}${o.unit}`;
}
