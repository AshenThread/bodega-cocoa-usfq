# Deuda técnica

**Proyecto:** Bodega COCOA USFQ  
**Fecha:** 2 de diciembre de 2026  
**Para qué existe este archivo:** anotar el atajo y lo que quedó pendiente, con el archivo donde vive. Si algo de esta lista ya está hecho, se borra la fila. No se usa para esconder una decisión del cliente: esas están en el PRD y en la visita del 2 dic.

## Atajos del prototipo mostrado el 2 dic

| ID | Atajo | Dónde | Qué hay que hacer |
|----|--------|-------|-------------------|
| D03 | "Editar reserva" cambia fechas, uso y nota. No agrega ni quita productos del catálogo | `web/src/pages/AdminOrdersPage.tsx` | Prioridad alta de la visita. Buscador del catálogo dentro de la reserva |
| D04 | No hay formulario para crear un equipo. El catálogo demo se cargó por SQL y CSV | `catalogo_demo_estudiantes/`, no hay pantalla de alta | Formulario en el admin, con foto, que escriba en Supabase. Sin Excel operativo |
| D05 | Los kits se leen de `v_kits` y se reservan enteros. No se arman ni se desarman | `web/src/pages/KitsPage.tsx` | Alta, añadir pieza, quitar pieza, desarmar |
| D07 | La exportación es CSV de lo filtrado, no un libro mensual .xlsx | `downloadOrdersCsv` en `web/src/lib/orderReceipt.ts` | El cliente habló de exportación mensual y le gustó la que vio. Dejar explícito el corte del mes. El CSV abre en Excel y por ahora alcanza, con esa salvedad |
| D09 | Cualquier correo `@usfq.edu.ec` puede crear cuenta. El PRD deja las cuentas en manos del admin. El primer registro de la demo queda como admin | `web/src/pages/LoginPage.tsx`, `web/src/context/AuthContext.tsx` | Cerrar el registro público antes de un uso real. Crear las cuentas desde el admin |
| D10 | `blocked_until` y `block_reason` existen en `profiles` y no hay pantalla para bloquear | `web/src/types/orders.ts` | Pantalla de bloqueo cuando entre el corte de usuarios. No la pidieron el 2 dic |
| D11 | No hay correos (solicitud, decisión, atraso) | No hay función de envío | Sigue en el MVP (§3 ítem 8) y no entró al recorrido del 2 dic |
| D12 | `atrasada` no se marca sola a los 30 minutos. El admin aprieta "Marcar atrasada" | `web/src/pages/AdminOrdersPage.tsx` | Un job o una revisión al cargar el panel. La sanción sigue siendo manual |
| D13 | La unidad pasa a `ocupado` también mientras está solo en el carrito (`en_carrito`), no únicamente cuando la solicitud ya se envió | `supabase/migrations/20261201143000_asset_status_control_and_occupancy.sql` | La bodega aprobó el apartado por orden de llegada de las solicitudes. Conviene no dejar una unidad bloqueada por un carrito que luego expira, si el delete no dispara el trigger |
| D14 | La migración de pedidos en el repo es un comentario, no el SQL completo. La fuente que corrió está en el proyecto Supabase | `supabase/migrations/20261130170000_orders_profiles_rls.sql` | Volcar el SQL aplicado para que el repo pueda reconstruir el esquema |
| D15 | Google Fonts en el `<head>` bloquea el primer render | `web/index.html` | Self-host de las OFL cuando se cierre la tipografía |
| D17 | No hay espacios ni aulas en el catálogo demo, y la regla del sábado ya está cerrada | PRD §4.5 | Hace falta el modelo antes de poder demostrar la excepción del sábado con datos |
| D18 | La tipografía del sistema (IBM Plex Sans, Libre Baskerville, Cinzel) ya está cargada, y el equipo dijo en la visita que el cambio sigue pendiente | `DESIGN.md`, `web/src/index.css` | Cerrar contra el brand board qué falta: pesos, títulos o un reemplazo. No inventar otra familia |
| D19 | `baja` sigue en el check de la base y en el código, mapeada como no visible. La bodega nombró dañado y extraviado, no "baja" | `web/src/lib/assetStatus.ts` | Dejar de ofrecer `baja` en la UI. Conservarla solo si hace falta leer filas viejas |

## Qué no es deuda

- Aprobación manual del pedido completo. Es la regla.
- Catálogo demo de 30 productos, 100 unidades, 5 kits. Es el set de la entrega, no un recorte accidental.
- Contraseñas demo fuera del repo. Tienen que seguir fuera.
