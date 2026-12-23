// Tipos de la biblioteca técnica de Datos (v1.7)
export type FactType = 'curiosidad' | 'ficha_tecnica';
export type ColorKey = 'wire' | 'volt' | 'lil' | 'pea' | 'ros' | 'sky';

export interface FactCategory {
  slug: string;
  nombre: string;
  descripcion: string | null;
  icono: string | null;
  orden: number;
}

// Fila de la tabla `facts` en Supabase (categoria_id y tipo existen solo tras la migración 005)
export interface RemoteFactRow {
  id: string;
  slug: string;
  titulo: string;
  texto: string;
  tema: string | null;
  origen: string | null;
  categoria_id?: string | null;
  tipo?: string | null;
}

// Fila de la tabla `fact_categories`
export interface RemoteCategoryRow {
  id: string;
  nombre: string;
  slug: string;
  descripcion: string | null;
  icono: string | null;
  orden: number;
  activo: boolean;
}

// Dato listo para mostrar (ya con categoría y tipo resueltos)
export interface LibraryFact {
  key: string; // slug: identifica el dato también para los favoritos
  id: string;
  slug: string;
  titulo: string;
  texto: string;
  tema: string | null;
  origen: string | null;
  tipo: FactType;
  categoria: string | null; // slug de la categoría
}
