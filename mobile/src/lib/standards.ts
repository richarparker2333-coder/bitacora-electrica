import { STANDARDS_SEED } from '../data/standardsSeed';
import { supabase } from './supabase';
import { norm } from './text';
import type { StandardsData, StdArticle } from '../types/standards';

// Carga el catálogo desde Supabase. Si la migración 007 no se ha ejecutado o falla algo, devuelve null.
export async function loadRemoteStandards(): Promise<StandardsData | null> {
  const c = supabase;
  if (!c) return null;
  try {
    const [o, s, e, k, a, x, r, t] = await Promise.all([
      c.from('standards_organizations').select('*').order('acronym'),
      c.from('standards').select('*').order('standard_code'),
      c.from('standard_editions').select('*').order('edition_year', { ascending: false }),
      c.from('standard_categories').select('*').order('sort_order'),
      c.from('standard_articles').select('*').order('article_number').limit(2000),
      c.from('standard_explanations').select('*').limit(2000),
      c.from('standard_sources').select('*').limit(4000),
      c.from('standard_article_tags').select('*').limit(8000),
    ]);
    const all = [o, s, e, k, a, x, r, t];
    if (all.some((q) => q.error)) return null;
    const data: StandardsData = {
      organizations: (o.data ?? []) as StandardsData['organizations'],
      standards: (s.data ?? []) as StandardsData['standards'],
      editions: (e.data ?? []) as StandardsData['editions'],
      categories: (k.data ?? []) as StandardsData['categories'],
      articles: (a.data ?? []) as StandardsData['articles'],
      explanations: (x.data ?? []) as StandardsData['explanations'],
      sources: (r.data ?? []) as StandardsData['sources'],
      tags: (t.data ?? []) as StandardsData['tags'],
    };
    return data.organizations.length > 0 && data.articles.length > 0 ? data : null;
  } catch {
    return null;
  }
}

// Búsqueda de texto completo en el servidor (función search_standards). Devuelve ids ordenados, o null si falla.
export async function searchRemoteIds(query: string): Promise<string[] | null> {
  const c = supabase;
  if (!c) return null;
  try {
    const { data, error } = await c.rpc('search_standards', { p_query: query });
    if (error || !data) return null;
    return (data as { article_id: string }[]).map((r) => r.article_id);
  } catch {
    return null;
  }
}

// Búsqueda local (sin acentos). Todas las palabras deben aparecer en alguna parte del artículo.
export function localSearchIds(data: StandardsData, query: string): Set<string> {
  const terms = norm(query).split(' ').filter(Boolean);
  const out = new Set<string>();
  if (terms.length === 0) return out;
  const edById = new Map(data.editions.map((e) => [e.id, e]));
  const stById = new Map(data.standards.map((s) => [s.id, s]));
  const orgById = new Map(data.organizations.map((o) => [o.id, o]));
  for (const a of data.articles) {
    const ed = edById.get(a.edition_id);
    const st = ed ? stById.get(ed.standard_id) : undefined;
    const org = st ? orgById.get(st.organization_id) : undefined;
    const expl = data.explanations.filter((x) => x.article_id === a.id && x.published && x.reviewed);
    const tags = data.tags.filter((t) => t.article_id === a.id).map((t) => t.tag);
    const hay = norm(
      [
        a.article_number,
        a.title,
        a.summary ?? '',
        st?.standard_code ?? '',
        st?.name ?? '',
        org?.acronym ?? '',
        ed ? String(ed.edition_year) : '',
        ...tags,
        ...expl.map((x) => `${x.explanation} ${x.practical_example ?? ''} ${x.technical_notes ?? ''}`),
      ].join(' '),
    );
    if (terms.every((t) => hay.includes(t))) out.add(a.id);
  }
  return out;
}

export function sortByIds(list: StdArticle[], ids: string[] | null): StdArticle[] {
  if (!ids) return list;
  const pos = new Map(ids.map((id, i) => [id, i]));
  return [...list].sort((x, y) => (pos.get(x.id) ?? 0) - (pos.get(y.id) ?? 0));
}
