import React from 'react';
import { Linking, Platform, Pressable, StyleSheet, Text, View } from 'react-native';
import type { ThemePalette } from '../../theme/colors';
import type { Standard, StdArticle, StdEdition, StdExplanation, StdOrganization, StdSource } from '../../types/standards';
import { contentBadge, verificationBadge } from './labels';

interface Props {
  article: StdArticle;
  org: StdOrganization | undefined;
  standard: Standard | undefined;
  edition: StdEdition | undefined;
  explanation: StdExplanation | undefined;
  source: StdSource | undefined;
  categoryName: string | null;
  open: boolean;
  onToggle: () => void;
  theme: ThemePalette;
}

const SERIF = Platform.select({ ios: 'Georgia', default: 'serif' });

function open(url: string | null | undefined) {
  if (url) Linking.openURL(url).catch(() => {});
}

// Tarjeta de un artículo: etiqueta con organismo, norma, edición y artículo; explicación y fuente al abrirla.
export function ArticleCard({ article, org, standard, edition, explanation, source, categoryName, open: isOpen, onToggle, theme }: Props) {
  const kind = contentBadge(article.content_type, article.rights_status, !!explanation);
  const ver = verificationBadge(source?.verification_status);
  const ref = [org?.acronym, standard?.standard_code, edition ? String(edition.edition_year) : null, article.article_number]
    .filter(Boolean)
    .join(' · ');
  const kc = kind.color(theme);
  return (
    <View style={[styles.card, { backgroundColor: theme.card2, borderColor: theme.line, borderLeftColor: kc }]}>
      <Pressable onPress={onToggle} accessibilityRole="button" accessibilityLabel={`${article.article_number} ${article.title}`}>
        <Text style={[styles.ref, { color: theme.wire }]}>{ref.toUpperCase()}</Text>
        <Text style={[styles.title, { color: theme.ink, fontFamily: SERIF }]}>{article.title}</Text>
        {article.summary ? (
          <Text style={[styles.summary, { color: theme.muted }]} numberOfLines={isOpen ? undefined : 2}>
            {article.summary}
          </Text>
        ) : null}
        <View style={styles.badges}>
          <Text style={[styles.badge, { color: kc, borderColor: kc + '88', backgroundColor: kc + '1F' }]}>{kind.text}</Text>
          <Text style={[styles.badge, { color: ver.color(theme), borderColor: ver.color(theme) + '88', backgroundColor: ver.color(theme) + '1F' }]}>
            {ver.text}
          </Text>
        </View>
        <Text style={[styles.more, { color: theme.wire }]}>{isOpen ? 'Ver menos ▴' : 'Ver detalle ▾'}</Text>
      </Pressable>

      {isOpen ? (
        <View style={[styles.detail, { borderTopColor: theme.line }]}>
          {categoryName ? <Text style={[styles.meta, { color: theme.muted }]}>Categoría: {categoryName}</Text> : null}
          {explanation ? (
            <View>
              <Text style={[styles.sub, { color: theme.lil }]}>EXPLICACIÓN ORIGINAL (no es texto oficial)</Text>
              <Text style={[styles.body, { color: theme.ink }]}>{explanation.explanation}</Text>
              {explanation.practical_example ? (
                <View>
                  <Text style={[styles.sub, { color: theme.sky }]}>EJEMPLO EDUCATIVO</Text>
                  <Text style={[styles.body, { color: theme.ink }]}>{explanation.practical_example}</Text>
                </View>
              ) : null}
              {explanation.technical_notes ? (
                <View>
                  <Text style={[styles.sub, { color: theme.volt }]}>NOTAS TÉCNICAS (recomendaciones)</Text>
                  <Text style={[styles.body, { color: theme.ink }]}>{explanation.technical_notes}</Text>
                </View>
              ) : null}
            </View>
          ) : (
            <Text style={[styles.body, { color: theme.muted }]}>
              Aún no hay explicación original para este artículo. Consulta la fuente oficial.
            </Text>
          )}
          <Text style={[styles.sub, { color: theme.muted }]}>FUENTE</Text>
          <Text style={[styles.body, { color: theme.ink }]}>
            {source ? source.source_name : org?.name ?? 'Sin fuente registrada'}
            {source?.accessed_at ? ` · consultada el ${source.accessed_at}` : ''}
          </Text>
          {(source?.source_url ?? article.official_source_url) ? (
            <Pressable
              onPress={() => open(source?.source_url ?? article.official_source_url)}
              accessibilityRole="link"
              style={[styles.link, { borderColor: theme.wire, backgroundColor: theme.wire + '14' }]}
            >
              <Text style={[styles.linkText, { color: theme.wire }]}>Abrir fuente oficial ↗</Text>
            </Pressable>
          ) : null}
        </View>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  card: { borderWidth: 1, borderLeftWidth: 5, borderRadius: 20, padding: 16, marginTop: 14 },
  ref: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2 },
  title: { fontSize: 19, lineHeight: 25, fontWeight: '700', marginTop: 6 },
  summary: { fontSize: 14, lineHeight: 20, marginTop: 6 },
  badges: { flexDirection: 'row', flexWrap: 'wrap', gap: 8, marginTop: 10 },
  badge: { fontSize: 11, fontWeight: '800', borderWidth: 1, borderRadius: 12, paddingHorizontal: 9, paddingVertical: 3, overflow: 'hidden' },
  more: { fontSize: 13, fontWeight: '700', marginTop: 12 },
  detail: { borderTopWidth: 1, marginTop: 12, paddingTop: 4 },
  meta: { fontSize: 12, marginTop: 8 },
  sub: { fontSize: 11, fontWeight: '800', letterSpacing: 1.2, marginTop: 14 },
  body: { fontSize: 15, lineHeight: 22, marginTop: 4 },
  link: { alignSelf: 'flex-start', borderWidth: 1.5, borderRadius: 18, paddingHorizontal: 16, minHeight: 42, justifyContent: 'center', marginTop: 12 },
  linkText: { fontSize: 14, fontWeight: '700' },
});
