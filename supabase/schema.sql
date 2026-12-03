-- Esquema inicial de Arciniega. Ejecutar en el SQL Editor de Supabase.

create table if not exists public.productos (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  nombre text not null,
  marca text,
  categoria text not null check (
    categoria in ('Gotas oftálmicas', 'Pastillas', 'Jarabe', 'Pomada', 'Otro')
  ),
  presentacion text not null,
  contenido text,
  imagen_path text,
  precio numeric(12, 2) check (precio is null or precio >= 0),
  stock_minimo integer not null default 1 check (stock_minimo >= 0),
  notas text,
  creado_en timestamptz not null default now(),
  constraint productos_id_user_id_unique unique (id, user_id)
);

create table if not exists public.lotes (
  id uuid primary key default gen_random_uuid(),
  producto_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  cantidad integer not null default 0 check (cantidad >= 0),
  unidades_por_caja integer check (
    unidades_por_caja is null or unidades_por_caja > 0
  ),
  fecha_caducidad date not null,
  fecha_compra date,
  lugar_compra text,
  creado_en timestamptz not null default now(),
  constraint lotes_producto_usuario_fk
    foreign key (producto_id, user_id)
    references public.productos (id, user_id)
    on delete cascade,
  constraint lotes_id_producto_usuario_unique unique (id, producto_id, user_id)
);

create table if not exists public.movimientos (
  id uuid primary key default gen_random_uuid(),
  lote_id uuid not null,
  producto_id uuid not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  tipo text not null check (tipo in ('entrada', 'salida', 'ajuste')),
  cantidad integer not null check (cantidad > 0),
  fecha timestamptz not null default now(),
  nota text,
  constraint movimientos_lote_producto_usuario_fk
    foreign key (lote_id, producto_id, user_id)
    references public.lotes (id, producto_id, user_id)
    on delete cascade
);

create index if not exists productos_user_id_idx
  on public.productos (user_id);
create index if not exists lotes_user_id_idx
  on public.lotes (user_id);
create index if not exists lotes_producto_id_idx
  on public.lotes (producto_id);
create index if not exists lotes_fecha_caducidad_idx
  on public.lotes (fecha_caducidad);
create index if not exists movimientos_user_id_idx
  on public.movimientos (user_id);
create index if not exists movimientos_producto_id_idx
  on public.movimientos (producto_id);
create index if not exists movimientos_lote_id_idx
  on public.movimientos (lote_id);
create index if not exists movimientos_fecha_idx
  on public.movimientos (fecha desc);

alter table public.productos enable row level security;
alter table public.lotes enable row level security;
alter table public.movimientos enable row level security;

drop policy if exists "productos_select_propios" on public.productos;
create policy "productos_select_propios"
  on public.productos for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "productos_insert_propios" on public.productos;
create policy "productos_insert_propios"
  on public.productos for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "productos_update_propios" on public.productos;
create policy "productos_update_propios"
  on public.productos for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
drop policy if exists "productos_delete_propios" on public.productos;
create policy "productos_delete_propios"
  on public.productos for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists "lotes_select_propios" on public.lotes;
create policy "lotes_select_propios"
  on public.lotes for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "lotes_insert_propios" on public.lotes;
create policy "lotes_insert_propios"
  on public.lotes for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "lotes_update_propios" on public.lotes;
create policy "lotes_update_propios"
  on public.lotes for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
drop policy if exists "lotes_delete_propios" on public.lotes;
create policy "lotes_delete_propios"
  on public.lotes for delete to authenticated
  using (auth.uid() = user_id);

drop policy if exists "movimientos_select_propios" on public.movimientos;
create policy "movimientos_select_propios"
  on public.movimientos for select to authenticated
  using (auth.uid() = user_id);
drop policy if exists "movimientos_insert_propios" on public.movimientos;
create policy "movimientos_insert_propios"
  on public.movimientos for insert to authenticated
  with check (auth.uid() = user_id);
drop policy if exists "movimientos_update_propios" on public.movimientos;
create policy "movimientos_update_propios"
  on public.movimientos for update to authenticated
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);
drop policy if exists "movimientos_delete_propios" on public.movimientos;
create policy "movimientos_delete_propios"
  on public.movimientos for delete to authenticated
  using (auth.uid() = user_id);

create or replace view public.productos_resumen
with (security_invoker = true)
as
select
  p.id,
  p.user_id,
  p.nombre,
  p.marca,
  p.categoria,
  p.presentacion,
  p.contenido,
  p.imagen_path,
  p.precio,
  p.stock_minimo,
  p.notas,
  p.creado_en,
  coalesce(sum(l.cantidad), 0)::integer as stock_total,
  min(l.fecha_caducidad) filter (where l.cantidad > 0) as caducidad_proxima,
  case
    when min(l.fecha_caducidad) filter (where l.cantidad > 0) < current_date
      then 'vencido'
    when min(l.fecha_caducidad) filter (where l.cantidad > 0) <= current_date + 30
      then 'naranja'
    when min(l.fecha_caducidad) filter (where l.cantidad > 0) <= current_date + 183
      then 'amarillo'
    when min(l.fecha_caducidad) filter (where l.cantidad > 0) is not null
      then 'verde'
    else null
  end as estado_caducidad,
  min(l.fecha_caducidad) filter (where l.cantidad > 0) as caducidad_proxima
from public.productos p
left join public.lotes l
  on l.producto_id = p.id
  and l.user_id = p.user_id
group by p.id;

grant usage on schema public to authenticated;
grant select, insert, update, delete
  on public.productos, public.lotes, public.movimientos to authenticated;
grant select on public.productos_resumen to authenticated;

insert into storage.buckets (id, name, public)
values ('productos', 'productos', false)
on conflict (id) do update set public = false;

drop policy if exists "productos_storage_select_propios" on storage.objects;
create policy "productos_storage_select_propios"
  on storage.objects for select to authenticated
  using (
    bucket_id = 'productos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
drop policy if exists "productos_storage_insert_propios" on storage.objects;
create policy "productos_storage_insert_propios"
  on storage.objects for insert to authenticated
  with check (
    bucket_id = 'productos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
drop policy if exists "productos_storage_update_propios" on storage.objects;
create policy "productos_storage_update_propios"
  on storage.objects for update to authenticated
  using (
    bucket_id = 'productos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  )
  with check (
    bucket_id = 'productos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
drop policy if exists "productos_storage_delete_propios" on storage.objects;
create policy "productos_storage_delete_propios"
  on storage.objects for delete to authenticated
  using (
    bucket_id = 'productos'
    and (storage.foldername(name))[1] = (select auth.uid()::text)
  );
