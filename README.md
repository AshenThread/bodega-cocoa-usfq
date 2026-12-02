# Bodega COCOA USFQ

Sistema de reservas de equipos audiovisuales de la Bodega COCOA — Universidad San Francisco de Quito.

**Proyecto final · Web Development 3**  
**Equipo:** Grupo 1 — Ismael Zambrano, Paula Hidalgo, Amelia Duclos

## Demo MVP (catálogo)

Catálogo público alimentado por Supabase (`v_catalogo` / `v_kits`) a partir de [`catalogo_demo_estudiantes/`](catalogo_demo_estudiantes/), desplegado en Render.

| Pieza | Detalle |
|-------|---------|
| App | [`web/`](web/) — Vite + React + TypeScript |
| Datos | Proyecto Supabase `bodega-cocoa-usfq` |
| Host | https://bodega-cocoa-catalogo.onrender.com (`render.yaml`) |

### Correr en local

```bash
cd web
cp .env.example .env   # completa URL y anon key de Supabase
npm install
npm run dev
```

### Variables de entorno

```
VITE_SUPABASE_URL=https://<project>.supabase.co
VITE_SUPABASE_ANON_KEY=<anon_or_publishable_key>
```

## Descripción

Plataforma web para que estudiantes y profesores reserven equipos y espacios de forma autónoma, con selección de unidades específicas (ID único), carrito multi-ítem, notificaciones por correo y gestión manual completa por el administrador.

## Documentación Avance #2

| Documento | Ubicación | Créditos |
|-----------|-----------|----------|
| PRD | [`docs/prd/prd.md`](docs/prd/prd.md) · huecos [`docs/prd/huecos-prd.md`](docs/prd/huecos-prd.md) | Equipo |
| Catálogo demo | [`catalogo_demo_estudiantes/`](catalogo_demo_estudiantes/) | Base para Supabase |
| Brand board | [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html) · [`brand-board.jpg`](docs/diseno/brand-board.jpg) | Paula Hidalgo, Amelia Duclos |
| Sistema de diseño | [`DESIGN.md`](DESIGN.md) | Paula Hidalgo, Amelia Duclos (identidad); Ismael Zambrano (repo) |

## Reglas clave del MVP

- Sin aprobación automática: todo lo decide el administrador.
- Ciclo de estados: En carrito → Pendiente → Aprobada/Rechazada/Cancelada → En préstamo → Completada (o Atrasada).
- Cada unidad de equipo tiene ID único (aunque sea del mismo modelo).
- Carrito multi-ítem con expiración a 60 minutos; cancelación ≥ 60 min antes del retiro.
- Bodega: lun–vie 09:00–18:00 (supuesto); UI en 24h; tolerancia de devolución 30 min.
- Reportes Excel (.xlsx) para admin (reservas e inventario).
- Colores y tipografías solo los definidos en `DESIGN.md` (contraste texto ≥ 4.5:1; fuentes OFL).
- Sin librerías de UI (Tailwind, Bootstrap, MUI, etc.) salvo indicación contraria.

## Prioridad 2 de diciembre (Avance #3)

Ver [`docs/prd/prd.md`](docs/prd/prd.md) §3.1.

**App demo:** https://bodega-cocoa-catalogo.onrender.com · local: `cd web && npm run dev`

### Checklist de demo (P0)

1. Abre la app (Render o local) e inicia sesión como **estudiante**.
2. En Catálogo, abre ≥ 2 productos/unidades (o un kit) y agrégalos al carrito.
3. Ve a **Carrito**: comentario 20–280 caracteres, retiro/devolución lun–vie 09:00–18:00 → **Enviar a aprobación**.
4. En **Mis reservas**, confirma estado **Pendiente de aprobación**.
5. Cierra sesión → entra como **admin** → **Admin**.
6. Aprueba o rechaza el pedido (≤ 3 clics; nota opcional).
7. Vuelve a entrar como estudiante y muestra el estado **Aprobada** / **Rechazada**.

### Usuarios demo (Supabase Auth)

| Rol | Correo |
|-----|--------|
| Admin | `admin.demo@usfq.edu.ec` |
| Estudiante | `estudiante.demo@usfq.edu.ec` |

> ⚠️ Las contraseñas demo **no se versionan** en este repo público: pídelas al equipo e intercámbialas antes de cualquier entorno real. Ya fueron publicadas una vez — **rótalas en Supabase Auth** aunque se borren de aquí, porque el historial de git las conserva.

## Seguridad — repo público (GitHub)

Este repositorio es **público**. Para evitar filtración de datos:

- **Nunca subas** `web/.env` (solo [`.env.example`](web/.env.example) está versionado), la `service_role` de Supabase, contraseñas, claves privadas (`*.pem` / `*.key`) ni credenciales — el [`.gitignore`](.gitignore) y el de [`web/`](web/.gitignore) las bloquean.
- La `anon/publishable key` va **solo** como variable de entorno en Render (`sync: false` en [`render.yaml`](render.yaml)); en local vive en `web/.env`, ignorado.
- Antes de cada `push`: corre `git status` y verifica que no aparezca ningún `.env` ni archivo `*secret*`.

## Épicas del MVP

1. Autenticación y gestión de usuarios
2. Catálogo e inventario ← **demo actual**
3. Proceso de reserva
4. Aprobación, notificaciones y documentos
5. Panel de administración

## Hoja de comandos

**Autoría de scripts:** Ismael Zambrano · ver [`scripts/AUTORIA.md`](scripts/AUTORIA.md)

```bash
./scripts/menu.sh
```

## Estado

Ver [`docs/estado.md`](docs/estado.md).
