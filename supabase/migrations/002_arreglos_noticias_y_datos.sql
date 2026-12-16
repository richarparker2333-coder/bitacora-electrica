-- Bitácora Eléctrica — Migración 002
-- Arregla contadores, perfiles, almacenamiento y moderación, y agrega las tablas
-- de noticias y datos curiosos. Se puede ejecutar más de una vez sin errores.
-- Ejecútala en el SQL Editor de Supabase DESPUÉS de schema.sql.

-- ============================================================================
-- 1. Contadores de likes y comentarios (se actualizan solos con triggers)
-- ============================================================================
create or replace function public.sync_post_likes_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set likes_count = likes_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set likes_count = greatest(likes_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_post_likes_count on public.post_likes;
create trigger trg_post_likes_count
  after insert or delete on public.post_likes
  for each row execute function public.sync_post_likes_count();

create or replace function public.sync_post_comments_count()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if tg_op = 'INSERT' then
    update public.posts set comments_count = comments_count + 1 where id = new.post_id;
  elsif tg_op = 'DELETE' then
    update public.posts set comments_count = greatest(comments_count - 1, 0) where id = old.post_id;
  end if;
  return null;
end;
$$;

drop trigger if exists trg_post_comments_count on public.post_comments;
create trigger trg_post_comments_count
  after insert or delete on public.post_comments
  for each row execute function public.sync_post_comments_count();

-- Los autores ya no pueden editar los contadores a mano: solo el contenido de su publicación.
revoke update on public.posts from authenticated;
grant update (title, body, topic, source_ref, media_url, attachment_url, thumbnail_url)
  on public.posts to authenticated;

-- ============================================================================
-- 2. Crear el perfil automáticamente al registrarse
-- ============================================================================
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  base text;
  candidate text;
begin
  base := coalesce(nullif(new.raw_user_meta_data->>'username', ''), split_part(new.email, '@', 1), 'usuario');
  base := lower(regexp_replace(base, '[^a-zA-Z0-9_]', '', 'g'));
  if base = '' then
    base := 'usuario';
  end if;
  candidate := base;
  if exists (select 1 from public.profiles where username = candidate) then
    candidate := base || '_' || substr(replace(new.id::text, '-', ''), 1, 6);
  end if;
  insert into public.profiles (id, username, full_name)
  values (new.id, candidate, nullif(new.raw_user_meta_data->>'full_name', ''))
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ============================================================================
-- 3. Almacenamiento más seguro
--    Cada usuario solo sube y borra dentro de su propia carpeta: <user_id>/archivo
-- ============================================================================
drop policy if exists "Authenticated upload media" on storage.objects;
drop policy if exists "Users delete own storage files" on storage.objects;
drop policy if exists "Upload to own folder" on storage.objects;
drop policy if exists "Delete own folder files" on storage.objects;

create policy "Upload to own folder" on storage.objects for insert to authenticated
  with check (
    bucket_id in ('media', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Delete own folder files" on storage.objects for delete to authenticated
  using (
    bucket_id in ('media', 'avatars')
    and (storage.foldername(name))[1] = auth.uid()::text
  );

update storage.buckets
set file_size_limit = 52428800,
    allowed_mime_types = array['image/jpeg','image/png','image/webp','image/heic','video/mp4','video/quicktime','application/pdf']
where id = 'media';

update storage.buckets
set file_size_limit = 5242880,
    allowed_mime_types = array['image/jpeg','image/png','image/webp']
where id = 'avatars';

-- ============================================================================
-- 4. Moderación: los comentarios de usuarios bloqueados también se ocultan
-- ============================================================================
drop policy if exists "Public read comments" on public.post_comments;
create policy "Public read comments" on public.post_comments for select using (
  not public.is_user_blocked(author_id)
);

-- ============================================================================
-- 5. Borrar mi cuenta (la app debe ofrecer este botón para la App Store)
-- ============================================================================
create or replace function public.delete_my_account()
returns void
language plpgsql
security definer
set search_path = public, auth
as $$
begin
  if auth.uid() is null then
    raise exception 'No autenticado';
  end if;
  delete from auth.users where id = auth.uid();
end;
$$;

revoke all on function public.delete_my_account() from public, anon;
grant execute on function public.delete_my_account() to authenticated;

-- ============================================================================
-- 6. Noticias (las llena la función fetch-news; la app solo las lee)
-- ============================================================================
create table if not exists public.news_items (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  source text,
  url text unique not null,
  category text,
  published_at timestamptz,
  fetched_at timestamptz not null default now()
);

create index if not exists idx_news_published on public.news_items(published_at desc);

alter table public.news_items enable row level security;
drop policy if exists "Public read news" on public.news_items;
create policy "Public read news" on public.news_items for select using (true);
grant select on public.news_items to anon, authenticated;

-- ============================================================================
-- 7. Datos y curiosidades (contenido curado, lectura pública)
-- ============================================================================
create table if not exists public.facts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  titulo text not null,
  texto text not null,
  tema text,
  origen text,
  created_at timestamptz not null default now()
);

alter table public.facts enable row level security;
drop policy if exists "Public read facts" on public.facts;
create policy "Public read facts" on public.facts for select using (true);
grant select on public.facts to anon, authenticated;

insert into public.facts (slug, titulo, texto, tema, origen, created_at) values
('rotor-bloqueado-transformador',
 'Un motor con el rotor bloqueado es un transformador en cortocircuito',
 'Con el rotor detenido el deslizamiento es 1. El rotor se comporta como el secundario de un transformador puesto en cortocircuito: la tensión inducida empuja corriente por las barras del rotor y el estator toma una corriente muy alta de la red.',
 'Motores de inducción', 'Investigación del video Profesor Burro', now() - interval '1 minute'),
('corriente-arranque',
 'Por qué el arranque tira de 5 a 8 veces la corriente nominal',
 'Al arrancar no hay fuerza contraelectromotriz que limite la corriente. Solo quedan la resistencia y la reactancia de dispersión, que son pequeñas, así que la corriente de arranque ronda entre 5 y 8 veces la nominal.',
 'Motores de inducción', 'Investigación del video Profesor Burro', now() - interval '2 minutes'),
('frecuencia-rotor',
 'La frecuencia en el rotor depende del deslizamiento',
 'La frecuencia del rotor es f2 = s · f1. Con el rotor detenido (s = 1) ve los 60 Hz completos. A plena carga, con un deslizamiento cercano a 3 %, el rotor ve apenas unos 1.8 Hz.',
 'Motores de inducción', 'Investigación del video Profesor Burro', now() - interval '3 minutes'),
('velocidad-sincrona',
 'El rotor nunca alcanza la velocidad síncrona',
 'La velocidad síncrona es 120 · f / p. Un motor de 4 polos a 60 Hz tiene 1800 rpm síncronas y gira cerca de 1750 rpm a plena carga. Si alcanzara las 1800 no habría tensión inducida ni par.',
 'Motores de inducción', 'Investigación del video Profesor Burro', now() - interval '4 minutes'),
('ensayo-cortocircuito',
 'Ensayo de cortocircuito: el gemelo del ensayo de rotor bloqueado',
 'En un transformador se pone el secundario en corto y se aplica una tensión reducida, de pocos por ciento de la nominal, hasta que circula la corriente nominal. Así se miden las pérdidas en el cobre y la impedancia. El ensayo de rotor bloqueado del motor sigue la misma idea.',
 'Transformadores', 'Investigación del video Profesor Burro', now() - interval '5 minutes'),
('aislamiento-10-grados',
 'Cada 10 °C de más, el aislamiento dura la mitad',
 'Regla práctica de la industria: por cada 10 °C que el bobinado trabaje por encima de la temperatura límite de su clase de aislamiento, su vida útil se reduce aproximadamente a la mitad. Por eso conviene medir la temperatura de los motores.',
 'Mantenimiento', 'Dato general', now() - interval '6 minutes'),
('motor-sin-carga-fp',
 'Un motor sin carga tiene mal factor de potencia',
 'Sin carga, el motor casi solo consume corriente magnetizante, así que su factor de potencia suele ser muy bajo, a menudo menor de 0.3. Mejora a medida que la carga se acerca a la nominal. Un motor sobredimensionado desperdicia energía reactiva.',
 'Motores de inducción', 'Dato general', now() - interval '7 minutes'),
('fase-abierta',
 'Una fase abierta no siempre detiene al motor',
 'Un motor trifásico con una fase abierta puede seguir girando como monofásico si hay carga ligera. La corriente en las dos fases restantes sube, hasta cerca de 1.7 veces, y el motor se sobrecalienta si no hay protección contra falta de fase.',
 'Mantenimiento', 'Dato general', now() - interval '8 minutes'),
('zumbido-transformador',
 'El zumbido del transformador suena al doble de la frecuencia',
 'El núcleo se deforma ligeramente con el campo magnético (magnetostricción), y lo hace dos veces por ciclo. En una red de 60 Hz el zumbido principal es de 120 Hz.',
 'Transformadores', 'Dato general', now() - interval '9 minutes')
on conflict (slug) do nothing;
