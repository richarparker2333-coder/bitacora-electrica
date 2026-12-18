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
  { key: 'calc', title: 'Calculadora', subtitle: 'Ohm, potencia, transformadores, motores y más', badge: 'Ω' },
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
      { name: 'Tensión (V)', expr: 'V = I · R', note: 'Corriente por resistencia. 13.5 A × 16.3 Ω ≈ 220 V.' },
      { name: 'Corriente (A)', expr: 'I = V / R = P / V', note: '220 V entre 16.3 Ω ≈ 13.5 A.' },
      { name: 'Resistencia (Ω)', expr: 'R = V / I = V² / P', note: '220 V y 13.5 A ≈ 16.3 Ω.' },
      { name: 'Potencia (W)', expr: 'P = V · I = I² · R = V² / R', note: '220 V × 13.5 A = 2970 W.' },
      { name: 'Energía (kWh)', expr: 'E = P · t', note: '2 kW durante 3 h = 6 kWh.' },
      { name: 'Resistencias en serie', expr: 'RT = R₁ + R₂ + …', note: 'Se suman. La corriente es la misma en todas.' },
      { name: 'Resistencias en paralelo', expr: '1/RT = 1/R₁ + 1/R₂ + …', note: 'Con dos: RT = R₁·R₂ / (R₁ + R₂). La tensión es la misma en todas.' },
      { name: 'Divisor de tensión', expr: 'Vsal = Vent · R₂ / (R₁ + R₂)', note: 'Dos resistencias en serie; Vsal se toma sobre R₂.' },
      { name: 'Resistencia de un conductor', expr: 'R = ρ · L / A', note: 'ρ del cobre ≈ 0.0172 Ω·mm²/m a 20 °C. L en metros, A en mm².' },
      { name: 'Caída de tensión (monofásica)', expr: 'ΔV = 2 · I · ρ · L / A', note: 'El 2 es por la ida y la vuelta del cable.' },
    ],
  },
  {
    title: 'Corriente alterna y potencia',
    items: [
      { name: 'Valor eficaz', expr: 'Vef = Vpico / √2 ≈ 0.707 · Vpico', note: 'Un tomacorriente de 120 V tiene un pico cercano a 170 V.' },
      { name: 'Reactancia inductiva (Ω)', expr: 'XL = 2π · f · L', note: 'Crece con la frecuencia.' },
      { name: 'Reactancia capacitiva (Ω)', expr: 'XC = 1 / (2π · f · C)', note: 'Baja cuando sube la frecuencia.' },
      { name: 'Impedancia (Ω)', expr: 'Z = √( R² + (XL − XC)² )', note: 'Circuito RLC en serie.' },
      { name: 'Potencia activa (W)', expr: 'P = V · I · cos φ', note: 'Monofásica. Es la que hace trabajo útil.' },
      { name: 'Potencia reactiva (VAR)', expr: 'Q = V · I · sen φ', note: 'La que va y viene entre la fuente y bobinas o capacitores.' },
      { name: 'Potencia aparente (VA)', expr: 'S = V · I ,  S² = P² + Q²', note: 'El triángulo de potencias.' },
      { name: 'Factor de potencia', expr: 'FP = cos φ = P / S', note: 'Entre 0 y 1. Cerca de 1 es mejor.' },
      { name: 'Potencia trifásica (W)', expr: 'P = √3 · VL · IL · cos φ', note: 'VL e IL son tensión y corriente de línea.' },
      { name: 'Resonancia (Hz)', expr: 'f₀ = 1 / (2π · √(L · C))', note: 'Donde XL = XC.' },
    ],
  },
  {
    title: 'Transformadores',
    items: [
      { name: 'Relación de transformación', expr: 'a = N₁/N₂ = V₁/V₂ = I₂/I₁', note: 'Primario sobre secundario. Ejemplo: 7200 V / 240 V da a = 30.' },
      { name: 'Transformador ideal', expr: 'V₁ · I₁ = V₂ · I₂', note: 'Entra la misma potencia aparente que sale.' },
      { name: 'Corriente nominal monofásica (A)', expr: 'I = S / V', note: 'S en VA.' },
      { name: 'Corriente nominal trifásica (A)', expr: 'I = S / (√3 · VL)', note: '75 kVA a 220 V: 75000 / (1.732 × 220) ≈ 197 A.' },
      { name: 'Impedancia reflejada', expr: 'Z′ = a² · Z₂', note: 'Lleva una carga del secundario al lado primario.' },
      { name: 'Tensión inducida (V)', expr: 'E = 4.44 · f · N · Φmáx', note: 'Valor eficaz. Φ en weber.' },
      { name: 'Eficiencia (%)', expr: 'η = Psal / (Psal + PFe + PCu) × 100', note: 'PFe pérdidas en el hierro, PCu en el cobre.' },
      { name: 'Regulación de tensión (%)', expr: 'Reg = (Vvacío − Vcarga) / Vcarga × 100', note: 'Cuánto cae la tensión del secundario al cargarlo.' },
    ],
  },
  {
    title: 'Capacitores e inductores',
    items: [
      { name: 'Capacitancia (F)', expr: 'C = Q / V', note: 'Carga almacenada entre tensión.' },
      { name: 'Capacitor de placas', expr: 'C = ε₀ · εr · A / d', note: 'ε₀ ≈ 8.854×10⁻¹² F/m. A área de placa, d separación.' },
      { name: 'Energía del capacitor (J)', expr: 'E = ½ · C · V²' },
      { name: 'Capacitores en serie', expr: '1/CT = 1/C₁ + 1/C₂ + …', note: 'Al revés que las resistencias.' },
      { name: 'Capacitores en paralelo', expr: 'CT = C₁ + C₂ + …', note: 'Se suman.' },
      { name: 'Constante de tiempo RC (s)', expr: 'τ = R · C', note: 'En 1τ el capacitor llega a cerca de 63 % de la tensión; en 5τ, a cerca de 99 %.' },
      { name: 'Carga de un capacitor', expr: 'v(t) = V · (1 − e^(−t/τ))' },
      { name: 'Inductor', expr: 'E = ½ · L · I² ,  τ = L / R', note: 'Energía en el campo y constante de tiempo RL.' },
      { name: 'Corrección del factor de potencia', expr: 'Qc = P · (tan φ₁ − tan φ₂) ,  C = Qc / (2π · f · V²)', note: 'Para un capacitor monofásico en paralelo con la carga. φ₁ es el ángulo actual y φ₂ el deseado.' },
    ],
  },
  {
    title: 'Motores',
    items: [
      { name: 'Velocidad síncrona (rpm)', expr: 'ns = 120 · f / p', note: 'p es el número de polos. 4 polos a 60 Hz dan 1800 rpm.' },
      { name: 'Deslizamiento', expr: 's = (ns − n) / ns', note: '1750 rpm sobre 1800 síncronas: s ≈ 2.8 %.' },
      { name: 'Potencia eléctrica de entrada (W)', expr: 'Pent = √3 · VL · IL · cos φ', note: 'Motor trifásico.' },
      { name: 'Potencia de salida (W)', expr: 'Psal = Pent · η', note: '1 HP ≈ 746 W.' },
    ],
  },
];

