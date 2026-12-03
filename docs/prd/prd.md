# PRD: Bodega COCOA USFQ

**Proyecto Final · Web Development 3**  
**Equipo:** Grupo 1  
**Integrantes:** Ismael Zambrano, Paula Hidalgo, Amelia Duclos  
**Fecha:** 3 de diciembre de 2026  
**Versión:** 1.5 (migraciones verificadas en Supabase y estado real del admin)

## 1. Problema y objetivo

La Bodega COCOA de la Universidad San Francisco de Quito administra el préstamo de equipos de cine, periodismo y comunicación, y también espacios (como el estudio de TV). La plataforma web actual falla: el carrito se borra al agregar más de un ítem, hay problemas de inicio de sesión y de recuperación de contraseña, no envía notificaciones y no es usable ni para estudiantes ni para administradores. Eso genera hasta 10 solicitudes manuales por hora.

**Objetivo:** una plataforma web donde estudiantes y profesores armen un **pedido/reserva multi-ítem** (varias cámaras y un espacio en la misma solicitud), lo envíen a revisión, y el **administrador apruebe o rechace** ese pedido a mano. Incluye selección de unidades específicas, notificaciones por correo, comprobante descargable, **reportes exportables** y gestión de inventario por el admin.

En la visita del 2 de diciembre de 2026 la bodega vio el prototipo, lo describió como muy visual y sencillo, y pidió ponerlo en marcha lo antes posible. Esta versión del PRD incorpora lo que se cerró ese día. El corte de lo que ya corre está en §3.1. Lo que falta para el 16 de diciembre está en §3.2.

## 2. Usuarios

| Perfil | Descripción | Necesidades principales |
|--------|-------------|-------------------------|
| Usuario general (estudiante o profesor) | Miembro de la comunidad USFQ con correo institucional | Armar un pedido con uno o más equipos, kits o espacios, ver disponibilidad y estado, enviar la solicitud, recibir la decisión, cancelar con anticipación, salir de la U con el comprobante impreso |
| Administrador | Personal de la Bodega. En la operación diaria entra también personal sin conocimientos técnicos, incluidos pasantes | Revisar cada pedido, aprobar o rechazar a mano, editar la reserva (fechas, notas y líneas de equipo), cargar equipos nuevos con un formulario, armar y corregir kits, ver el inventario, exportar el mes, anotar uso interno |

Acceso con correo institucional. El alta de equipos y de kits la hace el admin dentro de su panel, no por Excel.

## 3. Alcance del MVP

1. Autenticación con correo institucional (`@usfq.edu.ec` y `@estud.usfq.edu.ec`) y gestión de cuentas del administrador.
2. Catálogo de equipos, kits y espacios con fotos, estado visible y selección de unidad (asset) o cantidad (stock).
3. Carrito / pedido multi-ítem: varios equipos y/o un espacio en **una sola solicitud**.
4. Fecha y hora en formato **24 horas**. Domingo y horas fuera de **09:00 a 18:00** se ven deshabilitadas (gris) en el control, no como error después de enviar. El sábado se puede reservar **aulas y espacios**. Los **equipos nunca** se reservan en sábado.
5. Campo de uso o justificación (rodaje, documental, etc.): **opcional**, y sigue **visible arriba** del envío. Si se escribe, máximo 280 caracteres.
6. Aprobación o rechazo manual de cada **pedido completo**. Nada automatizado.
7. Ciclo de estados de reserva visible en la UI (texto y color), según §4.1.
8. Notificaciones por correo: al administrador (nueva solicitud y confirmación de su decisión) y al usuario (solicitud enviada y aprobación o rechazo).
9. Comprobante descargable por reserva, en tamaño **A5**, para imprimir dos copias en una hoja A4.
10. Cancelación por el usuario con **60 minutos o más** de anticipación respecto a la hora de retiro.
11. El carrito expira a los **60 minutos** si no se envía la solicitud.
12. Panel de administrador: resumen, filtros, actualizar la lista, exportar, y **editar cualquier reserva**, incluidas sus líneas de equipo contra el catálogo completo.
13. Equipos en reparación: visibles con nota. No se agregan al carrito como disponibles.
14. Dañado y extraviado: solo los ve el admin. El usuario no los ve en el catálogo.
15. Bloqueo temporal de usuarios por el administrador (con razón; desbloqueo al vencer el plazo; default **7 días**).
16. Diseño responsive: viewport móvil desde 360 px y escritorio desde 1280 px. Targets táctiles de al menos 44 px. En el celular el carrito queda **fijo arriba**, como ícono, con el número de ítems. El admin se usa sobre todo en escritorio.
17. Reglas de día por tipo de ítem: equipos de lunes a viernes; espacios y aulas de lunes a sábado. Ver §4.5.
18. Exportación desde el panel admin (el cliente usa el corte mensual). Reservas filtradas e inventario.
19. **Herramientas del admin** para cargar un producto nuevo, agregar una unidad a un producto que ya existe, subir la foto del producto, editar kits y manejar usuarios. La app en Render escribe directo en Supabase. El ingreso es manual. No hay Google Forms, Google Sheets ni Excel.
20. **Edición de kits:** quitar o añadir piezas, desarmar un kit para completar otros y crear kits nuevos.

