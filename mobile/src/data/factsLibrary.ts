// Biblioteca técnica de Datos (v1.7): categorías, clasificación y mezcla de datos de Supabase con los incluidos en la app.
import type { FactCategory, ColorKey, FactType, LibraryFact, RemoteCategoryRow, RemoteFactRow } from '../types/facts';
import { BATCH_2 } from './factsBatch2';
import { FALLBACK_FACTS } from './electricalData';

export const FALLBACK_CATEGORIES: FactCategory[] = [
  { slug: "ingenieria-electrica", nombre: "Ingeniería eléctrica", descripcion: "Fundamentos, leyes y conceptos generales de la electricidad.", icono: "⚡", orden: 1 },
  { slug: "maquinas-electricas", nombre: "Máquinas eléctricas", descripcion: "Motores, generadores y su funcionamiento.", icono: "⚙️", orden: 2 },
  { slug: "transformadores", nombre: "Transformadores", descripcion: "Principios, pruebas y comportamiento de los transformadores.", icono: "🔌", orden: 3 },
  { slug: "instalaciones-electricas", nombre: "Instalaciones eléctricas", descripcion: "Conductores, canalizaciones, tableros y cálculo de instalaciones.", icono: "🏠", orden: 4 },
  { slug: "protecciones-electricas", nombre: "Protecciones eléctricas", descripcion: "Seguridad, interruptores, fusibles, puesta a tierra y protección de personas.", icono: "🛡️", orden: 5 },
  { slug: "electronica", nombre: "Electrónica", descripcion: "Componentes y circuitos electrónicos analógicos.", icono: "🔧", orden: 6 },
  { slug: "electronica-digital", nombre: "Electrónica digital", descripcion: "Lógica, microcontroladores y sistemas digitales.", icono: "💾", orden: 7 },
  { slug: "automatizacion-control", nombre: "Automatización y control", descripcion: "PLC, relés, contactores y control de procesos.", icono: "🤖", orden: 8 },
  { slug: "mediciones-electricas", nombre: "Mediciones eléctricas", descripcion: "Instrumentos, técnicas de medición y errores.", icono: "📏", orden: 9 },
  { slug: "mantenimiento-industrial", nombre: "Mantenimiento industrial", descripcion: "Mantenimiento preventivo, predictivo y trabajo seguro.", icono: "🛠️", orden: 10 },
  { slug: "fenomenos-electromagneticos", nombre: "Fenómenos electromagnéticos", descripcion: "Campos, inducción, resonancia y efectos electromagnéticos.", icono: "🧲", orden: 11 },
  { slug: "energias-renovables", nombre: "Energías renovables", descripcion: "Solar, eólica, hidráulica y otras fuentes limpias.", icono: "🌱", orden: 12 },
];

// Color de cada categoría (uno de los colores del tema)
export const CATEGORY_COLOR: Record<string, ColorKey> = {
  "ingenieria-electrica": "wire",
  "maquinas-electricas": "volt",
  "transformadores": "lil",
  "instalaciones-electricas": "sky",
  "protecciones-electricas": "ros",
  "electronica": "pea",
  "electronica-digital": "sky",
  "automatizacion-control": "lil",
  "mediciones-electricas": "pea",
  "mantenimiento-industrial": "volt",
  "fenomenos-electromagneticos": "ros",
  "energias-renovables": "wire",
};

// Clasificación local por slug (se usa si Supabase aún no tiene categoria_id/tipo)
export const FACT_CLASSIFICATION: Record<string, { cat: string; tipo: FactType }> = {
  "rotor-bloqueado-transformador": { cat: "maquinas-electricas", tipo: "curiosidad" },
  "corriente-arranque": { cat: "maquinas-electricas", tipo: "ficha_tecnica" },
  "frecuencia-rotor": { cat: "maquinas-electricas", tipo: "ficha_tecnica" },
  "velocidad-sincrona": { cat: "maquinas-electricas", tipo: "ficha_tecnica" },
  "ensayo-cortocircuito": { cat: "transformadores", tipo: "ficha_tecnica" },
  "aislamiento-10-grados": { cat: "mantenimiento-industrial", tipo: "curiosidad" },
  "motor-sin-carga-fp": { cat: "maquinas-electricas", tipo: "curiosidad" },
  "fase-abierta": { cat: "protecciones-electricas", tipo: "curiosidad" },
  "zumbido-transformador": { cat: "transformadores", tipo: "curiosidad" },
  "bloqueo-etiquetado": { cat: "mantenimiento-industrial", tipo: "ficha_tecnica" },
  "capacitor-cargado": { cat: "mantenimiento-industrial", tipo: "curiosidad" },
  "corriente-cuerpo": { cat: "protecciones-electricas", tipo: "curiosidad" },
  "desbalance-tension": { cat: "maquinas-electricas", tipo: "curiosidad" },
  "invertir-giro": { cat: "maquinas-electricas", tipo: "ficha_tecnica" },
  "polos-velocidad": { cat: "maquinas-electricas", tipo: "ficha_tecnica" },
  "trafo-corriente-continua": { cat: "transformadores", tipo: "curiosidad" },
  "transmision-alta-tension": { cat: "transformadores", tipo: "curiosidad" },
  "panel-solar-temperatura": { cat: "energias-renovables", tipo: "ficha_tecnica" },
  "viento-cubo": { cat: "energias-renovables", tipo: "curiosidad" },
  "hidro-caudal-caida": { cat: "energias-renovables", tipo: "ficha_tecnica" },
  "pinza-un-conductor": { cat: "mediciones-electricas", tipo: "curiosidad" },
  "resistencia-temperatura": { cat: "mediciones-electricas", tipo: "ficha_tecnica" },
};