export interface SymbolEntry {
  symbol: string;
  name: string;
  unit: string;
}

export const SYMBOLS: SymbolEntry[] = [
  { symbol: 'V', name: 'Tensión o voltaje', unit: 'Voltio (V)' },
  { symbol: 'I', name: 'Corriente eléctrica', unit: 'Amperio (A)' },
  { symbol: 'R', name: 'Resistencia', unit: 'Ohmio (Ω)' },
  { symbol: 'P', name: 'Potencia activa, la que hace trabajo', unit: 'Vatio (W)' },
  { symbol: 'Q', name: 'Potencia reactiva', unit: 'VAR' },
  { symbol: 'S', name: 'Potencia aparente', unit: 'Voltiamperio (VA)' },
  { symbol: 'cos φ', name: 'Factor de potencia', unit: 'Sin unidad, de 0 a 1' },
  { symbol: 'φ', name: 'Ángulo de desfase entre tensión y corriente', unit: 'Grados (°)' },
  { symbol: 'Z', name: 'Impedancia', unit: 'Ohmio (Ω)' },
  { symbol: 'XL', name: 'Reactancia inductiva', unit: 'Ohmio (Ω)' },
  { symbol: 'XC', name: 'Reactancia capacitiva', unit: 'Ohmio (Ω)' },
  { symbol: 'f', name: 'Frecuencia', unit: 'Hertz (Hz). En Honduras, 60 Hz' },
  { symbol: 'L', name: 'Inductancia', unit: 'Henrio (H)' },
  { symbol: 'C', name: 'Capacitancia', unit: 'Faradio (F)' },
  { symbol: 'ρ', name: 'Resistividad del material', unit: 'Ω·m o Ω·mm²/m' },
  { symbol: 'τ', name: 'Constante de tiempo', unit: 'Segundo (s)' },
  { symbol: 't', name: 'Tiempo', unit: 'Segundo (s)' },
  { symbol: 'E', name: 'Energía, o tensión inducida', unit: 'Julio (J) o kWh; voltio (V)' },
  { symbol: 'N', name: 'Número de espiras', unit: 'Sin unidad' },
  { symbol: 'a', name: 'Relación de transformación', unit: 'N₁ / N₂' },
  { symbol: 'Φ', name: 'Flujo magnético', unit: 'Weber (Wb)' },
  { symbol: 'η', name: 'Eficiencia o rendimiento', unit: 'Porcentaje (%)' },
  { symbol: 'n', name: 'Velocidad del rotor', unit: 'rpm' },
  { symbol: 's', name: 'Deslizamiento', unit: 'Sin unidad o %' },
  { symbol: 'p', name: 'Número de polos', unit: 'Sin unidad' },
  { symbol: 'VL, IL', name: 'Tensión y corriente de línea (trifásico)', unit: 'V y A' },
  { symbol: '√3', name: 'Factor trifásico', unit: '≈ 1.732' },
  { symbol: 'ε', name: 'Permitividad', unit: 'F/m' },
  { symbol: '1, 2', name: 'Subíndices: primario y secundario en un transformador', unit: 'Ej.: V₁ y V₂' },
];

