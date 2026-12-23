-- Bitácora Eléctrica — Migración 007 (versión 1.9): Normativa eléctrica (NEC y otros)
-- Módulo nuevo e independiente: NO modifica Registros, Calculadora, Noticias, Datos ni Reels.
-- Se puede ejecutar más de una vez. Reversa: supabase/rollback/007_normativa_down.sql
-- Licenciamiento: aquí solo se guardan referencias, enlaces oficiales y explicaciones originales.
-- No se almacena texto protegido de NFPA, IEC ni IEEE. El contenido 'licensed' solo se muestra con una licencia activa.

create extension if not exists pg_trgm with schema extensions;
create extension if not exists unaccent with schema extensions;

-- Utilidades -----------------------------------------------------------------
create or replace function public.immutable_unaccent(text)
returns text language sql immutable parallel safe
as $$ select extensions.unaccent('extensions.unaccent'::regdictionary, $1) $$;

create or replace function public.std_touch_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- Administradores (solo ellos gestionan normas, licencias y explicaciones) ---
create table if not exists public.app_admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table public.app_admins enable row level security;
grant all on public.app_admins to service_role;

create or replace function public.is_standards_admin()
returns boolean language sql stable security definer set search_path = public
as $$ select exists (select 1 from public.app_admins where user_id = auth.uid()) $$;
revoke all on function public.is_standards_admin() from public;
grant execute on function public.is_standards_admin() to anon, authenticated, service_role;

-- Tablas ---------------------------------------------------------------------
create table if not exists public.standards_organizations (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  acronym text not null unique,
  description text,
  official_url text,
  created_at timestamptz not null default now()
);

create table if not exists public.standards (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.standards_organizations(id) on delete cascade,
  standard_code text not null,
  name text not null,
  description text,
  jurisdiction text,
  official_url text,
  created_at timestamptz not null default now(),
  unique (organization_id, standard_code)
);

create table if not exists public.standard_editions (
  id uuid primary key default gen_random_uuid(),
  standard_id uuid not null references public.standards(id) on delete cascade,
  edition_year integer not null,
  publication_date date,
  effective_date date,
  status text not null default 'published' check (status in ('draft','published','superseded','withdrawn')),
  source_url text,
  created_at timestamptz not null default now(),
  unique (standard_id, edition_year)
);

create table if not exists public.standard_categories (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.standard_editions(id) on delete cascade,
  name text not null,
  description text,
  parent_id uuid references public.standard_categories(id) on delete set null,
  sort_order integer not null default 0
);

create table if not exists public.standard_articles (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.standard_editions(id) on delete cascade,
  category_id uuid references public.standard_categories(id) on delete set null,
  article_number text not null,
  title text not null,
  summary text,
  content_type text not null default 'reference' check (content_type in ('reference','official_document','original_explanation')),
  rights_status text not null default 'reference_only' check (rights_status in ('reference_only','public_document','original_explanation','licensed')),
  official_source_url text,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_vector tsvector generated always as (
    to_tsvector('spanish'::regconfig, public.immutable_unaccent(coalesce(article_number,'') || ' ' || coalesce(title,'') || ' ' || coalesce(summary,'')))
  ) stored,
  unique (edition_id, article_number)
);
drop trigger if exists trg_std_articles_touch on public.standard_articles;
create trigger trg_std_articles_touch before update on public.standard_articles
  for each row execute function public.std_touch_updated_at();

create table if not exists public.standard_sections (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.standard_articles(id) on delete cascade,
  section_number text,
  title text not null,
  summary text,
  parent_id uuid references public.standard_sections(id) on delete set null,
  sort_order integer not null default 0
);

create table if not exists public.standard_explanations (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.standard_articles(id) on delete cascade,
  language text not null default 'es',
  explanation text not null,
  practical_example text,
  technical_notes text,
  reviewed boolean not null default false,
  published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  search_vector tsvector generated always as (
    to_tsvector('spanish'::regconfig, public.immutable_unaccent(coalesce(explanation,'') || ' ' || coalesce(practical_example,'') || ' ' || coalesce(technical_notes,'')))
  ) stored,
  unique (article_id, language)
);
drop trigger if exists trg_std_expl_touch on public.standard_explanations;
create trigger trg_std_expl_touch before update on public.standard_explanations
  for each row execute function public.std_touch_updated_at();

create table if not exists public.standard_sources (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.standard_articles(id) on delete cascade,
  source_name text not null,
  source_url text,
  source_type text not null default 'official_reference' check (source_type in ('official_reference','official_document','secondary','other')),
  accessed_at date,
  verification_status text not null default 'pending_verification' check (verification_status in ('verified','pending_verification','unverifiable'))
);

create table if not exists public.standard_licenses (
  id uuid primary key default gen_random_uuid(),
  organization_id uuid not null references public.standards_organizations(id) on delete cascade,
  standard_id uuid references public.standards(id) on delete cascade,
  license_type text not null,
  license_status text not null default 'none' check (license_status in ('none','pending','active','expired')),
  allowed_uses text,
  restrictions text,
  valid_from date,
  valid_until date,
  documentation_url text
);

create table if not exists public.standard_updates (
  id uuid primary key default gen_random_uuid(),
  edition_id uuid not null references public.standard_editions(id) on delete cascade,
  update_type text not null,
  description text,
  source_url text,
  published_at date,
  created_at timestamptz not null default now()
);

create table if not exists public.standard_search_logs (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  search_query text,
  filters jsonb,
  created_at timestamptz not null default now()
);

-- Tablas intermedias (palabras clave y especialidad; relación entre artículos de distintas ediciones)
create table if not exists public.standard_article_tags (
  article_id uuid not null references public.standard_articles(id) on delete cascade,
  tag text not null,
  tag_type text not null default 'keyword' check (tag_type in ('keyword','specialty')),
  primary key (article_id, tag, tag_type)
);

create table if not exists public.standard_article_relations (
  id uuid primary key default gen_random_uuid(),
  article_id uuid not null references public.standard_articles(id) on delete cascade,
  related_article_id uuid not null references public.standard_articles(id) on delete cascade,
  relation_type text not null default 'related' check (relation_type in ('same_topic','renumbered','supersedes','related')),
  note text,
  check (article_id <> related_article_id),
  unique (article_id, related_article_id, relation_type)
);

-- Índices --------------------------------------------------------------------
create index if not exists idx_std_standards_org on public.standards (organization_id);
create index if not exists idx_std_editions_std on public.standard_editions (standard_id);
create index if not exists idx_std_cats_edition on public.standard_categories (edition_id);
create index if not exists idx_std_articles_edition on public.standard_articles (edition_id);
create index if not exists idx_std_articles_cat on public.standard_articles (category_id);
create index if not exists idx_std_articles_fts on public.standard_articles using gin (search_vector);
create index if not exists idx_std_articles_title_trgm on public.standard_articles using gin (title extensions.gin_trgm_ops);
create index if not exists idx_std_expl_fts on public.standard_explanations using gin (search_vector);
create index if not exists idx_std_expl_article on public.standard_explanations (article_id);
create index if not exists idx_std_sources_article on public.standard_sources (article_id);
create index if not exists idx_std_tags_tag on public.standard_article_tags (tag);
create index if not exists idx_std_logs_user on public.standard_search_logs (user_id, created_at desc);

