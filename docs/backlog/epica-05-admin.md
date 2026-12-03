# Épica 5. Panel de administración

Pantallas: `web/src/pages/AdminOrdersPage.tsx`, `web/src/pages/AdminInventoryPage.tsx`. Navegación: `web/src/components/AdminNav.tsx`.

## US-5.1 Revisar los pedidos

**Estado:** Implementada  
**Como** administrador  
**quiero** filtrar, buscar y refrescar la lista  
**para** encontrar la solicitud que acaba de llegar.

Criterios:

- DADO que entro a `/admin` con rol admin
- CUANDO carga el panel
- ENTONCES veo el resumen por estado y la lista de pedidos

- DADO que escribo un nombre, un correo o un texto del uso, o acoto por estado y fechas
- CUANDO miro la lista
- ENTONCES solo quedan los pedidos que coinciden

- DADO que elijo "Actualizar lista"
- CUANDO termina la carga
- ENTONCES veo los pedidos tal como están en la base en ese momento

- DADO que no soy admin
- CUANDO abro `/admin`
- ENTONCES no gestiono pedidos ajenos

## US-5.2 Corregir fechas, uso y nota

**Estado:** Implementada para fechas, uso y nota. Las líneas están en US-5.4  
**Como** administrador  
**quiero** corregir retiro, devolución, uso y nota interna de una reserva no terminal  
**para** dejar el pedido como quedó acordado en la bodega.

Criterios:

- DADO que el pedido no está Rechazado, Cancelado ni Completado
- CUANDO guardo la edición con un horario de lunes a viernes entre 09:00 y 18:00
- ENTONCES esos campos quedan guardados

- DADO que confirmo el retiro de un pedido Aprobado
- CUANDO elijo "Confirmar retiro"
- ENTONCES pasa a En préstamo

- DADO que está En préstamo
- CUANDO confirmo la devolución
- ENTONCES pasa a Completada

## US-5.3 Marcar el estado real de cada unidad

**Estado:** Implementada  
**Pantalla:** `/admin/inventario`  
**Como** administrador  
**quiero** marcar Disponible, Ocupado, En reparación, Dañado o Extraviado, y dejar una nota  
**para** que el estudiante vea solo lo que puede pedir.

Criterios:

- DADO que marco una unidad En reparación y escribo una nota
- CUANDO el estudiante abre el catálogo
- ENTONCES ve la unidad con la nota y no puede reservarla

- DADO que la marco Dañada o Extraviada
- CUANDO el estudiante abre el catálogo
- ENTONCES no la ve

- DADO que otra solicitud ya tomó la unidad
- CUANDO miro el inventario
- ENTONCES figura Ocupada. La primera solicitud en llegar es la que la aparta

## US-5.4 Cambiar los productos de una reserva

**Estado:** Pendiente 16 dic. Prioridad alta. Visita, minuto 08:00  
**Como** administrador  
**quiero** agregar y quitar productos de una reserva usando todo el catálogo  
**para** corregir el pedido sin pedirle al estudiante que vuelva a armar el carrito.

Criterios:

- DADO que abro una reserva no terminal
- CUANDO busco un equipo que no estaba en el carrito original y lo agrego
- ENTONCES la reserva queda con esa línea y la unidad se aparta si estaba Disponible

- DADO que quito una línea de la reserva
- CUANDO guardo
- ENTONCES esa línea ya no sale en el comprobante y la unidad vuelve a Disponible si ninguna otra solicitud la tiene

- DADO que la unidad está Dañada, Extraviada o En reparación
- CUANDO intento agregarla
- ENTONCES el admin ve el estado y la reserva no la toma como disponible
