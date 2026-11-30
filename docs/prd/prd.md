# PRD — Bodega COCOA USFQ

**Proyecto Final · Web Development 3**  
**Equipo:** Grupo 1  
**Integrantes:** Ismael Zambrano, Paula Hidalgo, Amelia Duclos  
**Fecha:** 30 de noviembre de 2026  
**Versión:** 1.2 (ciclo de estados, reglas con cifras, prioridad 2 dic)

## 1. Problema y objetivo

La Bodega COCOA de la Universidad San Francisco de Quito administra el préstamo de equipos de cine, periodismo y comunicación, así como espacios (como el estudio de TV). La plataforma web actual presenta fallas graves: el carrito se borra al agregar más de un ítem, hay problemas de inicio de sesión y recuperación de contraseña, no envía notificaciones y no es usable ni para estudiantes ni para administradores. Esto genera hasta 10 solicitudes manuales por hora al administrador.

**Objetivo:** Desarrollar una plataforma web que permita a usuarios (estudiantes y profesores) armar un **pedido/reserva multi-ítem** (por ejemplo varias cámaras y un espacio en la misma solicitud), enviarlo a revisión, y que el **administrador apruebe o rechace** ese pedido de forma manual. Incluye selección de unidades específicas, notificaciones por correo, PDF, **reportes exportables a Excel**, y gestión completa de inventario/usuarios por el admin.

## 2. Usuarios

| Perfil | Descripción | Necesidades principales |
|--------|-------------|-------------------------|
| Usuario general (estudiante o profesor) | Miembro de la comunidad USFQ con correo institucional | Armar un pedido con uno o más equipos/espacios/kits, ver disponibilidad y estado, enviar solicitud, recibir confirmación o rechazo, cancelar con anticipación, descargar PDF |
| Administrador | Personal de la Bodega (Santiago y Luis Daniel) | Revisar cada pedido, **aprobar o rechazar** manualmente, editar cualquier reserva, gestionar inventario, bloquear usuarios, ver resumen, exportar reportes a Excel, recibir notificaciones |

Acceso exclusivo con correo institucional. El administrador es el único que crea y elimina cuentas.

## 3. Alcance del MVP

Funcionalidades que el cliente podrá probar en el avance 3 y/o en la presentación final (prioridad en §3.1):

1. Autenticación solo con correo institucional (`@usfq.edu.ec` — supuesto §7) y gestión de usuarios exclusiva del administrador.
2. Catálogo de equipos, kits y espacios con fotos, estado de mantenimiento visible y selección de unidad específica (ID único / asset) o cantidad (stock).
3. Carrito / pedido multi-ítem: varios equipos y/o un espacio (u otros ítems) en **una sola solicitud**.
4. Selección de fecha y horario en formato **24 horas**; slots de retiro/devolución solo dentro del horario de atención de la Bodega (**lun–vie 09:00–18:00**, supuesto §7).
5. Solicitud de reserva con comentario de uso obligatorio (**20–280 caracteres**).
6. **Aprobación o rechazo manual de cada pedido completo** por el administrador (nada automatizado).
7. Ciclo de estados de reserva visible en UI (texto + color), según §4.1.
8. Notificaciones por correo: al administrador (nueva solicitud y confirmación de decisión) y al usuario (solicitud enviada y aprobación/rechazo).
9. Generación automática de PDF por reserva/pedido.
10. Cancelación por el usuario con **≥ 60 minutos** de anticipación respecto a la hora de retiro.
11. Expiración del carrito a los **60 minutos** si no se completa la solicitud.
12. Panel de administrador con resumen del total de reservas y capacidad de editar cualquier reserva.
13. Visualización de equipos en mantenimiento (aparecen con nota; no se agregan al carrito como disponibles).
14. Gestión de ítems dañados/extraviados o baja (solo admin; ocultos al usuario).
15. Bloqueo temporal de usuarios por el administrador (con razón; desbloqueo automático por el tiempo definido al bloquear; default **7 días** — supuesto §7).
16. Diseño responsive: viewport móvil ≥ 360 px y escritorio ≥ 1280 px; targets táctiles ≥ 44 px; admin optimizado para escritorio.
17. Restricciones de días de **retiro** y **devolución** por categoría (validación en UI + revisión admin) — matriz §4.5.
18. **Exportación de reportes a Excel (.xlsx)** desde el panel admin: listado de reservas (filtros por rango de fechas y estado) e inventario (assets/stock con estado). Requisito de las entrevistas.