### 3.1 Lo que se mostró el 2 de diciembre de 2026

El prototipo desplegado recorre este flujo. Las tres prioridades altas de §3.2 ya están Hecho al 3 dic 2026: ver §3.2 y §9.1.

| Pieza | Qué se puede hacer hoy |
|-------|------------------------|
| Auth | Entrar y salir con correo `@usfq.edu.ec`. Registro de demo en la misma pantalla |
| Catálogo | Buscar productos, abrir la unidad, ver kits, agregar al carrito |
| Carrito | Varias líneas, uso opcional, retiro y devolución en el calendario (gris fuera de horario) |
| Decisión | El admin aprueba o rechaza el pedido completo |
| Estados | En carrito, Pendiente, Aprobada, Rechazada, Cancelada, En préstamo, Atrasada, Completada |
| Después de aprobar | Confirmar retiro, marcar atrasada, confirmar devolución, cancelar |
| Inventario | Disponible, Ocupado, En reparación, Dañado, Extraviado, más nota interna |
| Documentos | Comprobante PDF en A5 y exportación CSV de las reservas filtradas |
| Apartado | La unidad pasa a Ocupado según el orden en que entra a una solicitud activa |

### 3.2 Prioridad para el 16 de diciembre de 2026

Orden acordado con lo que la bodega pidió el 2 dic. El detalle y la fuente están en [`docs/visitas/2026-12-02.md`](../visitas/2026-12-02.md).

| Prioridad | Cambio | Estado |
|-----------|--------|--------|
| Alta | Editar una reserva desde el admin: agregar y quitar productos usando todo el catálogo, no solo lo que ya está en el carrito | Hecho |
| Alta | Una pantalla del admin para equipos, kits y fotos. La app escribe en Supabase. Sin Google Forms ni Excel | Hecho |
| Alta | Editar kits: añadir o quitar piezas, desarmar un kit, crear kits nuevos | Hecho |
| UX | Domingo y horas fuera de 09:00 a 18:00 en gris. Sábado cerrado para equipos. La rama de espacios existe y se enciende cuando haya un espacio en el catálogo | Hecho |
| UX | Campo de uso opcional, visible arriba del formulario | Hecho |
| UX | Carrito del celular fijo arriba, ícono con la cantidad | Hecho |
| Ajuste | Comprobante en A5 | Hecho |
| Pendiente del equipo | Tipografía de campaña: Zalando Sans Expanded, del toolkit v7 | Hecho |
| Después del 16 dic | Reservar salas de uso múltiple | Fuera de este corte |