// Los datos del lote 2 se clasifican con su propia categoría y tipo
for (const b of BATCH_2) FACT_CLASSIFICATION[b.slug] = { cat: b.categoria, tipo: b.tipo };

interface BaseFact {
  slug: string;
  titulo: string;
  texto: string;
  tema: string | null;
  origen: string | null;
}

// Los 13 datos nuevos de la 1.7, incluidos en la app
const NEW_FACTS: BaseFact[] = [
  {
    "slug": "bloqueo-etiquetado",
    "titulo": "Bloqueo y etiquetado: la regla de oro antes de intervenir un equipo",
    "texto": "Antes de trabajar en un equipo se corta la energía, se bloquea el interruptor con un candado personal y se pone una etiqueta. Así nadie puede volver a energizarlo mientras trabajas. Después se comprueba la ausencia de tensión con un medidor que antes se probó en una fuente conocida y que se vuelve a probar al terminar.",
    "tema": "Seguridad",
    "origen": "Dato general"
  },
  {
    "slug": "capacitor-cargado",
    "titulo": "Un capacitor puede seguir cargado con todo apagado",
    "texto": "Los capacitores de arranque, de filtro y los bancos de compensación pueden conservar una tensión peligrosa mucho después de desenergizar el equipo. Se descargan con una resistencia adecuada y se mide antes de tocar sus terminales.",
    "tema": "Seguridad",
    "origen": "Dato general"
  },
  {
    "slug": "corriente-cuerpo",
    "titulo": "Lo que hace daño es la corriente, no solo la tensión",
    "texto": "Lo peligroso es la corriente que atraviesa el cuerpo y el camino que sigue. Decenas de miliamperios por el pecho ya pueden alterar el ritmo del corazón. Por eso los interruptores diferenciales de protección personal disparan con 30 mA o menos.",
    "tema": "Seguridad",
    "origen": "Dato general"
  },
  {
    "slug": "desbalance-tension",
    "titulo": "Un pequeño desbalance de tensión calienta mucho el motor",
    "texto": "Un desbalance pequeño entre las tensiones de las tres fases produce un desbalance de corriente varias veces mayor, y esa corriente extra calienta el bobinado. Antes de culpar al motor, mide la tensión en las tres fases.",
    "tema": "Motores de inducción",
    "origen": "Dato general"
  },
  {
    "slug": "invertir-giro",
    "titulo": "Cómo invertir el giro de un motor trifásico",
    "texto": "En un motor trifásico de inducción basta con intercambiar dos de las tres fases de alimentación. El campo magnético giratorio cambia de sentido y el rotor lo sigue.",
    "tema": "Motores de inducción",
    "origen": "Dato general"
  },
  {
    "slug": "polos-velocidad",
    "titulo": "Más polos, menos velocidad",
    "texto": "La velocidad síncrona es 120 · f / p. A 60 Hz, un motor de 2 polos tiene 3600 rpm, uno de 4 polos 1800 rpm, uno de 6 polos 1200 rpm y uno de 8 polos 900 rpm. La velocidad real es un poco menor por el deslizamiento.",
    "tema": "Motores de inducción",
    "origen": "Dato general"
  },
  {
    "slug": "trafo-corriente-continua",
    "titulo": "Un transformador no sirve con corriente continua",
    "texto": "Funciona porque el flujo magnético cambia. Con corriente continua el flujo es constante, no se induce tensión en el secundario y la corriente del primario solo la limita la resistencia del bobinado, que es muy pequeña. El transformador se sobrecalienta y se daña.",
    "tema": "Transformadores",
    "origen": "Dato general"
  },
  {
    "slug": "transmision-alta-tension",
    "titulo": "Por qué la energía viaja en alta tensión",
    "texto": "Para la misma potencia, subir la tensión baja la corriente, y las pérdidas por calor en los cables son I² · R. Si la tensión sube 10 veces, la corriente baja 10 veces y las pérdidas bajan 100 veces. Los transformadores hacen posible ese cambio.",
    "tema": "Transformadores",
    "origen": "Dato general"
  },
  {
    "slug": "panel-solar-temperatura",
    "titulo": "Un panel solar rinde menos cuando se calienta",
    "texto": "La potencia de un panel de silicio baja con la temperatura, del orden de 0.3 a 0.5 % por cada grado por encima de 25 °C. Por eso un día fresco y despejado puede rendir más que uno muy caluroso, y los paneles necesitan buena ventilación por detrás.",
    "tema": "Energía renovable",
    "origen": "Dato general"
  },
  {
    "slug": "viento-cubo",
    "titulo": "La potencia del viento crece con el cubo de su velocidad",
    "texto": "Si la velocidad del viento se duplica, la potencia disponible se multiplica por 8. Además, ninguna turbina puede aprovechar más de 59.3 % de esa potencia, un límite conocido como límite de Betz.",
    "tema": "Energía renovable",
    "origen": "Dato general"
  },
  {
    "slug": "hidro-caudal-caida",
    "titulo": "Una central hidroeléctrica vive de caudal y altura",
    "texto": "La potencia depende del caudal de agua y de la altura de la caída: P = η · ρ · g · Q · H. Con el doble de altura o el doble de caudal se obtiene el doble de potencia, siempre que el resto no cambie.",
    "tema": "Energía renovable",
    "origen": "Dato general"
  },
  {
    "slug": "pinza-un-conductor",
    "titulo": "La pinza amperimétrica mide un solo conductor",
    "texto": "La pinza debe abrazar un solo conductor. Si abarca la fase y el neutro juntos, las corrientes tienen sentidos opuestos, se cancelan y el medidor marca casi cero aunque haya carga.",
    "tema": "Mediciones",
    "origen": "Dato general"
  },
  {
    "slug": "resistencia-temperatura",
    "titulo": "La resistencia del cobre sube con la temperatura",
    "texto": "La resistencia del cobre aumenta cerca de 0.4 % por cada grado centígrado. Un bobinado caliente tiene más resistencia que uno frío, y de ahí se puede estimar cuánto se calentó un motor midiendo su resistencia antes y después.",
    "tema": "Mediciones",
    "origen": "Dato general"
  }
];