-- Licencias: el contenido 'licensed' solo se muestra a usuarios con sesión y con una licencia activa vigente
create or replace function public.can_view_licensed(p_standard uuid)
returns boolean language sql stable security definer set search_path = public
as $$
  select auth.uid() is not null and exists (
    select 1 from public.standard_licenses l
    where l.standard_id = p_standard and l.license_status = 'active'
      and (l.valid_from is null or l.valid_from <= current_date)
      and (l.valid_until is null or l.valid_until >= current_date))
$$;
revoke all on function public.can_view_licensed(uuid) from public;
grant execute on function public.can_view_licensed(uuid) to anon, authenticated, service_role;

-- Seguridad (RLS) y permisos ---------------------------------------------------
alter table public.standards_organizations enable row level security;
alter table public.standards enable row level security;
alter table public.standard_editions enable row level security;
alter table public.standard_categories enable row level security;
alter table public.standard_articles enable row level security;
alter table public.standard_sections enable row level security;
alter table public.standard_explanations enable row level security;
alter table public.standard_sources enable row level security;
alter table public.standard_licenses enable row level security;
alter table public.standard_updates enable row level security;
alter table public.standard_article_tags enable row level security;
alter table public.standard_article_relations enable row level security;
alter table public.standard_search_logs enable row level security;

-- Lectura pública del catálogo (sin licencias ni contenido sin publicar)
drop policy if exists "Public read standards_organizations" on public.standards_organizations;
create policy "Public read standards_organizations" on public.standards_organizations for select using (true);
drop policy if exists "Public read standards" on public.standards;
create policy "Public read standards" on public.standards for select using (true);
drop policy if exists "Public read standard_editions" on public.standard_editions;
create policy "Public read standard_editions" on public.standard_editions for select using (true);
drop policy if exists "Public read standard_categories" on public.standard_categories;
create policy "Public read standard_categories" on public.standard_categories for select using (true);
drop policy if exists "Public read standard_updates" on public.standard_updates;
create policy "Public read standard_updates" on public.standard_updates for select using (true);
drop policy if exists "Public read articles" on public.standard_articles;
create policy "Public read articles" on public.standard_articles for select using (
  published and (rights_status <> 'licensed'
    or public.can_view_licensed((select e.standard_id from public.standard_editions e where e.id = edition_id))));
drop policy if exists "Public read standard_sections" on public.standard_sections;
create policy "Public read standard_sections" on public.standard_sections for select using (exists (select 1 from public.standard_articles a where a.id = article_id));
drop policy if exists "Public read standard_sources" on public.standard_sources;
create policy "Public read standard_sources" on public.standard_sources for select using (exists (select 1 from public.standard_articles a where a.id = article_id));
drop policy if exists "Public read standard_article_tags" on public.standard_article_tags;
create policy "Public read standard_article_tags" on public.standard_article_tags for select using (exists (select 1 from public.standard_articles a where a.id = article_id));
drop policy if exists "Public read standard_article_relations" on public.standard_article_relations;
create policy "Public read standard_article_relations" on public.standard_article_relations for select using (
  exists (select 1 from public.standard_articles a where a.id = article_id)
  and exists (select 1 from public.standard_articles b where b.id = related_article_id));
drop policy if exists "Public read explanations" on public.standard_explanations;
create policy "Public read explanations" on public.standard_explanations for select using (
  published and reviewed and exists (select 1 from public.standard_articles a where a.id = article_id));

-- Solo los administradores escriben; las licencias no son visibles para el público
drop policy if exists "Admins manage standards_organizations" on public.standards_organizations;
create policy "Admins manage standards_organizations" on public.standards_organizations for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standards" on public.standards;
create policy "Admins manage standards" on public.standards for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_editions" on public.standard_editions;
create policy "Admins manage standard_editions" on public.standard_editions for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_categories" on public.standard_categories;
create policy "Admins manage standard_categories" on public.standard_categories for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_articles" on public.standard_articles;
create policy "Admins manage standard_articles" on public.standard_articles for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_sections" on public.standard_sections;
create policy "Admins manage standard_sections" on public.standard_sections for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_explanations" on public.standard_explanations;
create policy "Admins manage standard_explanations" on public.standard_explanations for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_sources" on public.standard_sources;
create policy "Admins manage standard_sources" on public.standard_sources for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_licenses" on public.standard_licenses;
create policy "Admins manage standard_licenses" on public.standard_licenses for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_updates" on public.standard_updates;
create policy "Admins manage standard_updates" on public.standard_updates for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_article_tags" on public.standard_article_tags;
create policy "Admins manage standard_article_tags" on public.standard_article_tags for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());
drop policy if exists "Admins manage standard_article_relations" on public.standard_article_relations;
create policy "Admins manage standard_article_relations" on public.standard_article_relations for all to authenticated using (public.is_standards_admin()) with check (public.is_standards_admin());

-- Registro de búsquedas: cada usuario escribe y lee solo los suyos (sin IP ni datos extra)
drop policy if exists "Users insert own search logs" on public.standard_search_logs;
create policy "Users insert own search logs" on public.standard_search_logs for insert to authenticated with check (auth.uid() = user_id);
drop policy if exists "Users read own search logs" on public.standard_search_logs;
create policy "Users read own search logs" on public.standard_search_logs for select to authenticated using (auth.uid() = user_id);
drop policy if exists "Users delete own search logs" on public.standard_search_logs;
create policy "Users delete own search logs" on public.standard_search_logs for delete to authenticated using (auth.uid() = user_id);

grant select on public.standards_organizations, public.standards, public.standard_editions, public.standard_categories, public.standard_articles, public.standard_sections, public.standard_explanations, public.standard_sources, public.standard_updates, public.standard_article_tags, public.standard_article_relations to anon, authenticated;
grant select, insert, update, delete on public.standards_organizations, public.standards, public.standard_editions, public.standard_categories, public.standard_articles, public.standard_sections, public.standard_explanations, public.standard_sources, public.standard_licenses, public.standard_updates, public.standard_article_tags, public.standard_article_relations to authenticated;
grant select, insert, delete on public.standard_search_logs to authenticated;
grant all on public.standards_organizations, public.standards, public.standard_editions, public.standard_categories, public.standard_articles, public.standard_sections, public.standard_explanations, public.standard_sources, public.standard_licenses, public.standard_updates, public.standard_article_tags, public.standard_article_relations, public.standard_search_logs to service_role;
grant usage on schema public to service_role;

