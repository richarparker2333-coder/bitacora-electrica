-- Bitácora Eléctrica — Migración 003 (versión 1.6)
-- Noticias por región (nacional y municipios) y registro de consultas de la función fetch-news.
-- Ejecútala en el SQL Editor de Supabase ANTES de volver a desplegar la función. Se puede repetir.

alter table public.news_items add column if not exists region text;
create index if not exists idx_news_region on public.news_items(region);

-- Las noticias de Honduras que ya estaban guardadas son nacionales.
update public.news_items set region = 'Nacional' where category = 'Honduras' and region is null;

-- Registro de cuándo se consultó cada tema, para no abusar de la fuente.
-- Sin políticas: solo la función (con la clave de servicio) puede leer y escribir aquí.
create table if not exists public.fetch_log (
  key text primary key,
  fetched_at timestamptz not null default now()
);
alter table public.fetch_log enable row level security;
grant select, insert, update, delete on public.fetch_log to service_role;
