import type { Fact, MeasurementPreset, TabKey } from '../types/app';

export const MEASUREMENT_TYPES: Record<string, string> = {
  Voltaje: 'V',
  Corriente: 'A',
  Resistencia: 'Ω',
  Potencia: 'W',
  'Factor de potencia': '',
  Frecuencia: 'Hz',
  Temperatura: '°C',
  Aislamiento: 'MΩ',
  Velocidad: 'rpm',
  Otro: '',
};

export const EXAMPLE_MEASUREMENTS: MeasurementPreset[] = [
  {
    tipo: 'Voltaje',
    valor: '220',
    unidad: 'V',
    equipo: 'Tablero principal, L1-L2',
    nota: 'Medido con multímetro en vacío',
  },
  {
    tipo: 'Corriente',
    valor: '13.5',
    unidad: 'A',
    equipo: 'Motor trifásico 5 HP',
    nota: 'Placa: 13.8 A. Sin sobrecarga',
  },
  {
    tipo: 'Resistencia',
    valor: '2.4',
    unidad: 'Ω',
    equipo: 'Bobinado U-V de motor',
    nota: 'Motor desconectado y sin tensión',
  },
  {
    tipo: 'Aislamiento',
    valor: '850',
    unidad: 'MΩ',
    equipo: 'Motor bomba 2',
    nota: 'Megóhmetro a 500 V, 1 minuto',
  },
  {
    tipo: 'Factor de potencia',
    valor: '0.86',
    unidad: '',
    equipo: 'Línea de compresor',
    nota: 'Revisar banco de capacitores si baja de 0.85',
  },
  {
    tipo: 'Temperatura',
    valor: '58',
    unidad: '°C',
    equipo: 'Rodamiento lado carga',
    nota: 'Termómetro infrarrojo',
  },
];

export interface HomeTileItem {
  key: Exclude<TabKey, 'home'>;
  title: string;
  subtitle: string;
  badge: string;
}

export const HOME_TILES: HomeTileItem[] = [
  { key: 'dia', title: 'Registros', subtitle: 'Guarda tus mediciones día por día', badge: 'LOG' },
  { key: 'ej', title: 'Ejemplos', subtitle: 'Mediciones típicas listas para guardar', badge: 'EJ' },
  { key: 'calc', title: 'Calculadora', subtitle: 'Ley de Ohm y fórmulas de ayuda', badge: 'Ω' },
  { key: 'not', title: 'Noticias', subtitle: 'Titulares recientes sobre electricidad', badge: 'NEWS' },
  { key: 'dat', title: 'Datos', subtitle: 'Ideas e investigaciones de la comunidad', badge: 'IDEA' },
  { key: 'reel', title: 'Reels', subtitle: 'Videos cortos de electricidad', badge: 'PLAY' },
];

export interface FormulaGroup {
  title: string;
  items: { name: string; expr: string; note?: string }[];
}

export const FORMULA_GROUPS: FormulaGroup[] = [
  {
    title: 'Básicas: V, I, R, P y energía',
    items: [
      { name: 'Tensión (V)', expr: 'V = I · R', note: '13.5 A × 16.3 Ω ≈ 220 V.' },
      { name: 'Corriente (A)', expr: 'I = V / R = P / V', note: '220 V / 16.3 Ω ≈ 13.5 A.' },
      { name: 'Resistencia (Ω)', expr: 'R = V / I = V² / P', note: '220 V y 13.5 A ≈ 16.3 Ω.' },
      { name: 'Potencia (W)', expr: 'P = V · I = I² · R = V² / R', note: '220 V × 13.5 A = 2970 W.' },
      { name: 'Energía (kWh)', expr: 'E = P · t', note: '2 kW durante 3 h = 6 kWh.' },
    ],
  },
  {
    title: 'Corriente alterna y potencia',
    items: [
      { name: 'Valor eficaz', expr: 'Vef = Vpico / √2 ≈ 0.707 · Vpico' },
      { name: 'Potencia activa (W)', expr: 'P = V · I · cos φ' },
      { name: 'Potencia trifásica (W)', expr: 'P = √3 · VL · IL · cos φ' },
      { name: 'Factor de potencia', expr: 'FP = cos φ = P / S' },
    ],
  },
  {
    title: 'Motores y transformadores',
    items: [
      { name: 'Velocidad síncrona (rpm)', expr: 'ns = 120 · f / p', note: '4 polos a 60 Hz = 1800 rpm.' },
      { name: 'Deslizamiento', expr: 's = (ns − n) / ns' },
      { name: 'Relación de transformación', expr: 'a = N1 / N2 = V1 / V2 = I2 / I1' },
    ],
  },
];

export interface OhmsInput {
  v: number | null;
  i: number | null;
  r: number | null;
  p: number | null;
}

export interface OhmsResult {
  ok: true;
  v: string;
  i: string;
  r: string;
  p: string;
}

export interface OhmsError {
  ok: false;
  message: string;
}

/**
 * Solves Ohm's law and electrical power when exactly two non-zero values are provided.
 */
