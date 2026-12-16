-- Bitácora Eléctrica — Esquema inicial para Supabase (Postgres + RLS + Storage)
-- Ejecuta este script en el SQL Editor de tu proyecto Supabase.

create extension if not exists "pgcrypto";

-- 1. Perfiles públicos de usuario
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  username text unique not null,
  full_name text,
  bio text,
  specialty text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- 2. Publicaciones públicas (ideas, investigaciones/datos, fotos y reels/videos)
create table if not exists public.posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references public.profiles(id) on delete cascade,
  kind text not null check (kind in ('idea', 'research', 'photo', 'reel')),
  title text,
  body text,
  topic text,
  source_ref text,
  media_url text,
  attachment_url text,
  thumbnail_url text,
  likes_count integer not null default 0,
  comments_count integer not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists idx_posts_created_at on public.posts(created_at desc);
create index if not exists idx_posts_kind on public.posts(kind, created_at desc);
create index if not exists idx_posts_author on public.posts(author_id, created_at desc);

-- 3. Me gusta
create table if not exists public.post_likes (
  post_id uuid not null references public.posts(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id, user_id)
);

-- 4. Comentarios
create table if not exists public.post_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.posts(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete cascade,
  body text not null,
  created_at timestamptz not null default now()
);

create index if not exists idx_comments_post on public.post_comments(post_id, created_at asc);

-- 5. Seguidores
create table if not exists public.follows (
  follower_id uuid not null references public.profiles(id) on delete cascade,
  following_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (follower_id, following_id),
  check (follower_id <> following_id)
);

-- 6. Bitácora personal en la nube (opcional para sincronizar mediciones entre dispositivos)
create table if not exists public.daily_measurements (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles(id) on delete cascade,
  measured_at timestamptz not null default now(),
  day_key text not null,
  tipo text not null,
  valor text not null,
  unidad text not null default '',
  equipo text not null default '',
  nota text not null default '',
  created_at timestamptz not null default now()
);

create index if not exists idx_measurements_user_day on public.daily_measurements(user_id, day_key);

-- 7. Moderación obligatoria para Apple App Store (Reportes y Bloqueos)
create table if not exists public.content_reports (
  id uuid primary key default gen_random_uuid(),
  reporter_id uuid not null references public.profiles(id) on delete cascade,
  post_id uuid references public.posts(id) on delete cascade,
  reported_user_id uuid references public.profiles(id) on delete cascade,
  reason text not null,
  details text,
  status text not null default 'open' check (status in ('open', 'reviewed', 'resolved')),
  created_at timestamptz not null default now()
);

create table if not exists public.user_blocks (
  blocker_id uuid not null references public.profiles(id) on delete cascade,
  blocked_id uuid not null references public.profiles(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (blocker_id, blocked_id),
  check (blocker_id <> blocked_id)
);

-- ============================================================================
-- Row Level Security (RLS)
-- ============================================================================
alter table public.profiles enable row level security;
alter table public.posts enable row level security;
alter table public.post_likes enable row level security;
alter table public.post_comments enable row level security;
alter table public.follows enable row level security;
alter table public.daily_measurements enable row level security;
alter table public.content_reports enable row level security;
alter table public.user_blocks enable row level security;

-- Perfiles: lectura pública, escritura solo del dueño
create policy "Public read profiles" on public.profiles for select using (true);
create policy "Users insert own profile" on public.profiles for insert with check (auth.uid() = id);
create policy "Users update own profile" on public.profiles for update using (auth.uid() = id);

-- Helper para evaluar bloqueos sin exponer la tabla user_blocks al rol anon
create or replace function public.is_user_blocked(target_author uuid)
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select case
    when auth.uid() is null then false
    else exists (
      select 1 from public.user_blocks b
      where b.blocker_id = auth.uid() and b.blocked_id = target_author
    )
  end;
$$;

-- Posts: lectura pública excluyendo usuarios bloqueados por quien consulta
create policy "Public read posts" on public.posts for select using (
  not public.is_user_blocked(author_id)
);
create policy "Authenticated users create posts" on public.posts for insert with check (auth.uid() = author_id);
create policy "Authors update own posts" on public.posts for update using (auth.uid() = author_id);
create policy "Authors delete own posts" on public.posts for delete using (auth.uid() = author_id);

-- Likes
create policy "Public read likes" on public.post_likes for select using (true);
create policy "Users manage own likes" on public.post_likes for insert with check (auth.uid() = user_id);
create policy "Users remove own likes" on public.post_likes for delete using (auth.uid() = user_id);

-- Comentarios
create policy "Public read comments" on public.post_comments for select using (true);
create policy "Authenticated users create comments" on public.post_comments for insert with check (auth.uid() = author_id);
create policy "Authors delete own comments" on public.post_comments for delete using (auth.uid() = author_id);

-- Follows
create policy "Public read follows" on public.follows for select using (true);
create policy "Users follow others" on public.follows for insert with check (auth.uid() = follower_id);
create policy "Users unfollow others" on public.follows for delete using (auth.uid() = follower_id);

-- Mediciones personales: solo el dueño
create policy "Users read own measurements" on public.daily_measurements for select using (auth.uid() = user_id);
create policy "Users insert own measurements" on public.daily_measurements for insert with check (auth.uid() = user_id);
create policy "Users update own measurements" on public.daily_measurements for update using (auth.uid() = user_id);
create policy "Users delete own measurements" on public.daily_measurements for delete using (auth.uid() = user_id);

-- Reportes y bloqueos: solo visibles/creables por quien reporta/bloquea
create policy "Users create reports" on public.content_reports for insert with check (auth.uid() = reporter_id);
create policy "Users read own reports" on public.content_reports for select using (auth.uid() = reporter_id);
create policy "Users read own blocks" on public.user_blocks for select using (auth.uid() = blocker_id);
create policy "Users create blocks" on public.user_blocks for insert with check (auth.uid() = blocker_id);
create policy "Users delete blocks" on public.user_blocks for delete using (auth.uid() = blocker_id);

-- Permisos de tabla para Data API (RLS sigue protegiendo cada fila)
grant usage on schema public to anon, authenticated;
grant select on public.profiles, public.posts, public.post_likes, public.post_comments, public.follows to anon;
grant select, insert, update, delete on
  public.profiles,
  public.posts,
  public.post_likes,
  public.post_comments,
  public.follows,
  public.daily_measurements,
  public.content_reports,
  public.user_blocks
to authenticated;

-- ============================================================================
-- Storage buckets para multimedia (fotos, videos, PDFs de investigación)
-- ============================================================================
insert into storage.buckets (id, name, public)
values ('media', 'media', true), ('avatars', 'avatars', true)
on conflict (id) do nothing;

create policy "Public read media" on storage.objects for select using (bucket_id in ('media', 'avatars'));
create policy "Authenticated upload media" on storage.objects for insert
  with check (bucket_id in ('media', 'avatars') and auth.role() = 'authenticated');
create policy "Users delete own storage files" on storage.objects for delete
  using (bucket_id in ('media', 'avatars') and auth.uid() = owner);
