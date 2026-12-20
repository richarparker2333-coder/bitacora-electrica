// Función de Supabase: trae titulares de electricidad (Google News RSS) y los guarda en news_items.
// Tres modos, según el cuerpo de la petición:
//   {}                                  -> titulares generales (Honduras, solar, eólica, hidro, industria)
//   { mode: 'region', region: 'Nombre' } -> noticias de energía de un municipio o departamento
//   { mode: 'search', q: 'texto' }       -> búsqueda libre
// Despliegue: npx supabase functions deploy fetch-news
import { createClient } from 'jsr:@supabase/supabase-js@2';

interface Feed {
  category: string;
  q: string;
  region?: string;
  limit?: number;
}

const DEFAULT_FEEDS: Feed[] = [
  { category: 'Honduras', region: 'Nacional', q: 'electricidad Honduras' },
  { category: 'Honduras', region: 'Nacional', q: 'ENEE Honduras energía' },
  { category: 'Solar', q: 'energía solar' },
  { category: 'Eólica', q: 'energía eólica' },
  { category: 'Hidro', q: 'energía hidroeléctrica' },
  { category: 'Industria', q: 'mantenimiento eléctrico industrial' },
];

const PER_FEED = 8;

function decode(s: string): string {
  return s
    .replace(/&amp;/g, '&')
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function tag(block: string, name: string): string {
  const m = block.match(new RegExp(`<${name}[^>]*>([\\s\\S]*?)</${name}>`));
  if (!m) return '';
  return decode(m[1].replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1').trim());
}

interface Row {
  title: string;
  source: string | null;
  url: string;
  category: string;
  region: string | null;
  published_at: string | null;
}

async function readFeed(feed: Feed): Promise<Row[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(feed.q)}&hl=es-419&gl=HN&ceid=HN:es-419`;
  const res = await fetch(url, { headers: { 'User-Agent': 'BitacoraElectrica/1.0' } });
  if (!res.ok) return [];
  const xml = await res.text();
  const items = xml.split('<item>').slice(1, (feed.limit ?? PER_FEED) + 1);
  const rows: Row[] = [];
  for (const block of items) {
    const link = tag(block, 'link');
    let title = tag(block, 'title');
    const source = tag(block, 'source') || null;
    if (!link || !title) continue;
    if (source && title.endsWith(` - ${source}`)) title = title.slice(0, -(source.length + 3));
    const d = new Date(tag(block, 'pubDate'));
    rows.push({
      title,
      source,
      url: link,
      category: feed.category,
      region: feed.region ?? null,
      published_at: Number.isNaN(d.getTime()) ? null : d.toISOString(),
    });
  }
  return rows;
}

// Texto que llega de la app: sin caracteres raros y con límite de largo.
function clean(s: unknown): string {
  return String(s ?? '')
    .replace(/[\u0000-\u001f"<>]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 60);
}

// En una búsqueda libre, la noticia se archiva en la categoría que más se parece al texto.
function guessCategory(text: string): string {
  const t = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase();
  if (/hidro/.test(t)) return 'Hidro';
  if (/eolic|viento/.test(t)) return 'Eólica';
  if (/solar|fotovolt/.test(t)) return 'Solar';
  if (/honduras|tegucigalpa|san pedro sula|enee/.test(t)) return 'Honduras';
  if (/industri|mantenimiento|motor|transformador/.test(t)) return 'Industria';
  return 'General';
}

Deno.serve(async (req) => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    return Response.json({ ok: false, error: 'Faltan variables de entorno' }, { status: 500 });
  }
  const admin = createClient(supabaseUrl, serviceKey);

  let body: Record<string, unknown> = {};
  try {
    body = await req.json();
  } catch {
    body = {};
  }
  const mode = body.mode === 'region' || body.mode === 'search' ? body.mode : 'default';

  let feeds: Feed[];
  let key: string;
  let windowMin: number;
  if (mode === 'region') {
    const region = clean(body.region);
    if (region.length < 2) return Response.json({ ok: false, error: 'Falta el municipio' }, { status: 400 });
    feeds = [{ category: 'Honduras', region, q: `"${region}" Honduras energía eléctrica`, limit: 12 }];
    key = `r:${region.toLowerCase()}`;
    windowMin = 30;
  } else if (mode === 'search') {
    const q = clean(body.q);
    if (q.length < 2) return Response.json({ ok: false, error: 'Falta el texto a buscar' }, { status: 400 });
    feeds = [{ category: guessCategory(q), q, limit: 15 }];
    key = `s:${q.toLowerCase()}`;
    windowMin = 10;
  } else {
    feeds = DEFAULT_FEEDS;
    key = 'default';
    windowMin = 30;
  }

  // Evita consultar la misma fuente una y otra vez.
  const { data: log } = await admin.from('fetch_log').select('fetched_at').eq('key', key).maybeSingle();
  if (log) {
    const mins = (Date.now() - new Date(log.fetched_at).getTime()) / 60000;
    if (mins < windowMin) return Response.json({ ok: true, skipped: true, reason: 'consultado hace poco' });
  }
  await admin.from('fetch_log').upsert({ key, fetched_at: new Date().toISOString() });

  const results = await Promise.allSettled(feeds.map((f) => readFeed(f)));
  const byUrl = new Map<string, Row>();
  for (const r of results) {
    if (r.status === 'fulfilled') for (const row of r.value) if (!byUrl.has(row.url)) byUrl.set(row.url, row);
  }
  const rows = [...byUrl.values()];
  if (rows.length === 0) {
    if (mode === 'default') {
      return Response.json({ ok: false, error: 'No llegaron noticias de las fuentes' }, { status: 502 });
    }
    return Response.json({ ok: true, inserted: 0 });
  }

  const { error } = await admin.from('news_items').upsert(rows, { onConflict: 'url', ignoreDuplicates: true });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });

  if (mode === 'default') {
    // Limpia noticias de más de 30 días.
    const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
    await admin.from('news_items').delete().lt('published_at', cutoff);
  }

  return Response.json({ ok: true, inserted: rows.length });
});
