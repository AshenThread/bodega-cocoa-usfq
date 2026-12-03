# Épica 4. Aprobación y documentos

La decisión es siempre humana. El comprobante es lo que el estudiante lleva al salir de la universidad.

## US-4.1 Aprobar o rechazar el pedido completo

**Estado:** Implementada  
**Pantalla:** `web/src/pages/AdminOrdersPage.tsx`  
**Como** administrador  
**quiero** aprobar o rechazar un pedido pendiente, con una nota si hace falta  
**para** decidir el préstamo sin que el sistema lo haga solo.

Criterios:

- DADO que un pedido está Pendiente de aprobación
- CUANDO elijo Aprobar
- ENTONCES pasa a Aprobada, queda la hora de la decisión y la nota si escribí una

- DADO el mismo pedido pendiente
- CUANDO elijo Rechazar
- ENTONCES pasa a Rechazada y el estudiante lo ve así en Mis reservas

- DADO que el pedido ya no está pendiente
- CUANDO miro las acciones
- ENTONCES no aparecen Aprobar y Rechazar otra vez

## US-4.2 Descargar el comprobante

**Estado:** Implementada  
**Como** estudiante con una reserva, o como admin que la consulta  
**quiero** descargar el comprobante  
**para** imprimirlo y salir de la U con el papel.

Criterios:

- DADO que la reserva tiene líneas
- CUANDO elijo descargar el comprobante
- ENTONCES bajo un PDF A5 con el identificador corto, las líneas, el retiro, la devolución, la persona y el estado

- DADO que imprimo dos páginas por hoja
- CUANDO el PDF abre
- ENTONCES las dos copias caben en una A4

## US-4.3 Exportar las reservas

**Estado:** Implementada como CSV de lo filtrado. Deuda D07  
**Como** administrador  
**quiero** llevarme las reservas que estoy viendo  
**para** el corte del mes.

Criterios:

- DADO que filtré el listado
- CUANDO elijo Exportar CSV
- ENTONCES bajo un archivo con id, estado, usuario, uso, retiro, devolución y líneas, y la cantidad del botón coincide con las filas filtradas

## US-4.4 Avisar por correo

**Estado:** No implementada. Sigue en el MVP y no está en la lista corta del 16 dic  
**Como** estudiante y como administrador  
**quiero** correo al enviar, al aprobar o rechazar, y en el atraso  
**para** no depender de entrar a la página para enterarme.

Criterios:

- DADO que envío una solicitud
- CUANDO queda en Pendiente
- ENTONCES el admin recibe el aviso y yo recibo la confirmación de envío

- DADO que el admin aprueba o rechaza
- CUANDO guarda la decisión
- ENTONCES yo recibo esa decisión

No se construye antes de los puntos 1 a 7 de la visita, salvo que el cliente lo pida.
