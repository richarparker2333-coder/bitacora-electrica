import { CATEGORY_COLOR } from '../../data/factsLibrary';
import type { ThemePalette } from '../../theme/colors';

// Color de una categoría según el tema actual (gris azulado si no tiene).
export function categoryColor(theme: ThemePalette, slug: string | null): string {
  if (!slug) return theme.muted;
  const key = CATEGORY_COLOR[slug];
  return key ? theme[key] : theme.sky;
}
