# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

Estudiantes y profesores de la comunidad USFQ (correo institucional) que necesitan reservar equipos, kits o espacios de la Bodega COCOA para rodajes, clases y producción.

Administradores de la Bodega (personal operativo) que revisan, aprueban o rechazan pedidos a mano y gestionan inventario y usuarios.

## Product Purpose

Plataforma web de reservas multi-ítem para la Bodega COCOA USFQ. Sustituye el sistema actual con fallas graves (carrito, auth, notificaciones, usabilidad) para que el usuario arme un pedido, lo envíe a revisión y el administrador decida manualmente, con estados visibles de punta a punta.

Éxito: un pedido multi-ítem se envía, el admin aprueba o rechaza, y el usuario entiende el estado sin fricción operativa innecesaria.

## Positioning

Reserva audiovisual institucional con aprobación humana obligatoria: nada se aprueba solo. El usuario ve mantenimiento con transparencia controlada; daño, extravío y baja quedan solo en admin.

## Operating Context

Uso en laptop y celular (estudiantes y profesores). Admin principalmente en escritorio. Retiro y devolución de equipos de lunes a viernes, 09:00 a 18:00. Aulas y espacios también el sábado. El domingo no. Flujo real: catálogo, carrito, solicitud con uso opcional, decisión del admin, préstamo y devolución.

## Capabilities and Constraints

- Auth con correo institucional `@usfq.edu.ec` o `@estud.usfq.edu.ec`.
- Catálogo de equipos, kits y espacios. Selección de unidad (asset) o cantidad (stock).
- Pedido multi-ítem. Aprobación o rechazo manual del pedido completo.
- Campo de uso opcional, visible arriba del envío.
- Ciclo de estados de reserva visible (texto y color).
- Carrito con expiración. Cancelación con 60 minutos de anticipación respecto al retiro.
- En el celular el carrito queda fijo arriba, con la cantidad.
- Comprobante en A5.
- Responsive: móvil desde 360 px, escritorio desde 1280 px. Targets táctiles de al menos 44 px.
- Prioridad de producto adicional confirmada: **muy buen rendimiento web** (peso de assets, LCP del hero, sin trabajo innecesario en el path crítico).
- Stack existente: app React/Vite en `web/` (no greenfield).

## Brand Commitments

- Nombre de producto: **Bodega COCOA USFQ**.
- Claim: **We want more humans, more dragons.**
- Palabras clave: Reserva · Crea · Explora.
- Identidad visual fuente: brand board, `DESIGN.md` y el toolkit USFQ v7 (rojo USFQ `#E11B22`, negro, blanco; IBM Plex Sans, Libre Baskerville y Zalando Sans Expanded).
- Assets de campaña para landing: foto de set `img/usfq-colegios-cocoa-estudiante-set-filmacion.webp`, logo USFQ blanco en hero, foto de ubicación edificio Miguel de Santiago `img/usfq-home-campus-cumbaya-miguel-santiago-posterior.webp`.
- Lockup `img/LOGO+COCOA.png` (versión oscura) en el navbar.
- Isotipo circular (`img/CocoaUSFQ.svg`) solo como favicon.
- En la banda del hero el producto se nombra solo “Bodega” para no repetir COCOA/USFQ del lockup.

## Evidence on Hand

- PRD: `docs/prd/prd.md`
- Huecos PRD: `docs/prd/huecos-prd.md`
- Sistema de diseño: `DESIGN.md`
- Catálogo demo + fotos: `catalogo_demo_estudiantes/`
- App web demo: `web/`
- No fabricar testimonios, métricas de impacto ni claims de clientes externos.

## Product Principles

1. La decisión humana del administrador es no negociable en el flujo de aprobación.
2. El estado de un equipo o reserva debe entenderse al instante (texto + color).
3. Transparencia controlada hacia el usuario; detalle sensible solo en admin.
4. Rendimiento web es requisito de producto: el path de reserva debe cargar ligero y responder rápido.
5. Identidad institucional USFQ/COCOA se preserva; no inventar voz ni assets.

## Accessibility & Inclusion

Contraste de texto ≥ 4.5:1 y targets táctiles ≥ 44 px según `DESIGN.md`. No hay estándar WCAG formal adicional exigido por el producto en este momento; el rendimiento no sustituye esos mínimos.
