# Specs

Una spec por funcionalidad que ya está en el prototipo del 2 de diciembre de 2026. Si el comportamiento pedido en la visita todavía no existe, la spec lo dice y apunta a la historia pendiente. No se documenta aquí un flujo que el código no hace.

| Spec | Historia | Código |
|------|----------|--------|
| [01 Autenticación](01-autenticacion.md) | US-1.1, US-1.2, US-1.3 | `web/src/context/AuthContext.tsx`, `web/src/pages/LoginPage.tsx` |
| [02 Catálogo](02-catalogo.md) | US-2.1, US-2.2 | `web/src/pages/CatalogPage.tsx`, `web/src/pages/ProductDetailPage.tsx` |
| [03 Kits](03-kits.md) | US-2.3 | `web/src/pages/KitsPage.tsx` |
| [04 Carrito](04-carrito.md) | US-3.1 a US-3.4 | `web/src/context/CartContext.tsx`, `web/src/pages/CartPage.tsx`, `web/src/lib/bodegaHours.ts` |
| [05 Mis reservas](05-mis-reservas.md) | US-3.5 | `web/src/pages/MyOrdersPage.tsx` |
| [06 Admin pedidos](06-admin-pedidos.md) | US-4.1, US-4.3, US-5.1, US-5.2 | `web/src/pages/AdminOrdersPage.tsx` |
| [07 Admin inventario](07-admin-inventario.md) | US-5.3 | `web/src/pages/AdminInventoryPage.tsx`, `web/src/lib/assetStatus.ts` |
| [08 Comprobante](08-comprobante.md) | US-4.2 | `web/src/lib/orderReceipt.ts` |
| [09 Inicio](09-inicio.md) | US-2.0 | `web/src/pages/LandingPage.tsx` |

Mapa de pantallas: [`docs/backlog/README.md`](../backlog/README.md).
