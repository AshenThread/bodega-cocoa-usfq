# Spec: panel de pedidos

**Historias:** US-4.1, US-4.3, US-5.1, US-5.2  
**Estado:** implementada para decisión, filtros, export CSV, fechas y notas. Sin edición de líneas (US-5.4)  
**Pantalla:** `/admin`

## Acceso

- Sin sesión redirige a `/login`.
- Con sesión y sin rol admin muestra "Solo administradores pueden ver este panel." y no carga pedidos.

## Lista

- Lee `orders` con `order_items` y el perfil del solicitante. Excluye `en_carrito`. Orden: más recientes primero.
- Resumen por estado: pendiente, aprobada, en préstamo, atrasada, rechazada, cancelada.
- Filtro inicial: `activas` (esconde rechazada, cancelada y completada). También se puede filtrar por un estado o ver todas.
- Búsqueda sobre nombre, correo, uso, nota y etiquetas de las líneas.
- Rango de fechas sobre `created_at`.
- "Actualizar lista" vuelve a consultar.
- "Exportar CSV (n)" descarga las filas filtradas. Columnas: `id`, `estado`, `solicitante`, `email`, `creado`, `retiro`, `devolucion`, `items`, `comentario_uso`, `nota_admin`. El archivo abre en Excel. No es un .xlsx mensual armado aparte. Deuda D07.
- "Limpiar filtros" vuelve a activas y borra búsqueda y fechas.

## Decisión

- En un pedido `pendiente`, Aprobar lo pasa a `aprobada` y Rechazar a `rechazada`.
- Guarda `decided_at`, `decided_by` y `admin_note` si hay texto en la nota.
- La condición del update exige que siga en `pendiente`. No se puede aprobar dos veces.

## Operación posterior

Estados editables: `pendiente`, `aprobada`, `en_prestamo`, `atrasada`.

- Aprobada: "Confirmar retiro" pasa a `en_prestamo`.
- En préstamo: "Confirmar devolución" pasa a `completada`, y "Marcar atrasada" pasa a `atrasada`.
- Atrasada: "Confirmar devolución" pasa a `completada`.
- Pendiente o aprobada: "Cancelar pedido" pasa a `cancelada` y deja una nota.
- "Editar reserva" abre retiro, devolución, comentario y nota interna.
- Guardar esa edición usa el mismo calendario: domingo, sábado y horas fuera de 09:00 a 18:00 quedan deshabilitados. El uso, si se escribe, llega a 280 caracteres. Vacío se guarda como null.
- Esa edición no agrega ni quita productos. Deuda D03. La historia que lo cubre es US-5.4.

## Verificación

1. Estudiante no entra al panel: ve el aviso de solo administradores.
2. Admin aprueba un pendiente. El estudiante, en Mis reservas, ve Aprobada.
3. Rechazar otro pendiente lo deja en Rechazada.
4. Actualizar lista refleja un pedido recién enviado.
5. Exportar CSV baja tantas filas como muestra el botón.
6. Editar reserva cambia la hora y no ofrece el catálogo para sumar un equipo.