Al 3 dic 2026, con el código en `web/` y las migraciones verificadas en Supabase (ver §9.1), solo quedan abiertos para el 16 dic: el cierre de fechas exactas por el admin (H10) y las salas de uso múltiple, que quedan fuera de este corte.

## 4. Reglas de negocio

### 4.1 Ciclo de estados de una reserva

Fuente de verdad para la UI (`DESIGN.md`) y el código. Cada estado tiene **código**, **texto visible** y **transiciones permitidas**.

| Estado | Código | Quién lo dispara | Terminal |
|--------|--------|------------------|----------|
| En carrito | `en_carrito` | Usuario agrega ítems (borrador; no es reserva formal) | No |
| Pendiente de aprobación | `pendiente` | Usuario envía el pedido | No |
| Aprobada | `aprobada` | Admin aprueba el pedido completo | No |
| Rechazada | `rechazada` | Admin rechaza el pedido completo | Sí |
| Cancelada | `cancelada` | Usuario (60 min o más antes del retiro) o admin | Sí |
| En préstamo | `en_prestamo` | Admin confirma el retiro físico | No |
| Atrasada | `atrasada` | Admin la marca, o el sistema al superar la hora de devolución más la tolerancia (§4.3). La sanción es manual | No |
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

1. No hay aprobación parcial por línea. La decisión aplica al **pedido completo**.
2. `en_carrito` expira a los **60 minutos** sin envío. Se elimina y no deja reserva.
3. El usuario cancela solo desde `pendiente` o `aprobada`, y solo si faltan **60 minutos o más** para el retiro.
4. `atrasada` no aplica una sanción sola. El admin revisa y bloquea si corresponde.
5. El admin edita cualquier reserva no terminal: fechas, comentario, nota interna, y las líneas de equipo contra el catálogo completo (visita 2 dic). También confirma retiro y devolución.

### 4.2 Pedido multi-ítem y decisión del administrador

1. Un **pedido** pertenece a un estudiante o profesor y puede incluir **varias líneas** (por ejemplo 3 cámaras, 1 espacio y kits).
2. Cada línea referencia una unidad concreta:
   - **`assets`**: equipo con número de serie / ID único.
   - **`stock_items`**: ítems sin serie, por cantidad (1 o más).
   - **`kits`**: un kit es **una línea** de carrito. El contenido se ve en el detalle y el admin puede cambiar las piezas del kit (§3 ítem 20).
   - **Espacios y aulas**: mismo pedido. El sábado sí se pueden reservar. Los equipos no.
3. Al enviar, el estado pasa a **`pendiente`**.
4. El administrador **revisa, aprueba o rechaza** el pedido completo. Nada automatizado.
5. La unidad se aparta según el **orden de llegada** de las solicitudes. Quien llega primero la deja Ocupada para el resto.
6. Tras aprobar o rechazar, se notifica al usuario y al administrador (ítem 8; el correo sigue pendiente de implementación).

### 4.3 Calendario, horario, carrito y tolerancia

6. **Horario de atención confirmado el 2 dic 2026:** lunes a viernes, **09:00 a 18:00** (hora de Ecuador, UTC−5), para retiro y devolución de equipos. Domingo cerrado para todo. Sábado abierto solo para aulas y espacios.
7. La UI muestra la hora en **24 horas** (`HH:mm`). Domingo y las horas fuera de 09:00 a 18:00 se dibujan deshabilitadas. El usuario no se entera del límite recién al enviar.
8. No hay límite de duración de la reserva (puede cubrir el semestre). El campo de uso es **opcional** y permanece visible arriba. Sirve para que la bodega no tenga que escribirle a cada estudiante. Si se llena, máximo **280** caracteres.
9. **Tolerancia de atraso en la devolución:** **30 minutos** después de la hora pactada. Pasado ese margen, el pedido puede pasar a `atrasada`. La sanción es **manual**.
10. Avisos por correo de atraso: **10 minutos antes** de la hora de devolución y **30 minutos después**. Siguen en el MVP; el prototipo del 2 dic no los envía todavía.
11. Cancelación del usuario: **60 minutos o más** antes de la hora de retiro.
12. El carrito (`en_carrito`) expira a los **60 minutos** sin envío.
13. No hay renovación. Se crea un pedido nuevo.
14. Notificaciones por correo:
    - Administrador: nueva solicitud y confirmación de su decisión.
    - Usuario: confirmación de envío y aprobación o rechazo.