### 3.1 Prioridad para el 2 de diciembre de 2026 (Avance #3)

Lo que debe poder demostrarse ese día. El resto del §3 queda para la presentación final.

| Prioridad | Ítems del alcance | Criterio de demo |
|-----------|-------------------|------------------|
| **P0 — debe estar** | 1 (auth), 2 (catálogo — ya en demo), 3 (carrito multi-ítem), 5 (comentario), 6 (aprobar/rechazar), 7 (estados visibles al menos: En carrito → Pendiente → Aprobada / Rechazada / Cancelada) | Usuario envía pedido; admin decide; estados se ven en UI |
| **P1 — si alcanza** | 4 (fechas/horario con slots 09:00–18:00), 10 (cancelación ≥ 60 min), 11 (carrito 60 min), 12 (panel resumen + editar), 13 (mantenimiento) | Flujo operable de punta a punta sin Excel ni PDF |
| **P2 — después del 2 dic** | 8 (correos), 9 (PDF), 14–15 (baja/bloqueo), 16 (pulido responsive), 17 (matriz días completa), 18 (Excel) | Presentación final |

## 4. Reglas de negocio

### 4.1 Ciclo de estados de una reserva

Fuente de verdad para UI (`DESIGN.md`) y código. Cada estado tiene **código**, **texto visible** y **transiciones permitidas**.

| Estado | Código | Quién lo dispara | Terminal |
|--------|--------|------------------|----------|
| En carrito | `en_carrito` | Usuario agrega ítems (borrador; no es reserva formal) | No |
| Pendiente de aprobación | `pendiente` | Usuario envía el pedido | No |
| Aprobada | `aprobada` | Admin aprueba el pedido completo | No |
| Rechazada | `rechazada` | Admin rechaza el pedido completo | Sí |
| Cancelada | `cancelada` | Usuario (≥ 60 min antes del retiro) o admin | Sí |
| En préstamo | `en_prestamo` | Admin confirma el retiro físico | No |
| Atrasada | `atrasada` | Sistema marca al superar hora de devolución + tolerancia (§4.3); sanción manual | No |
| Completada | `completada` | Admin confirma la devolución | Sí |

**Transiciones permitidas:**

```
en_carrito → pendiente
pendiente  → aprobada | rechazada | cancelada
aprobada   → en_prestamo | cancelada
en_prestamo → completada | atrasada
atrasada   → completada
```

**Reglas del ciclo:**
1. No hay aprobación parcial por línea (supuesto §7): la decisión aplica al **pedido completo**.
2. `en_carrito` expira a los **60 minutos** sin envío → se vacía; no deja registro de reserva.
3. Cancelación de usuario solo desde `pendiente` o `aprobada`, y solo si faltan **≥ 60 minutos** para la hora de retiro.
4. `atrasada` no implica sanción automática: el admin revisa y aplica bloqueo si corresponde.
5. El admin puede editar cualquier reserva no terminal y forzar transiciones operativas (retiro/devolución).

### 4.2 Pedido multi-ítem y decisión del administrador

1. Un **pedido** pertenece a un estudiante/profesor y puede incluir **múltiples líneas** (ej. 3 cámaras + 1 espacio + kits).
2. Cada línea referencia una unidad concreta:
   - **`assets`**: equipo con número de serie / ID único.
   - **`stock_items`**: ítems sin serie, por cantidad (≥ 1).
   - **`kits`**: un kit = **una línea** de carrito (supuesto §7); el contenido se muestra en detalle.
   - **Espacios**: mismo flujo de disponibilidad (modelo pendiente — supuesto §7: tabla propia o producto tipo espacio).
3. Al enviar, el estado pasa a **`pendiente`**.
4. El administrador **revisa, aprueba o rechaza** el pedido completo. Nada automatizado.
5. Tras aprobar o rechazar, se notifica al usuario y (según reglas de correo) al administrador.

### 4.3 Calendario, horario, carrito y tolerancia