export const PREFIXES: SymbolEntry[] = [
  { symbol: 'k', name: 'kilo', unit: '× 1000' },
  { symbol: 'M', name: 'mega', unit: '× 1 000 000' },
  { symbol: 'm', name: 'mili', unit: '÷ 1000' },
  { symbol: 'µ', name: 'micro', unit: '÷ 1 000 000' },
  { symbol: 'n', name: 'nano', unit: '÷ 1 000 000 000' },
  { symbol: 'p', name: 'pico', unit: '÷ 1 000 000 000 000' },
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
function formatValue(x: number): string {
  if (x === 0) return '0';
  const abs = Math.abs(x);
  if (abs >= 1e9 || abs < 1e-4) return x.toExponential(3);
  return String(Number(x.toPrecision(6)));
}

export function solveOhmsLaw(input: OhmsInput): OhmsResult | OhmsError {
  let { v, i, r, p } = input;
  const given = [v, i, r, p];

  if (given.some((x) => x !== null && !Number.isFinite(x))) {
    return { ok: false, message: 'Revisa los números: algún valor no es válido.' };
  }
  const filled = given.filter((x) => x !== null).length;
  if (filled < 2) return { ok: false, message: 'Escribe dos valores para calcular.' };
  if (filled > 2) return { ok: false, message: 'Llena exactamente dos campos.' };
  if (given.some((x) => x !== null && x < 0)) {
    return { ok: false, message: 'Usa valores positivos.' };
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
  if (all.some((x) => x === null || !Number.isFinite(x))) {
    return { ok: false, message: 'No se puede calcular: revisa que no haya un cero donde se divide.' };
  }

  return {
    ok: true,
    v: formatValue(v as number),
    i: formatValue(i as number),
    r: formatValue(r as number),
    p: formatValue(p as number),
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
