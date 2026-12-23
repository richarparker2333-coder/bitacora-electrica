import AsyncStorage from '@react-native-async-storage/async-storage';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { ActivityIndicator, Platform, Pressable, Share, StyleSheet, Text, TextInput, View } from 'react-native';
import { CategoryChips } from '../components/facts/CategoryChips';
import { FactCard } from '../components/facts/FactCard';
import { FeaturedFact } from '../components/facts/FeaturedFact';
import { TypeSelector } from '../components/facts/TypeSelector';
import type { TypeFilter } from '../components/facts/TypeSelector';
import { buildLibrary } from '../data/factsLibrary';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import { norm } from '../lib/text';
import type { ThemePalette } from '../theme/colors';
import type { CommunityPost } from '../types/app';
import type { LibraryFact, RemoteCategoryRow, RemoteFactRow } from '../types/facts';

interface Props {
  theme: ThemePalette;
}

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });
const FAV_KEY = 'bitacora-favoritos-v1';
const KIND_LABEL: Record<string, string> = { idea: 'Idea', research: 'Investigación', photo: 'Foto', reel: 'Reel' };

// Con la migración 005 existen categoria_id y tipo; sin ella, se pide solo lo básico.
const FACT_COLS_FULL: string = 'id, slug, titulo, texto, tema, origen, categoria_id, tipo';
const FACT_COLS_BASIC: string = 'id, slug, titulo, texto, tema, origen';
const CAT_COLS: string = 'id, nombre, slug, descripcion, icono, orden, activo';
const POST_COLS: string =
  'id, kind, title, body, topic, source_ref, media_url, likes_count, comments_count, created_at';

function dayOfYear(): number {
  const now = new Date();
  return Math.floor((now.getTime() - new Date(now.getFullYear(), 0, 0).getTime()) / 86400000);
}