### 4.4 Inventario, bloqueos, kits y documentos

15. Equipo **en reparación**: visible en el catálogo con nota. **No** entra al carrito como disponible.
16. **Dañado** y **extraviado**: ocultos para el usuario. Solo el admin los ve y los marca. El estado legado `baja` se trata igual: no prestable y solo admin.
17. **Ocupado**: la unidad ya está en una solicitud anterior. El usuario la ve y no puede reservarla.
18. El administrador puede bloquear usuarios (atraso o daño) con razón. El desbloqueo es automático al vencer el plazo (default **7 días**).
19. El administrador edita fechas, uso, nota interna y **las líneas** de una reserva no terminal, eligiendo del catálogo completo.
20. Cada reserva genera un **comprobante** que el estudiante lleva impreso al salir de la U. Tamaño **A5** (dos copias en una A4). Incluye líneas, retiro, devolución, usuario, uso si lo escribió, y estado.
21. El administrador exporta reservas (por fechas y estado) e inventario. En la visita valoró el corte **mensual**.
22. Equipos, kits y fotos se gestionan en **una pantalla** del admin. El ingreso es manual. La aplicación en Render es la única que escribe en Supabase. Quedó descartado Google Forms y Google Sheets, que en la visita se habían mencionado como posibilidad.
23. Un kit se puede corregir: quitar una pieza dañada (por ejemplo un flash), añadir otra, desarmarlo para completar otros kits, o crear un kit nuevo.
24. Nombre de la plataforma: **Bodega COCOA USFQ**.

<!-- PRD:REGLAS-DIAS -->
### 4.5 Matriz de días de retiro y devolución (por categoría)

Fuente de categorías de equipo: `catalogo_demo_estudiantes` (13 categorías).  
**Confirmado 2026-12-02** con la bodega: los equipos no se reservan sábado ni domingo. Las aulas y los espacios sí se reservan en sábado, y tampoco en domingo. Horario de las horas elegibles: 09:00 a 18:00. El control las muestra en gris cuando no aplican.

**Cierre del equipo, 3 dic 2026.** No se carga un calendario de feriados ni de semestre. El admin puede cerrar fechas exactas para que ese día no se pueda enviar un pedido. La nota que explica el cierre es opcional. Esas fechas se ven deshabilitadas, igual que el domingo.

| Categoría | Días retiro permitidos | Días devolución permitidos | Notas | Estado |
|-----------|------------------------|----------------------------|-------|--------|
| Accesorios de Cámara | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Accesorios de Video | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Cámaras | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo. Reemplaza el ejemplo suelto de "cámaras no se devuelven el sábado" | Cerrado |
| Foto | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Grabadoras y Mezcladoras | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Grip | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Interactividad | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Luces y Accesorios | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| MOJO | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Medios interactivos | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Microfonía y Accesorios | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Trípodes | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Óptica | Lun a vie | Lun a vie | Equipo: nunca sábado ni domingo | Cerrado |
| Espacios y aulas | Lun a sáb | Lun a sáb | Excepción del sábado. Nunca domingo. Aún no están en el catálogo demo | Cerrado |
| Salas de uso múltiple | A futuro | A futuro | No están en el catálogo. Cuando se modelen, ellas y las aulas son las únicas que se reservan en fin de semana. Los equipos no. No entra en este corte | Después |

