import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  ActivityIndicator,
  Keyboard,
  Linking,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { HONDURAS } from '../data/honduras';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ThemePalette } from '../theme/colors';
import type { NewsItem } from '../types/app';

interface Props {
  theme: ThemePalette;
}

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

// Si las noticias guardadas tienen más de 6 horas, se piden nuevas a la función fetch-news.
const STALE_MS = 6 * 60 * 60 * 1000;
const NATIONAL = 'Nacional';

interface CatStyle {
  color: keyof ThemePalette;
  glyph: string;
}

// Cada categoría tiene su color y su símbolo, porque la fuente no trae fotos.
const CATS: Record<string, CatStyle> = {
  Honduras: { color: 'wire', glyph: '🇭🇳' },
  Solar: { color: 'volt', glyph: '☀️' },
  Eólica: { color: 'lil', glyph: '💨' },
  Hidro: { color: 'sky', glyph: '💧' },
  Industria: { color: 'pea', glyph: '🏭' },
};
const DEFAULT_CAT: CatStyle = { color: 'ros', glyph: '📰' };
const FIXED_TABS = ['Todas', 'Honduras', 'Solar', 'Eólica', 'Hidro', 'Industria'];

const catOf = (item: NewsItem) => item.category ?? 'General';
const styleOf = (name: string): CatStyle => CATS[name] ?? DEFAULT_CAT;

const norm = (t: string) =>
  t
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9 ]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

function words(t: string): Set<string> {
  return new Set(norm(t).split(' ').filter((w) => w.length > 3));
}

// Quita los titulares que cuentan la misma noticia (distintos medios, casi las mismas palabras).
function dedupe(list: NewsItem[]): NewsItem[] {
  const kept: { item: NewsItem; w: Set<string> }[] = [];
  for (const item of list) {
    const w = words(item.title);
    const dup = kept.some((k) => {
      let inter = 0;
      w.forEach((x) => {
        if (k.w.has(x)) inter++;
      });
      const union = w.size + k.w.size - inter;
      return union > 0 && inter / union >= 0.55;
    });
    if (!dup) kept.push({ item, w });
  }
  return kept.map((k) => k.item);
}

function relTime(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  const mins = Math.round((Date.now() - d.getTime()) / 60000);
  if (mins < 1) return 'ahora';
  if (mins < 60) return `hace ${mins} min`;
  const h = Math.round(mins / 60);
  if (h < 24) return `hace ${h} h`;
  const days = Math.round(h / 24);
  if (days === 1) return 'ayer';
  if (days < 7) return `hace ${days} días`;
  return d.toLocaleDateString('es-HN', { day: 'numeric', month: 'short' });
}