export function FactsScreen({ theme }: Props) {
  const [remoteFacts, setRemoteFacts] = useState<RemoteFactRow[]>([]);
  const [remoteCats, setRemoteCats] = useState<RemoteCategoryRow[]>([]);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const [tipo, setTipo] = useState<TypeFilter>('todo');
  const [cat, setCat] = useState<string>('todas');
  const [onlyFavs, setOnlyFavs] = useState(false);
  const [query, setQuery] = useState('');
  const [favs, setFavs] = useState<string[]>([]);
  const [open, setOpen] = useState<Record<string, boolean>>({});
  const [shift, setShift] = useState(0);

  // Favoritos guardados en el teléfono
  useEffect(() => {
    AsyncStorage.getItem(FAV_KEY)
      .then((raw) => {
        if (raw) setFavs(JSON.parse(raw) as string[]);
      })
      .catch(() => {});
  }, []);

  const toggleFav = (k: string) => {
    setFavs((prev) => {
      const next = prev.includes(k) ? prev.filter((x) => x !== k) : [...prev, k];
      AsyncStorage.setItem(FAV_KEY, JSON.stringify(next)).catch(() => {});
      return next;
    });
  };

  // Datos de Supabase (si hay conexión). Si algo falla, se muestran los incluidos en la app.
  const loadRemote = useCallback(async () => {
    const client = supabase;
    if (!client) return;
    setLoading(true);
    setError(null);
    try {
      let f = await client.from('facts').select(FACT_COLS_FULL).order('created_at', { ascending: false }).limit(300);
      if (f.error) {
        // Probablemente todavía no se ejecutó la migración 005: se pide lo básico.
        f = await client.from('facts').select(FACT_COLS_BASIC).order('created_at', { ascending: false }).limit(300);
      }
      if (f.error) throw f.error;
      setRemoteFacts((f.data as unknown as RemoteFactRow[] | null) ?? []);

      const c = await client.from('fact_categories').select(CAT_COLS).order('orden', { ascending: true });
      setRemoteCats(c.error ? [] : ((c.data as unknown as RemoteCategoryRow[] | null) ?? []));

      const p = await client
        .from('posts')
        .select(POST_COLS)
        .in('kind', ['idea', 'research', 'photo'])
        .order('created_at', { ascending: false })
        .limit(30);
      setPosts(p.error ? [] : ((p.data as unknown as CommunityPost[] | null) ?? []));
    } catch {
      setError('No se pudieron cargar los datos de la nube. Se muestran los que vienen incluidos en la app.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadRemote();
  }, [loadRemote]);

  const library = useMemo(() => buildLibrary(remoteFacts, remoteCats), [remoteFacts, remoteCats]);
  const catBySlug = useMemo(() => new Map(library.categories.map((c) => [c.slug, c])), [library]);

  const terms = norm(query).split(' ').filter((t) => t.length >= 2);
  const searching = terms.length > 0;

  const matchText = (f: LibraryFact) => {
    if (!searching) return true;
    const catName = f.categoria ? (catBySlug.get(f.categoria)?.nombre ?? '') : '';
    const hay = norm(`${f.titulo} ${f.texto} ${f.tema ?? ''} ${f.origen ?? ''} ${catName}`);
    return terms.every((t) => hay.includes(t));
  };
  const matchFav = (f: LibraryFact) => !onlyFavs || favs.includes(f.key);
  const matchTipo = (f: LibraryFact) => tipo === 'todo' || f.tipo === tipo;
  const matchCat = (f: LibraryFact) =>
    cat === 'todas' || (cat === 'sin-categoria' ? !f.categoria : f.categoria === cat);

  // Los filtros se combinan: búsqueda + tipo + categoría + guardados.
  const shown = library.facts.filter((f) => matchText(f) && matchFav(f) && matchTipo(f) && matchCat(f));

  // Conteos para los selectores (cada uno ignora su propio filtro)
  const base = library.facts.filter((f) => matchText(f) && matchFav(f));
  const tipoCounts: Record<TypeFilter, number> = {
    todo: base.filter(matchCat).length,
    curiosidad: base.filter((f) => matchCat(f) && f.tipo === 'curiosidad').length,
    ficha_tecnica: base.filter((f) => matchCat(f) && f.tipo === 'ficha_tecnica').length,
  };
  const catCounts: Record<string, number> = {};
  for (const f of base.filter(matchTipo)) if (f.categoria) catCounts[f.categoria] = (catCounts[f.categoria] ?? 0) + 1;
  const uncategorized = base.filter((f) => matchTipo(f) && !f.categoria).length;

  const filtersActive = searching || tipo !== 'todo' || cat !== 'todas' || onlyFavs;
  const clearFilters = () => {
    setQuery('');
    setTipo('todo');
    setCat('todas');
    setOnlyFavs(false);
  };

  const featured = library.facts.length > 0 ? library.facts[(dayOfYear() + shift) % library.facts.length] : undefined;
  const categoriesWithData = new Set(library.facts.map((f) => f.categoria).filter(Boolean)).size;

  const share = (f: LibraryFact) => {
    Share.share({ message: `${f.titulo}\n\n${f.texto}\n\n— Bitácora Eléctrica` }).catch(() => {});
  };

  return (
    <View>
      {/* Cabecera */}
      <View style={styles.masthead}>
        <Text style={[styles.overline, { color: theme.wire }]}>BIBLIOTECA TÉCNICA</Text>
        <Text style={[styles.mastTitle, { color: theme.ink, fontFamily: SERIF }]}>Datos y fichas</Text>
        <Text style={[styles.dateLine, { color: theme.muted }]}>
          {library.facts.length} datos · {categoriesWithData} de {library.categories.length} categorías con contenido
          {isSupabaseConfigured ? '' : ' · modo sin conexión'}
        </Text>
      </View>
      <View style={[styles.ruleThick, { backgroundColor: theme.ink }]} />
      <View style={[styles.ruleThin, { backgroundColor: theme.line }]} />

      {/* Buscador */}
      <View style={[styles.search, { backgroundColor: theme.glass, borderColor: theme.glassLine }]}>
        <Text style={styles.searchIcon}>🔍</Text>
        <TextInput
          value={query}
          onChangeText={setQuery}
          placeholder="Buscar un dato, tema o palabra…"
          placeholderTextColor={theme.muted}
          keyboardAppearance="dark"
          returnKeyType="search"
          autoCorrect={false}
          accessibilityLabel="Buscar datos"
          style={[styles.searchInput, { color: theme.ink }]}
        />
        {query ? (
          <Pressable onPress={() => setQuery('')} accessibilityLabel="Borrar búsqueda" style={styles.clear}>
            <Text style={[styles.clearText, { color: theme.muted }]}>✕</Text>
          </Pressable>
        ) : null}
      </View>

      {/* Filtros */}
      <TypeSelector value={tipo} onChange={setTipo} counts={tipoCounts} theme={theme} />
      <CategoryChips
        categories={library.categories}
        counts={catCounts}
        uncategorized={uncategorized}
        selected={cat}
        onSelect={setCat}
        favCount={favs.length}
        onlyFavs={onlyFavs}
        onToggleFavs={() => setOnlyFavs((v) => !v)}
        theme={theme}
      />
      <View style={[styles.ruleThin, { backgroundColor: theme.line, marginTop: 12 }]} />

      {/* Estado de carga y errores */}
      {loading ? (
        <View style={styles.loadingRow}>
          <ActivityIndicator color={theme.wire} />
          <Text style={[styles.loadingText, { color: theme.muted }]}>Actualizando desde la nube…</Text>
        </View>
      ) : null}
      {error ? (
        <View style={[styles.errorBox, { backgroundColor: theme.danger + '14', borderColor: theme.danger + '66' }]}>
          <Text style={[styles.errorText, { color: theme.danger }]}>{error}</Text>
          <Pressable onPress={() => void loadRemote()} style={[styles.retry, { borderColor: theme.danger }]}>
            <Text style={[styles.retryText, { color: theme.danger }]}>Reintentar</Text>
          </Pressable>
        </View>
      ) : null}

      {filtersActive ? (
        <Text style={[styles.resultsText, { color: theme.muted }]}>
          {shown.length} {shown.length === 1 ? 'resultado' : 'resultados'}
          {searching ? ` para “${query.trim()}”` : ''}
        </Text>
      ) : null}

      {/* Dato del día (solo en la vista completa) */}
      {!filtersActive && featured ? (
        <FeaturedFact
          fact={featured}
          category={featured.categoria ? catBySlug.get(featured.categoria) : undefined}
          theme={theme}
          fav={favs.includes(featured.key)}
          onNext={() => setShift((s) => s + 1)}
          onToggleFav={() => toggleFav(featured.key)}
        />
      ) : null}

      {/* Lista */}
      {shown.map((f) => (
        <FactCard
          key={f.key}
          fact={f}
          category={f.categoria ? catBySlug.get(f.categoria) : undefined}
          theme={theme}
          fav={favs.includes(f.key)}
          open={!!open[f.key]}
          onToggleFav={() => toggleFav(f.key)}
          onToggleOpen={() => setOpen((p) => ({ ...p, [f.key]: !p[f.key] }))}
          onShare={() => share(f)}
        />
      ))}

      {/* Estado vacío */}
      {shown.length === 0 ? (
        <View style={[styles.empty, { borderColor: theme.line }]}>
          <Text style={[styles.emptyText, { color: theme.muted }]}>
            {onlyFavs && !searching && tipo === 'todo' && cat === 'todas'
              ? 'Aún no tienes datos guardados. Toca la ☆ de cualquier dato para guardarlo aquí.'
              : filtersActive
                ? 'No hay datos con estos filtros. Prueba con otra palabra, tipo o categoría.'
                : 'Aún no hay datos.'}
          </Text>
          {filtersActive ? (
            <Pressable onPress={clearFilters} style={[styles.clearBtn, { borderColor: theme.wire, backgroundColor: theme.wire + '14' }]}>
              <Text style={[styles.clearBtnText, { color: theme.wire }]}>Limpiar filtros</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}

      {/* Comunidad (sin cambios) */}
      {!filtersActive && posts.length > 0 ? (
        <View>
          <View style={styles.sectionHead}>
            <Text style={[styles.sectionTitle, { color: theme.ink }]}>De la comunidad</Text>
            <View style={[styles.sectionRule, { backgroundColor: theme.line }]} />
          </View>
          {posts.map((p) => (
            <View
              key={p.id}
              style={[styles.post, { backgroundColor: theme.card2, borderColor: theme.line, borderLeftColor: theme.wire }]}
            >
              <Text style={[styles.kicker, { color: theme.wire }]}>
                {(KIND_LABEL[p.kind] ?? 'Publicación').toUpperCase()}
                {p.topic ? ` · ${p.topic.toUpperCase()}` : ''}
              </Text>
              {p.title ? <Text style={[styles.postTitle, { color: theme.ink, fontFamily: SERIF }]}>{p.title}</Text> : null}
              {p.body ? <Text style={[styles.postText, { color: theme.ink }]}>{p.body}</Text> : null}
            </View>
          ))}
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
  search: { flexDirection: 'row', alignItems: 'center', borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, marginTop: 12, minHeight: 48 },
  searchIcon: { fontSize: 16, marginRight: 8 },
  searchInput: { flex: 1, minWidth: 0, fontSize: 16, paddingVertical: 10 },
  clear: { width: 32, height: 32, alignItems: 'center', justifyContent: 'center' },
  clearText: { fontSize: 16 },
  loadingRow: { flexDirection: 'row', alignItems: 'center', gap: 10, marginTop: 12 },
  loadingText: { fontSize: 13 },
  errorBox: { borderWidth: 1, borderRadius: 14, padding: 14, marginTop: 12, gap: 10 },
  errorText: { fontSize: 13, lineHeight: 19 },
  retry: { alignSelf: 'flex-start', borderWidth: 1.5, borderRadius: 18, paddingHorizontal: 14, minHeight: 38, justifyContent: 'center' },
  retryText: { fontSize: 13, fontWeight: '700' },
  resultsText: { fontSize: 13, marginTop: 12 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 14, padding: 24, alignItems: 'center', marginTop: 16, gap: 14 },
  emptyText: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
  clearBtn: { borderWidth: 1.5, borderRadius: 18, paddingHorizontal: 16, minHeight: 40, justifyContent: 'center' },
  clearBtnText: { fontSize: 13, fontWeight: '700' },
  sectionHead: { flexDirection: 'row', alignItems: 'center', gap: 12, marginTop: 28, marginBottom: 2 },
  sectionTitle: { fontSize: 17, fontWeight: '800' },
  sectionRule: { flex: 1, height: 1 },
  post: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 20, padding: 16, marginTop: 14 },
  kicker: { fontSize: 11, fontWeight: '800', letterSpacing: 1.5 },
  postTitle: { fontSize: 19, lineHeight: 25, fontWeight: '700', marginTop: 8 },
  postText: { fontSize: 15, lineHeight: 22, marginTop: 8 },
});