Checklist operativo: [`docs/prd/huecos-prd.md`](huecos-prd.md).
<!-- /PRD:REGLAS-DIAS -->

## 5. Fuera de alcance

| Ítem | Por qué queda fuera |
|------|---------------------|
| Bot de WhatsApp | El cliente lo mencionó como deseo adicional. No entra antes del flujo de reserva, aprobación e inventario. |
| Aprobación automática de reservas | El cliente exigió revisión manual. |
| Renovación de reservas | Descartada el 11/11/26. Se crea un pedido nuevo. |
| Carga operativa de equipos por Excel, Google Forms o Google Sheets | El alta y la edición viven en una pantalla del admin. La app escribe en Supabase. |
| Calendario precargado de feriados o de semestre | Siempre puede aparecer un día no programado. El admin cierra la fecha exacta. |
| Registro libre como modelo final de cuentas | El administrador controla el acceso. El registro abierto de la demo es un atajo, ver [`docs/deuda-tecnica.md`](../deuda-tecnica.md). |
| Integraciones de ERP, LMS o pagos | Fuera del plazo. El stack es correo institucional, Supabase, comprobante, export y Render. |
| Cobro o proceso legal por daños | El MVP registra el estado y puede bloquear. No cobra. |
| App nativa | El requisito es web responsive. |
| Salas de uso múltiple | La bodega las quiere más adelante. Quedan fuera del corte del 16 de diciembre de 2026. |

## 6. Decisiones del cliente

### Visita 11/11/26

- Reserva conjunta de más de un equipo: sí.
- Selección de ítem específico aunque haya varios iguales: sí.
- Sin límite de tiempo de reserva, con comentario de uso.
- Avisos de atraso: 10 min antes y 30 min después. Revisión manual.
- Equipo en mantenimiento: visible con nota.
- Restricciones de devolución por tipo de ítem y día (ejemplo de entonces: cámaras no los sábados).
- Notificaciones bidireccionales por correo.
- Reserva por ítem con ID único.
- No hay renovación de reservas.
- El admin puede bloquear usuarios (razón y plazo).
- Ítems dañados o extraviados: ocultos del frente.
- Atraso máximo: **30 min**.
- Cancelación: mínimo 1 hora antes.
- El carrito expira a la hora.
- El admin puede editar reservas de cualquier usuario.
- Nada automatizado.
- Cada reserva genera un comprobante.
- Responsive prioritario. El admin se usa mejor en computadora.
- Sistema de 24 horas.
- Nombre: Bodega COCOA USFQ.

### Confirmación posterior (pedido / admin)

- El estudiante puede poner **varias cosas en un mismo pedido**.
- El **admin revisa, aprueba o rechaza** ese pedido. Nada automático.

### Entrevistas (avance 1)

- Reportes exportables para el administrador (reservas e inventario).

### Visita 02/12/26

Registro completo: [`docs/visitas/2026-12-02.md`](../visitas/2026-12-02.md).

- Le gustó el prototipo: lo llamó muy visual y sencillo, y quiere usarlo lo antes posible.
- Aprobó el comprobante descargable (tiene que ser A5), el panel de admin, la exportación mensual, el botón de actualizar la lista, los estados Disponible / Ocupado / En reparación / Dañado / Extraviado, las notas internas y el apartado por orden de llegada.
- El admin tiene que poder agregar y quitar productos de una reserva usando todo el catálogo.
- Los equipos nuevos entran por formulario dentro del admin, con foto y datos, no por Excel. Tiene que sincronizarse solo con la base y el catálogo. Mencionó Google Forms o Sheets de la cuenta de Google de la bodega.
- Hay que poder editar kits: añadir o quitar piezas, desarmar un kit y crear kits nuevos.
- Domingo y horas fuera de 09:00 a 18:00 van en gris en el calendario.
- El sábado se reservan aulas y espacios. Los equipos no.
- El campo de uso queda opcional y visible arriba.
- En el celular el carrito es un ícono fijo arriba, con la cantidad.
- Las salas de uso múltiple quedan para más adelante.
- El equipo dejó pendiente el ajuste de tipografía. El 3 dic se cerró con el toolkit v7: la familia que faltaba es Zalando Sans Expanded.

