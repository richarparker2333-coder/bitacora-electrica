-- Reversa de la migración 007 (Normativa eléctrica). Borra SOLO las tablas y funciones de este módulo.
-- No toca Registros, Calculadora, Noticias, Datos ni Reels. Las extensiones pg_trgm y unaccent se dejan instaladas.
drop function if exists public.search_standards(text, text, uuid, uuid, uuid, text, text);
drop table if exists public.standard_search_logs, public.standard_article_relations, public.standard_article_tags,
  public.standard_updates, public.standard_licenses, public.standard_sources, public.standard_explanations,
  public.standard_sections, public.standard_articles, public.standard_categories, public.standard_editions,
  public.standards, public.standards_organizations, public.app_admins cascade;
drop function if exists public.can_view_licensed(uuid);
drop function if exists public.is_standards_admin();
drop function if exists public.std_touch_updated_at();
drop function if exists public.immutable_unaccent(text);
