# PRD — Bodega COCOA USFQ

**Proyecto Final · Web Development 3**  
**Equipo:** Grupo 1  
**Integrantes:** Ismael Zambrano, Paula Hidalgo, Amelia Duclos  
**Fecha:** 30 de noviembre de 2026
**Versión:** 1.1 (reglas de reserva + catálogo demo)

## 1. Problema y objetivo

La Bodega COCOA de la Universidad San Francisco de Quito administra el préstamo de equipos de cine, periodismo y comunicación, así como espacios (como el estudio de TV). La plataforma web actual presenta fallas graves: el carrito se borra al agregar más de un ítem, hay problemas de inicio de sesión y recuperación de contraseña, no envía notificaciones y no es usable ni para estudiantes ni para administradores. Esto genera hasta 10 solicitudes manuales por hora al administrador.

**Objetivo:** Desarrollar una plataforma web que permita a usuarios (estudiantes y profesores) armar un **pedido/reserva multi-ítem** (por ejemplo varias cámaras y un espacio en la misma solicitud), enviarlo a revisión, y que el **administrador apruebe o rechace** ese pedido de forma manual. Incluye selección de unidades específicas, notificaciones por correo, PDF y gestión completa de inventario/usuarios por el admin.

## 2. Usuarios

| Perfil | Descripción | Necesidades principales |
|--------|-------------|-------------------------|
| Usuario general (estudiante o profesor) | Miembro de la comunidad USFQ con correo institucional | Armar un pedido con uno o más equipos/espacios/kits, ver disponibilidad, enviar solicitud, recibir confirmación o rechazo, cancelar con anticipación, descargar PDF |
| Administrador | Personal de la Bodega (Santiago y Luis Daniel) | Revisar cada pedido, **aprobar o rechazar** manualmente, editar cualquier reserva, gestionar inventario, bloquear usuarios, ver resumen, recibir notificaciones |

Acceso exclusivo con correo institucional. El administrador es el único que crea y elimina cuentas.

## 3. Alcance del MVP

Funcionalidades que el cliente podrá probar en el avance 3 y en la presentación final:

1. Autenticación solo con correo institucional y gestión de usuarios exclusiva del administrador.
2. Catálogo de equipos, kits y espacios con fotos, estado de mantenimiento visible y selección de unidad específica (ID único / asset) o cantidad (stock).
3. Carrito / pedido multi-ítem: varios equipos y/o un espacio (u otros ítems) en **una sola solicitud**.
4. Selección de fecha y horario con sistema de 24 horas e interfaz clara.
5. Solicitud de reserva con comentario corto obligatorio de uso previsto (sin límite de duración, incluso todo el semestre).
6. **Aprobación o rechazo manual de cada pedido completo** por el administrador (revisa, decide; nada automatizado).
7. Notificaciones por correo: al administrador (nueva solicitud y confirmación) y al usuario (solicitud enviada y aprobación/rechazo).
8. Generación automática de PDF con la información de cada reserva/pedido.
9. Cancelación de reserva por el usuario con mínimo 1 hora de anticipación.
10. Expiración del carrito a los 60 minutos si no se completa la solicitud.
11. Panel de administrador con resumen del total de reservas y capacidad de editar cualquier reserva.
12. Visualización de equipos en mantenimiento (aparecen con nota visible).
13. Gestión de estados de ítems dañados/extraviados o baja (solo visibles para admin; se ocultan del front del usuario).
14. Bloqueo temporal de usuarios por el administrador (con razón; desbloqueo automático por tiempo).
15. Diseño responsive prioritario tanto para usuarios como para administradores (admin optimizado para escritorio).
16. Restricciones de días de **retiro** y **devolución** por categoría de catálogo (validación en UI + revisión admin).

## 4. Reglas de negocio

### 4.1 Pedido multi-ítem y decisión del administrador

1. Un **pedido** (reserva) pertenece a un estudiante/profesor y puede incluir **múltiples líneas**: por ejemplo 3 cámaras (unidades distintas) + 1 espacio + accesorios/kits en la misma solicitud.
2. Cada línea referencia una unidad concreta:
   - **`assets`**: equipo con número de serie / ID único (aunque sea el mismo modelo).
   - **`stock_items`**: ítems sin serie, por cantidad.
   - **`kits`**: conjunto prestable (contenido en `kit_items`).
   - **Espacios**: se tratan como ítems reservables (mismo flujo de disponibilidad; detalle de modelo en preguntas abiertas).
