-- Estados de control de equipos + ocupado automático por reserva
-- Aplicado en bodega-cocoa-usfq (gptxccsgblbuwbljgqox)

alter table public.assets drop constraint if exists assets_status_check;

alter table public.assets
  add constraint assets_status_check
  check (status = any (array[
    'disponible'::text,
    'ocupado'::text,
    'reparacion'::text,
    'mantenimiento'::text,
    'danado'::text,
    'extraviado'::text,
    'baja'::text
  ]));

update public.assets
set status = 'reparacion'
where status = 'mantenimiento';

drop policy if exists "lectura publica" on public.assets;

create policy "lectura assets catalogo"
  on public.assets
  for select
  to anon, authenticated
  using (
    status not in ('danado', 'extraviado', 'baja')
    or public.is_admin()
  );

drop policy if exists "admin actualiza assets" on public.assets;

create policy "admin actualiza assets"
  on public.assets
  for update
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace function public.sync_asset_status_from_holds(p_asset_id bigint)
returns void
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  current_status text;
  has_hold boolean;
begin
  if p_asset_id is null then
    return;
  end if;

  select a.status into current_status
  from public.assets a
  where a.id = p_asset_id
  for update;

  if current_status is null then
    return;
  end if;

  if current_status in ('reparacion', 'mantenimiento', 'danado', 'extraviado', 'baja') then
    return;
  end if;

  select exists (
    select 1
    from public.order_items oi
    join public.orders o on o.id = oi.order_id
    where oi.asset_id = p_asset_id
      and o.status in ('en_carrito', 'pendiente', 'aprobada', 'en_prestamo', 'atrasada')
  ) into has_hold;

  if has_hold and current_status = 'disponible' then
    update public.assets
    set status = 'ocupado'
    where id = p_asset_id;
  elsif (not has_hold) and current_status = 'ocupado' then
    update public.assets
    set status = 'disponible'
    where id = p_asset_id;
  end if;
end;
$$;

revoke all on function public.sync_asset_status_from_holds(bigint) from public;
grant execute on function public.sync_asset_status_from_holds(bigint) to authenticated;

create or replace function public.trg_order_items_before_asset()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  st text;
begin
  if new.asset_id is null then
    return new;
  end if;

  select a.status into st
  from public.assets a
  where a.id = new.asset_id
  for update;

  if st is distinct from 'disponible' then
    raise exception 'La unidad no está disponible (estado: %)', coalesce(st, 'desconocido')
      using errcode = 'P0001';
  end if;

  return new;
end;
$$;

drop trigger if exists order_items_before_asset on public.order_items;
create trigger order_items_before_asset
  before insert on public.order_items
  for each row
  execute function public.trg_order_items_before_asset();

create or replace function public.trg_order_items_after_asset_sync()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if tg_op = 'INSERT' then
    perform public.sync_asset_status_from_holds(new.asset_id);
    return new;
  elsif tg_op = 'DELETE' then
    perform public.sync_asset_status_from_holds(old.asset_id);
    return old;
  elsif tg_op = 'UPDATE' then
    if old.asset_id is distinct from new.asset_id then
      perform public.sync_asset_status_from_holds(old.asset_id);
      perform public.sync_asset_status_from_holds(new.asset_id);
    end if;
    return new;
  end if;
  return null;
end;
$$;

drop trigger if exists order_items_after_asset_sync on public.order_items;
create trigger order_items_after_asset_sync
  after insert or update or delete on public.order_items
  for each row
  execute function public.trg_order_items_after_asset_sync();

create or replace function public.trg_orders_after_status_sync_assets()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  r record;
begin
  if tg_op = 'UPDATE' and old.status is not distinct from new.status then
    return new;
  end if;

  for r in
    select distinct oi.asset_id
    from public.order_items oi
    where oi.order_id = new.id
      and oi.asset_id is not null
  loop
    perform public.sync_asset_status_from_holds(r.asset_id);
  end loop;

  return new;
end;
$$;

drop trigger if exists orders_after_status_sync_assets on public.orders;
create trigger orders_after_status_sync_assets
  after update of status on public.orders
  for each row
  execute function public.trg_orders_after_status_sync_assets();
