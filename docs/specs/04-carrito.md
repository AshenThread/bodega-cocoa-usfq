# Spec: carrito y envío de la solicitud

**Historias:** US-3.1, US-3.2, US-3.3, US-3.4  
**Estado:** implementada. Uso opcional, calendario en gris y carrito fijo en el celular.  
**Pantalla:** `/carrito`

## Líneas

- Solo hay carrito con sesión. Sin sesión, `/carrito` redirige a `/login`.
- Se busca el pedido del usuario con estado `en_carrito`. Si no existe, se crea al agregar la primera línea, con `cart_expires_at` a 60 minutos (`CART_TTL_MS`).
- Tipos de línea: `asset` (unidad), `stock` (cantidad 1 en el alta actual) y `kit` (una línea).
- Cada alta renueva los 60 minutos (`touchExpiry`).
- Quitar línea borra esa fila de `order_items`.
- Duplicar la misma unidad devuelve el mensaje de que ya está en el carrito (código `23505`).

## Envío

- El uso es opcional y es el primer campo del formulario. Si se escribe, máximo 280 caracteres. Vacío se guarda como null.
- Retiro y devolución usan `ScheduleField`: domingo, sábado y las horas fuera de 09:00 a 18:00 se ven deshabilitadas, en gris. A las 18:00 solo el minuto 00 está habilitado.
- El valor inicial es el siguiente día hábil a las 09:00, con devolución a las 18:00. Si el retiro ya es a las 18:00, la devolución pasa al siguiente día hábil a las 09:00.
- `scheduleAllowsSaturday` abre el sábado solo cuando todas las líneas son espacios. Hoy `currentLineKinds` marca cada línea como equipo, porque el catálogo demo no tiene espacios.
- `validateBodegaSchedule` repite la misma regla al enviar, por si el valor llega alterado.
- Si pasa, el pedido pasa a `pendiente`, guarda `use_comment`, `pickup_at`, `return_at` y limpia `cart_expires_at`.

## Expiración

- Al refrescar, si `cart_expires_at` ya pasó, se borra el pedido y el carrito queda vacío.
- La pantalla muestra "Expira:" con fecha y hora locales.

## Celular

- En 860 px o menos, la barra muestra un enlace fijo al carrito, con un ícono y el número de artículos, también cuando el menú está cerrado.
- El enlace del menú se oculta en ese ancho para no repetir el control.
- En escritorio sigue el enlace de texto "Carrito (n)".

## Verificación

1. Con estudiante, agregar dos unidades y un kit. `/carrito` muestra tres líneas.
2. Enviar sin comentario, un martes de 10:00 a 16:00: estado Pendiente de aprobación y carrito vacío.
3. El domingo y el sábado se ven en gris y no se pueden elegir. Las horas 00 a 08 y 19 a 23 también.
4. Dejar un carrito más de 60 minutos y recargar: queda vacío.
5. En un viewport de 390 px, el ícono del carrito se ve en la barra con la cantidad, con el menú cerrado.
