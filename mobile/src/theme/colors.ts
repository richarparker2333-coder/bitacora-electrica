export interface ThemePalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  wire: string; // color principal (turquesa en el tema oscuro)
  wireInk: string; // texto sobre el color principal
  volt: string;
  gnd: string;
  danger: string;
  // Diseño 1.5: tarjetas, vidrio y un color para cada magnitud
  card2: string;
  glass: string;
  glassLine: string;
  lil: string; // corriente
  pea: string; // resistencia
  ros: string; // potencia
  sky: string; // otras magnitudes
}

export const LIGHT_THEME: ThemePalette = {
  bg: '#eceff1',
  surface: '#ffffff',
  ink: '#16202b',
  muted: '#5d6b78',
  line: '#d5dbe0',
  wire: '#1d5fbf',
  wireInk: '#ffffff',
  volt: '#f2b705',
  gnd: '#1d8a58',
  danger: '#c23b2e',
  card2: '#f4f6f8',
  glass: 'rgba(0,0,0,0.04)',
  glassLine: 'rgba(0,0,0,0.10)',
  lil: '#8e79e0',
  pea: '#c99a52',
  ros: '#d96b6b',
  sky: '#3b8ae0',
};

// Tema oscuro con acentos turquesa (referencias de estilo del usuario).
export const DARK_THEME: ThemePalette = {
  bg: '#0d1316',
  surface: '#151e22',
  ink: '#e8f3f1',
  muted: '#8aa0a3',
  line: '#26343a',
  wire: '#2de2c6',
  wireInk: '#06231f',
  volt: '#f2b705',
  gnd: '#2de2c6',
  danger: '#f2a3a3',
  card2: '#1c282d',
  glass: 'rgba(255,255,255,0.06)',
  glassLine: 'rgba(255,255,255,0.13)',
  lil: '#b9a6f5',
  pea: '#efcfa6',
  ros: '#f2a3a3',
  sky: '#8ec5ff',
};