### Cierre del equipo, 03/12/26

Estas decisiones cierran huecos que la visita dejó abiertos. No son frases nuevas de la bodega.

- Equipos, kits y fotos se cargan y se editan en una sola pantalla del admin. El trabajo va de la app en Render a Supabase. El ingreso es manual. No se usa Google Forms ni Sheets.
- No se programa un calendario de feriados ni de semestre. El admin cierra fechas exactas, con una nota opcional, y ese día no se puede pedir.
- Las salas de uso múltiple no están en el catálogo. A futuro, ellas y las aulas son las únicas que se reservan en fin de semana. Eso no se construye ahora.
- La tipografía de campaña del toolkit es Zalando Sans Expanded. Helvetica Neue LT Std y Baskerville ya tenían sustituto web.
- Dominio por rol (aclaración del equipo, 03/12/26): estudiantes son solo `@estud.usfq.edu.ec` y nacen `usuario`; admins son `@usfq.edu.ec`. Ser `@usfq.edu.ec` no hace admin solo: se promueve manualmente en Admin → Usuarios. Un estudiante en pasantía puede ser promovido por un admin `@usfq.edu.ec`, nunca por registro. Ver spec 01 y migración `domain_split_estud_staff`.

### Verificación de migraciones, 03/12/26

No es una frase nueva de la bodega. El equipo verificó el 3 dic 2026 que los cinco archivos de `supabase/migrations/` están activos en el proyecto `bodega-cocoa-usfq` y que `domain_split_estud_staff` quedó registrada como `20261203194153`. El detalle por archivo está en §9.1. Con eso, el alta de equipos y la edición de kits (§3.2) pasan a Hecho: el código (`AdminCatalogPage`, `AdminKitsPage`) y la base ya lo tienen.

## 7. Supuestos y preguntas abiertas

**Supuestos que siguen vigentes:**

| # | Tema | Supuesto |
|---|------|----------|
| S3 | Tolerancia de atraso | **30 minutos** tras la hora de devolución |
| S9 | Bloqueo default | **7 días** si el admin no indica otra duración |
| S11 | Comprobante | Líneas, retiro, devolución, usuario, uso si existe, estado. Tamaño A5 |
| S12 | Export | Reservas por fecha y estado, e inventario. El uso real que pidió ver es el corte mensual |
| S15 | Fotos | Bucket Supabase `catalogo` |
| S16 | Infra | Catálogo y reservas en Supabase. App en Render |
| S17 | Formulario de inventario | Una pantalla del admin para equipos, kits y fotos. Escribe solo en Supabase. Sin Google Forms, Sheets ni Excel |

<!-- PRD:PREGUNTAS -->
**Preguntas (priorizadas). Estado al 3 dic 2026:**

