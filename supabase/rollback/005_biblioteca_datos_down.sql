-- Reversa de la migración 005 (biblioteca técnica de Datos)
-- Quita categorías, índices y columnas nuevas. NO borra ningún dato (los 9 originales quedan intactos).
-- Ojo: los 13 datos nuevos quedan en la tabla; si también quieres quitarlos, usa el bloque comentado de abajo.

drop index if exists public.idx_facts_categoria;
drop index if exists public.idx_facts_tipo;
alter table public.facts drop constraint if exists facts_tipo_check;
alter table public.facts drop column if exists categoria_id;
alter table public.facts drop column if exists tipo;
drop table if exists public.fact_categories;

-- Opcional: quitar los 13 datos agregados en la 005
-- delete from public.facts where slug in (
--   'bloqueo-etiquetado',
--   'capacitor-cargado',
--   'corriente-cuerpo',
--   'desbalance-tension',
--   'invertir-giro',
--   'polos-velocidad',
--   'trafo-corriente-continua',
--   'transmision-alta-tension',
--   'panel-solar-temperatura',
--   'viento-cubo',
--   'hidro-caudal-caida',
--   'pinza-un-conductor',
--   'resistencia-temperatura'
-- );