6. **Horario de atención de la Bodega (supuesto provisional):** lunes a viernes, **09:00–18:00** (hora de Ecuador, UTC−5). No hay atención sábados, domingos ni feriados universitarios hasta confirmar calendario (§7).
7. La UI muestra horarios en formato **24 horas** (`HH:mm`). Los slots elegibles de retiro y devolución están **dentro** del horario de atención; no se puede elegir 22:00 si la bodega cierra a las 18:00.
8. No hay límite de duración de la reserva (incluso todo el semestre), pero el comentario de uso es obligatorio (**20–280 caracteres**).
9. **Tolerancia de atraso en devolución:** **30 minutos** máximo aceptable después de la hora pactada (el cliente indicó rango 15–30; se fija el techo en 30 para poder comprobarlo). Pasado ese margen, el pedido pasa a `atrasada` y la revisión/sanción es **manual**.
10. Avisos por correo de atraso: **10 minutos antes** de la hora de devolución y **30 minutos después**.
11. Cancelación por el usuario: **≥ 60 minutos** antes de la hora de retiro.
12. El carrito (`en_carrito`) expira a los **60 minutos** sin completar el envío.
13. No se permiten renovaciones: hay que crear un pedido nuevo.
14. Notificaciones por correo:
    - Administrador: nueva solicitud y confirmación de su decisión.
    - Usuario: confirmación de envío y aprobación/rechazo.

### 4.4 Inventario, bloqueos y documentos

15. Equipo en **mantenimiento**: visible en catálogo con nota; **no** se agrega al carrito como disponible.
16. Ítems `baja` / dañados / extraviados: **ocultos** del catálogo de usuarios; solo admin (mapeo `baja` → dañado/extraviado pendiente — supuesto §7).
17. El administrador puede bloquear usuarios (atraso o daño) con razón; desbloqueo automático al vencer el plazo (default **7 días** si no se indica otro).
18. El administrador puede editar cualquier reserva no terminal.
19. Cada reserva/pedido genera un **PDF** con: líneas del pedido, fechas/horarios de retiro y devolución, usuario, comentario de uso y estado.
20. El administrador puede **exportar a Excel (.xlsx)** reportes de reservas (por fechas/estado) e inventario (estado de assets/stock).
21. Nombre de la plataforma y de la página: **Bodega COCOA USFQ**.

### 4.5 Estados de inventario (catálogo demo → UI)

| Estado en catálogo (`assets.status`) | Visible usuario | Texto UI |
|--------------------------------------|-----------------|----------|
| `disponible` | Sí | Disponible |
| `mantenimiento` | Sí (con nota) | En mantenimiento |
| `baja` | No (solo admin) | Baja — mapear a Dañado / Extraviado (supuesto: tratar como no prestable) |

<!-- PRD:REGLAS-DIAS -->
### 4.6 Matriz de días de retiro y devolución (por categoría)

Fuente de categorías: `catalogo_demo_estudiantes` (13 categorías).  
**No inventar valores del cliente:** celdas en `PENDIENTE` hasta confirmar.  
**Supuesto provisional comprobables:** si una categoría no tiene regla confirmada, se aplica **Lun–Vie** para retiro y devolución; **Cámaras** no se **devuelven** los sábados (ejemplo del cliente el 11/11/26 — se aplica aunque el resto de la fila siga PENDIENTE).

| Categoría | Días retiro permitidos | Días devolución permitidos | Notas | Estado |
|-----------|------------------------|----------------------------|-------|--------|
| Accesorios de Cámara | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Accesorios de Video | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Cámaras | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie (sin sábados) | Cliente: no devolver sábados | Parcial |
| Foto | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Grabadoras y Mezcladoras | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Grip | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Interactividad | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Luces y Accesorios | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| MOJO | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Medios interactivos | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Microfonía y Accesorios | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Trípodes | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| Óptica | PENDIENTE → Lun–Vie | PENDIENTE → Lun–Vie | Supuesto default | Abierto |
| *(default sin regla)* | Lun–Vie | Lun–Vie | Hasta confirmar | Supuesto |

Si el carrito mezcla categorías, el pedido solo es válido si **todos** los ítems permiten el día de retiro y el de devolución elegidos; si no, la UI bloquea el envío.

Checklist operativo: [`docs/prd/huecos-prd.md`](huecos-prd.md).
<!-- /PRD:REGLAS-DIAS -->

## 5. Fuera de alcance

