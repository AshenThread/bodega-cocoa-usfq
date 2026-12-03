# Épica 2. Catálogo e inventario visible

El estudiante busca aquí. El alta y la edición de kits son trabajo del admin y están al final de esta épica porque cambian el mismo catálogo.

## US-2.0 Entender dónde reservar

**Estado:** Implementada  
**Pantalla:** `web/src/pages/LandingPage.tsx`  
**Como** estudiante que abre la bodega por primera vez  
**quiero** ver de qué se trata y pasar al catálogo  
**para** no buscar el botón de reserva en otra página.

Criterios:

- DADO que abro `/`
- CUANDO la página carga
- ENTONCES veo el nombre de la bodega, una vía a Catálogo y una vía a Kits

- DADO que elijo "Explorar equipos" o "Ir al catálogo"
- CUANDO navego
- ENTONCES llego a `/catalogo`

- DADO que elijo "Ver kits"
- CUANDO navego
- ENTONCES llego a `/kits`

## US-2.1 Ver el catálogo de equipos

**Estado:** Implementada  
**Pantalla:** `web/src/pages/CatalogPage.tsx`  
**Como** estudiante  
**quiero** ver los equipos del catálogo demo con su foto y su estado  
**para** elegir qué reservar.

Criterios:

- DADO que el catálogo responde
- CUANDO abro `/catalogo`
- ENTONCES veo productos con foto, nombre y estado en texto, no solo en color

- DADO que la consulta falla
- CUANDO abro `/catalogo`
- ENTONCES veo el error y no una grilla vacía disfrazada de "no hay equipos"

- DADO que todavía está cargando
- CUANDO abro `/catalogo`
- ENTONCES veo un estado de carga

## US-2.2 Elegir una unidad concreta

**Estado:** Implementada  
**Pantalla:** `web/src/pages/ProductDetailPage.tsx`  
**Como** estudiante  
**quiero** reservar una unidad con ID, o una cantidad de stock  
**para** pedir ese equipo y no "una cámara cualquiera".

Criterios:

- DADO que la unidad está Disponible
- CUANDO elijo reservarla y tengo sesión
- ENTONCES entra al carrito como línea propia

- DADO que la unidad está En reparación u Ocupada
- CUANDO veo el detalle
- ENTONCES no puedo agregarla como disponible

- DADO que no tengo sesión
- CUANDO intento reservar
- ENTONCES veo "Inicia sesión para reservar." y la unidad no entra al carrito

## US-2.3 Ver un kit y reservarlo entero

**Estado:** Implementada para reservar. La edición está en US-2.5  
**Pantalla:** `web/src/pages/KitsPage.tsx`  
**Como** estudiante  
**quiero** ver las piezas de un kit y reservarlo como una sola línea  
**para** no armar el conjunto pieza por pieza.

Criterios:

- DADO que hay kits en `v_kits`
- CUANDO abro `/kits`
- ENTONCES veo nombre, foto, piezas y un botón para reservar el kit

- DADO que reservo un kit con sesión iniciada
- CUANDO confirma el alta
- ENTONCES el carrito tiene una línea con ese `kit_id`

## US-2.4 Cargar un equipo nuevo por formulario

**Estado:** Implementada. Prioridad alta. Visita, minuto 11:00 a 14:30  
**Pantalla:** `web/src/pages/AdminCatalogPage.tsx` (`/admin/catalogo`)  
**Como** administrador o pasante sin conocimientos técnicos  
**quiero** una sola pantalla del admin para el equipo, la foto y los kits  
**para** publicar y corregir el inventario sin Excel y sin salir de la aplicación.

Criterios:

- DADO que completo foto y datos obligatorios y guardo
- CUANDO vuelvo al catálogo
- ENTONCES el equipo ya está en Supabase y se puede reservar

- DADO que dejo la foto o un dato obligatorio vacío
- CUANDO intento guardar
- ENTONCES el formulario me dice qué falta y no crea una ficha a medias

- DADO que creo o edito un kit, o cambio sus piezas, en esa misma pantalla
- CUANDO guardo
- ENTONCES el cambio queda en Supabase y se ve en `/kits`

No hay Google Forms ni Google Sheets. La app en Render es la que escribe.

## US-2.5 Editar un kit

**Estado:** Implementada. Prioridad alta. Visita, minuto 14:40 a 16:40  
**Pantalla:** `web/src/pages/AdminKitsPage.tsx` (`/admin/kits`)  
**Como** administrador  
**quiero** quitar una pieza dañada, añadir otra, desarmar un kit o crear uno nuevo  
**para** completar otros kits sin esperar una carga externa.

Criterios:

- DADO que un flash del kit está dañado
- CUANDO lo quito de ese kit
- ENTONCES el kit deja de ofrecerlo y la pieza queda en el estado que el admin marque

- DADO que desarmo un kit para usar sus piezas en otros
- CUANDO confirmo
- ENTONCES ese kit ya no se reserva entero y las piezas vuelven a estar disponibles según su estado

- DADO que creo un kit nuevo con piezas del catálogo
- CUANDO guardo
- ENTONCES aparece en `/kits` como una sola línea reservable
