# Spec: catálogo y ficha de equipo

**Historias:** US-2.1, US-2.2  
**Estado:** implementada  
**Pantallas:** `/catalogo`, `/producto/:slug`

## Catálogo

- Lee `v_catalogo` ordenado por nombre.
- Estados de la pantalla: cargando, error con el mensaje de Supabase, lista vacía si el filtro no deja nada, grilla si hay datos.
- Buscador por nombre, marca o modelo. Filtro por categoría, armado con las categorías que vinieron en los datos.
- Cada tarjeta muestra foto, nombre y estado. El estado lleva texto (`StatusBadge`), no solo color.
- La vista del estudiante no pide unidades en estado `danado`, `extraviado` o `baja`: eso lo filtra la policy `lectura assets catalogo` y `isUserVisibleAssetStatus`.

## Ficha

- Carga el producto por slug, sus `assets` y sus `stock_items`.
- Una unidad con estado `disponible` se puede agregar. El botón llama a `addLine({ kind: 'asset' })`.
- En reparación, ocupada u otro estado no reservable: el mensaje dice que solo se agregan unidades disponibles. La nota de reparación sale de `assetStatusHint`.
- Stock con cantidad menor a 1 no se agrega.
- Sin sesión, el mensaje es "Inicia sesión para reservar." No redirige solo.
- Si la unidad ya está en el carrito, el alta responde "Ese artículo ya está en el carrito".
- Si dejó de estar disponible entre la ficha y el insert, la base rechaza y la UI dice que ya no está disponible.

## Qué no hace

- Crea equipos. Eso es US-2.4, en `/admin/catalogo` (AdminCatalogPage).
- No lista espacios ni aulas. No están en el catálogo demo.

## Verificación

1. `/catalogo` muestra productos del demo y el buscador reduce la lista.
2. Abrir una unidad Disponible, con sesión de estudiante, la suma al carrito.
3. Una unidad En reparación se ve con nota y no entra al carrito.
4. Sin sesión, el botón informa que hay que entrar.
