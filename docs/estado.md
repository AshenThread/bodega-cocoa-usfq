# Estado del proyecto — Bodega COCOA USFQ

- **Actualizado:** 2026-11-30
- **Nota:** PRD v1.2 + contraste/tipografías web listos para Avance #3
- **Rama:** `main`
- **Repo:** https://github.com/AshenThread/bodega-cocoa-usfq
- **Scripts (autoría):** Ismael Zambrano — `menu.sh`

## Entrega actual

Avance #3 en curso — P0 de reservas implementado en código + Supabase.

## Hecho

- Tablas `profiles`, `orders`, `order_items` + RLS en Supabase.
- Auth `@usfq.edu.ec` (primer usuario = admin bootstrap).
- Carrito multi-ítem → `pendiente`; panel admin aprobar/rechazar; badges de estado.
- Tipografías OFL y colores de estado con contraste ≥ 4.5:1.

## Usuarios demo

- Admin: `admin.demo@usfq.edu.ec` / `BodegaAdmin2026!`
- Estudiante: `estudiante.demo@usfq.edu.ec` / `BodegaEstudiante2026!`

## Próximo

- Push a GitHub (redeploy Render) si aún no está.
- P1: validar horario 09:00–18:00 en UI.