| # | Pregunta | Estado | Respuesta o supuesto |
|---|----------|--------|----------------------|
| 1 | Matriz de días por categoría | Cerrado | Equipos: lun a vie. Espacios y aulas: lun a sáb. Nunca domingo. Visita 2 dic |
| 2 | Horario de atención | Cerrado | 09:00 a 18:00. Fuera de ese rango, el control va en gris. Visita 2 dic |
| 3 | ¿Los kits se reservan como un solo ítem? | Cerrado | Sí, una línea. Además, el admin edita las piezas del kit. Visita 2 dic |
| 4 | ¿`stock_items` solo por cantidad? | Cerrado | Sí, por cantidad |
| 5 | Semántica de dañado / extraviado | Cerrado | Esos estados, más Ocupado y En reparación, son los que la bodega reconoció. Dañado y extraviado solo los ve el admin |
| 6 | Campo de uso | Cerrado | Opcional, visible arriba. Tope 280 si se escribe. Visita 2 dic. Deja atrás el mínimo de 20 caracteres y el de 5 palabras |
| 7 | Contenido y formato del comprobante | Cerrado | El comprobante actual le sirve. Formato A5 para imprimir dos en una A4. Visita 2 dic |
| 8 | Duración default del bloqueo | Cerrado | 7 días |
| 9 | Feriados y semestre | Cerrado como mecanismo | No se carga un calendario. El admin cierra la fecha exacta. La nota es opcional. Decisión del equipo, 3 dic |
| 10 | Dominio de correo | Cerrado | `@usfq.edu.ec` y `@estud.usfq.edu.ec` |
| 11 | ¿Aprobación parcial de líneas? | Cerrado | No. Pedido completo |
| 12 | Espacios y salas de uso múltiple | Parcial | Aulas y espacios: sábado, según la visita. Las salas no están en el catálogo. En el futuro, salas y aulas son las únicas de fin de semana. No se construye ahora |
| 13 | Columnas del export | Cerrado | id, estado, usuario, uso, retiro, devolución, líneas. Ver spec de admin |
| 14 | ¿Formulario propio o Google Forms/Sheets? | Cerrado | Una pantalla del admin. Render escribe en Supabase. Manual. Sin Google. Decisión del equipo, 3 dic |
| 15 | Tipografía que faltaba | Cerrado | Toolkit v7: Zalando Sans Expanded. La UI de trabajo sigue en IBM Plex Sans y Libre Baskerville |
<!-- /PRD:PREGUNTAS -->

## 8. Épicas del MVP

Historias: [`docs/backlog/`](../backlog/README.md). Specs de lo ya construido: [`docs/specs/`](../specs/README.md).

1. **Autenticación y gestión de usuarios.** Acceso institucional.
2. **Catálogo e inventario.** Productos, unidades, kits, estados. Alta por formulario y edición de kits entran aquí para el 16 dic.
3. **Proceso de reserva.** Pedido multi-ítem, fechas, uso opcional, expiración del carrito, carrito visible en el celular.
4. **Aprobación, notificaciones y documentos.** Decisión manual, comprobante A5, export, correos.
5. **Panel de administración.** Pedidos, edición de líneas, inventario, notas, actualizar lista.

## 9. Criterios de éxito y restricciones

**Criterios de éxito:**

- Un usuario autenticado arma un pedido con 2 líneas o más y lo envía a `pendiente` sin ayuda del admin.
- El administrador pasa ese pedido a `aprobada` o `rechazada` en 3 clics o menos desde el listado.
- Los estados se leen con texto y color (contraste de texto de al menos 4.5:1).
- La cancelación del usuario no procede si faltan menos de 60 minutos para el retiro.
- El carrito desaparece a los 60 minutos sin envío.
- Una unidad tomada por una solicitud anterior se ve Ocupada y no se puede volver a reservar.
- El comprobante se descarga en A5.
- El admin puede cambiar las líneas de una reserva contra el catálogo completo, cargar un equipo nuevo por formulario y corregir un kit.
- Objetivo operativo: bajar las consultas manuales de unas 10 por hora a 1 o 2 ayudas al día.

**Restricciones:**

- Prototipo mostrado el **2 de diciembre de 2026**. Presentación final el **16 de diciembre de 2026**.
- Datos de inventario de demo: `catalogo_demo_estudiantes` en Supabase. Los archivos fuente del cliente no se versionan (`docs/fuentes/` está en `.gitignore`).
- App en **Render**.
- Solo correos institucionales.
- Nada automatizado en la aprobación.

<!-- PRD:INFRA -->
### 9.1 Infra y datos

