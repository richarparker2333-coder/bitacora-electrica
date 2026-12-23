-- Bitácora Eléctrica — Migración 005 (versión 1.7): biblioteca técnica de Datos
-- NO borra ni modifica datos existentes. Se puede ejecutar más de una vez.
-- Reversa: supabase/rollback/005_biblioteca_datos_down.sql
-- Ejecútala a mano en el SQL Editor de Supabase cuando quieras activarla.

-- 1. Categorías
create table if not exists public.fact_categories (
  id uuid primary key default gen_random_uuid(),
  nombre text not null,
  slug text not null unique,
  descripcion text,
  icono text,
  orden integer not null default 0,
  activo boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.fact_categories enable row level security;
drop policy if exists "Public read fact categories" on public.fact_categories;
create policy "Public read fact categories" on public.fact_categories for select using (activo);
grant select on public.fact_categories to anon, authenticated;
grant select, insert, update, delete on public.fact_categories to service_role;

insert into public.fact_categories (nombre, slug, descripcion, icono, orden) values
('Ingeniería eléctrica', 'ingenieria-electrica', 'Fundamentos, leyes y conceptos generales de la electricidad.', '⚡', 1),
('Máquinas eléctricas', 'maquinas-electricas', 'Motores, generadores y su funcionamiento.', '⚙️', 2),
('Transformadores', 'transformadores', 'Principios, pruebas y comportamiento de los transformadores.', '🔌', 3),
('Instalaciones eléctricas', 'instalaciones-electricas', 'Conductores, canalizaciones, tableros y cálculo de instalaciones.', '🏠', 4),
('Protecciones eléctricas', 'protecciones-electricas', 'Seguridad, interruptores, fusibles, puesta a tierra y protección de personas.', '🛡️', 5),
('Electrónica', 'electronica', 'Componentes y circuitos electrónicos analógicos.', '🔧', 6),
('Electrónica digital', 'electronica-digital', 'Lógica, microcontroladores y sistemas digitales.', '💾', 7),
('Automatización y control', 'automatizacion-control', 'PLC, relés, contactores y control de procesos.', '🤖', 8),
('Mediciones eléctricas', 'mediciones-electricas', 'Instrumentos, técnicas de medición y errores.', '📏', 9),
('Mantenimiento industrial', 'mantenimiento-industrial', 'Mantenimiento preventivo, predictivo y trabajo seguro.', '🛠️', 10),
('Fenómenos electromagnéticos', 'fenomenos-electromagneticos', 'Campos, inducción, resonancia y efectos electromagnéticos.', '🧲', 11),
('Energías renovables', 'energias-renovables', 'Solar, eólica, hidráulica y otras fuentes limpias.', '🌱', 12)
on conflict (slug) do nothing;

-- 2. Nuevas columnas en facts (los campos actuales se conservan)
alter table public.facts add column if not exists categoria_id uuid references public.fact_categories(id) on delete set null;
alter table public.facts add column if not exists tipo text not null default 'curiosidad';

alter table public.facts drop constraint if exists facts_tipo_check;
alter table public.facts add constraint facts_tipo_check check (tipo in ('curiosidad', 'ficha_tecnica'));

create index if not exists idx_facts_categoria on public.facts (categoria_id);
create index if not exists idx_facts_tipo on public.facts (tipo);

-- 3. Datos nuevos (13). Si ya existen, no se duplican.
insert into public.facts (slug, titulo, texto, tema, origen, categoria_id, tipo, created_at) values
('bloqueo-etiquetado',
 'Bloqueo y etiquetado: la regla de oro antes de intervenir un equipo',
 'Antes de trabajar en un equipo se corta la energía, se bloquea el interruptor con un candado personal y se pone una etiqueta. Así nadie puede volver a energizarlo mientras trabajas. Después se comprueba la ausencia de tensión con un medidor que antes se probó en una fuente conocida y que se vuelve a probar al terminar.',
 'Seguridad', 'Dato general',
 (select id from public.fact_categories where slug = 'mantenimiento-industrial'), 'ficha_tecnica', now() - interval '10 minutes'),
('capacitor-cargado',
 'Un capacitor puede seguir cargado con todo apagado',
 'Los capacitores de arranque, de filtro y los bancos de compensación pueden conservar una tensión peligrosa mucho después de desenergizar el equipo. Se descargan con una resistencia adecuada y se mide antes de tocar sus terminales.',
 'Seguridad', 'Dato general',
 (select id from public.fact_categories where slug = 'mantenimiento-industrial'), 'curiosidad', now() - interval '11 minutes'),
('corriente-cuerpo',
 'Lo que hace daño es la corriente, no solo la tensión',
 'Lo peligroso es la corriente que atraviesa el cuerpo y el camino que sigue. Decenas de miliamperios por el pecho ya pueden alterar el ritmo del corazón. Por eso los interruptores diferenciales de protección personal disparan con 30 mA o menos.',
 'Seguridad', 'Dato general',
 (select id from public.fact_categories where slug = 'protecciones-electricas'), 'curiosidad', now() - interval '12 minutes'),
('desbalance-tension',
 'Un pequeño desbalance de tensión calienta mucho el motor',
 'Un desbalance pequeño entre las tensiones de las tres fases produce un desbalance de corriente varias veces mayor, y esa corriente extra calienta el bobinado. Antes de culpar al motor, mide la tensión en las tres fases.',
 'Motores de inducción', 'Dato general',
 (select id from public.fact_categories where slug = 'maquinas-electricas'), 'curiosidad', now() - interval '13 minutes'),
('invertir-giro',
 'Cómo invertir el giro de un motor trifásico',
 'En un motor trifásico de inducción basta con intercambiar dos de las tres fases de alimentación. El campo magnético giratorio cambia de sentido y el rotor lo sigue.',
 'Motores de inducción', 'Dato general',
 (select id from public.fact_categories where slug = 'maquinas-electricas'), 'ficha_tecnica', now() - interval '14 minutes'),
('polos-velocidad',
 'Más polos, menos velocidad',
 'La velocidad síncrona es 120 · f / p. A 60 Hz, un motor de 2 polos tiene 3600 rpm, uno de 4 polos 1800 rpm, uno de 6 polos 1200 rpm y uno de 8 polos 900 rpm. La velocidad real es un poco menor por el deslizamiento.',
 'Motores de inducción', 'Dato general',
 (select id from public.fact_categories where slug = 'maquinas-electricas'), 'ficha_tecnica', now() - interval '15 minutes'),
('trafo-corriente-continua',
 'Un transformador no sirve con corriente continua',
 'Funciona porque el flujo magnético cambia. Con corriente continua el flujo es constante, no se induce tensión en el secundario y la corriente del primario solo la limita la resistencia del bobinado, que es muy pequeña. El transformador se sobrecalienta y se daña.',
 'Transformadores', 'Dato general',
 (select id from public.fact_categories where slug = 'transformadores'), 'curiosidad', now() - interval '16 minutes'),
('transmision-alta-tension',
 'Por qué la energía viaja en alta tensión',
 'Para la misma potencia, subir la tensión baja la corriente, y las pérdidas por calor en los cables son I² · R. Si la tensión sube 10 veces, la corriente baja 10 veces y las pérdidas bajan 100 veces. Los transformadores hacen posible ese cambio.',
 'Transformadores', 'Dato general',
 (select id from public.fact_categories where slug = 'transformadores'), 'curiosidad', now() - interval '17 minutes'),
('panel-solar-temperatura',
 'Un panel solar rinde menos cuando se calienta',
 'La potencia de un panel de silicio baja con la temperatura, del orden de 0.3 a 0.5 % por cada grado por encima de 25 °C. Por eso un día fresco y despejado puede rendir más que uno muy caluroso, y los paneles necesitan buena ventilación por detrás.',
 'Energía renovable', 'Dato general',
 (select id from public.fact_categories where slug = 'energias-renovables'), 'ficha_tecnica', now() - interval '18 minutes'),
('viento-cubo',
 'La potencia del viento crece con el cubo de su velocidad',
 'Si la velocidad del viento se duplica, la potencia disponible se multiplica por 8. Además, ninguna turbina puede aprovechar más de 59.3 % de esa potencia, un límite conocido como límite de Betz.',
 'Energía renovable', 'Dato general',
 (select id from public.fact_categories where slug = 'energias-renovables'), 'curiosidad', now() - interval '19 minutes'),
('hidro-caudal-caida',
 'Una central hidroeléctrica vive de caudal y altura',
 'La potencia depende del caudal de agua y de la altura de la caída: P = η · ρ · g · Q · H. Con el doble de altura o el doble de caudal se obtiene el doble de potencia, siempre que el resto no cambie.',
 'Energía renovable', 'Dato general',
 (select id from public.fact_categories where slug = 'energias-renovables'), 'ficha_tecnica', now() - interval '20 minutes'),
('pinza-un-conductor',
 'La pinza amperimétrica mide un solo conductor',
 'La pinza debe abrazar un solo conductor. Si abarca la fase y el neutro juntos, las corrientes tienen sentidos opuestos, se cancelan y el medidor marca casi cero aunque haya carga.',
 'Mediciones', 'Dato general',
 (select id from public.fact_categories where slug = 'mediciones-electricas'), 'curiosidad', now() - interval '21 minutes'),
('resistencia-temperatura',
 'La resistencia del cobre sube con la temperatura',
 'La resistencia del cobre aumenta cerca de 0.4 % por cada grado centígrado. Un bobinado caliente tiene más resistencia que uno frío, y de ahí se puede estimar cuánto se calentó un motor midiendo su resistencia antes y después.',
 'Mediciones', 'Dato general',
 (select id from public.fact_categories where slug = 'mediciones-electricas'), 'ficha_tecnica', now() - interval '22 minutes')
on conflict (slug) do nothing;

-- 4. Clasificación de los datos que ya existían (solo los que aún no tienen categoría)
update public.facts f
set categoria_id = c.id, tipo = v.tipo
from (values
  ('rotor-bloqueado-transformador', 'maquinas-electricas', 'curiosidad'),
  ('corriente-arranque', 'maquinas-electricas', 'ficha_tecnica'),
  ('frecuencia-rotor', 'maquinas-electricas', 'ficha_tecnica'),
  ('velocidad-sincrona', 'maquinas-electricas', 'ficha_tecnica'),
  ('ensayo-cortocircuito', 'transformadores', 'ficha_tecnica'),
  ('aislamiento-10-grados', 'mantenimiento-industrial', 'curiosidad'),
  ('motor-sin-carga-fp', 'maquinas-electricas', 'curiosidad'),
  ('fase-abierta', 'protecciones-electricas', 'curiosidad'),
  ('zumbido-transformador', 'transformadores', 'curiosidad'),
  ('bloqueo-etiquetado', 'mantenimiento-industrial', 'ficha_tecnica'),
  ('capacitor-cargado', 'mantenimiento-industrial', 'curiosidad'),
  ('corriente-cuerpo', 'protecciones-electricas', 'curiosidad'),
  ('desbalance-tension', 'maquinas-electricas', 'curiosidad'),
  ('invertir-giro', 'maquinas-electricas', 'ficha_tecnica'),
  ('polos-velocidad', 'maquinas-electricas', 'ficha_tecnica'),
  ('trafo-corriente-continua', 'transformadores', 'curiosidad'),
  ('transmision-alta-tension', 'transformadores', 'curiosidad'),
  ('panel-solar-temperatura', 'energias-renovables', 'ficha_tecnica'),
  ('viento-cubo', 'energias-renovables', 'curiosidad'),
  ('hidro-caudal-caida', 'energias-renovables', 'ficha_tecnica'),
  ('pinza-un-conductor', 'mediciones-electricas', 'curiosidad'),
  ('resistencia-temperatura', 'mediciones-electricas', 'ficha_tecnica')
) as v(slug, cat, tipo)
join public.fact_categories c on c.slug = v.cat
where f.slug = v.slug and f.categoria_id is null;
