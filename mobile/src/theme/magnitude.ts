import type { ThemePalette } from './colors';

// Cada magnitud tiene su color en toda la app: V turquesa, I lila, R durazno, P rosa.
export function magnitudeColor(theme: ThemePalette, unit: string): string {
  switch (unit) {
    case 'V':
      return theme.wire;
    case 'A':
      return theme.lil;
    case 'Ω':
      return theme.pea;
    case 'W':
    case 'VA':
    case 'VAR':
    case 'HP':
      return theme.ros;
    default:
      return theme.sky;
  }
}

export function symbolColor(theme: ThemePalette, symbol: string): string {
  const c = symbol.charAt(0);
  if (c === 'V') return theme.wire;
  if (c === 'I') return theme.lil;
  if ('RZX'.includes(c)) return theme.pea;
  if ('PQS'.includes(c)) return theme.ros;
  return theme.sky;
}