function isFactType(v: unknown): v is FactType {
  return v === 'curiosidad' || v === 'ficha_tecnica';
}

// Une datos de Supabase + incluidos en la app. Si un slug se repite, gana Supabase.
export function buildLibrary(
  remoteFacts: RemoteFactRow[],
  remoteCats: RemoteCategoryRow[],
): { facts: LibraryFact[]; categories: FactCategory[] } {
  const categories: FactCategory[] =
    remoteCats.length > 0
      ? [...remoteCats]
          .filter((c) => c.activo !== false)
          .sort((a, b) => a.orden - b.orden)
          .map((c) => ({ slug: c.slug, nombre: c.nombre, descripcion: c.descripcion, icono: c.icono, orden: c.orden }))
      : FALLBACK_CATEGORIES;

  const slugById = new Map(remoteCats.map((c) => [c.id, c.slug]));
  const known = new Set(categories.map((c) => c.slug));
  const seen = new Set<string>();
  const facts: LibraryFact[] = [];

  const add = (b: BaseFact, id: string, catId: string | null | undefined, tipoRaw: string | null | undefined, remote: boolean) => {
    if (!b.slug || seen.has(b.slug)) return;
    seen.add(b.slug);
    const local = FACT_CLASSIFICATION[b.slug];
    let cat: string | null = (catId ? slugById.get(catId) : undefined) ?? null;
    if (!cat && local) cat = local.cat;
    if (cat && !known.has(cat)) cat = null;
    // En Supabase el tipo por defecto es 'curiosidad': si hay clasificación local y la fila aún no tiene categoría, se usa la local.
    let tipo: FactType = local?.tipo ?? 'curiosidad';
    if (remote && (catId || !local) && isFactType(tipoRaw)) tipo = tipoRaw;
    facts.push({ key: b.slug, id, slug: b.slug, titulo: b.titulo, texto: b.texto, tema: b.tema, origen: b.origen, tipo, categoria: cat });
  };

  for (const r of remoteFacts) add(r, r.id, r.categoria_id, r.tipo, true);
  for (const n of NEW_FACTS) add(n, n.slug, null, null, false);
  for (const n of BATCH_2) add(n, n.slug, null, null, false);
  for (const f of FALLBACK_FACTS) add({ slug: f.id, titulo: f.titulo, texto: f.texto, tema: f.tema, origen: f.origen }, f.id, null, null, false);
  return { facts, categories };
}
