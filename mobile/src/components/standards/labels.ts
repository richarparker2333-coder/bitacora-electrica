import type { ThemePalette } from '../../theme/colors';
import type { ContentType, RightsStatus, VerificationStatus } from '../../types/standards';

export interface Badge {
  text: string;
  color: (t: ThemePalette) => string;
}

// Qué tipo de contenido es (para que nunca se confunda una explicación con texto oficial)
export function contentBadge(content: ContentType, rights: RightsStatus, hasExplanation: boolean): Badge {
  if (rights === 'licensed') return { text: 'Oficial licenciado', color: (t) => t.gnd };
  if (rights === 'public_document') return { text: 'Documento oficial público', color: (t) => t.sky };
  if (hasExplanation) return { text: 'Referencia + explicación original', color: (t) => t.lil };
  if (content === 'original_explanation') return { text: 'Explicación original', color: (t) => t.lil };
  return { text: 'Referencia externa', color: (t) => t.pea };
}

export function verificationBadge(v: VerificationStatus | undefined): Badge {
  if (v === 'verified') return { text: 'Verificado', color: (t) => t.gnd };
  if (v === 'unverifiable') return { text: 'No verificable', color: (t) => t.danger };
  return { text: 'Pendiente de verificación', color: (t) => t.volt };
}
