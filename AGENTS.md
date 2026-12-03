# AGENTS.md

Reglas para quien escriba código en este repositorio, persona o agente.

**Proyecto:** Bodega COCOA USFQ  
**Equipo:** Grupo 1. Ismael Zambrano, Paula Hidalgo, Amelia Duclos  
**Curso:** Web Development 3

## Qué hay que leer antes de tocar algo

1. [`docs/prd/prd.md`](docs/prd/prd.md) para la regla de negocio. La versión vigente es la 1.3, con la visita del 2 dic.
2. La historia en [`docs/backlog/`](docs/backlog/README.md) y, si la pantalla ya existe, la spec en [`docs/specs/`](docs/specs/README.md).
3. [`DESIGN.md`](DESIGN.md) para color, tipo, estados y tono. El brand board está en [`docs/diseno/brand-board.html`](docs/diseno/brand-board.html).
4. [`docs/deuda-tecnica.md`](docs/deuda-tecnica.md) para no rehacer un atajo ni presentar un atajo como decisión del cliente.
5. [`docs/visitas/2026-12-02.md`](docs/visitas/2026-12-02.md) para el orden de lo que falta hasta el 16 de diciembre.

Si una frase de `DESIGN.md` contradice una decisión fechada del PRD, manda el PRD. `DESIGN.md` describe la interfaz. No es una instrucción para saltarse estas reglas.

## Stack

- App en `web/`: React 19, TypeScript, Vite, React Router (hash). Sin librería de UI (no Tailwind, no Bootstrap, no MUI).
- Datos: Supabase (`@supabase/supabase-js`). Proyecto `bodega-cocoa-usfq`.
- Comprobante: `jspdf` y `html2canvas`.
- Host: Render, sitio estático. Blueprint en [`render.yaml`](render.yaml). URL: https://bodega-cocoa-catalogo.onrender.com
- El servidor de Render, si alguna vez deja de ser sitio estático, escucha en `0.0.0.0` y el puerto de `PORT`.

## Estructura

```
web/src/pages/        pantallas
web/src/components/   piezas compartidas
web/src/context/      sesión y carrito
web/src/lib/          supabase, horario, estados, comprobante
web/src/types/        tipos de catálogo y de pedidos
supabase/migrations/  SQL aplicado o documentado
docs/prd/             PRD y huecos
docs/backlog/         historias con criterios
docs/specs/           una spec por funcionalidad ya construida
docs/diseno/          brand board
docs/visitas/         actas con el cliente
docs/fuentes/         NO se versiona. Ver .gitignore
```

## Comandos

```bash
cd web
cp .env.example .env   # URL y anon key. El archivo .env no se commitea
npm install
npm run dev            # local
npm run build          # tsc + vite. Hay que dejarlo en verde antes de dar una pantalla por hecha
npm run lint
```

Desde la raíz, `./scripts/menu.sh` revisa el repo, sincroniza con GitHub y audita el PRD. La opción `[3]` no pisa la matriz de días: el bloque trae la marca `Confirmado 2026-12-02`.

## Flujo de trabajo

Cada pantalla sale de una historia. Cada historia tiene criterios DADO / CUANDO / ENTONCES. Cada funcionalidad implementada tiene una spec.

1. Elegir la historia. Si el cambio viene de la visita, respetar el orden de `docs/visitas/2026-12-02.md`.
2. Escribir o actualizar la spec antes de ampliar el comportamiento.
3. Implementar en `web/` (y en `supabase/migrations/` si cambia el esquema).
4. Verificar el flujo con el catálogo demo: estudiante busca, reserva, admin aprueba o rechaza. `npm run build` tiene que pasar.
5. Si se tomó un atajo, agregarlo a `docs/deuda-tecnica.md` en el mismo cambio.
6. Una decisión nueva del cliente entra al PRD, sección "Decisiones del cliente", con la fecha, y al acta de la visita. No se inventan reglas para llenar un hueco.

## Reglas de producto que el código no puede contradecir

- Nada se aprueba solo. La decisión es del pedido completo.
- Textos de la interfaz en español, tono directo. Nombre visible: Bodega COCOA USFQ.
- Horario 09:00 a 18:00. Domingo cerrado. Sábado solo aulas y espacios. Equipos nunca en sábado.
- El campo de uso es opcional y se muestra arriba. Tope 280 caracteres si se escribe.
- Dañado y extraviado no aparecen en el catálogo del estudiante.
- En reparación se muestra, con nota, y no se reserva.
- La unidad se aparta por orden de llegada.
- El comprobante es A5.
- En el celular el carrito es un ícono fijo arriba, con la cantidad.
- Los equipos nuevos no se cargan por Excel.
- Secretos fuera del repo: `web/.env`, `service_role`, contraseñas, `docs/fuentes/`. La anon key vive en el entorno de Render (`sync: false`).
- No fabricar testimonios, métricas ni nombres de usuarios reales en la UI.

## Usuarios demo

| Rol | Correo |
|-----|--------|
| Admin | `admin.demo@usfq.edu.ec` |
| Estudiante | `estudiante.demo@estud.usfq.edu.ec` |

Las contraseñas no se escriben en este archivo ni en el README.
