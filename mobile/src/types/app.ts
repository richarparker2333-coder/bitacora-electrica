export type TabKey = 'home' | 'dia' | 'ej' | 'calc' | 'not' | 'dat' | 'reel' | 'cuenta';

export type PostKind = 'idea' | 'research' | 'photo' | 'reel';

export interface Measurement {
  id: string;
  ts: string;
  day: string;
  tipo: string;
  valor: string;
  unidad: string;
  equipo: string;
  nota: string;
}

export interface MeasurementPreset {
  tipo: string;
  valor: string;
  unidad: string;
  equipo: string;
  nota: string;
}

export interface CommunityPost {
  id: string;
  kind: PostKind;
  title: string | null;
  body: string | null;
  topic: string | null;
  source_ref: string | null;
  media_url: string | null;
  likes_count: number;
  comments_count: number;
  created_at: string;
}

export interface Fact {
  id: string;
  titulo: string;
  texto: string;
  tema: string | null;
  origen: string | null;
}

export interface NewsItem {
  id: string;
  title: string;
  source: string | null;
  url: string;
  category: string | null;
  region: string | null;
  published_at: string | null;
  fetched_at: string;
}
