# Épica 3. Proceso de reserva

Pantallas: `web/src/pages/CartPage.tsx`, `web/src/pages/MyOrdersPage.tsx`. Estado del carrito: `web/src/context/CartContext.tsx`.

## US-3.1 Armar un pedido con varias líneas

**Estado:** Implementada  
**Como** estudiante  
**quiero** juntar varios equipos, un stock y un kit en un solo carrito  
**para** mandar una sola solicitud.

Criterios:

- DADO que agrego dos unidades distintas
- CUANDO abro `/carrito`
- ENTONCES veo las dos líneas, con cantidad e identificador

- DADO que intento agregar la misma unidad otra vez
- CUANDO confirmo
- ENTONCES veo que ya está en el carrito y no se duplica

- DADO que quito una línea
- CUANDO confirmo
- ENTONCES desaparece solo esa línea

## US-3.2 Enviar la solicitud a aprobación

**Estado:** Implementada  
**Como** estudiante  
**quiero** enviar el carrito con retiro y devolución  
**para** que la bodega lo revise.

Criterios:

- DADO que el carrito tiene al menos una línea y no escribo el uso
- CUANDO envío con un horario válido
- ENTONCES la solicitud se crea igual. El campo de uso se ve arriba y no es obligatorio

- DADO que miro el calendario
- CUANDO el día es domingo, o sábado y la línea es un equipo, o la hora está fuera de 09:00 a 18:00
- ENTONCES esa opción se ve deshabilitada, en gris, y no puedo elegirla

- DADO que la línea es un aula o un espacio
- CUANDO el día es sábado y la hora está entre 09:00 y 18:00
- ENTONCES sí puedo elegirlo. Hoy el catálogo demo no tiene espacios, así que esta rama no se ve todavía

## US-3.3 Ver cuánto le queda al carrito

**Estado:** Implementada  
**Como** estudiante  
**quiero** saber que el carrito dura 60 minutos  
**para** enviarlo antes de que se borre.

Criterios:

- DADO que tengo un carrito abierto
- CUANDO miro `/carrito`
- ENTONCES veo la hora de expiración

- DADO que pasaron 60 minutos sin enviar
- CUANDO vuelvo a cargar el carrito
- ENTONCES el pedido en `en_carrito` se elimina y el carrito se ve vacío

## US-3.4 Ver el carrito en el celular

**Estado:** Implementada  
**Como** estudiante en el teléfono  
**quiero** ver el carrito fijo arriba, con la cantidad  
**para** saber cuántos ítems llevo sin abrir el menú.

Criterios:

- DADO que hay ítems en el carrito y el ancho es de 860 px o menos
- CUANDO miro la barra, con el menú cerrado
- ENTONCES veo un ícono con el número de ítems, y ese enlace abre `/carrito`

- DADO que el carrito está vacío
- CUANDO miro el mismo ícono
- ENTONCES el número es 0

## US-3.5 Seguir mis reservas y cancelar a tiempo

**Estado:** Implementada  
**Pantalla:** `web/src/pages/MyOrdersPage.tsx`  
**Como** estudiante  
**quiero** ver el estado de lo que envié y cancelar si todavía falta tiempo  
**para** no depender de un mensaje a la bodega.

Criterios:

- DADO que envié una solicitud
- CUANDO abro `/mis-reservas`
- ENTONCES veo el estado con texto (Pendiente de aprobación, Aprobada, Rechazada, Cancelada, y los siguientes si aplica)

- DADO que faltan 60 minutos o más para el retiro y el estado es Pendiente o Aprobada
- CUANDO cancelo
- ENTONCES el pedido pasa a Cancelada

- DADO que faltan menos de 60 minutos para el retiro
- CUANDO intento cancelar
- ENTONCES veo que solo se puede con 60 minutos de anticipación y el estado no cambia

## US-3.6 Cerrar una fecha exacta

**Estado:** Pendiente. Decisión del equipo, 3 dic 2026  
**Como** administrador  
**quiero** cerrar un día concreto y, si quiero, dejar una nota  
**para** que nadie envíe un pedido en un feriado que no estaba programado.

Criterios:

- DADO que cierro una fecha
- CUANDO un estudiante arma el pedido
- ENTONCES ese día se ve deshabilitado y no puede elegirlo

- DADO que no escribo la nota
- CUANDO guardo el cierre
- ENTONCES el día queda cerrado igual

- DADO que escribo por qué
- CUANDO el estudiante ve ese día
- ENTONCES puede leer la nota

No se carga una lista de feriados ni el calendario del semestre.