export function solveOhmsLaw(input: OhmsInput): OhmsResult | OhmsError {
  let { v, i, r, p } = input;
  const filled = [v, i, r, p].filter((x) => x !== null && !Number.isNaN(x)).length;
  if (filled !== 2) {
    return { ok: false, message: 'Llena exactamente dos campos.' };
  }

  if (v !== null && i !== null) {
    r = v / i;
    p = v * i;
  } else if (v !== null && r !== null) {
    i = v / r;
    p = (v * v) / r;
  } else if (i !== null && r !== null) {
    v = i * r;
    p = i * i * r;
  } else if (v !== null && p !== null) {
    i = p / v;
    r = (v * v) / p;
  } else if (i !== null && p !== null) {
    v = p / i;
    r = p / (i * i);
  } else if (r !== null && p !== null) {
    v = Math.sqrt(p * r);
    i = Math.sqrt(p / r);
  }

  const all = [v, i, r, p];
  if (all.some((x) => x === null || !Number.isFinite(x) || Number.isNaN(x))) {
    return { ok: false, message: 'Los valores no permiten calcular (revisa ceros o negativos).' };
  }

  const fmt = (x: number) => String(Math.round(x * 1000) / 1000);
  return {
    ok: true,
    v: fmt(v as number),
    i: fmt(i as number),
    r: fmt(r as number),
    p: fmt(p as number),
  };
}

// Datos curiosos incluidos en la app para que la sección nunca salga vacía (también están en Supabase).
export const FALLBACK_FACTS: Fact[] = [
  {
    "id": "rotor-bloqueado-transformador",
    "titulo": "Un motor con el rotor bloqueado es un transformador en cortocircuito",
    "texto": "Con el rotor detenido el deslizamiento es 1. El rotor se comporta como el secundario de un transformador puesto en cortocircuito: la tensión inducida empuja corriente por las barras del rotor y el estator toma una corriente muy alta de la red.",
    "tema": "Motores de inducción",
    "origen": "Investigación del video Profesor Burro"
  },
  {
    "id": "corriente-arranque",
    "titulo": "Por qué el arranque tira de 5 a 8 veces la corriente nominal",
    "texto": "Al arrancar no hay fuerza contraelectromotriz que limite la corriente. Solo quedan la resistencia y la reactancia de dispersión, que son pequeñas, así que la corriente de arranque ronda entre 5 y 8 veces la nominal.",
    "tema": "Motores de inducción",
    "origen": "Investigación del video Profesor Burro"
  },
  {
    "id": "frecuencia-rotor",
    "titulo": "La frecuencia en el rotor depende del deslizamiento",
    "texto": "La frecuencia del rotor es f2 = s · f1. Con el rotor detenido (s = 1) ve los 60 Hz completos. A plena carga, con un deslizamiento cercano a 3 %, el rotor ve apenas unos 1.8 Hz.",
    "tema": "Motores de inducción",
    "origen": "Investigación del video Profesor Burro"
  },
  {
    "id": "velocidad-sincrona",
    "titulo": "El rotor nunca alcanza la velocidad síncrona",
    "texto": "La velocidad síncrona es 120 · f / p. Un motor de 4 polos a 60 Hz tiene 1800 rpm síncronas y gira cerca de 1750 rpm a plena carga. Si alcanzara las 1800 no habría tensión inducida ni par.",
    "tema": "Motores de inducción",
    "origen": "Investigación del video Profesor Burro"
  },
  {
    "id": "ensayo-cortocircuito",
    "titulo": "Ensayo de cortocircuito: el gemelo del ensayo de rotor bloqueado",
    "texto": "En un transformador se pone el secundario en corto y se aplica una tensión reducida, de pocos por ciento de la nominal, hasta que circula la corriente nominal. Así se miden las pérdidas en el cobre y la impedancia. El ensayo de rotor bloqueado del motor sigue la misma idea.",
    "tema": "Transformadores",
    "origen": "Investigación del video Profesor Burro"
  },
  {
    "id": "aislamiento-10-grados",
    "titulo": "Cada 10 °C de más, el aislamiento dura la mitad",
    "texto": "Regla práctica de la industria: por cada 10 °C que el bobinado trabaje por encima de la temperatura límite de su clase de aislamiento, su vida útil se reduce aproximadamente a la mitad. Por eso conviene medir la temperatura de los motores.",
    "tema": "Mantenimiento",
    "origen": "Dato general"
  },
  {
    "id": "motor-sin-carga-fp",
    "titulo": "Un motor sin carga tiene mal factor de potencia",
    "texto": "Sin carga, el motor casi solo consume corriente magnetizante, así que su factor de potencia suele ser muy bajo, a menudo menor de 0.3. Mejora a medida que la carga se acerca a la nominal. Un motor sobredimensionado desperdicia energía reactiva.",
    "tema": "Motores de inducción",
    "origen": "Dato general"
  },
  {
    "id": "fase-abierta",
    "titulo": "Una fase abierta no siempre detiene al motor",
    "texto": "Un motor trifásico con una fase abierta puede seguir girando como monofásico si hay carga ligera. La corriente en las dos fases restantes sube, hasta cerca de 1.7 veces, y el motor se sobrecalienta si no hay protección contra falta de fase.",
    "tema": "Mantenimiento",
    "origen": "Dato general"
  },
  {
    "id": "zumbido-transformador",
    "titulo": "El zumbido del transformador suena al doble de la frecuencia",
    "texto": "El núcleo se deforma ligeramente con el campo magnético (magnetostricción), y lo hace dos veces por ciclo. En una red de 60 Hz el zumbido principal es de 120 Hz.",
    "tema": "Transformadores",
    "origen": "Dato general"
  }
];
