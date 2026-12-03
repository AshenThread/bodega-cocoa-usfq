# Backlog

Historias del MVP de Bodega COCOA USFQ. Cada pantalla del prototipo sale de una historia de este directorio. Los criterios usan DADO / CUANDO / ENTONCES.

El estado `Implementada` describe lo que corre hoy en `web/`. El estado `Pendiente 16 dic` es un cambio pedido en la visita y todavía no está en el código. La spec de lo ya construido está en [`docs/specs/`](../specs/README.md).

| Pantalla | Ruta | Historia | Spec |
|----------|------|----------|------|
| Inicio | `/` | [US-2.0](epica-02-catalogo.md) | [09-inicio](../specs/09-inicio.md) |
| Entrar | `/login` | [US-1.1](epica-01-auth.md) | [01-autenticacion](../specs/01-autenticacion.md) |
| Catálogo | `/catalogo` | [US-2.1](epica-02-catalogo.md) | [02-catalogo](../specs/02-catalogo.md) |
| Producto | `/producto/:slug` | [US-2.2](epica-02-catalogo.md) | [02-catalogo](../specs/02-catalogo.md) |
| Kits | `/kits` | [US-2.3](epica-02-catalogo.md) | [03-kits](../specs/03-kits.md) |
| Carrito | `/carrito` | [US-3.1](epica-03-reserva.md) a [US-3.4](epica-03-reserva.md) | [04-carrito](../specs/04-carrito.md) |
| Mis reservas | `/mis-reservas` | [US-3.5](epica-03-reserva.md), [US-4.2](epica-04-documentos.md) | [05-mis-reservas](../specs/05-mis-reservas.md) |
| Admin pedidos | `/admin` | [US-4.1](epica-04-documentos.md), [US-5.1](epica-05-admin.md) | [06-admin-pedidos](../specs/06-admin-pedidos.md) |
| Admin inventario | `/admin/inventario` | [US-5.3](epica-05-admin.md) | [07-admin-inventario](../specs/07-admin-inventario.md) |
| Admin catálogo | `/admin/catalogo` | [US-2.4](epica-02-catalogo.md) | [07-admin-inventario](../specs/07-admin-inventario.md), [02-catalogo](../specs/02-catalogo.md) |
| Admin kits | `/admin/kits` | [US-2.5](epica-02-catalogo.md) | [03-kits](../specs/03-kits.md) |
| Comprobante | botón en reservas y en admin | [US-4.2](epica-04-documentos.md) | [08-comprobante](../specs/08-comprobante.md) |

## Épicas

1. [Autenticación y usuarios](epica-01-auth.md)
2. [Catálogo e inventario visible](epica-02-catalogo.md)
3. [Proceso de reserva](epica-03-reserva.md)
4. [Aprobación y documentos](epica-04-documentos.md)
5. [Panel de administración](epica-05-admin.md)