| Ítem | Por qué queda fuera |
|------|---------------------|
| Bot de WhatsApp | El cliente lo mencionó como deseo adicional; no es prioritario frente al flujo web de reserva/aprobación y no cabe en el plazo del curso. |
| Aprobación automática de reservas | El cliente exigió revisión manual («nada automatizado»). |
| Renovación de reservas | El cliente lo descartó explícitamente el 11/11/26; se crea un pedido nuevo. |
| Registro libre de usuarios | Solo el administrador crea/elimina cuentas (control de acceso institucional). |
| Integraciones externas (ERP, LMS, pagos, etc.) | Fuera del alcance académico; el stack acordado es correo institucional + Supabase + PDF/Excel + Render. |
| Gestión completa de sanciones económicas o de daños | El cliente necesita registro y bloqueo temporal; el cobro/proceso legal no es parte del MVP. |
| App nativa móvil | El requisito es web responsive; una app store no está en el plazo ni en el presupuesto del curso. |

## 6. Decisiones del cliente

### Visita 11/11/26
- Reserva conjunta de más de un equipo: sí.
- Selección de ítem específico aunque haya varios iguales: sí.
- Sin límite de tiempo de reserva + comentario corto de uso.
- Avisos de atraso: 10 min antes y 30 min después. Revisión manual.
- Equipo en mantenimiento: visible con nota.
- Restricciones de devolución por tipo de ítem y día (ej. cámaras no los sábados).
- Notificaciones bidireccionales por correo.
- Reserva por ítem con ID único.
- No hay renovación de reservas.
- Admin puede bloquear usuarios (razón + desbaneo por tiempo).
- Ítems dañados/extraviados: ocultos del front.
- Atraso máximo: rango 15–30 min → **fijado en 30 min** para comprobación (§4.3).
- Cancelación: mínimo 1 hora antes.
- Carrito expira a 1 hora.
- Admin puede editar reservas de cualquier usuario.
- Nada automatizado.
- Cada reserva genera PDF.
- Responsive prioritario; admin mejor en computadora.
- Sistema de 24 horas.
- Nombre obligatorio: Bodega COCOA USFQ.

### Confirmación posterior (pedido / admin)
- El estudiante puede poner **varias cosas en un mismo pedido** (ej. 3 cámaras y un espacio).
- El **admin revisa, aprueba o rechaza** ese pedido (decisión manual del administrador).

### Entrevistas (avance 1 / documentos D2L)
- Necesidad de **reportes exportables a Excel** para el administrador (reservas e inventario) → alcance §3 ítem 18.

## 7. Supuestos y preguntas abiertas

**Supuestos provisionales (vigentes hasta confirmar lo contrario):**

| # | Tema | Supuesto que usamos |
|---|------|---------------------|
| S1 | Dominio de correo | Solo `@usfq.edu.ec` |
| S2 | Horario físico | Lun–vie **09:00–18:00** (UTC−5); UI en 24h; slots solo en ese rango |
| S3 | Tolerancia de atraso | **30 minutos** tras la hora de devolución |
| S4 | Comentario de uso | **20–280** caracteres |
| S5 | Kits en carrito | Un kit = **una** línea |
| S6 | `stock_items` | Se eligen por **cantidad** (≥ 1), no por unidad serializada |
| S7 | Aprobación | Solo **pedido completo**, no por línea |
| S8 | `baja` | No prestable; visible solo admin; UI admin etiqueta «Baja» hasta separar dañado/extraviado |
| S9 | Bloqueo default | **7 días** si el admin no indica otra duración |
| S10 | Espacios | Mismo flujo de reserva; modelo: producto/categoría «Espacios» o tabla `spaces` en el mismo pedido |
| S11 | PDF | Líneas, fechas/horarios retiro–devolución, usuario, comentario, estado |
| S12 | Excel | Dos reportes: reservas (fecha/estado) e inventario (assets/stock + estado) |
| S13 | Días por categoría | Default Lun–Vie; Cámaras sin devolución sábado |
| S14 | Feriados | Hasta tener calendario USFQ, solo se bloquean sáb–dom además del horario |
| S15 | Fotos | Bucket Supabase `catalogo` (demo) / Excel original del cliente |
| S16 | Infra | Catálogo en Supabase; app en Render; tablas de usuarios/reservas las diseña el equipo |

<!-- PRD:PREGUNTAS -->
**Preguntas abiertas (priorizadas — estado: Abierto | Parcial | Cerrado):**

