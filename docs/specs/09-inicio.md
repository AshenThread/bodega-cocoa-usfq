# Spec: inicio

**Historia:** US-2.0  
**Estado:** implementada  
**Pantalla:** `/`

## Comportamiento

- El inicio es la campaña de la bodega: foto de set, logo USFQ en el hero, lockup COCOA en la barra y una vía clara al catálogo y a los kits.
- Los enlaces de la página van a rutas que existen (`/catalogo`, `/kits`) o a anclas de secciones que están en el mismo documento.
- La foto principal declara ancho y alto, y `fetchPriority="high"`. No usa `loading="lazy"`.
- En 900 px o menos, el `<picture>` sirve `home-hero-960.jpg`.
- El título de la app, en `web/index.html`, es "Bodega COCOA USFQ".
- La barra (`Layout`) está en todas las rutas: Inicio, Catálogo, Kits, Carrito, y Mis reservas o Administración según la sesión.

## Qué no hace

- No reserva desde el hero. La reserva empieza en el catálogo o en kits.
- No muestra cifras de uso ni testimonios.

## Verificación

1. Abrir `/` y seguir el enlace al catálogo: llega a `/catalogo`.
2. Seguir el enlace a kits: llega a `/kits`.
3. La barra no ofrece una sección que no tenga página.
