// Función de Supabase: trae titulares de electricidad (Google News RSS) y los guarda en news_items.
// La app llama a esta función cuando las noticias guardadas tienen más de 6 horas.
// Despliegue: npx supabase functions deploy fetch-news
import { createClient } from 'jsr:@supabase/supabase-js@2';

const FEEDS: { category: string; q: string }[] = [
  { category: 'Honduras', q: 'electricidad Honduras' },
  { category: 'Solar', q: 'energía solar' },
  { category: 'Eólica', q: 'energía eólica' },
  { category: 'Industria', q: 'mantenimiento eléctrico industrial' },
];

const PER_FEED = 8;
const MIN_MINUTES_BETWEEN_FETCHES = 30;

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
  published_at: string | null;
}

async function readFeed(category: string, q: string): Promise<Row[]> {
  const url = `https://news.google.com/rss/search?q=${encodeURIComponent(q)}&hl=es-419&gl=HN&ceid=HN:es-419`;
  const res = await fetch(url, { headers: { 'User-Agent': 'BitacoraElectrica/1.0' } });
  if (!res.ok) return [];
  const xml = await res.text();
  const items = xml.split('<item>').slice(1, PER_FEED + 1);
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
      category,
      published_at: Number.isNaN(d.getTime()) ? null : d.toISOString(),
    });
  }
  return rows;
}

Deno.serve(async () => {
  const supabaseUrl = Deno.env.get('SUPABASE_URL');
  const serviceKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
  if (!supabaseUrl || !serviceKey) {
    return Response.json({ ok: false, error: 'Faltan variables de entorno' }, { status: 500 });
  }
  const admin = createClient(supabaseUrl, serviceKey);

  // Evita que alguien dispare la función sin parar.
  const { data: last } = await admin
    .from('news_items')
    .select('fetched_at')
    .order('fetched_at', { ascending: false })
    .limit(1);
  if (last && last.length > 0) {
    const mins = (Date.now() - new Date(last[0].fetched_at).getTime()) / 60000;
    if (mins < MIN_MINUTES_BETWEEN_FETCHES) {
      return Response.json({ ok: true, skipped: true, reason: 'actualizado hace poco' });
    }
  }

  const results = await Promise.allSettled(FEEDS.map((f) => readFeed(f.category, f.q)));
  const byUrl = new Map<string, Row>();
  for (const r of results) {
    if (r.status === 'fulfilled') for (const row of r.value) if (!byUrl.has(row.url)) byUrl.set(row.url, row);
  }
  const rows = [...byUrl.values()];
  if (rows.length === 0) {
    return Response.json({ ok: false, error: 'No llegaron noticias de las fuentes' }, { status: 502 });
  }

  const { error } = await admin.from('news_items').upsert(rows, { onConflict: 'url', ignoreDuplicates: true });
  if (error) return Response.json({ ok: false, error: error.message }, { status: 500 });

  // Limpia noticias de más de 30 días.
  const cutoff = new Date(Date.now() - 30 * 24 * 3600 * 1000).toISOString();
  await admin.from('news_items').delete().lt('published_at', cutoff);

  return Response.json({ ok: true, inserted: rows.length });
});
