import React, { useEffect, useState } from 'react';
import { ActivityIndicator, StyleSheet, Text, View } from 'react-native';
import { FALLBACK_FACTS } from '../data/electricalData';
import { isSupabaseConfigured, supabase } from '../lib/supabase';
import type { ThemePalette } from '../theme/colors';
import type { CommunityPost, Fact } from '../types/app';

interface Props {
  theme: ThemePalette;
}

export function FactsScreen({ theme }: Props) {
  const [facts, setFacts] = useState<Fact[]>(FALLBACK_FACTS);
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const client = supabase;
    if (!client) return;
    let cancelled = false;
    setLoading(true);

    Promise.all([
      client
        .from('facts')
        .select('id, titulo, texto, tema, origen')
        .order('created_at', { ascending: false })
        .limit(100),
      client
        .from('posts')
        .select('id, kind, title, body, topic, source_ref, media_url, likes_count, comments_count, created_at')
        .in('kind', ['idea', 'research', 'photo'])
        .order('created_at', { ascending: false })
        .limit(30),
    ])
      .then(([f, p]) => {
        if (cancelled) return;
        if (f.data && f.data.length > 0) setFacts(f.data as Fact[]);
        setPosts((p.data as CommunityPost[] | null) ?? []);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <View>
      <Text style={[styles.heading, { color: theme.ink }]}>Datos y curiosidades</Text>
      <Text style={[styles.hint, { color: theme.muted }]}>
        Curiosidades de ingeniería eléctrica
        {isSupabaseConfigured ? ' y publicaciones de la comunidad.' : '. Sin conexión mostramos los datos incluidos en la app.'}
      </Text>

      {facts.map((f) => (
        <View key={f.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line, borderLeftColor: theme.volt }]}>
          {f.tema ? <Text style={[styles.tag, { color: theme.wire }]}>{f.tema}</Text> : null}
          <Text style={[styles.title, { color: theme.ink }]}>{f.titulo}</Text>
          <Text style={[styles.body, { color: theme.ink }]}>{f.texto}</Text>
          {f.origen ? <Text style={[styles.src, { color: theme.muted }]}>{f.origen}</Text> : null}
        </View>
      ))}

      {loading ? <ActivityIndicator color={theme.wire} style={styles.loader} /> : null}

      {posts.length > 0 ? (
        <View>
          <Text style={[styles.sub, { color: theme.ink }]}>De la comunidad</Text>
          {posts.map((p) => (
            <View key={p.id} style={[styles.card, { backgroundColor: theme.surface, borderColor: theme.line, borderLeftColor: theme.wire }]}>
              {p.topic ? <Text style={[styles.tag, { color: theme.wire }]}>{p.topic}</Text> : null}
              {p.title ? <Text style={[styles.title, { color: theme.ink }]}>{p.title}</Text> : null}
              {p.body ? <Text style={[styles.body, { color: theme.ink }]}>{p.body}</Text> : null}
            </View>
          ))}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  heading: { fontSize: 22, fontWeight: '700', marginBottom: 4 },
  hint: { fontSize: 14, marginBottom: 14 },
  sub: { fontSize: 18, fontWeight: '700', marginTop: 10, marginBottom: 10 },
  card: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 12, padding: 14, marginBottom: 10 },
  tag: { fontSize: 12, fontWeight: '700', marginBottom: 4 },
  title: { fontSize: 17, fontWeight: '700', marginBottom: 4 },
  body: { fontSize: 15, lineHeight: 21, marginBottom: 6 },
  src: { fontSize: 13 },
  loader: { marginVertical: 16 },
});
