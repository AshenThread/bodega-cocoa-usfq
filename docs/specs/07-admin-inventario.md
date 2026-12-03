# Spec: inventario del admin

**Historia:** US-5.3  
**Estado:** implementada  
**Pantalla:** `/admin/inventario`

## Acceso

Igual que el panel de pedidos: sin sesión va a `/login`. Sin rol admin, el aviso de solo administradores.

## Qué muestra

- Una tarjeta por producto. Al desplegar se ven las unidades (serie, id, estado) sin repetir la foto en cada fila.
- Contadores que también filtran: Total, Disponible, Ocupado, En reparación, Dañado, Extraviado.
- Buscador por nombre, serie, producto o id.
- Expandir o contraer todos los grupos.

## Qué se puede cambiar

- El admin asigna `disponible`, `ocupado`, `reparacion`, `danado` o `extraviado` (`ADMIN_ASSET_STATUSES`).
- Puede guardar una nota interna por unidad.
- `mantenimiento` legado se muestra como "En reparación". `baja` no está en el selector. Sigue existiendo en la base como no prestable. Deuda D19.

## Qué ve el estudiante

- `danado`, `extraviado` y `baja` no salen en el catálogo (policy de lectura).
- `reparacion` y `ocupado` sí se ven, con la pista de `assetStatusHint`, y `isReservableAssetStatus` solo deja pasar `disponible`.

## Apartado por orden de llegada

- Al insertar una línea de asset, el trigger rechaza la unidad si no está `disponible`.
- Después del insert, `sync_asset_status_from_holds` la pasa a `ocupado` si hay un pedido en `en_carrito`, `pendiente`, `aprobada`, `en_prestamo` o `atrasada`.
- Si esa relación desaparece y nadie más la tiene, vuelve a `disponible`, salvo que el estado sea de reparación, daño, extravío o baja: esos no los pisa el sync.
- El carrito también aparta. Deuda D13, por si un carrito expirado no libera la unidad.

## Qué no hace esta pantalla

- Crea un equipo nuevo. Eso es US-2.4, en `/admin/catalogo` (AdminCatalogPage).
- Edita las piezas de un kit. Eso es US-2.5, en `/admin/kits` (AdminKitsPage).

## Verificación

1. Marcar una unidad En reparación con nota. En el catálogo del estudiante se ve la nota y no se reserva.
2. Marcarla Dañada. Desaparece del catálogo del estudiante y sigue en el inventario admin.
3. Un estudiante la agrega al carrito. El inventario la muestra Ocupada y un segundo estudiante no puede tomarla.
