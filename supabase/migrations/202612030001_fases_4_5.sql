-- Fases 4 y 5: lotes, consumo FEFO y movimientos.

alter table public.movimientos
  alter column lote_id drop not null;

alter table public.movimientos
  drop constraint if exists movimientos_lote_producto_usuario_fk;

alter table public.movimientos
  drop constraint if exists movimientos_lote_id_fk;

alter table public.movimientos
  add constraint movimientos_lote_id_fk
  foreign key (lote_id)
  references public.lotes (id)
  on delete set null;

alter table public.movimientos
  drop constraint if exists movimientos_producto_usuario_fk;

alter table public.movimientos
  add constraint movimientos_producto_usuario_fk
  foreign key (producto_id, user_id)
  references public.productos (id, user_id)
  on delete cascade;

insert into public.movimientos (
  lote_id, producto_id, user_id, tipo, cantidad, nota
)
select l.id, l.producto_id, l.user_id, 'entrada', l.cantidad, 'Existencias iniciales'
from public.lotes as l
where l.cantidad > 0
  and not exists (
    select 1
    from public.movimientos as m
    where m.lote_id = l.id
  );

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
    when min(l.fecha_caducidad) filter (where l.cantidad > 0) <= (current_date + interval '1 month')::date
      then 'naranja'
    when min(l.fecha_caducidad) filter (where l.cantidad > 0) <= (current_date + interval '6 months')::date
      then 'amarillo'
    when min(l.fecha_caducidad) filter (where l.cantidad > 0) is not null
      then 'verde'
    else null
  end as estado_caducidad
from public.productos as p
left join public.lotes as l
  on l.producto_id = p.id
  and l.user_id = p.user_id
group by p.id;

grant select on public.productos_resumen to authenticated;

create or replace function public.guardar_lote(
  p_producto_id uuid,
  p_lote_id uuid,
  p_cantidad integer,
  p_unidades_por_caja integer,
  p_fecha_caducidad date,
  p_fecha_compra date,
  p_lugar_compra text
)
returns uuid
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  usuario_actual uuid := auth.uid();
  lote_actual public.lotes%rowtype;
  lote_guardado uuid;
  diferencia integer;
begin
  if usuario_actual is null then
    raise exception 'Se requiere una sesión activa.';
  end if;
  if p_cantidad is null
    or p_cantidad < 0
    or (p_unidades_por_caja is not null and p_unidades_por_caja < 1)
    or p_fecha_caducidad is null then
    raise exception 'Los datos del lote no son válidos.';
  end if;

  if p_lote_id is null then
    insert into public.lotes (
      producto_id, user_id, cantidad, unidades_por_caja,
      fecha_caducidad, fecha_compra, lugar_compra
    )
    values (
      p_producto_id, usuario_actual, p_cantidad, p_unidades_por_caja,
      p_fecha_caducidad, p_fecha_compra, nullif(trim(p_lugar_compra), '')
    )
    returning id into lote_guardado;

    if p_cantidad > 0 then
      insert into public.movimientos (
        lote_id, producto_id, user_id, tipo, cantidad, nota
      )
      values (
        lote_guardado, p_producto_id, usuario_actual, 'entrada',
        p_cantidad, 'Alta de lote'
      );
    end if;
    return lote_guardado;
  end if;

  select l.*
    into lote_actual
    from public.lotes as l
    where l.id = p_lote_id
      and l.producto_id = p_producto_id
      and l.user_id = usuario_actual
    for update;

  if not found then
    raise exception 'No se encontró el lote.';
  end if;

  diferencia := p_cantidad - lote_actual.cantidad;
  update public.lotes as l
    set cantidad = p_cantidad,
        unidades_por_caja = p_unidades_por_caja,
        fecha_caducidad = p_fecha_caducidad,
        fecha_compra = p_fecha_compra,
        lugar_compra = nullif(trim(p_lugar_compra), '')
    where l.id = p_lote_id
      and l.user_id = usuario_actual;

  if diferencia <> 0 then
    insert into public.movimientos (
      lote_id, producto_id, user_id, tipo, cantidad, nota
    )
    values (
      p_lote_id, p_producto_id, usuario_actual, 'ajuste',
      abs(diferencia),
      case when diferencia > 0 then 'Ajuste de lote: aumento' else 'Ajuste de lote: reducción' end
    );
  end if;

  return p_lote_id;
end;
$$;

create or replace function public.ajustar_lote(
  p_lote_id uuid,
  p_delta integer
)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  usuario_actual uuid := auth.uid();
  lote_actual public.lotes%rowtype;
