import React, { useCallback, useEffect, useState } from 'react';
import { ActivityIndicator, Linking, Pressable, StyleSheet, Text, View } from 'react-native';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ThemePalette } from '../theme/colors';
import type { NewsItem } from '../types/app';

interface Props {
  theme: ThemePalette;
}

// Si las noticias guardadas tienen más de 6 horas, se piden nuevas a la función fetch-news.
const STALE_MS = 6 * 60 * 60 * 1000;

function formatDate(iso: string | null): string {
  if (!iso) return '';
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return '';
  return d.toLocaleDateString('es-HN', { day: 'numeric', month: 'short', year: 'numeric' });
}

export function NewsScreen({ theme }: Props) {
  const [items, setItems] = useState<NewsItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  const load = useCallback(async (forceRefresh: boolean) => {
    const client = supabase;
    if (!client) return;
    setLoading(true);
    setMsg(null);

    const read = async (): Promise<NewsItem[]> => {
      const { data, error } = await client
        .from('news_items')
        .select('id, title, source, url, category, published_at, fetched_at')
        .order('published_at', { ascending: false, nullsFirst: false })
        .limit(40);
      if (error) throw error;
      return (data as NewsItem[] | null) ?? [];
    };

    try {
      let list = await read();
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
          list = await read();
          setItems(list);
        }
      }
    } catch {
      setMsg('No se pudieron leer las noticias. Revisa tu conexión y la configuración de Supabase.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void load(false);
  }, [load]);

  const open = (url: string) => {
    Linking.openURL(url).catch(() => setMsg('No se pudo abrir el enlace.'));
  };

  return (
    <View>
      <Text style={[styles.heading, { color: theme.ink }]}>Noticias de electricidad</Text>
      <Text style={[styles.hint, { color: theme.muted }]}>
        Titulares recientes sobre electricidad en Honduras, energía solar y eólica, y mantenimiento industrial.
      </Text>

      {!isSupabaseConfigured ? (
        <View style={[styles.box, { backgroundColor: theme.surface, borderColor: theme.volt }]}>
          <Text style={[styles.boxTitle, { color: theme.ink }]}>Falta conectar Supabase</Text>
          <Text style={[styles.boxSub, { color: theme.muted }]}>
            Crea el archivo mobile/.env con EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY, y reinicia con
            npx expo start -c.
          </Text>
        </View>
      ) : (
        <Pressable
          onPress={() => void load(true)}
          disabled={loading}
          style={[styles.btn, { backgroundColor: theme.wire, opacity: loading ? 0.6 : 1 }]}
        >
          <Text style={[styles.btnText, { color: theme.wireInk }]}>{loading ? 'Buscando…' : 'Actualizar noticias'}</Text>
        </Pressable>
      )}

      {msg ? <Text style={[styles.msg, { color: theme.danger }]}>{msg}</Text> : null}
      {loading && items.length === 0 ? <ActivityIndicator color={theme.wire} style={styles.loader} /> : null}

      {items.map((n) => (
        <Pressable
          key={n.id}
          onPress={() => open(n.url)}
          style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line }]}
        >
          {n.category ? <Text style={[styles.cat, { color: theme.wire }]}>{n.category}</Text> : null}
          <Text style={[styles.title, { color: theme.ink }]}>{n.title}</Text>
          <Text style={[styles.meta, { color: theme.muted }]}>
            {[n.source, formatDate(n.published_at)].filter(Boolean).join(' · ')}
          </Text>
        </Pressable>
      ))}

      {isSupabaseConfigured && !loading && items.length === 0 && !msg ? (
        <View style={[styles.empty, { borderColor: theme.line }]}>
          <Text style={[styles.emptyText, { color: theme.muted }]}>Aún no hay noticias guardadas.</Text>
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  hint: { fontSize: 14, marginBottom: 14 },
  box: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 14 },
  boxTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  boxSub: { fontSize: 13, lineHeight: 19 },
  btn: { minHeight: 46, borderRadius: 12, alignItems: 'center', justifyContent: 'center', marginBottom: 12 },
  btnText: { fontSize: 16, fontWeight: '600' },
  msg: { fontSize: 14, marginBottom: 10 },
  loader: { marginVertical: 20 },
  card: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  cat: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  title: { fontSize: 16, fontWeight: '700', marginBottom: 6 },
  meta: { fontSize: 13 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 14, padding: 28, alignItems: 'center' },
  emptyText: { textAlign: 'center', fontSize: 14 },
});
