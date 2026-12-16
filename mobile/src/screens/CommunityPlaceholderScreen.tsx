import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ThemePalette } from '../theme/colors';
import type { CommunityPost, TabKey } from '../types/app';

interface Props {
  tab: Extract<TabKey, 'not' | 'dat' | 'reel'>;
  theme: ThemePalette;
}

const SECTION_META: Record<
  Extract<TabKey, 'not' | 'dat' | 'reel'>,
  { title: string; subtitle: string; emptyHint: string }
> = {
  not: {
    title: 'Noticias de electricidad',
    subtitle: 'Titulares recientes sobre energía, redes y mantenimiento industrial.',
    emptyHint: 'Aquí conectaremos el feed de noticias eléctricas para toda la comunidad.',
  },
  dat: {
    title: 'Datos e investigaciones',
    subtitle: 'Ideas, curiosidades y documentos compartidos por los usuarios.',
    emptyHint: 'Aquí se mostrarán las publicaciones públicas de ideas e investigaciones desde Supabase.',
  },
  reel: {
    title: 'Reels eléctricos',
    subtitle: 'Videos cortos subidos por la comunidad.',
    emptyHint: 'Aquí conectaremos el reproductor vertical de videos cortos almacenados en Supabase Storage.',
  },
};

export function CommunityPlaceholderScreen({ tab, theme }: Props) {
  const [loading, setLoading] = useState(false);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const meta = SECTION_META[tab];

  useEffect(() => {
    if (!supabase || tab === 'not') return;
    let cancelled = false;
    setLoading(true);
    const filterKinds = tab === 'reel' ? ['reel'] : ['idea', 'research', 'photo'];

    supabase
      .from('posts')
      .select('id, kind, title, body, topic, source_ref, media_url, likes_count, comments_count, created_at')
      .in('kind', filterKinds)
      .order('created_at', { ascending: false })
      .limit(30)
      .then(({ data }) => {
        if (!cancelled) {
          setPosts((data as CommunityPost[]) ?? []);
          setLoading(false);
        }
      });

    return () => {
      cancelled = true;
    };
  }, [tab]);

  return (
    <View>
      <Text style={[styles.heading, { color: theme.ink }]}>{meta.title}</Text>
      <Text style={[styles.hint, { color: theme.muted }]}>{meta.subtitle}</Text>

      <View
        style={[
          styles.statusBox,
          {
            backgroundColor: theme.surface,
            borderColor: isSupabaseConfigured ? theme.gnd : theme.volt,
          },
        ]}
      >
        <Text style={[styles.statusTitle, { color: theme.ink }]}>
          {isSupabaseConfigured ? 'Conectado a Supabase' : 'Listo para conectar a Supabase'}
        </Text>
        <Text style={[styles.statusSub, { color: theme.muted }]}>
          {isSupabaseConfigured
            ? 'La base de datos pública está activa.'
            : 'Falta crear el proyecto en Supabase y colocar EXPO_PUBLIC_SUPABASE_URL y EXPO_PUBLIC_SUPABASE_ANON_KEY en mobile/.env.'}
        </Text>
      </View>

      {loading ? (
        <ActivityIndicator size="small" color={theme.wire} style={styles.loader} />
      ) : posts.length > 0 ? (
        posts.map((p) => (
          <View
            key={p.id}
            style={[styles.postCard, { backgroundColor: theme.surface, borderColor: theme.line }]}
          >
            {p.topic ? <Text style={[styles.topic, { color: theme.wire }]}>{p.topic}</Text> : null}
            {p.title ? <Text style={[styles.postTitle, { color: theme.ink }]}>{p.title}</Text> : null}
            {p.body ? <Text style={[styles.postBody, { color: theme.muted }]}>{p.body}</Text> : null}
          </View>
        ))
      ) : (
        <View style={[styles.empty, { borderColor: theme.line }]}>
          <Text style={[styles.emptyText, { color: theme.muted }]}>{meta.emptyHint}</Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  hint: { fontSize: 14, marginBottom: 14 },
  statusBox: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 14 },
  statusTitle: { fontSize: 15, fontWeight: '700', marginBottom: 4 },
  statusSub: { fontSize: 13, lineHeight: 19 },
  loader: { marginTop: 20 },
  postCard: { borderWidth: 1, borderRadius: 12, padding: 14, marginBottom: 10 },
  topic: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  postTitle: { fontSize: 16, fontWeight: '700', marginBottom: 4 },
  postBody: { fontSize: 14 },
  empty: { borderWidth: 1, borderStyle: 'dashed', borderRadius: 14, padding: 28, alignItems: 'center' },
  emptyText: { textAlign: 'center', fontSize: 14, lineHeight: 20 },
});
