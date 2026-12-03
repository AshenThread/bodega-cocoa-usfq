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

## Documentación

| Documento | Ubicación |
|-----------|-----------|
| PRD v1.3 | [`docs/prd/prd.md`](docs/prd/prd.md) · huecos [`docs/prd/huecos-prd.md`](docs/prd/huecos-prd.md) |
| Visita 2 dic 2026 | [`docs/visitas/2026-12-02.md`](docs/visitas/2026-12-02.md) |
| Historias | [`docs/backlog/`](docs/backlog/README.md) |
| Specs de lo construido | [`docs/specs/`](docs/specs/README.md) |
| Deuda técnica | [`docs/deuda-tecnica.md`](docs/deuda-tecnica.md) |
| Reglas para el agente | [`AGENTS.md`](AGENTS.md) |
| Catálogo demo | [`catalogo_demo_estudiantes/`](catalogo_demo_estudiantes/) |
| Brand board | [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html) · [`brand-board.jpg`](docs/diseno/brand-board.jpg) |
| Sistema de diseño | [`DESIGN.md`](DESIGN.md) |

Identidad visual: Paula Hidalgo y Amelia Duclos. El PRD y el repositorio los cierra el equipo.

## Reglas que ya están acordadas

- Nada se aprueba solo.
- El pedido puede llevar varias líneas. La decisión es del pedido completo.
- Cada unidad tiene ID propio.
- El carrito expira a los 60 minutos. La cancelación pide 60 minutos de anticipación.
- Horario 09:00 a 18:00. Domingo cerrado. Sábado solo para aulas y espacios. En el calendario esos días y las horas de fuera se ven en gris. El demo todavía no tiene espacios, así que el sábado sigue cerrado.
- El uso es opcional y va arriba del envío. Tope de 280 caracteres si se escribe.
- El comprobante se descarga en A5.
- Colores y tipografías: `DESIGN.md`. Sin librerías de UI.

## Recorrido que se mostró el 2 de diciembre

1. Abrir la app e iniciar sesión como **estudiante**.
2. En Catálogo, abrir al menos dos unidades (o un kit) y agregarlas al carrito.
3. En **Carrito**, el uso es opcional y va arriba. Elige retiro y devolución en el calendario (domingo, sábado y horas fuera de 09:00 a 18:00 están en gris) y **Enviar a aprobación**.
4. En **Mis reservas**, el estado es **Pendiente de aprobación**.
5. Cerrar sesión, entrar como **admin**, abrir **Administración**.
6. Aprobar o rechazar el pedido.
7. Volver como estudiante y mostrar **Aprobada** o **Rechazada**.

Lo que sigue para el 16 de diciembre, en este orden: editar las líneas de una reserva, alta de equipos por formulario y editar kits. El uso opcional, el calendario en gris, el carrito del celular y el comprobante A5 ya están en el código.

### Usuarios demo (Supabase Auth)

| Rol | Correo |
|-----|--------|
| Admin | `admin.demo@usfq.edu.ec` |
| Estudiante | `estudiante.demo@usfq.edu.ec` |

> ⚠️ Las contraseñas demo **no se versionan** en este repo público: pídelas al equipo e intercámbialas antes de cualquier entorno real. Ya fueron publicadas una vez — **rótalas en Supabase Auth** aunque se borren de aquí, porque el historial de git las conserva.

## Seguridad — repo público (GitHub)

Este repositorio es **público**. Para evitar filtración de datos:

- **Nunca subas** `web/.env` (solo [`.env.example`](web/.env.example) está versionado), la `service_role` de Supabase, contraseñas, claves privadas (`*.pem` / `*.key`) ni credenciales — el [`.gitignore`](.gitignore) y el de [`web/`](web/.gitignore) las bloquean.
- La `anon/publishable key` va **solo** como variable de entorno en Render (`sync: false` en [`render.yaml`](render.yaml)). En local vive en `web/.env`, ignorado.
- `docs/fuentes/` está en el `.gitignore`. Ahí pueden vivir el Excel original, las fotos de origen y la transcripción cruda. No se suben.
- Antes de cada `push`: corre `git status` y verifica que no aparezca ningún `.env` ni archivo `*secret*`.

## Épicas

1. Autenticación y gestión de usuarios
2. Catálogo e inventario
3. Proceso de reserva
4. Aprobación, notificaciones y documentos
5. Panel de administración

Historias en [`docs/backlog/`](docs/backlog/README.md). Specs en [`docs/specs/`](docs/specs/README.md).

## Hoja de comandos

**Autoría de scripts:** Ismael Zambrano · ver [`scripts/AUTORIA.md`](scripts/AUTORIA.md)

```bash
./scripts/menu.sh
```

## Estado

Ver [`docs/estado.md`](docs/estado.md).
