export interface ThemePalette {
  bg: string;
  surface: string;
  ink: string;
  muted: string;
  line: string;
  wire: string;
  wireInk: string;
  volt: string;
  gnd: string;
  danger: string;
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
};

export const DARK_THEME: ThemePalette = {
  bg: '#10161c',
  surface: '#1a232c',
  ink: '#e8edf1',
  muted: '#93a1ad',
  line: '#2b3742',
  wire: '#6aa3ff',
  wireInk: '#0b1220',
  volt: '#f2b705',
  gnd: '#4cc38a',
  danger: '#ff7a6b',
};