| Pieza | Decisión |
|-------|----------|
| Catálogo demo | `catalogo_demo_estudiantes` (SQL, CSV y fotos de la demo de estudiantes) |
| Base de datos | Supabase `bodega-cocoa-usfq` · `https://gptxccsgblbuwbljgqox.supabase.co` · bucket `catalogo` |
| App web | Render · https://bodega-cocoa-catalogo.onrender.com · código en `web/` |
| Reservas | Tablas `profiles`, `orders`, `order_items` con RLS. Migraciones en `supabase/migrations/` |

**Migraciones verificadas en Supabase el 3 dic 2026** (proyecto `bodega-cocoa-usfq`, tabla `supabase_migrations.schema_migrations`):

| Archivo local en `supabase/migrations/` | Versión remota | Estado | Qué activa |
|---|---|---|---|
| `20261130170000_orders_profiles_rls.sql` | `20261130165127` `orders_profiles_rls` + `20261130165141` `fix_profiles_update_rls` + `20261130165208` `harden_security_definer_grants` | Activa | Tablas `profiles`, `orders`, `order_items`, RLS, `handle_new_user` base. El archivo local es la nota del esquema P0 (D14); la fuente remota son esas tres. |
| `20261201143000_asset_status_control_and_occupancy.sql` | `20261201192125` `asset_status_control_and_occupancy` | Activa | `assets_status_check`, `sync_asset_status_from_holds`, triggers `order_items_before_asset`, `order_items_after_asset_sync`, `orders_after_status_sync_assets`, policy `lectura assets catalogo`. |
| `20261203130000_grant_is_admin_execute_to_anon.sql` | `20261203175807` `grant_is_admin_execute_to_anon` | Activa | `grant execute on public.is_admin() to anon`. Verificado: `has_function_privilege('anon','public.is_admin()','EXECUTE') = true`. |
| `20261203133000_admin_catalog_kits_photos.sql` | `20261203182643` `admin_catalog_kits_photos` | Activa | Policies `admin escribe products/assets/product_images/kits/kit_items`, vista `v_kits` (`security_invoker`), storage `catalogo`: `lectura publica catalogo`, `admin sube fotos catalogo`, `admin reemplaza fotos catalogo`. |
| `20261203141500_domain_split_estud_staff.sql` | `20261203194153` `domain_split_estud_staff` | Activa y registrada el 3 dic 2026 | `handle_new_user` por dominio (`@estud` → `usuario`, `@usfq` → `usuario` salvo bootstrap `admin`), trigger `on_auth_user_created` en `auth.users`, `prevent_role_self_change` y trigger `profiles_prevent_role_self_change`. Antes del 3 dic las funciones ya corrían en remoto pero sin fila en `schema_migrations`; el 3 dic se registró con `apply_migration` (idempotente). |

Verificación del 3 dic 2026: triggers presentes `order_items_after_asset_sync`, `order_items_before_asset`, `orders_after_status_sync_assets`, `orders_set_updated_at`, `profiles_prevent_role_self_change`, `on_auth_user_created` en `auth.users`; vista `v_kits` con `items` agregados; RLS de `products`, `assets`, `kits`, `kit_items`, `product_images`, `profiles`, `orders`, `order_items` activa; bucket `catalogo` con lectura pública y escritura solo admin.
<!-- /PRD:INFRA -->

## 10. Uso de IA

Grok (xAI) ayudó a estructurar el PRD inicial. Cursor apoyó la v1.1 y la v1.2 (ciclo de estados, cifras, prioridad del 2 dic). La **v1.3** incorpora la visita del 2 de diciembre de 2026 a partir de las notas del equipo y del resumen de la transcripción. La **v1.5** marca como Hecho el alta de equipos y la edición de kits y detalla la verificación de migraciones en Supabase del 3 dic 2026 (§9.1). La transcripción cruda no se sube al repositorio. Identidad visual: **Paula Hidalgo** y **Amelia Duclos**. Las decisiones de esta versión las revisa el equipo. No se agregan reglas de negocio que la bodega no haya dicho.