-- Búsqueda: texto completo en español (sin acentos) + coincidencias parciales por similitud (pg_trgm) ---
-- Devuelve los artículos visibles para el usuario (la RLS aplica). Filtros combinables y opcionales.
create or replace function public.search_standards(
  p_query text default null,
  p_organization text default null,   -- siglas: NFPA, IEC, IEEE, HN
  p_standard uuid default null,
  p_edition uuid default null,
  p_category uuid default null,
  p_content_type text default null,
  p_tag text default null
)
returns table (article_id uuid, rank real)
language sql stable
set search_path = public, extensions
as $$
  with q as (select nullif(btrim(public.immutable_unaccent(coalesce(p_query, ''))), '') as txt)
  select a.id,
    (case when (select txt from q) is null then 0 else greatest(
        coalesce(ts_rank(a.search_vector, websearch_to_tsquery('spanish'::regconfig, (select txt from q))), 0),
        coalesce((select max(ts_rank(x.search_vector, websearch_to_tsquery('spanish'::regconfig, (select txt from q))))
                  from public.standard_explanations x where x.article_id = a.id), 0),
        similarity(public.immutable_unaccent(a.title), (select txt from q))
      ) end)::real as rank
  from public.standard_articles a
  join public.standard_editions e on e.id = a.edition_id
  join public.standards s on s.id = e.standard_id
  join public.standards_organizations o on o.id = s.organization_id
  where (p_organization is null or o.acronym = upper(p_organization))
    and (p_standard is null or s.id = p_standard)
    and (p_edition is null or e.id = p_edition)
    and (p_category is null or a.category_id = p_category)
    and (p_content_type is null or a.content_type = p_content_type)
    and (p_tag is null or exists (select 1 from public.standard_article_tags t
                                  where t.article_id = a.id and lower(public.immutable_unaccent(t.tag)) = lower(public.immutable_unaccent(p_tag))))
    and ((select txt from q) is null
      or a.search_vector @@ websearch_to_tsquery('spanish'::regconfig, (select txt from q))
      or exists (select 1 from public.standard_explanations x
                 where x.article_id = a.id and x.search_vector @@ websearch_to_tsquery('spanish'::regconfig, (select txt from q)))
      or strpos(lower(public.immutable_unaccent(a.title)), lower((select txt from q))) > 0
      or starts_with(lower(a.article_number), lower((select txt from q)))
      or similarity(public.immutable_unaccent(a.title), (select txt from q)) > 0.3
      or exists (select 1 from public.standard_article_tags t
                 where t.article_id = a.id and strpos(lower(public.immutable_unaccent(t.tag)), lower((select txt from q))) > 0))
  order by 2 desc, a.article_number
$$;
grant execute on function public.search_standards(text, text, uuid, uuid, uuid, text, text) to anon, authenticated, service_role;

-- Datos de partida (referencias verificadas y explicaciones originales) ------------------------------
insert into public.standards_organizations (id, name, acronym, description, official_url) values
('e8eb2f75-756d-51f7-855f-bb6883d1e483', 'National Fire Protection Association', 'NFPA', 'Organización estadounidense que publica códigos y normas de seguridad contra incendios y eléctrica, entre ellos el NFPA 70 (NEC).', 'https://www.nfpa.org'),
('5bd2be10-7958-53be-b1fc-41095aaa1c4e', 'International Electrotechnical Commission', 'IEC', 'Organización internacional que publica normas de electrotecnia y electrónica.', 'https://www.iec.ch'),
('7c22223b-e546-5e2b-8940-34a68a70496d', 'Institute of Electrical and Electronics Engineers', 'IEEE', 'Asociación profesional que publica normas y guías de ingeniería eléctrica y electrónica.', 'https://www.ieee.org'),
('464e4e1b-71a7-5bed-a433-a3d3cd9dd00b', 'Documentos oficiales de Honduras', 'HN', 'Leyes, reglamentos y normas técnicas del sector eléctrico de Honduras (por ejemplo, de la CREE y la ENEE).', null)
on conflict (id) do nothing;