3. El usuario envía el pedido completo. El estado pasa a **Pendiente de aprobación**.
4. El **administrador** es quien **revisa, aprueba o rechaza** el pedido. No hay aprobación automática ni parcial por defecto: la decisión aplica al **pedido completo** (supuesto mientras no se confirme aprobación parcial por línea).
5. Tras aprobar o rechazar, se notifica al usuario y (según reglas de correo) al administrador.

### 4.2 Calendario, carrito y operación

6. No existe límite de duración de reserva (incluso todo el semestre), pero se exige comentario corto de uso.
7. Notificaciones por correo:
   - Administrador: nueva solicitud de reserva y confirmación de decisión.
   - Usuario: confirmación de envío y aprobación/rechazo.
8. Si un equipo está en **mantenimiento**, sigue en el catálogo con nota visible; no debe poder agregarse al carrito como disponible.
9. **Retiro (pickup)** y **devolución (return)** tienen reglas por **categoría** (días permitidos). Ejemplo del cliente: cámaras no se devuelven los sábados; otros ítems sí. Ver matriz en §4.3.
10. Si el carrito mezcla categorías con reglas distintas, el pedido solo es válido si **todos** los ítems permiten el día de retiro elegido y el día de devolución elegido; si no, la UI lo bloquea o el admin debe editar/rechazar.
11. Atraso máximo aceptable en entrega: 15–30 min. Avisos al correo 10 min antes y 30 min después. Toda sanción/revisión es manual.
12. Cancelación por el usuario: mínimo 1 hora de anticipación.
13. El carrito expira a los 60 minutos si no se completa la solicitud.
14. No se permiten renovaciones de reservas.
15. El administrador puede bloquear usuarios (atraso o daño) con razón; el desbloqueo es automático según el tiempo definido al bloquear.
16. Ítems dañados/extraviados (o equivalentes admin) se ocultan del catálogo de usuarios.
17. El administrador puede editar cualquier reserva de cualquier usuario.
18. Cada reserva/pedido genera un PDF.
19. Horarios en formato 24 horas.
20. Nombre de la plataforma y de la página: **Bodega COCOA USFQ**.

### 4.3 Estados de inventario (catálogo demo → UI)

| Estado en catálogo (`assets.status`) | Visible usuario | Texto UI (orientativo) |
|--------------------------------------|-----------------|-------------------------|
| `disponible` | Sí | Disponible |
| `mantenimiento` | Sí (con nota) | En mantenimiento |
| `baja` | No (solo admin) | Baja (mapear a dañado/extraviado — **pendiente de confirmar**) |

<!-- PRD:REGLAS-DIAS -->
### 4.4 Matriz de días de retiro y devolución (por categoría)

Fuente de categorías: `catalogo_demo_estudiantes` (13 categorías).  
**No inventar valores del cliente:** celdas en `PENDIENTE` hasta confirmar.  
**Supuesto temporal:** si una categoría no tiene regla, se asume **Lun–Vie** para retiro y devolución.

| Categoría | Días retiro permitidos | Días devolución permitidos | Notas | Estado |
|-----------|------------------------|----------------------------|-------|--------|
| Accesorios de Cámara | PENDIENTE | PENDIENTE |  | Abierto |
| Accesorios de Video | PENDIENTE | PENDIENTE |  | Abierto |
| Cámaras | PENDIENTE | PENDIENTE | Cliente: ejemplo no devolver sábados | Abierto |
| Foto | PENDIENTE | PENDIENTE |  | Abierto |
| Grabadoras y Mezcladoras | PENDIENTE | PENDIENTE |  | Abierto |
| Grip | PENDIENTE | PENDIENTE |  | Abierto |
| Interactividad | PENDIENTE | PENDIENTE |  | Abierto |
| Luces y Accesorios | PENDIENTE | PENDIENTE |  | Abierto |
| MOJO | PENDIENTE | PENDIENTE |  | Abierto |
| Medios interactivos | PENDIENTE | PENDIENTE |  | Abierto |
| Microfonía y Accesorios | PENDIENTE | PENDIENTE |  | Abierto |
| Trípodes | PENDIENTE | PENDIENTE |  | Abierto |
| Óptica | PENDIENTE | PENDIENTE |  | Abierto |
| *(default sin regla)* | Lun–Vie (supuesto) | Lun–Vie (supuesto) | Hasta confirmar | Supuesto |

Checklist operativo de pendientes: [`docs/prd/huecos-prd.md`](huecos-prd.md).
<!-- /PRD:REGLAS-DIAS -->

## 5. Fuera de alcance

- Bot de WhatsApp (deseo adicional, no prioritario).
- Aprobación automática de reservas/pedidos.
- Renovación de reservas.
- Registro libre de usuarios (solo creación por administrador).
- Integración con sistemas externos más allá del correo institucional, Supabase (datos) y generación de PDF.
- Gestión completa de sanciones económicas o de daños (solo registro y bloqueo temporal).

