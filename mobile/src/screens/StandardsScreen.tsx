import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Linking, Platform, Pressable, ScrollView, StyleSheet, Text, TextInput, View } from 'react-native';
import { ArticleCard } from '../components/standards/ArticleCard';
import { Chip } from '../components/standards/Chip';
import { STANDARDS_SEED } from '../data/standardsSeed';
import { loadRemoteStandards, localSearchIds, searchRemoteIds, sortByIds } from '../lib/standards';
import { isSupabaseConfigured } from '../lib/supabase';
import type { ThemePalette } from '../theme/colors';
import type { StandardsData, StdArticle } from '../types/standards';

interface Props {
  theme: ThemePalette;
}

type ContentFilter = 'todos' | 'explicacion' | 'referencia' | 'oficial';
const CONTENT_OPTIONS: { key: ContentFilter; label: string }[] = [
  { key: 'todos', label: 'Todo el contenido' },
  { key: 'explicacion', label: 'Con explicación original' },
  { key: 'referencia', label: 'Referencias externas' },
  { key: 'oficial', label: 'Documentos oficiales' },
];

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

export function StandardsScreen({ theme }: Props) {
  const [data, setData] = useState<StandardsData>(STANDARDS_SEED);
  const [remote, setRemote] = useState(false);
  const [loading, setLoading] = useState(false);

  const [org, setOrg] = useState<string>('todos'); // siglas
  const [stdId, setStdId] = useState<string | null>(null);
  const [edId, setEdId] = useState<string | null>(null);
  const [catId, setCatId] = useState<string | null>(null);
  const [content, setContent] = useState<ContentFilter>('todos');
  const [specialty, setSpecialty] = useState<string | null>(null);
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [searchIds, setSearchIds] = useState<string[] | null>(null); // resultado del servidor

  // Catálogo desde Supabase; si no está disponible se usa el incluido en la app
  const load = useCallback(async () => {
    setLoading(true);
    const r = await loadRemoteStandards();
    if (r) {
      setData(r);
      setRemote(true);
    }
    setLoading(false);
  }, []);
  useEffect(() => {
    void load();
  }, [load]);

  // Búsqueda en el servidor (texto completo) con una pequeña espera mientras se escribe
  useEffect(() => {
    setSearchIds(null);
    if (!remote || query.trim().length < 2) return;
    let cancelled = false;
    const id = setTimeout(() => {
      searchRemoteIds(query.trim()).then((ids) => {
        if (!cancelled) setSearchIds(ids);
      });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(id);
    };
  }, [query, remote]);

  const orgById = useMemo(() => new Map(data.organizations.map((o) => [o.id, o])), [data]);
  const stdById = useMemo(() => new Map(data.standards.map((s) => [s.id, s])), [data]);
  const edById = useMemo(() => new Map(data.editions.map((e) => [e.id, e])), [data]);
  const catById = useMemo(() => new Map(data.categories.map((c) => [c.id, c])), [data]);
  const explByArt = useMemo(
    () => new Map(data.explanations.filter((x) => x.published && x.reviewed && x.language === 'es').map((x) => [x.article_id, x])),
    [data],
  );
  const srcByArt = useMemo(() => new Map(data.sources.map((s) => [s.article_id, s])), [data]);
  const tagsByArt = useMemo(() => {
    const m = new Map<string, string[]>();
    for (const t of data.tags) m.set(t.article_id, [...(m.get(t.article_id) ?? []), `${t.tag_type}:${t.tag}`]);
    return m;
  }, [data]);
  const specialties = useMemo(
    () => [...new Set(data.tags.filter((t) => t.tag_type === 'specialty').map((t) => t.tag))].sort((a, b) => a.localeCompare(b, 'es')),
    [data],
  );

  const standardsShown = data.standards.filter((s) => org === 'todos' || orgById.get(s.organization_id)?.acronym === org);
  const std = stdId ? stdById.get(stdId) : undefined;
  const editions = data.editions.filter((e) => e.standard_id === stdId);
  const categories = data.categories.filter((c) => c.edition_id === edId).sort((a, b) => a.sort_order - b.sort_order);

  const searching = query.trim().length > 0;
  const showCatalog = !stdId && !searching && !specialty && content === 'todos';

  const matchIds = useMemo(() => {
    if (!searching) return null;
    return searchIds ? new Set(searchIds) : localSearchIds(data, query);
  }, [searching, searchIds, data, query]);

  const articles = useMemo(() => {
    let list: StdArticle[] = data.articles.filter((a) => {
      const ed = edById.get(a.edition_id);
      const st = ed ? stdById.get(ed.standard_id) : undefined;
      const o = st ? orgById.get(st.organization_id) : undefined;
      if (org !== 'todos' && o?.acronym !== org) return false;
      if (stdId && st?.id !== stdId) return false;
      if (edId && a.edition_id !== edId) return false;
      if (catId && a.category_id !== catId) return false;
      if (specialty && !(tagsByArt.get(a.id) ?? []).includes(`specialty:${specialty}`)) return false;
      if (content === 'explicacion' && !explByArt.has(a.id)) return false;
      if (content === 'referencia' && a.rights_status !== 'reference_only') return false;
      if (content === 'oficial' && a.rights_status !== 'public_document' && a.rights_status !== 'licensed') return false;
      if (matchIds && !matchIds.has(a.id)) return false;
      return true;
    });
    if (searchIds) list = sortByIds(list, searchIds);
    return list;
  }, [data, org, stdId, edId, catId, specialty, content, matchIds, searchIds, edById, stdById, orgById, tagsByArt, explByArt]);

  const filtersActive = org !== 'todos' || !!stdId || !!specialty || content !== 'todos' || searching;
  const clearAll = () => {
    setOrg('todos');
    setStdId(null);
    setEdId(null);
    setCatId(null);
    setContent('todos');
    setSpecialty(null);
    setQuery('');
  };

  const pickStandard = (id: string | null) => {
    setStdId(id);
    setCatId(null);
    const eds = data.editions.filter((e) => e.standard_id === id).sort((a, b) => b.edition_year - a.edition_year);
    setEdId(eds[0]?.id ?? null); // la edición más reciente por defecto
  };
  const pickOrg = (acr: string) => {
    setOrg(acr);
    pickStandard(null);
  };
  const link = (url: string | null | undefined) => {
    if (url) Linking.openURL(url).catch(() => {});
  };

  return (
    <View>
      {/* Cabecera */}
      <View style={styles.masthead}>
        <Text style={[styles.overline, { color: theme.wire }]}>NORMATIVA · NEC Y OTROS</Text>
        <Text style={[styles.mastTitle, { color: theme.ink, fontFamily: SERIF }]}>Normativa eléctrica</Text>
        <Text style={[styles.dateLine, { color: theme.muted }]}>
          {data.articles.length} artículos y documentos · {data.standards.length} normas
          {remote ? '' : isSupabaseConfigured ? ' · contenido incluido en la app' : ' · modo sin conexión'}
        </Text>
      </View>
      <View style={[styles.ruleThick, { backgroundColor: theme.ink }]} />
      <View style={[styles.ruleThin, { backgroundColor: theme.line }]} />

      {/* Aviso */}
      <View style={[styles.notice, { backgroundColor: theme.volt + '14', borderColor: theme.volt + '66' }]}>
        <Text style={[styles.noticeText, { color: theme.ink }]}>
          Esta sección es una guía de consulta, no texto oficial. Las explicaciones son originales y no reemplazan a la norma. La
          normativa aplicable depende de la jurisdicción y de su adopción legal: confirma siempre la edición vigente en tu país.
        </Text>
      </View>

      {/* Buscador */}
      <View style={[styles.search, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar artículo, norma o palabra…"
          placeholderTextColor={theme.muted}
          keyboardAppearance="dark"
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Buscar en normativa"
          style={[styles.searchInput, { color: theme.ink }]}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} accessibilityLabel="Borrar búsqueda" style={styles.clear}>
            <Text style={[styles.clearText, { color: theme.muted }]}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Organismo */}
      <Text style={[styles.label, { color: theme.muted }]}>ORGANISMO</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip label="Todos" on={org === 'todos'} onPress={() => pickOrg('todos')} theme={theme} />
        {data.organizations.map((o) => (
          <Chip key={o.id} label={o.acronym === 'HN' ? '🇭🇳 Honduras' : o.acronym} on={org === o.acronym} onPress={() => pickOrg(o.acronym)} theme={theme} />
        ))}
      </ScrollView>

      {/* Norma */}
      <Text style={[styles.label, { color: theme.muted }]}>NORMA</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        <Chip label="Todas" on={!stdId} onPress={() => pickStandard(null)} theme={theme} />
        {standardsShown.map((s) => (
          <Chip key={s.id} label={s.standard_code} on={stdId === s.id} onPress={() => pickStandard(stdId === s.id ? null : s.id)} theme={theme} />
        ))}
      </ScrollView>

      {/* Edición y categorías de la norma elegida */}
      {std ? (
        <View>
          <Text style={[styles.label, { color: theme.muted }]}>EDICIÓN</Text>
          {editions.length > 0 ? (
            <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
              {editions.map((e) => (
                <Chip key={e.id} label={String(e.edition_year)} on={edId === e.id} onPress={() => { setEdId(e.id); setCatId(null); }} theme={theme} />
              ))}
            </ScrollView>
          ) : (
            <Text style={[styles.hint, { color: theme.muted }]}>Esta norma todavía no tiene ediciones registradas en la app.</Text>
          )}
          {editions.length === 1 ? (
            <Text style={[styles.hint, { color: theme.muted }]}>
              Solo hay una edición registrada. La comparación entre ediciones estará disponible cuando haya información autorizada de más de una.
            </Text>
          ) : null}
          {categories.length > 0 ? (
            <View>
              <Text style={[styles.label, { color: theme.muted }]}>CATEGORÍA</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
                <Chip label="Todas" on={!catId} onPress={() => setCatId(null)} theme={theme} />
                {categories.map((c) => (
                  <Chip key={c.id} label={c.name} on={catId === c.id} onPress={() => setCatId(catId === c.id ? null : c.id)} theme={theme} />
                ))}
              </ScrollView>
            </View>
          ) : null}
        </View>
      ) : null}

      {/* Tipo de contenido y especialidad */}
      <Text style={[styles.label, { color: theme.muted }]}>TIPO DE CONTENIDO</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
        {CONTENT_OPTIONS.map((c) => (
          <Chip key={c.key} label={c.label} on={content === c.key} onPress={() => setContent(c.key)} theme={theme} color={theme.lil} />
        ))}
      </ScrollView>
      {specialties.length > 0 ? (
        <View>
          <Text style={[styles.label, { color: theme.muted }]}>ESPECIALIDAD</Text>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.row}>
            {specialties.map((sp) => (
              <Chip key={sp} label={sp.charAt(0).toUpperCase() + sp.slice(1)} on={specialty === sp} onPress={() => setSpecialty(specialty === sp ? null : sp)} theme={theme} color={theme.sky} />
            ))}
          </ScrollView>
        </View>
      ) : null}
      <View style={[styles.ruleThin, { backgroundColor: theme.line, marginTop: 14 }]} />

      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={theme.wire} />
          <Text style={[styles.hint, { color: theme.muted }]}>Actualizando desde la nube…</Text>
        </View>
      ) : null}

      {/* Catálogo de normas (vista inicial) */}
      {showCatalog
        ? standardsShown.map((s) => {
            const o = orgById.get(s.organization_id);
            const eds = data.editions.filter((e) => e.standard_id === s.id).sort((a, b) => b.edition_year - a.edition_year);
            const count = data.articles.filter((a) => eds.some((e) => e.id === a.edition_id)).length;
            return (
              <View key={s.id} style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.line, borderLeftColor: theme.wire }]}>
                <Text style={[styles.ref, { color: theme.wire }]}>
                  {(o?.acronym ?? '').toUpperCase()} · {s.standard_code.toUpperCase()}
                </Text>
                <Text style={[styles.title, { color: theme.ink, fontFamily: SERIF }]}>{s.name}</Text>
                {s.description ? <Text style={[styles.body, { color: theme.muted }]}>{s.description}</Text> : null}
                <Text style={[styles.meta, { color: theme.muted }]}>
                  {s.jurisdiction ? `${s.jurisdiction} · ` : ''}
                  {eds.length > 0 ? `Ediciones: ${eds.map((e) => e.edition_year).join(', ')} · ${count} artículos` : 'Sin ediciones registradas aún'}
                </Text>
                <View style={styles.btns}>
                  {count > 0 ? (
                    <Pressable onPress={() => pickStandard(s.id)} style={[styles.btn, { backgroundColor: theme.wire }]}>
                      <Text style={[styles.btnText, { color: theme.wireInk }]}>Ver artículos</Text>
                    </Pressable>
                  ) : null}
                  {s.official_url ? (
                    <Pressable onPress={() => link(s.official_url)} accessibilityRole="link" style={[styles.btn, { borderColor: theme.wire, borderWidth: 1.5 }]}>
                      <Text style={[styles.btnText, { color: theme.wire }]}>Sitio oficial ↗</Text>
                    </Pressable>
                  ) : null}
                </View>
              </View>
            );
          })
        : null}

      {/* Resultados */}
      {!showCatalog ? (
        <View>
          <Text style={[styles.resultsText, { color: theme.muted }]}>
            {articles.length} {articles.length === 1 ? 'resultado' : 'resultados'}
            {searching ? ` para “${query.trim()}”` : ''}
          </Text>
          {articles.map((a) => {
            const ed = edById.get(a.edition_id);
            const st = ed ? stdById.get(ed.standard_id) : undefined;
            return (
              <ArticleCard
                key={a.id}
                article={a}
                org={st ? orgById.get(st.organization_id) : undefined}
                standard={st}
                edition={ed}
                explanation={explByArt.get(a.id)}
                source={srcByArt.get(a.id)}
                categoryName={a.category_id ? (catById.get(a.category_id)?.name ?? null) : null}
                open={!!open[a.id]}
                onToggle={() => setOpen((p) => ({ ...p, [a.id]: !p[a.id] }))}
                theme={theme}
              />
            );
          })}
          {articles.length === 0 ? (
            <View style={[styles.empty, { borderColor: theme.line }]}>
              <Text style={[styles.emptyText, { color: theme.muted }]}>
                {std && editions.length === 0
                  ? 'Esta norma todavía no tiene artículos en la app. Consulta el sitio oficial del organismo.'
                  : 'No hay resultados con estos filtros. Prueba con otra palabra, norma o especialidad.'}
              </Text>
              {std?.official_url ? (
                <Pressable onPress={() => link(std.official_url)} style={[styles.btn, { borderColor: theme.wire, borderWidth: 1.5 }]}>
                  <Text style={[styles.btnText, { color: theme.wire }]}>Sitio oficial ↗</Text>
                </Pressable>
              ) : null}
              {filtersActive ? (
                <Pressable onPress={clearAll} style={[styles.btn, { borderColor: theme.wire, borderWidth: 1.5, backgroundColor: theme.wire + '14' }]}>
                  <Text style={[styles.btnText, { color: theme.wire }]}>Limpiar filtros</Text>
                </Pressable>
              ) : null}
            </View>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  masthead: { marginTop: 2, marginBottom: 12 },
  overline: { fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  mastTitle: { fontSize: 30, fontWeight: '700', marginTop: 4 },
  dateLine: { fontSize: 13, marginTop: 4 },
  ruleThick: { height: 2 },
  ruleThin: { height: 1, marginTop: 3 },
  notice: { borderWidth: 1, borderRadius: 14, padding: 12, marginTop: 12 },
  noticeText: { fontSize: 13, lineHeight: 19 },
  search: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, marginTop: 12, minHeight: 48 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: 10 },
  clear: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontSize: 16 },
  label: { fontSize: 11, fontWeight: '800', letterSpacing: 1.4, marginTop: 14 },
  row: { gap: 8, paddingTop: 8, paddingBottom: 2 },
  hint: { fontSize: 13, lineHeight: 19, marginTop: 8 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  resultsText: { fontSize: 13, marginTop: 12 },
  card: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 20, padding: 16, marginTop: 14 },
  ref: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 19, lineHeight: 25, fontWeight: '700', marginTop: 6 },
  body: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  meta: { fontSize: 12, lineHeight: 17, marginTop: 8 },
  btns: { flexDirection: 'row', flexWrap: 'wrap', gap: 10, marginTop: 14 },
  btn: { minHeight: 42, borderRadius: 21, paddingHorizontal: 16, justifyContent: 'center' },
  btnText: { fontSize: 14, fontWeight: '700' },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 14, padding: 24, alignItems: 'center', marginTop: 16, gap: 14 },
  emptyText: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
});
