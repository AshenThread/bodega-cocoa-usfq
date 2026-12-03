# Spec: mis reservas

**Historia:** US-3.5  
**Estado:** implementada  
**Pantalla:** `/mis-reservas`

## Comportamiento

- Sin sesión redirige a `/login`.
- Carga los pedidos del usuario en `orders`, con `order_items`, los más recientes primero. No incluye el carrito abierto: esa consulta del estudiante está pensada para lo ya enviado. El carrito vive en `/carrito`.
- Estados de pantalla: cargando, error, vacío ("Aún no tienes reservas." más enlace al catálogo), lista.
- Cada pedido muestra estado con texto (`OrderStatusBadge`), uso si existe, líneas, retiro y devolución.
- "Descargar comprobante" llama a `downloadOrderReceiptPdf`. El detalle del PDF está en la spec 08.
- Cancelar solo se ofrece en `pendiente` o `aprobada`.
- Si faltan menos de 60 minutos para `pickup_at`, no se actualiza y el mensaje es "Solo puedes cancelar con mínimo 60 minutos de anticipación."
- Si alcanza el plazo, el estado pasa a `cancelada`.

## Qué no hace

- No edita las líneas.
- No reabre una reserva cancelada o rechazada.

## Verificación

1. Después de enviar, el estudiante ve Pendiente de aprobación en `/mis-reservas`.
2. Cancelar con el retiro a más de una hora: pasa a Cancelada.
3. Cancelar con el retiro a menos de una hora: el mensaje de anticipación y el estado igual.
4. El botón de comprobante baja un PDF.