| # | Pregunta | Estado | Supuesto mientras tanto |
|---|----------|--------|-------------------------|
| 1 | Matriz completa de días de retiro/devolución por categoría (¿excepciones por producto/kit?) | Abierto | S13 — Lun–Vie; Cámaras sin sábado en devolución |
| 2 | ¿Confirma el cliente lun–vie 09:00–18:00 como horario de atención? | Abierto | S2 |
| 3 | ¿Los kits se reservan como un solo ítem de carrito? | Abierto | S5 — sí, una línea |
| 4 | ¿`stock_items` solo por cantidad? | Abierto | S6 |
| 5 | Semántica de `baja` vs dañado / extraviado | Abierto | S8 |
| 6 | ¿Límite exacto del comentario de uso? | Abierto | S4 — 20–280 |
| 7 | ¿Contenido exacto del PDF? | Abierto | S11 |
| 8 | ¿Duración default del bloqueo? | Abierto | S9 — 7 días |
| 9 | Feriados y calendario de semestre | Abierto | S14 |
| 10 | ¿Dominio exacto de correo institucional? | Abierto | S1 — `@usfq.edu.ec` |
| 11 | ¿Aprobación parcial de líneas? | Abierto | S7 — no; pedido completo |
| 12 | ¿Cómo se modelan los espacios en el catálogo? | Abierto | S10 |
| 13 | Columnas exactas de los reportes Excel | Abierto | S12 |
<!-- /PRD:PREGUNTAS -->

## 8. Épicas del MVP

1. **Autenticación y gestión de usuarios** — Acceso institucional y control exclusivo del administrador sobre cuentas y bloqueos.
2. **Catálogo e inventario** — Productos, assets, stock, kits; estados; ocultamiento de baja/dañados.
3. **Proceso de reserva** — Pedido multi-ítem, ciclo de estados, fechas/horario, reglas de días, comentario, expiración del carrito.
4. **Aprobación, notificaciones y documentos** — Revisión manual, correos, PDF y export Excel.
5. **Panel de administración** — Resumen, edición de pedidos, inventario, usuarios y reportes.

## 9. Criterios de éxito y restricciones

**Criterios de éxito (comprobables):**
- Un usuario autenticado arma un pedido con ≥ 2 líneas y lo envía a `pendiente` sin ayuda del admin.
- El administrador cambia ese pedido a `aprobada` o `rechazada` en ≤ 3 clics desde el listado.
- Estados de reserva visibles con texto + color (contraste texto ≥ 4.5:1) en usuario y admin.
- Cancelación bloqueada si faltan &lt; 60 minutos para el retiro.
- Carrito vacío tras 60 minutos sin envío.
- Devolución &gt; 30 min tarde → estado `atrasada` sin sanción automática.
- Export Excel descarga un `.xlsx` con al menos id de reserva, usuario, fechas y estado.
- Objetivo operativo: reducir consultas manuales de ~10/hora a **1–2 ayudas/día** en operación normal.

**Restricciones:**
- Prototipo P0 demostrable el **2 de diciembre de 2026**; MVP completo para la presentación final del curso.
- Hosting estimado ~$150 mensuales.
- Datos de inventario: catálogo demo / Excel del cliente → **Supabase**.
- Despliegue de la aplicación en **Render**.
- Solo correos institucionales.
- Nada automatizado en el flujo de aprobación.

<!-- PRD:INFRA -->
### 9.1 Infra y datos (implementado para demo catálogo)

| Pieza | Decisión |
|-------|----------|
| Catálogo | `catalogo_demo_estudiantes` (SQL + CSV + fotos) |
| Base de datos | Supabase proyecto `bodega-cocoa-usfq` · `https://gptxccsgblbuwbljgqox.supabase.co` · bucket `catalogo` |
| App web | Render · https://bodega-cocoa-catalogo.onrender.com · código en `web/` |
| Pendiente de diseño | Tablas de usuarios, pedidos/reservas, líneas de pedido, políticas RLS de escritura, export Excel |
<!-- /PRD:INFRA -->

## 10. Uso de IA

Se utilizó Grok (xAI) para estructurar el PRD inicial. Cursor apoyó la ampliación a v1.1 (reglas de pedido, matriz de días, huecos) y a **v1.2** (ciclo de estados, cifras comprobables, prioridad 2 dic, Excel, supuestos por pregunta abierta, contraste y tipografías web en el sistema de diseño) a partir del catálogo demo y decisiones del equipo/cliente. Identidad visual: **Paula Hidalgo** y **Amelia Duclos**. Decisiones finales revisadas por el equipo; no se inventan reglas de días del cliente más allá de los supuestos declarados.
