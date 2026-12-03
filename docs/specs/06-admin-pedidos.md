# Spec: panel de pedidos

**Historias:** US-4.1, US-4.3, US-5.1, US-5.2, US-5.4  
**Estado:** implementada, incluida la edición de líneas contra el catálogo  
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
- "Editar reserva" abre el uso, el calendario, la nota y los productos del pedido.
- Agregar y quitar escriben al momento en `order_items`. Una unidad solo entra si está Disponible. El trigger la pasa a Ocupada. Al quitarla, vuelve a Disponible si ningún otro pedido la tiene.
- Dañada, extraviada, en reparación u ocupada se ven con su estado y el botón no la agrega.
- Un kit entra como una sola línea. El buscador usa `v_catalogo` y `v_kits`.
- Guardar cambios actualiza uso, fechas y nota. El calendario sigue deshabilitando domingo, sábado y horas fuera de 09:00 a 18:00. El uso, si se escribe, llega a 280 caracteres. No es el botón que mueve las líneas.

## Verificación

1. Estudiante no entra al panel: ve el aviso de solo administradores.
2. Admin aprueba un pendiente. El estudiante, en Mis reservas, ve Aprobada.
3. Rechazar otro pendiente lo deja en Rechazada.
4. Actualizar lista refleja un pedido recién enviado.
5. Exportar CSV baja tantas filas como muestra el botón.
6. En Editar reserva, buscar un equipo disponible lo agrega al pedido. Una unidad dañada o en reparación muestra su estado y no se agrega. Quitar una línea la saca del pedido.