insert into public.standards (id, organization_id, standard_code, name, description, jurisdiction, official_url) values
('b7a1e734-a9d6-5596-96f3-386de94086bc', 'e8eb2f75-756d-51f7-855f-bb6883d1e483', 'NFPA 70', 'NEC — Código Eléctrico Nacional (National Electrical Code)', 'Código modelo de instalaciones eléctricas de Estados Unidos, muy usado como referencia en América Latina. Su aplicación legal depende de cada jurisdicción.', 'Estados Unidos (referencia internacional)', 'https://www.nfpa.org/70'),
('bd3152d3-28cb-5797-8dfc-5daaa1046f88', '5bd2be10-7958-53be-b1fc-41095aaa1c4e', 'IEC 60364', 'Instalaciones eléctricas de baja tensión (serie)', 'Serie de normas internacionales sobre diseño, verificación y protección de instalaciones eléctricas de baja tensión.', 'Internacional', 'https://www.iec.ch'),
('d2b7cefa-03d6-5f77-9898-6fb27c7924bc', '5bd2be10-7958-53be-b1fc-41095aaa1c4e', 'IEC 60947', 'Aparamenta de baja tensión (serie)', 'Serie de normas sobre interruptores, contactores, arrancadores y otros equipos de maniobra y protección de baja tensión.', 'Internacional', 'https://www.iec.ch'),
('abc0d899-ac25-50bc-ad5e-acd1d7a4ff2c', '5bd2be10-7958-53be-b1fc-41095aaa1c4e', 'IEC 60034', 'Máquinas eléctricas rotativas (serie)', 'Serie de normas sobre motores y generadores: características, rendimiento, ensayos y clasificación.', 'Internacional', 'https://www.iec.ch'),
('663908e5-ffc9-5234-8b9f-9abbf68b36ed', '7c22223b-e546-5e2b-8940-34a68a70496d', 'IEEE 80', 'Guía para la seguridad en la puesta a tierra de subestaciones de CA', 'Guía sobre el diseño de sistemas de puesta a tierra de subestaciones y la seguridad frente a tensiones de paso y de contacto.', 'Internacional', 'https://www.ieee.org'),
('4d9aae77-9c69-5366-b0b1-3e62fcf20997', '7c22223b-e546-5e2b-8940-34a68a70496d', 'IEEE 519', 'Control de armónicos en sistemas eléctricos de potencia', 'Práctica recomendada con límites y criterios para controlar la distorsión armónica en la red.', 'Internacional', 'https://www.ieee.org'),
('fac35fbc-9a65-5c7a-893b-c6474bc6c713', '7c22223b-e546-5e2b-8940-34a68a70496d', 'IEEE 1584', 'Guía para el cálculo de riesgos de arco eléctrico', 'Guía para calcular la energía incidente y las distancias de seguridad por arco eléctrico.', 'Internacional', 'https://www.ieee.org'),
('b026b645-0616-50d4-ab26-796ad80a2297', '464e4e1b-71a7-5bed-a433-a3d3cd9dd00b', 'LGIE', 'Ley General de la Industria Eléctrica', 'Regula la generación, transmisión, distribución y comercialización de electricidad en Honduras y crea la CREE como ente regulador.', 'Honduras', 'https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf'),
('e2b24969-a092-5d06-80db-878e2ff64f4d', '464e4e1b-71a7-5bed-a433-a3d3cd9dd00b', 'Decreto 48-1957', 'Ley Constitutiva de la Empresa Nacional de Energía Eléctrica', 'Crea la ENEE como organismo autónomo de servicio público y regula su objeto, atribuciones y patrimonio.', 'Honduras', 'https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF'),
('7e2f4404-5d82-5e67-9089-a30ac667c961', '464e4e1b-71a7-5bed-a433-a3d3cd9dd00b', 'CREE-25-2022', 'Norma Técnica de Usuarios Autoproductores Residenciales y Comerciales', 'Procedimientos y requisitos para conectar y operar generación renovable dentro de instalaciones de usuarios, con inyección de excedentes a la red de distribución.', 'Honduras', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf'),
('d2b92f9e-b808-5fac-9441-7f06a0e1191c', '464e4e1b-71a7-5bed-a433-a3d3cd9dd00b', 'CREE-64-2023', 'Modificaciones al Reglamento de la LGIE y Norma Técnica de Acceso, Conexión y Uso de la Red de Transmisión', 'Modifica los artículos 29 y 51 del Reglamento de la LGIE y aprueba la norma técnica de acceso, conexión y uso de la red de transmisión.', 'Honduras', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf')
on conflict (id) do nothing;

insert into public.standard_editions (id, standard_id, edition_year, publication_date, effective_date, status, source_url) values
('fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'b7a1e734-a9d6-5596-96f3-386de94086bc', 2026, null, null, 'published', 'https://www.nfpa.org/70'),
('c336174e-ef7a-5c96-832b-4cd6b6e33c83', 'b026b645-0616-50d4-ab26-796ad80a2297', 2014, '2014-05-20', null, 'published', 'https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf'),
('7e238467-ba95-57ff-ba92-6fbd1c47e0e3', 'e2b24969-a092-5d06-80db-878e2ff64f4d', 1957, '1957-02-27', null, 'published', 'https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF'),
('3d812faf-9183-502e-a44f-35ae0d0a0afb', '7e2f4404-5d82-5e67-9089-a30ac667c961', 2022, '2022-08-31', null, 'published', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf'),
('4353a6f3-3976-5403-9127-6fe35fc4c9d4', 'd2b92f9e-b808-5fac-9441-7f06a0e1191c', 2023, '2023-08-25', null, 'published', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf')
on conflict (id) do nothing;

insert into public.standard_categories (id, edition_id, name, description, sort_order) values
('424b63dc-4c58-5271-af4c-cc5835566ca0', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'Capítulo 1 — General', 'Artículos 90 a 110: alcance, definiciones y requisitos generales.', 1),
('0c37b628-5609-50c5-ae51-e4c9dbae2a9a', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'Capítulo 2 — Alambrado y protección', 'Circuitos, alimentadores, acometidas, sobrecorriente y puesta a tierra.', 2),
('e72b56dc-d987-5092-aaca-a3b0aa8e49e7', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'Capítulo 3 — Métodos de alambrado y materiales', 'Métodos de alambrado, conductores y cajas.', 3),
('ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'Capítulo 4 — Equipos de uso general', 'Interruptores, tomacorrientes, tableros, motores y transformadores.', 4),
('c2bd2fb8-69ae-5647-b7ea-78ee71f97424', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'Capítulo 6 — Equipos especiales', 'Vehículos eléctricos y sistemas solares fotovoltaicos.', 6),
('0280aea5-363b-58cc-aded-97a57cbbc230', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'Capítulo 7 — Condiciones especiales', 'Fuentes de energía interconectadas.', 7),
('5eb18488-e1ec-5d82-97d8-399df1063dad', 'c336174e-ef7a-5c96-832b-4cd6b6e33c83', 'Ley', 'Ley del sector eléctrico.', 1),
('6ec1fe16-8093-561c-a720-80c9897b06fb', '7e238467-ba95-57ff-ba92-6fbd1c47e0e3', 'Ley', 'Ley constitutiva de la ENEE.', 1),
('c17902d0-183f-5adf-ba87-9fcbc39d66b6', '3d812faf-9183-502e-a44f-35ae0d0a0afb', 'Norma técnica', 'Norma técnica de la CREE.', 1),
('77144edb-dc1b-5057-adf6-dd68a5aac9f3', '4353a6f3-3976-5403-9127-6fe35fc4c9d4', 'Acuerdo', 'Acuerdo de la CREE.', 1)
on conflict (id) do nothing;

insert into public.standard_articles (id, edition_id, category_id, article_number, title, summary, content_type, rights_status, official_source_url) values
('cd933008-465e-5ccb-aaab-a791e1094209', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '424b63dc-4c58-5271-af4c-cc5835566ca0', '90', 'Introducción', 'Propósito, alcance y organización del código. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('7f548f5f-24c4-5160-83be-2501f4ee0e9b', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '424b63dc-4c58-5271-af4c-cc5835566ca0', '100', 'Definiciones', 'Definiciones de términos usados en el código, como carga continua, puesta a tierra o equipo aprobado. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('78d01f97-7462-5291-938a-3b5a96d5df21', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '424b63dc-4c58-5271-af4c-cc5835566ca0', '110', 'Requisitos para instalaciones eléctricas', 'Requisitos generales de instalación: aprobación de equipos, espacios de trabajo, capacidad frente a cortocircuito. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('d445cbed-5ab6-5234-a6de-367dd5cd8e0e', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '0c37b628-5609-50c5-ae51-e4c9dbae2a9a', '210', 'Circuitos ramales', 'Requisitos de los circuitos ramales: protección, tomacorrientes, cargas y conductores. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('ad7955b8-5d59-5667-a1fc-49306f8b5d9f', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '0c37b628-5609-50c5-ae51-e4c9dbae2a9a', '215', 'Alimentadores', 'Requisitos para alimentadores entre el equipo de servicio y los circuitos ramales. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('a6a16b2e-937f-51ef-be96-da01ff8d8506', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '0c37b628-5609-50c5-ae51-e4c9dbae2a9a', '220', 'Cálculo de circuitos ramales, alimentadores y acometidas', 'Métodos de cálculo de cargas para dimensionar conductores y protecciones. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('f1de6eca-b4c6-5b57-bc85-d73a29697550', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '0c37b628-5609-50c5-ae51-e4c9dbae2a9a', '230', 'Acometidas', 'Requisitos de las acometidas: conductores y equipo que conectan la red de la empresa distribuidora con la instalación. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('2cc33870-8b00-565d-860c-36e34d489e34', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '0c37b628-5609-50c5-ae51-e4c9dbae2a9a', '240', 'Protección contra sobrecorriente', 'Selección y uso de dispositivos de protección contra sobrecarga, cortocircuito y falla a tierra. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '0c37b628-5609-50c5-ae51-e4c9dbae2a9a', '250', 'Puesta a tierra y conexión equipotencial', 'Puesta a tierra del sistema y de los equipos, y conexión equipotencial. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('879c383b-bbbc-50d1-ba98-f91266442066', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'e72b56dc-d987-5092-aaca-a3b0aa8e49e7', '300', 'Requisitos generales para métodos de alambrado y materiales', 'Requisitos comunes a los métodos de alambrado: protección de conductores, canalizaciones, empalmes. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('679b1889-1028-57c1-b023-39e3cdbe0e10', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'e72b56dc-d987-5092-aaca-a3b0aa8e49e7', '310', 'Conductores para alambrado general', 'Tipos de conductores, aislamientos y capacidad de conducción de corriente (ampacidad). (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('b562fa02-2f83-541a-8155-44a60fb98008', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'e72b56dc-d987-5092-aaca-a3b0aa8e49e7', '314', 'Cajas de salida, de dispositivos, de paso y de empalme; cajas de conexión y accesorios', 'Requisitos para cajas y accesorios donde se hacen conexiones. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('495a0593-86ea-55ac-9481-d7db2abfeb85', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b', '404', 'Interruptores', 'Requisitos para la instalación y las características de interruptores. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b', '406', 'Tomacorrientes, conectores de cordón y clavijas', 'Requisitos para tomacorrientes y clavijas. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('dc6e0aec-15e1-5e90-9b98-b8f567f40762', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b', '408', 'Tableros de distribución, cuadros de maniobra y tableros de circuitos', 'Requisitos de construcción e instalación de tableros eléctricos. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b', '430', 'Motores, circuitos de motores y controladores', 'Requisitos para circuitos de motores: conductores, protección, desconexión y control. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('3946d09e-f746-55a0-ab3d-8f170962cf26', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'ae37bd2d-5ff6-5831-9c9d-0ed2abc9db6b', '450', 'Transformadores y bóvedas de transformadores', 'Requisitos de instalación y protección de transformadores. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('ea2fe307-4320-513d-871c-4d9feef3c20d', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'c2bd2fb8-69ae-5647-b7ea-78ee71f97424', '625', 'Sistemas de transferencia de energía para vehículos eléctricos', 'Requisitos para equipos de carga de vehículos eléctricos. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('d9388800-793e-5aab-9e2b-c15ae45c71de', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', 'c2bd2fb8-69ae-5647-b7ea-78ee71f97424', '690', 'Sistemas solares fotovoltaicos', 'Requisitos para sistemas fotovoltaicos: circuitos, desconexión, protección y apagado rápido. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('6519e329-eb41-5197-b284-2c89a702419c', 'fcd57e8c-5303-51f4-87a1-24cccbd0494b', '0280aea5-363b-58cc-aded-97a57cbbc230', '705', 'Fuentes de producción de energía interconectadas', 'Requisitos cuando una fuente de energía, como una planta solar, opera en paralelo con la red. (Título traducido libremente; no es texto oficial.)', 'reference', 'reference_only', 'https://www.nfpa.org/70'),
('48fa5286-12a2-52b4-8a26-fee99339d376', 'c336174e-ef7a-5c96-832b-4cd6b6e33c83', '5eb18488-e1ec-5d82-97d8-399df1063dad', 'Ley', 'Ley General de la Industria Eléctrica', 'Regula la generación, transmisión, distribución y comercialización de electricidad, la importación y exportación de energía y la operación del sistema eléctrico nacional. Crea la CREE. Publicada en La Gaceta No. 33,431 (20 de mayo de 2014). Confirmar vigencia y reformas.', 'official_document', 'public_document', 'https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf'),
('f9f49d4b-edb9-5871-8e6e-560dd16d2b03', '7e238467-ba95-57ff-ba92-6fbd1c47e0e3', '6ec1fe16-8093-561c-a720-80c9897b06fb', 'Decreto 48', 'Ley Constitutiva de la Empresa Nacional de Energía Eléctrica', 'Crea la ENEE como organismo autónomo de servicio público y regula su objeto, atribuciones, patrimonio, junta directiva, gerencia y servidumbres. Decreto 48 de 1957, La Gaceta No. 16,125. Confirmar vigencia y reformas.', 'official_document', 'public_document', 'https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF'),
('39be6109-71fb-51b2-bc3c-41e6050e5f17', '3d812faf-9183-502e-a44f-35ae0d0a0afb', 'c17902d0-183f-5adf-ba87-9fcbc39d66b6', 'CREE 25-2022', 'Norma Técnica de Usuarios Autoproductores Residenciales y Comerciales', 'Procedimientos, requisitos y responsabilidades para conectar y operar generación con recursos renovables dentro de las instalaciones de usuarios residenciales o comerciales, y para inyectar excedentes a la red de distribución con crédito en la factura. Emitida el 6 de mayo de 2022; La Gaceta No. 36,016 (31 de agosto de 2022). Confirmar vigencia y reformas.', 'official_document', 'public_document', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf'),
('a57e855c-a3da-5a3b-8c55-d99b1abc0164', '4353a6f3-3976-5403-9127-6fe35fc4c9d4', '77144edb-dc1b-5057-adf6-dd68a5aac9f3', 'CREE 64-2023', 'Modificaciones al Reglamento de la LGIE y Norma Técnica de Acceso, Conexión y Uso de la Red de Transmisión', 'Modifica los artículos 29 y 51 del Reglamento de la Ley General de la Industria Eléctrica y aprueba la norma técnica que define cómo solicitar acceso, obtener propuestas de conexión y uso, y completar las pruebas de entrada en operación en la red de transmisión. Resolución del 13 de julio de 2023; La Gaceta No. 36,317 (25 de agosto de 2023). Confirmar vigencia y reformas.', 'official_document', 'public_document', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf')
on conflict (id) do nothing;

insert into public.standard_explanations (id, article_id, language, explanation, practical_example, technical_notes, reviewed, published) values
('19a13959-6211-5f5d-89d7-44bf90af2291', '78d01f97-7462-5291-938a-3b5a96d5df21', 'es', 'El Artículo 110 reúne requisitos generales que se aplican a casi cualquier instalación: que el equipo sea adecuado para su uso y se instale según sus instrucciones, que haya espacio de trabajo suficiente frente a equipos que se operan o revisan, y que el equipo soporte la corriente de cortocircuito disponible en su punto de instalación.', 'Antes de instalar un tablero nuevo en un taller, comprueba que el área frente a él quede libre para trabajar y que su capacidad de interrupción sea adecuada para el cortocircuito disponible en ese punto. Ese dato lo suele dar la empresa distribuidora o un estudio de cortocircuito.', 'Las dimensiones del espacio de trabajo y otros valores dependen de la tensión y de las condiciones del equipo; consúltalos en el artículo de la edición adoptada en tu jurisdicción.', true, true),
('93052445-ce26-597e-aecb-e4966b8be92b', 'a6a16b2e-937f-51ef-be96-da01ff8d8506', 'es', 'El Artículo 220 explica cómo calcular las cargas de circuitos ramales, alimentadores y acometidas. Parte de la potencia de cada carga, aplica factores de demanda cuando la norma lo permite y trata de forma especial las cargas continuas y los motores. El resultado se usa para dimensionar conductores y protecciones.', 'En un taller con tres motores, iluminación y tomacorrientes: primero se listan las cargas con su potencia y tensión; luego se aplican las reglas del artículo (cargas continuas, motores, factores de demanda) para obtener la corriente de diseño del alimentador.', 'Una carga continua es aquella cuya corriente máxima se espera por tres horas o más (definición del Artículo 100). Los factores de demanda y porcentajes cambian según el tipo de carga y la edición; no los uses de memoria.', true, true),
('535a2df3-b3c0-58e2-9948-a6055a6dce31', '2cc33870-8b00-565d-860c-36e34d489e34', 'es', 'El Artículo 240 trata los dispositivos de protección contra sobrecorriente. Estos protegen conductores y equipos contra sobrecarga, cortocircuito y fallas a tierra. En general la protección se selecciona en función de la capacidad de conducción (ampacidad) del conductor, con reglas particulares para casos como los motores (Artículo 430). Además, el dispositivo debe poder interrumpir la corriente de falla disponible.', 'Un conductor con cierta ampacidad no debe protegerse con un interruptor que deje pasar corrientes mayores que las que el conductor soporta, salvo en los casos que la norma permite de forma expresa.', 'Los valores normalizados de protecciones y las excepciones están en el artículo; confírmalos en la edición aplicable. Esta es una explicación general y no reemplaza al texto oficial.', true, true),
('b78c4cc6-0d31-5a74-bbed-71fbf3bf815d', '05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'es', 'El Artículo 250 trata la puesta a tierra y la conexión equipotencial. Sus objetivos son limitar sobretensiones, estabilizar la tensión respecto a tierra y, sobre todo, crear un camino de baja impedancia para que las corrientes de falla hagan actuar la protección. Distingue entre puesta a tierra del sistema, puesta a tierra de equipos y conexión equipotencial.', 'Si una fase toca la carcasa metálica de un motor, el conductor de puesta a tierra del equipo debe llevar esa corriente de falla de regreso a la fuente con baja impedancia, para que el interruptor dispare en vez de dejar la carcasa energizada.', 'Tierra y neutro cumplen funciones distintas y solo se unen en los puntos que define el artículo. El calibre de los conductores de puesta a tierra se obtiene de las tablas del artículo; no se resume aquí.', true, true),
('db830ac9-04d0-5310-bacf-5b8aee8694ea', '679b1889-1028-57c1-b023-39e3cdbe0e10', 'es', 'El Artículo 310 trata los conductores para alambrado general: material, aislamiento, designación de tipos y ampacidad, es decir, la corriente que un conductor puede llevar sin superar su temperatura nominal. La ampacidad depende de la temperatura ambiente, de cuántos conductores portadores de corriente van juntos y de la temperatura nominal de las terminales.', 'Dos circuitos con el mismo calibre: el que va agrupado con muchos conductores en un mismo tubo y en un ambiente caliente necesita ajustes y por eso soporta menos corriente que el mismo calibre al aire libre.', 'Las tablas de ampacidad y los factores de corrección están en el artículo; no se reproducen aquí por derechos de autor y porque un valor equivocado es peligroso.', true, true),
('43c39c7d-563c-50eb-b8e1-b62d796ecf9d', 'dc6e0aec-15e1-5e90-9b98-b8f567f40762', 'es', 'El Artículo 408 cubre tableros de distribución, cuadros de maniobra y tableros de circuitos: cómo se construyen, cómo se instalan y cómo se protegen. Incluye reglas sobre la identificación de los circuitos y sobre la protección del propio tablero.', 'Al revisar un tablero de mantenimiento, comprueba que cada circuito esté identificado de forma legible, que las conexiones tengan el apriete indicado por el fabricante y que el tablero sea adecuado para la corriente de falla disponible.', 'Los requisitos concretos varían según el tipo de tablero y la edición. Consulta el artículo y la hoja de datos del fabricante.', true, true),
('3e297ffc-1939-5426-8046-05c0eef2e340', '8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'es', 'El Artículo 430 tiene reglas propias para motores porque el arranque demanda varias veces la corriente nominal. Separa la protección contra sobrecarga del motor, la protección del circuito ramal contra cortocircuito y falla a tierra, el medio de desconexión y el controlador. Los conductores del circuito se dimensionan con la corriente de plena carga de las tablas del artículo, mientras que la protección de sobrecarga se ajusta con la corriente de placa del motor.', 'En un motor trifásico: la corriente de placa sirve para ajustar la protección de sobrecarga; la corriente de las tablas del artículo sirve para escoger el calibre del conductor; y el dispositivo contra cortocircuito se selecciona con las reglas de la parte correspondiente del artículo.', 'Los valores de las tablas y los porcentajes de selección no se reproducen aquí. Confírmalos en la edición aplicable y en la documentación del fabricante.', true, true),
('134a1d58-3279-58ba-931a-bb8ea561bcc0', '3946d09e-f746-55a0-ab3d-8f170962cf26', 'es', 'El Artículo 450 trata la instalación de transformadores: protección contra sobrecorriente del primario y del secundario, ubicación, ventilación y accesibilidad. También incluye reglas para bóvedas de transformadores en los casos en que se requieren.', 'En un transformador seco instalado en interior: se deja espacio para ventilación y acceso para mantenimiento, y se verifica que haya protección en el primario y en el secundario según lo que indique el artículo para sus tensiones y tipo.', 'Los límites de protección dependen de las tensiones y del tipo de transformador; consúltalos en el artículo y la edición aplicable.', true, true),
('f5bb38df-89af-5784-8cb1-7dec35ed0a8b', 'd9388800-793e-5aab-9e2b-c15ae45c71de', 'es', 'El Artículo 690 cubre los sistemas solares fotovoltaicos: circuitos de los paneles, inversores y equipo asociado. Entre otros temas, la tensión máxima del sistema se calcula considerando las temperaturas más bajas esperadas, los circuitos requieren medios de desconexión y protección contra sobrecorriente, y existen reglas de apagado rápido en edificios.', 'Para una cadena de paneles en serie, la tensión de circuito abierto en el día más frío, y no la tensión nominal, define si el inversor y los conductores soportan el sistema.', 'Para conectarse a la red también aplica el Artículo 705 y la regulación local. En Honduras, revisa la Norma Técnica de Usuarios Autoproductores (CREE-25-2022) en este catálogo.', true, true),
('2de347c3-becd-5a40-87b0-453b40206548', '6519e329-eb41-5197-b284-2c89a702419c', 'es', 'El Artículo 705 aplica cuando una fuente de energía, por ejemplo una planta solar, opera en paralelo con la red. Se ocupa de los puntos de conexión, los medios de desconexión, la protección contra sobrecorriente de la fuente y del equipo, y de evitar que el sistema energice la red cuando esta está desconectada.', 'Un sistema solar con inversor conectado a la red debe dejar de inyectar energía cuando la red se pierde, para no poner en riesgo a quienes trabajan en ella.', 'La conexión legal a la red depende de la empresa distribuidora y de la regulación local. Revisa CREE-25-2022 en Honduras.', true, true)
on conflict (id) do nothing;

insert into public.standard_sources (id, article_id, source_name, source_url, source_type, accessed_at, verification_status) values
('8325c783-9dd4-5822-af5c-f103dee9fd6f', 'cd933008-465e-5ccb-aaab-a791e1094209', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('dabfa9c8-684d-53fa-bf82-b1b71f6f5e4a', '7f548f5f-24c4-5160-83be-2501f4ee0e9b', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('8d823db6-5a2b-595e-95c7-93789e52867c', '78d01f97-7462-5291-938a-3b5a96d5df21', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('b97eda54-a67b-5029-9975-0c1dfaec6754', 'd445cbed-5ab6-5234-a6de-367dd5cd8e0e', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('0164f72b-b570-50a7-a410-64306f86d056', 'ad7955b8-5d59-5667-a1fc-49306f8b5d9f', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('6831c6b1-b778-5363-abd1-31f8d61bbc95', 'a6a16b2e-937f-51ef-be96-da01ff8d8506', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('2120d7e2-7748-5bf5-8840-67ba221bd5f4', 'f1de6eca-b4c6-5b57-bc85-d73a29697550', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('2f161066-de0c-5a46-b763-6be09334aac4', '2cc33870-8b00-565d-860c-36e34d489e34', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('90ca69f2-d228-5bc5-bd9b-21eb3a9b4184', '05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('c18ff9bd-cad1-551d-85df-81786fa69c59', '879c383b-bbbc-50d1-ba98-f91266442066', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('67d5ad5d-64e9-5f3d-bd95-0b01338ac26f', '679b1889-1028-57c1-b023-39e3cdbe0e10', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('43b887ae-a099-5b3e-a31c-fd52840ae383', 'b562fa02-2f83-541a-8155-44a60fb98008', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('74be0689-aa67-5652-9949-f8e8300024ad', '495a0593-86ea-55ac-9481-d7db2abfeb85', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('6011845e-ba67-5393-934f-9365b8951202', 'c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('d98f546b-d3ca-5e8e-870f-eda148d5aa61', 'dc6e0aec-15e1-5e90-9b98-b8f567f40762', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('f05377ca-ff3f-55c7-a387-78c116f43f82', '8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('5966a45a-1405-59ee-a20d-75b20770b5a2', '3946d09e-f746-55a0-ab3d-8f170962cf26', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('92a024a8-7382-518a-b146-6e0491ed5be7', 'ea2fe307-4320-513d-871c-4d9feef3c20d', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('d0a2dccb-65db-5cec-a6e9-58fba173882b', 'd9388800-793e-5aab-9e2b-c15ae45c71de', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('b81e71fa-493e-5cdb-8de2-dfcc3dbd0b19', '6519e329-eb41-5197-b284-2c89a702419c', 'NFPA — página oficial del NFPA 70', 'https://www.nfpa.org/70', 'official_reference', null, 'pending_verification'),
('382cd597-f53e-52d9-b291-ccf445ae57fe', '48fa5286-12a2-52b4-8a26-fee99339d376', 'Copia en el repositorio ESMAP (Banco Mundial)', 'https://rise.esmap.org/data/files/library/honduras/Energy%20Efficiency/HONDURAS_%20Decree%20404-2013%20General%20Law%20of%20the%20Electric%20Industry..pdf', 'official_document', '2026-12-22', 'verified'),
('6b8210ca-cedb-50bf-95b6-f942966b1fc9', 'f9f49d4b-edb9-5871-8e6e-560dd16d2b03', 'Tribunal Superior de Cuentas (leyes)', 'https://www.tsc.gob.hn/web/leyes/LEY_CONSTITUTIVA_ENEE.PDF', 'official_document', '2026-12-22', 'verified'),
('66d8944a-0855-586e-8199-80630a6625d8', '39be6109-71fb-51b2-bc3c-41e6050e5f17', 'Tribunal Superior de Cuentas (leyes)', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-25-2022.pdf', 'official_document', '2026-12-22', 'verified'),
('5b5c616b-ad91-5852-9863-d9a64dbe765e', 'a57e855c-a3da-5a3b-8c55-d99b1abc0164', 'Tribunal Superior de Cuentas (leyes)', 'https://www.tsc.gob.hn/web/leyes/Acuerdo-CREE-64-2023.pdf', 'official_document', '2026-12-22', 'verified')
on conflict (id) do nothing;

insert into public.standard_article_tags (article_id, tag, tag_type) values
('cd933008-465e-5ccb-aaab-a791e1094209', 'alcance', 'keyword'),
('cd933008-465e-5ccb-aaab-a791e1094209', 'general', 'specialty'),
('7f548f5f-24c4-5160-83be-2501f4ee0e9b', 'definiciones', 'keyword'),
('7f548f5f-24c4-5160-83be-2501f4ee0e9b', 'general', 'specialty'),
('78d01f97-7462-5291-938a-3b5a96d5df21', 'espacio de trabajo', 'keyword'),
('78d01f97-7462-5291-938a-3b5a96d5df21', 'cortocircuito', 'keyword'),
('78d01f97-7462-5291-938a-3b5a96d5df21', 'instalaciones', 'specialty'),
('78d01f97-7462-5291-938a-3b5a96d5df21', 'seguridad', 'specialty'),
('d445cbed-5ab6-5234-a6de-367dd5cd8e0e', 'circuitos ramales', 'keyword'),
('d445cbed-5ab6-5234-a6de-367dd5cd8e0e', 'instalaciones', 'specialty'),
('ad7955b8-5d59-5667-a1fc-49306f8b5d9f', 'alimentadores', 'keyword'),
('ad7955b8-5d59-5667-a1fc-49306f8b5d9f', 'instalaciones', 'specialty'),
('a6a16b2e-937f-51ef-be96-da01ff8d8506', 'cálculo de cargas', 'keyword'),
('a6a16b2e-937f-51ef-be96-da01ff8d8506', 'factor de demanda', 'keyword'),
('a6a16b2e-937f-51ef-be96-da01ff8d8506', 'carga continua', 'keyword'),
('a6a16b2e-937f-51ef-be96-da01ff8d8506', 'cálculo', 'specialty'),
('a6a16b2e-937f-51ef-be96-da01ff8d8506', 'instalaciones', 'specialty'),
('f1de6eca-b4c6-5b57-bc85-d73a29697550', 'acometida', 'keyword'),
('f1de6eca-b4c6-5b57-bc85-d73a29697550', 'instalaciones', 'specialty'),
('2cc33870-8b00-565d-860c-36e34d489e34', 'interruptor', 'keyword'),
('2cc33870-8b00-565d-860c-36e34d489e34', 'fusible', 'keyword'),
('2cc33870-8b00-565d-860c-36e34d489e34', 'sobrecorriente', 'keyword'),
('2cc33870-8b00-565d-860c-36e34d489e34', 'protecciones', 'specialty'),
('05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'puesta a tierra', 'keyword'),
('05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'tierra', 'keyword'),
('05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'falla a tierra', 'keyword'),
('05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'protecciones', 'specialty'),
('05c08ae2-7349-5c0d-b479-dc446d7e4f56', 'seguridad', 'specialty'),
('879c383b-bbbc-50d1-ba98-f91266442066', 'canalizaciones', 'keyword'),
('879c383b-bbbc-50d1-ba98-f91266442066', 'instalaciones', 'specialty'),
('679b1889-1028-57c1-b023-39e3cdbe0e10', 'ampacidad', 'keyword'),
('679b1889-1028-57c1-b023-39e3cdbe0e10', 'calibre', 'keyword'),
('679b1889-1028-57c1-b023-39e3cdbe0e10', 'conductores', 'keyword'),
('679b1889-1028-57c1-b023-39e3cdbe0e10', 'instalaciones', 'specialty'),
('679b1889-1028-57c1-b023-39e3cdbe0e10', 'cálculo', 'specialty'),
('b562fa02-2f83-541a-8155-44a60fb98008', 'cajas', 'keyword'),
('b562fa02-2f83-541a-8155-44a60fb98008', 'instalaciones', 'specialty'),
('495a0593-86ea-55ac-9481-d7db2abfeb85', 'interruptores', 'keyword'),
('495a0593-86ea-55ac-9481-d7db2abfeb85', 'instalaciones', 'specialty'),
('c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9', 'tomacorrientes', 'keyword'),
('c4e168b2-4ad7-5453-9ecd-7e2fb9a67ed9', 'instalaciones', 'specialty'),
('dc6e0aec-15e1-5e90-9b98-b8f567f40762', 'tableros', 'keyword'),
('dc6e0aec-15e1-5e90-9b98-b8f567f40762', 'panel', 'keyword'),
('dc6e0aec-15e1-5e90-9b98-b8f567f40762', 'instalaciones', 'specialty'),
('dc6e0aec-15e1-5e90-9b98-b8f567f40762', 'protecciones', 'specialty'),
('8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'motores', 'keyword'),
('8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'sobrecarga', 'keyword'),
('8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'arranque', 'keyword'),
('8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'motores', 'specialty'),
('8394bfbd-e5a3-5c2b-87ee-2f443acb7e5a', 'protecciones', 'specialty'),
('3946d09e-f746-55a0-ab3d-8f170962cf26', 'transformadores', 'keyword'),
('3946d09e-f746-55a0-ab3d-8f170962cf26', 'transformadores', 'specialty'),
('3946d09e-f746-55a0-ab3d-8f170962cf26', 'protecciones', 'specialty'),
('ea2fe307-4320-513d-871c-4d9feef3c20d', 'vehículos eléctricos', 'keyword'),
('ea2fe307-4320-513d-871c-4d9feef3c20d', 'carga', 'keyword'),
('ea2fe307-4320-513d-871c-4d9feef3c20d', 'energías renovables', 'specialty'),
('d9388800-793e-5aab-9e2b-c15ae45c71de', 'solar', 'keyword'),
('d9388800-793e-5aab-9e2b-c15ae45c71de', 'fotovoltaico', 'keyword'),
('d9388800-793e-5aab-9e2b-c15ae45c71de', 'inversor', 'keyword'),
('d9388800-793e-5aab-9e2b-c15ae45c71de', 'energías renovables', 'specialty'),
('6519e329-eb41-5197-b284-2c89a702419c', 'interconexión', 'keyword'),
('6519e329-eb41-5197-b284-2c89a702419c', 'autoproductor', 'keyword'),
('6519e329-eb41-5197-b284-2c89a702419c', 'generación distribuida', 'keyword'),
('6519e329-eb41-5197-b284-2c89a702419c', 'energías renovables', 'specialty'),
('48fa5286-12a2-52b4-8a26-fee99339d376', 'ley', 'keyword'),
('48fa5286-12a2-52b4-8a26-fee99339d376', 'CREE', 'keyword'),
('48fa5286-12a2-52b4-8a26-fee99339d376', 'regulación', 'specialty'),
('f9f49d4b-edb9-5871-8e6e-560dd16d2b03', 'ENEE', 'keyword'),
('f9f49d4b-edb9-5871-8e6e-560dd16d2b03', 'ley', 'keyword'),
('f9f49d4b-edb9-5871-8e6e-560dd16d2b03', 'regulación', 'specialty'),
('39be6109-71fb-51b2-bc3c-41e6050e5f17', 'autoproductor', 'keyword'),
('39be6109-71fb-51b2-bc3c-41e6050e5f17', 'solar', 'keyword'),
('39be6109-71fb-51b2-bc3c-41e6050e5f17', 'inyección a la red', 'keyword'),
('39be6109-71fb-51b2-bc3c-41e6050e5f17', 'energías renovables', 'specialty'),
('39be6109-71fb-51b2-bc3c-41e6050e5f17', 'regulación', 'specialty'),
('a57e855c-a3da-5a3b-8c55-d99b1abc0164', 'transmisión', 'keyword'),
('a57e855c-a3da-5a3b-8c55-d99b1abc0164', 'conexión a la red', 'keyword'),
('a57e855c-a3da-5a3b-8c55-d99b1abc0164', 'regulación', 'specialty')
on conflict do nothing;

insert into public.standard_licenses (id, organization_id, standard_id, license_type, license_status, allowed_uses, restrictions) values
('731535bb-154d-5f1d-8a27-18dcaa45ae76', 'e8eb2f75-756d-51f7-855f-bb6883d1e483', 'b7a1e734-a9d6-5596-96f3-386de94086bc', 'none', 'none', 'Referencias bibliográficas, enlaces oficiales y explicaciones originales.', 'Sin licencia: no se almacena ni se muestra texto protegido del NEC.')
on conflict (id) do nothing;

-- Primer administrador (solo se registra si ese usuario existe en Authentication)
insert into public.app_admins (user_id)
select id from auth.users where id = 'c6d26b3c-3553-4dc8-a522-7d655bf1055f'
on conflict do nothing;
