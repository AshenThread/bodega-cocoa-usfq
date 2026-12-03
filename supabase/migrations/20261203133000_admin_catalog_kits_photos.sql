-- El admin carga productos, unidades, fotos y kits desde la app.
-- is_admin() ya es security definer y solo responde un booleano.

drop policy if exists "admin escribe products" on public.products;
create policy "admin escribe products"
  on public.products
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin inserta assets" on public.assets;
create policy "admin inserta assets"
  on public.assets
  for insert
  to authenticated
  with check (public.is_admin());

drop policy if exists "admin borra assets" on public.assets;
create policy "admin borra assets"
  on public.assets
  for delete
  to authenticated
  using (public.is_admin());

drop policy if exists "admin escribe product_images" on public.product_images;
create policy "admin escribe product_images"
  on public.product_images
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin escribe kits" on public.kits;
create policy "admin escribe kits"
  on public.kits
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

drop policy if exists "admin escribe kit_items" on public.kit_items;
create policy "admin escribe kit_items"
  on public.kit_items
  for all
  to authenticated
  using (public.is_admin())
  with check (public.is_admin());

create or replace view public.v_kits with (security_invoker = true) as
select k.id, k.name, k.slug, k.description, k.image_url, k.available_count,
       coalesce(jsonb_agg(jsonb_build_object(
         'product_id', ki.product_id, 'product', p.name,
         'asset_id', ki.asset_id, 'quantity', ki.quantity) order by p.name)
         filter (where ki.id is not null), '[]') as items
from public.kits k
left join public.kit_items ki on ki.kit_id = k.id
left join public.products p on p.id = ki.product_id
where k.published_on_web
group by k.id;

grant select on public.v_kits to anon, authenticated;

drop policy if exists "lectura publica catalogo" on storage.objects;
create policy "lectura publica catalogo"
  on storage.objects
  for select
  to anon, authenticated
  using (bucket_id = 'catalogo');

drop policy if exists "admin sube fotos catalogo" on storage.objects;
create policy "admin sube fotos catalogo"
  on storage.objects
  for insert
  to authenticated
  with check (bucket_id = 'catalogo' and public.is_admin());

drop policy if exists "admin reemplaza fotos catalogo" on storage.objects;
create policy "admin reemplaza fotos catalogo"
  on storage.objects
  for update
  to authenticated
  using (bucket_id = 'catalogo' and public.is_admin())
  with check (bucket_id = 'catalogo' and public.is_admin());
