# Huecos del PRD — cola operativa

**Proyecto:** Bodega COCOA USFQ  
**Última revisión:** 2026-11-30 (PRD v1.2 — estados, cifras, supuestos, prioridad 2 dic)  
**Fuente oficial:** [`prd.md`](prd.md) v1.2  

Estados: `Abierto` | `Parcial` | `Cerrado`  
Al confirmar un dato con el cliente, cambia el estado aquí y refleja el valor en `prd.md`.

## Checklist priorizado

| ID  | Tema                                                | Estado  | Notas / valor confirmado                                                                                             |
| --- | --------------------------------------------------- | ------- | -------------------------------------------------------------------------------------------------------------------- |
| H01 | Matriz días retiro/devolución por las 13 categorías | Abierto | Tabla §4.6; default Lun–Vie (S13)                                                                                    |
| H02 | Excepciones por producto o kit (¿sí/no?)            | Abierto |                                                                                                                      |
| H03 | Horario físico Bodega vs UI 24h                     | Cerrado | lun–vie **08:00–17:00**; UI 24h                                                                                      |
| H04 | Kits como un solo ítem de carrito                   | Cerrado | sí, una línea                                                                                                        |
| H05 | stock_items: cantidad vs unidad lógica              | Cerrado | por cantidad                                                                                                         |
| H06 | `baja` vs dañado / extraviado                       | Cerrado | Extraviado o dañado solo ve admin, y no disponible los usuarios                                                      |
| H07 | Límite caracteres comentario de uso                 | Cerrado | 5 palabras minimo                                                                                                    |
| H08 | Contenido exacto del PDF                            | Parcial | Detalles del pedido, hora, fecha y cantidad e items especificos, notas de admin (opcional) y fecha maxima de entrega |
| H09 | Duración default bloqueo usuario                    | Cerrado | **7 días**                                                                                                           |
| H10 | Feriados / fines de semana / semestre               | Cerrado | loquear sáb–dom y feriados (lo puede cerrar admin desde su panel)                                                    |
| H11 | Dominio correo institucional                        | Cerrado | `@usfq.edu.ec y @estud.usfq.edu.ec`                                                                                  |
| H12 | Aprobación parcial por línea vs pedido completo     | Cerrado | Pedido completo                                                                                                      |
| H13 | Modelo de espacios (estudio TV, etc.) en catálogo   | Abierto | Supuesto S10                                                                                                         |
| H14 | Proyecto Supabase creado + URL                      | Cerrado | `bodega-cocoa-usfq` · https://gptxccsgblbuwbljgqox.supabase.co                                                       |
| H15 | Deploy Render                                       | Cerrado | https://bodega-cocoa-catalogo.onrender.com                                                                           |
| H16 | Tolerancia de atraso (15–30 min)                    | Cerrado | Fijada en **30 min** (S3) hasta confirmar                                                                            |
| H17 | Columnas exactas reportes Excel                     | Cerrado | Supuesto S12: reservas + inventario                                                                                  |
| H18 | Ciclo de estados de reserva en PRD                  | Cerrado | §4.1 — 8 estados + transiciones                                                                                      |

## Confirmado (no tocar sin cliente)

| ID | Tema | Estado | Valor |
|----|------|--------|-------|
| C01 | Pedido multi-ítem (ej. 3 cámaras + espacio) | Cerrado | Sí |
| C02 | Admin revisa / aprueba / rechaza el pedido | Cerrado | Manual, nada automático |
| C03 | ID único por unidad (assets) | Cerrado | Sí |
| C04 | Carrito expira 1 h | Cerrado | 60 minutos |
| C05 | Cancelación mín. 1 h antes | Cerrado | ≥ 60 minutos |
| C06 | Catálogo demo como base de datos | Cerrado | `catalogo_demo_estudiantes` → Supabase |
| C07 | Reportes Excel (entrevistas) | Cerrado | En alcance MVP (§3.18); P2 para el 2 dic |
| C08 | Cámaras: no devolver sábados | Cerrado | Ejemplo cliente 11/11/26 |

## Prioridad Avance #3 (2 dic 2026)

Ver PRD §3.1: **P0** auth + carrito multi-ítem + comentario + aprobar/rechazar + estados básicos; **P1** fechas/horario/cancelación/panel; **P2** correos, PDF, Excel, matriz completa.

## Cómo llenar poco a poco

1. Anota el valor en la columna **Notas / valor confirmado**.
2. Pasa el **Estado** a `Parcial` o `Cerrado`.
3. Copia el valor a la sección correspondiente de `prd.md` (matriz §4.6 o preguntas §7).
4. Corre `./scripts/menu.sh` → `[3]` para re-auditar → `[2]` para subir a GitHub.
