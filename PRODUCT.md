# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Usuario general:** estudiantes y profesores de COCOA / USFQ con correo institucional (`@usfq.edu.ec` y `@estud.usfq.edu.ec`). Arman un pedido multi-ítem (equipos, kits, espacios), ven disponibilidad y estado, envían a revisión, cancelan con anticipación y descargan PDF.
- **Administrador:** personal de la Bodega (Santiago y Luis Daniel). Revisan cada pedido, aprueban o rechazan a mano, editan reservas, gestionan inventario y usuarios, exportan reportes a Excel. Uso principal en escritorio.

## Product Purpose

Reemplazar la plataforma defectuosa de la Bodega COCOA (carrito inestable, auth frágil, sin notificaciones) con un sistema web donde la comunidad USFQ reserve equipos audiovisuales y espacios de forma autónoma, y el administrador decida cada pedido completo. Éxito: menos solicitudes manuales ad hoc; flujo demostrable de punta a punta (catálogo → carrito → pendiente → decisión admin → estado visible).

## Positioning

Aprobación **siempre manual** (nada automatizado). Unidades de equipo con **ID único** aunque compartan modelo. Pedido multi-ítem en una sola solicitud. Estados de reserva e inventario visibles con **texto + color**. Transparencia controlada: el usuario ve mantenimiento; daño/extravío/baja solo en admin.

## Operating Context

- Bodega COCOA, Universidad San Francisco de Quito; horario confirmado lun–vie **08:00–17:00** (Ecuador); UI en formato 24h.
- Proyecto académico Web Development 3 · Grupo 1 (Ismael Zambrano, Paula Hidalgo, Amelia Duclos).
- Demo/catálogo: `web/` (Vite + React + TypeScript) + Supabase `bodega-cocoa-usfq`; host Render `bodega-cocoa-catalogo.onrender.com`.
- Base de inventario demo: `catalogo_demo_estudiantes/`.
- Prioridad Avance #3 (2 dic 2026): P0 auth + carrito multi-ítem + comentario + aprobar/rechazar + estados básicos.

## Capabilities and Constraints

**Confirmado**

- Auth solo correo institucional; el admin crea/elimina cuentas.
- Catálogo de equipos, kits y espacios; selección de unidad (`assets`) o cantidad (`stock_items`); kit = una línea de carrito.
- Carrito multi-ítem; comentario de uso obligatorio; envío → `pendiente`; admin aprueba/rechaza el **pedido completo**.
- Ciclo de estados: `en_carrito` → `pendiente` → `aprobada`/`rechazada`/`cancelada` → `en_prestamo` → `completada` (o `atrasada`).
- Carrito expira a **60 min**; cancelación de usuario ≥ **60 min** antes del retiro; tolerancia de atraso **30 min**.
- Bloqueo de usuarios por admin (default **7 días**); sáb–dom y feriados bloqueables desde panel admin.
- Sin renovaciones; sin aprobación parcial por línea.
- Sin librerías de UI (Tailwind, Bootstrap, MUI, etc.) salvo indicación contraria.
- Responsive: móvil ≥ 360 px, escritorio ≥ 1280 px; admin optimizado para computadora.

**Abierto / parcial (no inventar en producto)**

- Matriz de días retiro/devolución por las 13 categorías (H01).
- Excepciones por producto o kit (H02).
- Modelo de espacios en catálogo (H13).
- Contenido exacto del PDF (H08, parcial).

## Brand Commitments

- Nombre de producto en UI: **Bodega COCOA USFQ**.
- Frase de marca: “We want more humans, more dragons.”
- Palabras clave: Reserva · Crea · Explora.
- Voz: directa, clara e institucional (español en UI principal).
- Identidad visual fuente: brand board Paula Hidalgo / Amelia Duclos (`docs/diseno/brand-board.html`, `brand-board.jpg`); sistema en `DESIGN.md` (rojo USFQ `#E11B22`, negro, blanco; tipografías OFL).
- Acciones primarias en rojo USFQ.

## Evidence on Hand

- PRD v1.2: `docs/prd/prd.md`; huecos: `docs/prd/huecos-prd.md`.
- Brand board y `DESIGN.md`.
- Catálogo demo CSV/datos: `catalogo_demo_estudiantes/`.
- App runnable: `web/`; demo en Render y usuarios demo en README.
- No fabricar testimonios, métricas de cliente ni claims de mercado ajenos al PRD.

## Product Principles

1. El estado de un equipo o reserva debe entenderse al instante (texto + color, nunca solo color).
2. Toda decisión de préstamo la toma una persona de la Bodega; el software no aprueba solo.
3. Identidad USFQ/COCOA vinculante: brand board y `DESIGN.md` mandan sobre gusto del agente.
4. Transparencia controlada: mantenimiento visible al usuario; daño/extravío/baja solo admin.
5. Preferir hechos del PRD y del catálogo real; no inventar contenido ni cerrar huecos abiertos.

## Accessibility & Inclusion

- Contraste de texto ≥ **4.5:1** (incluidos badges de estado).
- Controles táctiles ≥ **44 px** de altura.
- Estados no comunicados solo por color.
- Focus visible en teclado.
- UI principal en español; evitar inglés o jerga ambigua en flujos del usuario.