begin
  if usuario_actual is null then
    raise exception 'Se requiere una sesión activa.';
  end if;
  if p_delta not in (-1, 1) then
    raise exception 'El ajuste debe ser de una caja.';
  end if;

  select l.*
    into lote_actual
    from public.lotes as l
    where l.id = p_lote_id
      and l.user_id = usuario_actual
    for update;

  if not found then
    raise exception 'No se encontró el lote.';
  end if;
  if lote_actual.cantidad + p_delta < 0 then
    raise exception 'El lote no tiene existencias.';
  end if;

  update public.lotes as l
    set cantidad = l.cantidad + p_delta
    where l.id = p_lote_id
      and l.user_id = usuario_actual;

  insert into public.movimientos (
    lote_id, producto_id, user_id, tipo, cantidad, nota
  )
  values (
    p_lote_id,
    lote_actual.producto_id,
    usuario_actual,
    case when p_delta > 0 then 'entrada' else 'salida' end,
    1,
    case when p_delta > 0 then 'Entrada manual' else 'Salida manual' end
  );
end;
$$;

create or replace function public.eliminar_lote(p_lote_id uuid)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  usuario_actual uuid := auth.uid();
  lote_actual public.lotes%rowtype;
begin
  if usuario_actual is null then
    raise exception 'Se requiere una sesión activa.';
  end if;

  select l.*
    into lote_actual
    from public.lotes as l
    where l.id = p_lote_id
      and l.user_id = usuario_actual
    for update;

  if not found then
    raise exception 'No se encontró el lote.';
  end if;

  if lote_actual.cantidad > 0 then
    insert into public.movimientos (
      lote_id, producto_id, user_id, tipo, cantidad, nota
    )
    values (
      p_lote_id, lote_actual.producto_id, usuario_actual,
      'ajuste', lote_actual.cantidad, 'Lote eliminado'
    );
  end if;

  delete from public.lotes as l
    where l.id = p_lote_id
      and l.user_id = usuario_actual;
end;
$$;

create or replace function public.consumir_producto(
  producto_id uuid,
  cantidad integer
)
returns void
language plpgsql
security invoker
set search_path = public, pg_temp
as $$
declare
  usuario_actual uuid := auth.uid();
  lote_actual public.lotes%rowtype;
  restante integer := cantidad;
  descuento integer;
begin
  if usuario_actual is null then
    raise exception 'Se requiere una sesión activa.';
  end if;
  if cantidad is null or cantidad < 1 then
    raise exception 'La cantidad debe ser mayor que cero.';
  end if;
  if not exists (
    select 1
      from public.productos as p
      where p.id = consumir_producto.producto_id
        and p.user_id = usuario_actual
  ) then
    raise exception 'No se encontró el producto.';
  end if;

  perform l.id
    from public.lotes as l
    where l.producto_id = consumir_producto.producto_id
      and l.user_id = usuario_actual
      and l.cantidad > 0
    order by l.fecha_caducidad, l.creado_en, l.id
    for update;

  if coalesce((
    select sum(l.cantidad)
      from public.lotes as l
      where l.producto_id = consumir_producto.producto_id
        and l.user_id = usuario_actual
  ), 0) < cantidad then
    raise exception 'No hay existencias suficientes.';
  end if;

  for lote_actual in
    select l.*
      from public.lotes as l
      where l.producto_id = consumir_producto.producto_id
        and l.user_id = usuario_actual
        and l.cantidad > 0
      order by l.fecha_caducidad, l.creado_en, l.id
      for update
  loop
    exit when restante = 0;
    descuento := least(lote_actual.cantidad, restante);

    update public.lotes as l
      set cantidad = l.cantidad - descuento
      where l.id = lote_actual.id
        and l.user_id = usuario_actual;

    insert into public.movimientos (
      lote_id, producto_id, user_id, tipo, cantidad, nota
    )
    values (
      lote_actual.id,
      consumir_producto.producto_id,
      usuario_actual,
      'salida',
      descuento,
      'Consumo FEFO'
    );

    restante := restante - descuento;
  end loop;
end;
$$;

revoke all on function public.guardar_lote(uuid, uuid, integer, integer, date, date, text) from public;
revoke all on function public.ajustar_lote(uuid, integer) from public;
revoke all on function public.eliminar_lote(uuid) from public;
revoke all on function public.consumir_producto(uuid, integer) from public;
grant execute on function public.guardar_lote(uuid, uuid, integer, integer, date, date, text) to authenticated;
grant execute on function public.ajustar_lote(uuid, integer) to authenticated;
grant execute on function public.eliminar_lote(uuid) to authenticated;
grant execute on function public.consumir_producto(uuid, integer) to authenticated;