function todayLine(): string {
  const t = new Date().toLocaleDateString('es-HN', { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
  return t.charAt(0).toUpperCase() + t.slice(1);
}

function titleCase(t: string): string {
  return t
    .trim()
    .split(/\s+/)
    .map((w) => (w.length > 3 ? w.charAt(0).toUpperCase() + w.slice(1) : w))
    .join(' ');
}

export function NewsScreen({ theme }: Props) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);
  const [cat, setCat] = useState<string>('Todas');
  const [region, setRegion] = useState<string>(NATIONAL);
  const [query, setQuery] = useState('');
  const [pickerOpen, setPickerOpen] = useState(false);
  const [pickerQuery, setPickerQuery] = useState('');

  const readAll = useCallback(async (): Promise<NewsItem[]> => {
    const client = supabase;
    if (!client) return [];
    const { data, error } = await client
      .from('news_items')
      .select('id, title, source, url, category, region, published_at, fetched_at')
      .order('published_at', { ascending: false, nullsFirst: false })
      .limit(150);
    if (error) throw error;
    return (data as NewsItem[] | null) ?? [];
  }, []);

  const load = useCallback(
    async (forceRefresh: boolean) => {
      const client = supabase;
      if (!client) return;
      setLoading(true);
      setMsg(null);
      try {
        let list = await readAll();
        setItems(list);
        const lastFetch = list.reduce((max, n) => Math.max(max, new Date(n.fetched_at).getTime()), 0);
        const stale = Date.now() - lastFetch > STALE_MS;
        if (forceRefresh || list.length === 0 || stale) {
          const { error: fnError } = await client.functions.invoke('fetch-news');
          if (fnError) {
            if (list.length === 0) {
              setMsg('No se pudieron traer noticias nuevas. Revisa que la función fetch-news esté desplegada en Supabase.');
            }
          } else {
            list = await readAll();
            setItems(list);
          }
        }
      } catch {
        setMsg('No se pudieron leer las noticias. Revisa tu conexión y la configuración de Supabase.');
      } finally {
        setLoading(false);
      }
    },
    [readAll],
  );

  useEffect(() => {
    void load(false);
  }, [load]);

  // Pide a la función noticias de un municipio o de una búsqueda y vuelve a leer la lista.
  const fetchOn = useCallback(
    async (body: Record<string, unknown>) => {
      const client = supabase;
      if (!client) return;
      setLoading(true);
      setMsg(null);
      try {
        const { error } = await client.functions.invoke('fetch-news', { body });
        if (error) {
          setMsg('No se pudieron traer noticias de esa búsqueda. Revisa que la función fetch-news esté actualizada en Supabase.');
        }
        setItems(await readAll());
      } catch {
        setMsg('No se pudo completar la búsqueda. Revisa tu conexión.');
      } finally {
        setLoading(false);
      }
    },
    [readAll],
  );

  const open = (url: string) => {
    Linking.openURL(url).catch(() => setMsg('No se pudo abrir el enlace.'));
  };

  const selectRegion = (name: string) => {
    setRegion(name);
    setCat('Honduras');
    setQuery('');
    setPickerOpen(false);
    setPickerQuery('');
    if (name === NATIONAL) return;
    const recent = items.some(
      (i) => i.region && norm(i.region) === norm(name) && Date.now() - new Date(i.fetched_at).getTime() < STALE_MS,
    );
    if (!recent) void fetchOn({ mode: 'region', region: name });
  };

  const clean = useMemo(() => dedupe(items), [items]);

  const terms = norm(query).split(' ').filter((t) => t.length >= 2);
  const searching = terms.length > 0;

  const shown = useMemo(() => {
    if (searching) {
      return clean.filter((i) => {
        const hay = norm(`${i.title} ${i.source ?? ''} ${catOf(i)} ${i.region ?? ''}`);
        return terms.every((t) => hay.includes(t));
      });
    }
    if (cat === 'Todas') return clean;
    if (cat === 'Honduras') {
      return clean.filter((i) => {
        if (catOf(i) !== 'Honduras') return false;
        if (region === NATIONAL) return !i.region || i.region === NATIONAL;
        return (i.region && norm(i.region) === norm(region)) || norm(i.title).includes(norm(region));
      });
    }
    return clean.filter((i) => catOf(i) === cat);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clean, cat, region, query]);

  const tabs = useMemo(() => {
    const extra = Array.from(new Set(clean.map(catOf))).filter((c) => !FIXED_TABS.includes(c));
    return [...FIXED_TABS, ...extra];
  }, [clean]);

  const hero = searching ? undefined : shown[0];
  const rest = searching ? shown : shown.slice(1);
  const updated = items.reduce((max, n) => Math.max(max, new Date(n.fetched_at).getTime()), 0);
  const tint = (name: string, alpha: string) => theme[styleOf(name).color] + alpha;

  // Lista del selector de municipios
  const pq = norm(pickerQuery);
  const groups = HONDURAS.map((g) => ({
    dept: g.dept,
    list: g.municipios.filter((m) => !pq || norm(m).includes(pq) || norm(g.dept).includes(pq)),
  })).filter((g) => g.list.length > 0);
  const exact =
    pq.length > 0 && HONDURAS.some((g) => norm(g.dept) === pq || g.municipios.some((m) => norm(m) === pq));

  const chip = (on: boolean, color: string) => ({
    backgroundColor: on ? color + '26' : theme.glass,
    borderColor: on ? color : theme.glassLine,
  });

  return (
    <View>
      {/* Cabecera del sitio */}
      <View style={styles.masthead}>
        <View style={styles.mastLeft}>
          <Text style={[styles.overline, { color: theme.wire }]}>NOTICIAS · ELECTRICIDAD</Text>
          <Text style={[styles.mastTitle, { color: theme.ink, fontFamily: SERIF }]}>Lo último en energía</Text>
          <Text style={[styles.dateLine, { color: theme.muted }]}>{todayLine()}</Text>
        </View>
        {isSupabaseConfigured ? (
          <Pressable
            onPress={() => void load(true)}
            disabled={loading}
            accessibilityLabel="Actualizar noticias"
            style={[styles.round, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}
          >
            {loading ? <ActivityIndicator color={theme.wire} /> : <Text style={[styles.roundText, { color: theme.wire }]}>↻</Text>}
          </Pressable>
        ) : null}
      </View>
      <View style={[styles.ruleThick, { backgroundColor: theme.ink }]} />
      <View style={[styles.ruleThin, { backgroundColor: theme.line }]} />

      {/* Buscador */}
      <View style={[styles.search, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar noticias, temas o regiones…"
          placeholderTextColor={theme.muted}
          keyboardAppearance="dark"
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Buscar noticias"
          style={[styles.searchInput, { color: theme.ink }]}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} accessibilityLabel="Borrar búsqueda" style={styles.clear}>
            <Text style={[styles.clearText, { color: theme.muted }]}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Menú de categorías */}
      {!searching ? (
        <View>
          <ScrollView horizontal showsHorizontalScrollIndicator={false} contentContainerStyle={styles.tabs}>
            {tabs.map((c) => {
              const on = c === cat;
              const color = c === 'Todas' ? theme.wire : theme[styleOf(c).color];
              return (
                <Pressable
                  key={c}
                  onPress={() => setCat(c)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: on }}
                  style={[styles.tab, on && { borderBottomColor: color }]}
                >
                  <Text style={[styles.tabText, { color: on ? theme.ink : theme.muted }, on && styles.tabTextOn]}>{c}</Text>
                </Pressable>
              );
            })}
          </ScrollView>
          <View style={[styles.ruleThin, { backgroundColor: theme.line }]} />

          {/* Ámbito de las noticias de Honduras */}
          {cat === 'Honduras' ? (
            <View style={styles.scopeRow}>
              <Pressable
                onPress={() => setRegion(NATIONAL)}
                accessibilityState={{ selected: region === NATIONAL }}
                style={[styles.scopeChip, chip(region === NATIONAL, theme.wire)]}
              >
                <Text style={[styles.scopeText, { color: region === NATIONAL ? theme.wire : theme.ink }]}>🇭🇳 Nacional</Text>
              </Pressable>
              <Pressable
                onPress={() => setPickerOpen(true)}
                accessibilityLabel="Elegir municipio"
                style={[styles.scopeChip, chip(region !== NATIONAL, theme.wire)]}
              >
                <Text style={[styles.scopeText, { color: region !== NATIONAL ? theme.wire : theme.ink }]} numberOfLines={1}>
                  📍 {region !== NATIONAL ? region : 'Municipio'} ▾
                </Text>
              </Pressable>
            </View>
          ) : null}
        </View>
      ) : (
        <View style={styles.resultsHead}>
          <Text style={[styles.resultsText, { color: theme.muted }]}>
            {shown.length} {shown.length === 1 ? 'resultado' : 'resultados'} para “{query.trim()}”
          </Text>
          <Pressable
            onPress={() => {
              Keyboard.dismiss();
              void fetchOn({ mode: 'search', q: query.trim() });
            }}
            disabled={loading || !isSupabaseConfigured}
            style={[styles.onlineBtn, { borderColor: theme.wire + '80', backgroundColor: theme.wire + '14' }]}
          >
            <Text style={[styles.onlineText, { color: theme.wire }]}>{loading ? 'Buscando…' : 'Buscar en línea'}</Text>
          </Pressable>
        </View>
      )}

      {!isSupabaseConfigured ? (
        <View style={[styles.box, { backgroundColor: theme.glass, borderColor: theme.volt }]}>
          <Text style={[styles.boxTitle, { color: theme.ink }]}>Falta conectar Supabase</Text>
          <Text style={[styles.boxSub, { color: theme.muted }]}>
            Crea el archivo mobile/.env con EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY, y reinicia con
            npx expo start -c.
          </Text>
        </View>
      ) : null}

      {msg ? <Text style={[styles.msg, { color: theme.danger }]}>{msg}</Text> : null}
      {loading && items.length === 0 ? <ActivityIndicator color={theme.wire} style={styles.loader} /> : null}

      {/* Noticia principal */}
      {hero ? (
        <Pressable onPress={() => open(hero.url)} accessibilityLabel={`Abrir noticia: ${hero.title}`} style={styles.hero}>
          <View style={[styles.heroArt, { backgroundColor: tint(catOf(hero), '26'), borderColor: tint(catOf(hero), '55') }]}>
            <Text style={styles.heroGlyph}>{styleOf(catOf(hero)).glyph}</Text>
            <View style={[styles.pill, { backgroundColor: theme[styleOf(catOf(hero)).color] }]}>
              <Text style={styles.pillText}>
                {catOf(hero)}
                {hero.region && hero.region !== NATIONAL ? ` · ${hero.region}` : ''}
              </Text>
            </View>
          </View>
          <Text style={[styles.heroTitle, { color: theme.ink, fontFamily: SERIF }]}>{hero.title}</Text>
          <View style={styles.heroMetaRow}>
            <Text style={[styles.meta, { color: theme.muted }]}>
              {(hero.source ?? '').toUpperCase()}
              {hero.published_at ? ` · ${relTime(hero.published_at)}` : ''}
            </Text>
            <Text style={[styles.readMore, { color: theme.wire }]}>Leer artículo →</Text>
          </View>
        </Pressable>
      ) : null}

      {/* Lista de noticias */}
      {rest.length > 0 ? (
        <View>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: theme.ink }]}>{searching ? 'Resultados' : 'Últimas noticias'}</Text>
            <View style={[styles.sectionRule, { backgroundColor: theme.line }]} />
          </View>
          {rest.map((n) => {
            const name = catOf(n);
            return (
              <Pressable
                key={n.id}
                onPress={() => open(n.url)}
                accessibilityLabel={`Abrir noticia: ${n.title}`}
                style={[styles.item, { borderBottomColor: theme.line }]}
              >
                <View style={styles.itemText}>
                  <Text style={[styles.kicker, { color: theme[styleOf(name).color] }]}>
                    {name.toUpperCase()}
                    {n.region && n.region !== NATIONAL ? ` · ${n.region.toUpperCase()}` : ''}
                  </Text>
                  <Text style={[styles.itemTitle, { color: theme.ink, fontFamily: SERIF }]} numberOfLines={4}>
                    {n.title}
                  </Text>
                  <Text style={[styles.meta, { color: theme.muted }]}>
                    {n.source ?? ''}
                    {n.published_at ? ` · ${relTime(n.published_at)}` : ''}
                  </Text>
                </View>
                <View style={[styles.thumb, { backgroundColor: tint(name, '26'), borderColor: tint(name, '55') }]}>
                  <Text style={styles.thumbGlyph}>{styleOf(name).glyph}</Text>
                </View>
              </Pressable>
            );
          })}
        </View>
      ) : null}

      {isSupabaseConfigured && !loading && shown.length === 0 && !msg ? (
        <View style={[styles.empty, { borderColor: theme.line }]}>
          <Text style={[styles.emptyText, { color: theme.muted }]}>
            {items.length === 0
              ? 'Aún no hay noticias guardadas.'
              : searching
                ? 'No hay resultados guardados. Toca “Buscar en línea” para buscar en la web.'
                : cat === 'Honduras' && region !== NATIONAL
                  ? `No encontramos noticias recientes de ${region}. Prueba con el departamento o con “Nacional”.`
                  : 'No hay noticias en esta categoría.'}
          </Text>
        </View>
      ) : null}

      {/* Pie */}
      {isSupabaseConfigured && items.length > 0 && !searching ? (
        <View style={styles.footer}>
          <Text style={[styles.footText, { color: theme.muted }]}>
            {shown.length} titulares{updated ? ` · actualizado ${relTime(new Date(updated).toISOString())}` : ''}
          </Text>
          <Pressable
            onPress={() => void load(true)}
            disabled={loading}
            style={[styles.footBtn, { backgroundColor: theme.wire, opacity: loading ? 0.6 : 1 }]}
          >
            <Text style={[styles.footBtnText, { color: theme.wireInk }]}>{loading ? 'Buscando…' : 'Actualizar noticias'}</Text>
          </Pressable>
        </View>
      ) : null}

      {/* Selector de municipio */}
      <Modal visible={pickerOpen} animationType="slide" transparent onRequestClose={() => setPickerOpen(false)}>
        <View style={styles.backdrop}>
          <Pressable style={styles.backdropTap} onPress={() => setPickerOpen(false)} />
          <View style={[styles.sheet, { backgroundColor: theme.surface, borderColor: theme.line }]}>
            <Text style={[styles.sheetTitle, { color: theme.ink }]}>Noticias por municipio</Text>
            <Text style={[styles.sheetSub, { color: theme.muted }]}>
              Elige un municipio o departamento, o escribe cualquier lugar de Honduras.
            </Text>
            <View style={[styles.search, { backgroundColor: theme.glass, borderColor: theme.glassLine, marginTop: 4 }]}>
              <Text style={styles.searchIcon}>📍</Text>
              <TextInput
                value={pickerQuery}
                onChangeText={setPickerQuery}
                placeholder="Buscar municipio…"
                placeholderTextColor={theme.muted}
                keyboardAppearance="dark"
                autoCorrect={false}
                accessibilityLabel="Buscar municipio"
                style={[styles.searchInput, { color: theme.ink }]}
              />
              {pickerQuery ? (
                <Pressable onPress={() => setPickerQuery('')} style={styles.clear}>
                  <Text style={[styles.clearText, { color: theme.muted }]}>✕</Text>
                </Pressable>
              ) : null}
            </View>
            <ScrollView keyboardShouldPersistTaps="handled" contentContainerStyle={styles.sheetList}>
              <Pressable onPress={() => selectRegion(NATIONAL)} style={[styles.pickRow, { borderBottomColor: theme.line }]}>
                <Text style={[styles.pickText, { color: theme.ink }]}>🇭🇳 Nacional (todo el país)</Text>
              </Pressable>
              {pq.length > 1 && !exact ? (
                <Pressable
                  onPress={() => selectRegion(titleCase(pickerQuery))}
                  style={[styles.pickRow, { borderBottomColor: theme.line }]}
                >
                  <Text style={[styles.pickText, { color: theme.wire }]}>
                    🔎 Buscar noticias de “{titleCase(pickerQuery)}”
                  </Text>
                </Pressable>
              ) : null}
              {groups.map((g) => (
                <View key={g.dept}>
                  <Pressable onPress={() => selectRegion(g.dept)} style={styles.deptRow}>
                    <Text style={[styles.deptText, { color: theme.muted }]}>{g.dept.toUpperCase()}</Text>
                    <Text style={[styles.deptHint, { color: theme.wire }]}>todo el departamento</Text>
                  </Pressable>
                  {g.list.map((m) => (
                    <Pressable
                      key={m}
                      onPress={() => selectRegion(m.replace(/^Distrito Central \(Tegucigalpa\)$/, 'Tegucigalpa'))}
                      style={[styles.pickRow, { borderBottomColor: theme.line }]}
                    >
                      <Text style={[styles.pickText, { color: theme.ink }]}>{m}</Text>
                    </Pressable>
                  ))}
                </View>
              ))}
            </ScrollView>
            <Pressable onPress={() => setPickerOpen(false)} style={[styles.footBtn, { backgroundColor: theme.glass, borderColor: theme.glassLine, borderWidth: 1, marginBottom: 26 }]}>
              <Text style={[styles.footBtnText, { color: theme.ink }]}>Cerrar</Text>
            </Pressable>
          </View>
        </View>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  masthead: { flexDirection: 'row', alignItems: 'flex-start', gap: 12, marginTop: 2, marginBottom: 12 },
  mastLeft: { flex: 1 },
  overline: { fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  mastTitle: { fontSize: 30, fontWeight: '700', marginTop: 4 },
  dateLine: { fontSize: 13, marginTop: 4 },
  round: { width: 44, height: 44, borderRadius: 22, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  roundText: { fontSize: 24, marginTop: -2 },
  ruleThick: { height: 2 },
  ruleThin: { height: 1, marginTop: 3 },
  search: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, marginTop: 12, minHeight: 48 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: 10 },
  clear: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontSize: 16 },
  tabs: { paddingTop: 6, gap: 22 },
  tab: { paddingVertical: 10, borderBottomWidth: 3, borderBottomColor: 'transparent' },
  tabText: { fontSize: 15, fontWeight: '600' },
  tabTextOn: { fontWeight: '800' },
  scopeRow: { flexDirection: 'row', gap: 10, marginTop: 12 },
  scopeChip: { borderWidth: 1.5, borderRadius: 20, paddingHorizontal: 14, minHeight: 40, justifyContent: 'center', maxWidth: '62%' },
  scopeText: { fontSize: 14, fontWeight: '700' },
  resultsHead: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 10, marginTop: 12 },
  resultsText: { fontSize: 13, flex: 1 },
  onlineBtn: { minHeight: 38, borderWidth: 1, borderRadius: 19, paddingHorizontal: 14, justifyContent: 'center' },
  onlineText: { fontSize: 13, fontWeight: '700' },
  box: { borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 14 },
  boxTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  boxSub: { fontSize: 13, lineHeight: 19 },
  msg: { fontSize: 14, marginTop: 12 },
  loader: { marginVertical: 24 },
  hero: { marginTop: 16 },
  heroArt: { height: 150, borderRadius: 20, borderWidth: 1, alignItems: 'center', justifyContent: 'center', overflow: 'hidden' },
  heroGlyph: { fontSize: 60 },
  pill: { position: 'absolute', left: 12, top: 12, paddingHorizontal: 12, paddingVertical: 5, borderRadius: 14 },
  pillText: { fontSize: 12, fontWeight: '800', color: '#16202b' },
  heroTitle: { fontSize: 25, lineHeight: 31, fontWeight: '700', marginTop: 14 },
  heroMetaRow: { flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', marginTop: 10, gap: 10 },
  meta: { fontSize: 12, letterSpacing: 0.3, flexShrink: 1 },
  readMore: { fontSize: 13, fontWeight: '700' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 26, marginBottom: 4 },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  sectionRule: { flex: 1, height: 1 },
  item: { flexDirection: 'row', gap: 14, paddingVertical: 16, borderBottomWidth: 1 },
  itemText: { flex: 1 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5, marginBottom: 5 },
  itemTitle: { fontSize: 18, lineHeight: 24, fontWeight: '700', marginBottom: 7 },
  thumb: { width: 88, height: 88, borderRadius: 16, borderWidth: 1, alignItems: 'center', justifyContent: 'center' },
  thumbGlyph: { fontSize: 34 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 14, padding: 28, alignItems: 'center', marginTop: 16 },
  emptyText: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
  footer: { marginTop: 22, alignItems: 'center', gap: 12 },
  footText: { fontSize: 12 },
  footBtn: { minHeight: 48, borderRadius: 16, alignItems: 'center', justifyContent: 'center', paddingHorizontal: 26, alignSelf: 'stretch' },
  footBtnText: { fontSize: 16, fontWeight: '700' },
  backdrop: { flex: 1, backgroundColor: 'rgba(0,0,0,0.55)', justifyContent: 'flex-end' },
  backdropTap: { flex: 1 },
  sheet: { maxHeight: '88%', borderTopLeftRadius: 26, borderTopRightRadius: 26, borderWidth: 1, paddingTop: 20, paddingHorizontal: 18 },
  sheetTitle: { fontSize: 20, fontWeight: '700' },
  sheetSub: { fontSize: 13, marginTop: 4, marginBottom: 8 },
  sheetList: { paddingBottom: 10 },
  pickRow: { minHeight: 48, justifyContent: 'center', borderBottomWidth: 1 },
  pickText: { fontSize: 16 },
  deptRow: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', paddingTop: 16, paddingBottom: 6 },
  deptText: { fontSize: 12, fontWeight: '800', letterSpacing: 1.5 },
  deptHint: { fontSize: 12, fontWeight: '600' },
});
