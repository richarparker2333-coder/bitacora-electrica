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

export interface MultiInput {
  kind: 'multi';
  key: string;
  label: string;
  itemLabel: string; // "Resistencia" -> "Resistencia 1", "Resistencia 2"...
  unit: string;
  scales?: Scale[];
  scaleIdx?: number;
  min: number;
  max: number;
  placeholder?: string;
}

export interface ChoiceInput {
  kind: 'choice';
  key: string;
  label: string;
  options: { value: string; label: string }[];
  default: string;
  help?: Record<string, string>; // explicación que se muestra según la opción elegida
}

export type CalcInput = NumInput | MultiInput | ChoiceInput;

export interface CalcExample {
  title: string;
  story: string;
  text?: Record<string, string>;
  scale?: Record<string, number>;
  choice?: Record<string, string>;
  multi?: Record<string, string[]>;
}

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

export interface DiagramDef {
  component: 'resistor' | 'capacitor';
  prefix: string; // 'R' o 'C'
  modeKey: string; // opción que dice serie o paralelo
  multiKey: string; // campo con los valores
  captions: Record<string, string>;
}

export interface CalcDef {
  id: string;
  examples: CalcExample[];
  diagram?: DiagramDef;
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


// ---------------------------------------------------------------------------
// Ejemplos para entender cada calculadora (situaciones reales o hipotéticas)
// ---------------------------------------------------------------------------

const EXAMPLES: Record<string, CalcExample[]> = {
  'res-sp': [
    {
      title: 'tres resistencias en serie (con unidades distintas)',
      story:
        'Para limitar la corriente de un LED armas una cadena con una resistencia de 1 kΩ, una de 220 Ω y una de 330 Ω, una después de otra. Fíjate que cada una tiene su propia unidad: 1 kΩ son 1000 Ω. En serie se suman: 1000 + 220 + 330 = 1550 Ω.',
      choice: { modo: 'serie' },
      multi: { r: ['1', '220', '330'] },
      scale: { 'r:0': 2, 'r:1': 1, 'r:2': 1 },
    },
    {
      title: 'dos resistencias iguales en paralelo',
      story:
        'Necesitas 50 Ω y solo tienes dos resistencias de 100 Ω. Si las conectas en paralelo, la corriente se reparte por dos caminos y el total queda en la mitad: 50 Ω. Fíjate que el total es menor que cualquiera de las dos.',
      choice: { modo: 'paralelo' },
      multi: { r: ['100', '100'] },
    },
  ],
  'cap-sp': [
    {
      title: 'capacitores en paralelo (µF y nF)',
      story:
        'Un motor monofásico necesita más capacitancia de la que tienes en un solo capacitor. Conectas en paralelo uno de 100 µF, uno de 47 µF y uno de 4700 nF (que son 4.7 µF). Se suman, y la calculadora hace la conversión: 151.7 µF.',
      choice: { modo: 'paralelo' },
      multi: { c: ['100', '47', '4700'] },
      scale: { 'c:0': 2, 'c:1': 2, 'c:2': 1 },
    },
    {
      title: 'dos capacitores en serie',
      story:
        'Necesitas un capacitor que aguante más tensión de la que soporta uno solo. Pones en serie dos de 100 µF: la tensión se reparte entre ambos y la capacitancia total baja a la mitad, 50 µF.',
      choice: { modo: 'serie' },
      multi: { c: ['100', '100'] },
    },
  ],
  'pot-mono': [
    {
      title: 'aire acondicionado de ventana',
      story:
        'Un aire acondicionado de ventana se conecta a 120 V, consume 10 A y su factor de potencia es 0.85. La potencia que realmente aprovecha es de unos 1.02 kW, aunque la red le entrega 1.2 kVA.',
      text: { v: '120', i: '10', fp: '0.85' },
    },
  ],
  'pot-tri': [
    {
      title: 'motor de una bomba de agua',
      story:
        'Un motor trifásico de 220 V toma 13.5 A de cada línea con factor de potencia 0.86. Su potencia activa es de unos 4.42 kW.',
      text: { v: '220', i: '13.5', fp: '0.86' },
    },
  ],
  'corr-fp': [
    {
      title: 'taller con motores y mal factor de potencia',
      story:
        'Un taller trifásico de 220 V consume 50 kW con factor de potencia 0.80, y la empresa eléctrica lo penaliza. Para subirlo a 0.95 con un banco de capacitores en delta se necesitan unos 21 kVAR, es decir, cerca de 385 µF por fase.',
      text: { p: '50', fp1: '0.8', fp2: '0.95', v: '220', f: '60' },
      choice: { con: 'delta' },
    },
  ],
  rlc: [
    {
      title: 'filtro con bobina y capacitor',
      story:
        'Un circuito de 60 Hz tiene una resistencia de 10 Ω, una bobina de 100 mH y un capacitor de 10 µF en serie. Predomina el capacitor y la impedancia es de unos 228 Ω. Este circuito resonaría a unos 159 Hz.',
      text: { r: '10', l: '100', c: '10', f: '60' },
    },
  ],
  'trafo-i': [
    {
      title: 'transformador de poste',
      story:
        'Un transformador trifásico de 75 kVA baja la tensión de 13 800 V a 220 V. Del lado de alta toma unos 3.1 A, y del lado de baja entrega unos 197 A. La relación de transformación es de 62.7.',
      text: { v1: '13800', v2: '220', s: '75' },
      choice: { sis: 'tri' },
    },
  ],
  'trafo-ef': [
    {
      title: 'transformador a plena carga',
      story:
        'Un transformador entrega 60 kW con 300 W de pérdidas en el hierro y 800 W en el cobre. Sin carga el secundario marca 240 V y a plena carga 230 V. Su eficiencia es de 98.2 % y su regulación de 4.35 %.',
      text: { pout: '60', pfe: '300', pcu: '800', vvac: '240', vcar: '230' },
    },
  ],
  rc: [
    {
      title: 'cargar un capacitor con una resistencia',
      story:
        'Un capacitor de 100 µF se carga a través de una resistencia de 10 kΩ conectada a una fuente de 12 V. La constante de tiempo es 1 s. Después de 1 s el capacitor ya está al 63 % (unos 7.6 V), y tarda unos 5 s en llenarse casi del todo.',
      text: { r: '10', c: '100', v: '12', t: '1' },
    },
  ],
  'cap-e': [
    {
      title: 'capacitor de una fuente de poder',
      story:
        'El capacitor de filtro de una fuente es de 1000 µF y trabaja a 25 V. Almacena 25 mC de carga y 312.5 mJ de energía. Esa energía sale de golpe al descargarse, por eso conviene descargar los capacitores antes de trabajar en la fuente.',
      text: { c: '1000', v: '25' },
    },
  ],
  'motor-vel': [
    {
      title: 'motor de 4 polos',
      story:
        'En una red de 60 Hz, un motor de 4 polos tiene velocidad síncrona de 1800 rpm. Si en la placa o con un tacómetro mides 1750 rpm, el deslizamiento es 2.78 % y el rotor ve una frecuencia de apenas 1.67 Hz.',
      text: { f: '60', p: '4', n: '1750' },
    },
  ],
  'motor-pot': [
    {
      title: 'motor trifásico de una bomba',
      story:
        'Un motor de 220 V toma 13.5 A con factor de potencia 0.86 y eficiencia de 90 %. Consume 4.42 kW de la red y entrega unos 3.98 kW al eje, que son cerca de 5.3 HP.',
      text: { v: '220', i: '13.5', fp: '0.86', eta: '90' },
      choice: { sis: 'tri' },
    },
  ],
  cable: [
    {
      title: 'cable de cobre hasta una carga lejana',
      story:
        'Una carga monofásica de 20 A a 120 V está a 30 m, y la alimentas con cable de cobre de 4 mm². La caída de tensión es de 5.16 V, o sea 4.3 %. Es bastante: conviene un cable más grueso.',
      text: { l: '30', a: '4', i: '20', v: '120' },
      choice: { mat: 'cu', sis: 'mono' },
    },
  ],
};

export const CALCULATORS: CalcDef[] = [
  {
    id: 'res-sp',
    examples: EXAMPLES['res-sp'],
    diagram: {
      component: 'resistor',
      prefix: 'R',
      modeKey: 'modo',
      multiKey: 'r',
      captions: {
        serie: 'Un solo camino: la misma corriente pasa por todas las resistencias.',
        paralelo: 'Varios caminos: la corriente se reparte y todas tienen la misma tensión.',
      },
    },
    title: 'Resistencias en serie y paralelo',
    subtitle: 'Elige cómo están conectadas y escribe cada valor',
    formula: 'Serie: RT = R₁ + R₂ + …    Paralelo: 1/RT = 1/R₁ + 1/R₂ + …',
    note: 'En paralelo, la resistencia total siempre es menor que la más pequeña.',
    inputs: [
      {
        kind: 'choice',
        key: 'modo',
        label: '¿Cómo están conectadas?',
        options: [
          { value: 'serie', label: 'En serie' },
          { value: 'paralelo', label: 'En paralelo' },
        ],
        default: 'serie',
        help: {
          serie: 'En serie: una después de otra, por el mismo camino. La corriente es la misma en todas y las resistencias se suman.',
          paralelo: 'En paralelo: una al lado de otra, cada una en su propio camino. La tensión es la misma en todas y la corriente se reparte.',
        },
      },
      {
        kind: 'multi',
        key: 'r',
        label: 'Valores',
        itemLabel: 'Resistencia',
        unit: 'Ω',
        scales: S_STD,
        scaleIdx: 1,
        min: 2,
        max: 8,
        placeholder: '100',
      },
    ],
    compute: ({ l, c }) => {
      const r = l.r;
      const paralelo = c.modo === 'paralelo';
      const total = paralelo ? 1 / r.reduce((a, b) => a + 1 / b, 0) : r.reduce((a, b) => a + b, 0);
      return done([{ label: paralelo ? 'Resistencia total en paralelo' : 'Resistencia total en serie', value: total, unit: 'Ω' }]);
    },
  },
  {
    id: 'cap-sp',
    examples: EXAMPLES['cap-sp'],
    diagram: {
      component: 'capacitor',
      prefix: 'C',
      modeKey: 'modo',
      multiKey: 'c',
      captions: {
        serie: 'Un solo camino: todos guardan la misma carga y la tensión se reparte entre ellos.',
        paralelo: 'Varios caminos: todos tienen la misma tensión y las cargas se suman.',
      },
    },
    title: 'Capacitores en serie y paralelo',
    subtitle: 'Elige cómo están conectados y escribe cada valor',
    formula: 'Serie: 1/CT = 1/C₁ + 1/C₂ + …    Paralelo: CT = C₁ + C₂ + …',
    note: 'Con los capacitores es al revés que con las resistencias: en paralelo se suman, en serie el total baja.',
    inputs: [
      {
        kind: 'choice',
        key: 'modo',
        label: '¿Cómo están conectados?',
        options: [
          { value: 'serie', label: 'En serie' },
          { value: 'paralelo', label: 'En paralelo' },
        ],
        default: 'paralelo',
        help: {
          serie: 'En serie: uno después de otro. La capacitancia total baja, pero el conjunto aguanta más tensión.',
          paralelo: 'En paralelo: uno al lado de otro. Las capacitancias se suman y todos ven la misma tensión.',
        },
      },
      {
        kind: 'multi',
        key: 'c',
        label: 'Valores',
        itemLabel: 'Capacitor',
        unit: 'F',
        scales: S_CAP,
        scaleIdx: 2,
        min: 2,
        max: 8,
        placeholder: '100',
      },
    ],
    compute: ({ l, c }) => {
      const cap = l.c;
      const paralelo = c.modo === 'paralelo';
      const total = paralelo ? cap.reduce((a, b) => a + b, 0) : 1 / cap.reduce((a, b) => a + 1 / b, 0);
      return done([{ label: paralelo ? 'Capacitancia total en paralelo' : 'Capacitancia total en serie', value: total, unit: 'F' }]);
    },
  },
  {
    id: 'pot-mono',
    examples: EXAMPLES['pot-mono'],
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
    examples: EXAMPLES['pot-tri'],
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
    examples: EXAMPLES['corr-fp'],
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
    examples: EXAMPLES['rlc'],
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
    examples: EXAMPLES['trafo-i'],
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
    examples: EXAMPLES['trafo-ef'],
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
    examples: EXAMPLES['rc'],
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
    examples: EXAMPLES['cap-e'],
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
    examples: EXAMPLES['motor-vel'],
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
    examples: EXAMPLES['motor-pot'],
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
    examples: EXAMPLES['cable'],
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
  multi: Record<string, string[]>;
  scale: Record<string, number>;
  choice: Record<string, string>;
}

export function scalesOf(inp: NumInput | MultiInput): Scale[] {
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
    if (inp.kind === 'multi') {
      const rows = (raw.multi[inp.key] ?? []).map((x) => x.trim());
      const nums: number[] = [];
      for (let idx = 0; idx < rows.length; idx++) {
        if (rows[idx] === '') continue;
        const v = Number(rows[idx].replace(',', '.'));
        if (!Number.isFinite(v)) return fail(`Revisa "${inp.itemLabel} ${idx + 1}": no es un número válido.`);
        if (v <= 0) return fail(`"${inp.itemLabel} ${idx + 1}" debe ser mayor que 0.`);
        // Cada valor puede tener su propia unidad (por ejemplo 1 kΩ junto a 220 Ω).
        const si = raw.scale[`${inp.key}:${idx}`] ?? raw.scale[inp.key] ?? inp.scaleIdx ?? 0;
        nums.push(v * (scales[si]?.f ?? 1));
      }
      if (nums.length < inp.min) return fail(`Llena al menos ${inp.min} valores (${inp.itemLabel.toLowerCase()}s).`);
      l[inp.key] = nums;
      continue;
    }

    const text = (raw.text[inp.key] ?? '').trim();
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