## 6. Decisiones del cliente

### Visita 11/11/26
- Reserva conjunta de más de un equipo: sí.
- Selección de ítem específico aunque haya varios iguales: sí.
- Sin límite de tiempo de reserva + comentario corto de uso.
- Avisos de atraso: 10 min antes y 30 min después. Revisión manual.
- Equipo en mantenimiento: visible con nota.
- Restricciones de devolución por tipo de ítem y día.
- Notificaciones bidireccionales por correo.
- Reserva por ítem con ID único.
- No hay renovación de reservas.
- Admin puede bloquear usuarios (razón + desbaneo por tiempo).
- Ítems dañados/extraviados: ocultos del front.
- Atraso máximo: 15–30 min.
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

## 7. Supuestos y preguntas abiertas

**Supuestos (mientras no se confirme lo contrario):**
- Correos institucionales del dominio USFQ (dominio exacto pendiente).
- El administrador define la duración del bloqueo al aplicarlo.
- Fotos del catálogo vía bucket Supabase `catalogo` (demo) / Excel original.
- PDF incluye: líneas del pedido, fechas/horarios de retiro y devolución, usuario, comentario de uso y estado.
- Espacios se reservan con el mismo flujo que equipos (modelo de datos pendiente).
- La aprobación/rechazo es del **pedido completo**, no línea por línea.
- Catálogo demo: `catalogo_demo_estudiantes` → Supabase; app desplegada en **Render**.
- Tablas de **usuarios y reservas no vienen** en el SQL del catálogo: hay que diseñarlas en el proyecto.

<!-- PRD:PREGUNTAS -->
**Preguntas abiertas (priorizadas — estado: Abierto | Parcial | Cerrado):**

| # | Pregunta | Estado |
|---|----------|--------|
| 1 | Matriz completa de días de retiro/devolución por categoría (¿excepciones por producto/kit?) | Abierto |
| 2 | Horario de atención físico de la Bodega vs UI 24h | Abierto |
| 3 | ¿Los kits se reservan como un solo ítem de carrito? | Abierto |
| 4 | ¿`stock_items` se eligen solo por cantidad o también como unidad lógica? | Abierto |
| 5 | Semántica de `baja` vs dañado / extraviado en admin y UI | Abierto |
| 6 | Límite de caracteres del comentario de uso | Abierto |
| 7 | Contenido exacto del PDF de la reserva | Abierto |
| 8 | Duración default del bloqueo de un usuario | Abierto |
| 9 | Feriados, fines de semana y calendario de semestre | Abierto |
| 10 | Dominio exacto de correo institucional | Abierto |
| 11 | ¿Aprobación parcial de líneas de un pedido o solo pedido completo? | Abierto |
| 12 | ¿Cómo se modelan los espacios (estudio TV, etc.) en el catálogo? | Abierto |
<!-- /PRD:PREGUNTAS -->

## 8. Épicas del MVP

1. **Autenticación y gestión de usuarios** — Acceso institucional y control exclusivo del administrador sobre cuentas y bloqueos.
2. **Catálogo e inventario** — Productos, assets, stock, kits; estados; ocultamiento de baja/dañados.
3. **Proceso de reserva** — Pedido multi-ítem, fechas 24h, reglas de días, comentario, expiración del carrito.
4. **Aprobación, notificaciones y documentos** — Revisión manual aprobar/rechazar, correos y PDF.
5. **Panel de administración** — Resumen, edición de pedidos, inventario y usuarios.

## 9. Criterios de éxito y restricciones

**Criterios de éxito:**
- El usuario arma un pedido multi-ítem y lo envía sin intervención del admin hasta la revisión.
- El administrador revisa y puede **aprobar o rechazar** con claridad cada pedido.
- Se reduce la carga de consultas manuales (objetivo: 1–2 ayudas/día en operación normal).
- PDF y notificaciones correctos en los casos definidos.

**Restricciones:**
- Prototipo funcional para principios de diciembre 2026.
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
| Pendiente de diseño | Tablas de usuarios, pedidos/reservas, líneas de pedido, políticas RLS de escritura |
<!-- /PRD:INFRA -->

## 10. Uso de IA

Se utilizó Grok (xAI) para estructurar el PRD inicial. Cursor apoyó la ampliación a v1.1 (reglas de pedido, matriz de días, huecos) a partir del catálogo demo y decisiones del equipo/cliente. Identidad visual: **Paula Hidalgo** y **Amelia Duclos**. Decisiones finales revisadas por el equipo; no se inventan reglas de días del cliente.
