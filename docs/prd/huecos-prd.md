# Huecos del PRD — cola operativa

**Proyecto:** Bodega COCOA USFQ  
**Última revisión menú [3]:** 2026-11-30 (plantilla REGLAS-DIAS actualizado; H14/H15 cerrados)
**Fuente oficial:** [`prd.md`](prd.md) v1.1  

Estados: `Abierto` | `Parcial` | `Cerrado`  
Al confirmar un dato con el cliente, cambia el estado aquí y refleja el valor en `prd.md`.

## Checklist priorizado

| ID | Tema | Estado | Notas / valor confirmado |
|----|------|--------|--------------------------|
| H01 | Matriz días retiro/devolución por las 13 categorías | Abierto | Tabla §4.4 en PRD; celdas PENDIENTE |
| H02 | Excepciones por producto o kit (¿sí/no?) | Abierto | |
| H03 | Horario físico Bodega vs UI 24h | Abierto | |
| H04 | Kits como un solo ítem de carrito | Abierto | |
| H05 | stock_items: cantidad vs unidad lógica | Abierto | |
| H06 | `baja` vs dañado / extraviado | Abierto | Catálogo demo solo tiene baja |
| H07 | Límite caracteres comentario de uso | Abierto | |
| H08 | Contenido exacto del PDF | Abierto | |
| H09 | Duración default bloqueo usuario | Abierto | |
| H10 | Feriados / fines de semana / semestre | Abierto | |
| H11 | Dominio correo institucional | Abierto | Supuesto: USFQ |
| H12 | Aprobación parcial por línea vs pedido completo | Abierto | Supuesto actual: pedido completo |
| H13 | Modelo de espacios (estudio TV, etc.) en catálogo | Abierto | |
| H14 | Proyecto Supabase creado + URL | Cerrado | `bodega-cocoa-usfq` · https://gptxccsgblbuwbljgqox.supabase.co |
| H15 | Deploy Render | Cerrado | https://bodega-cocoa-catalogo.onrender.com |

## Confirmado (no tocar sin cliente)

| ID | Tema | Estado | Valor |
|----|------|--------|-------|
| C01 | Pedido multi-ítem (ej. 3 cámaras + espacio) | Cerrado | Sí |
| C02 | Admin revisa / aprueba / rechaza el pedido | Cerrado | Manual, nada automático |
| C03 | ID único por unidad (assets) | Cerrado | Sí |
| C04 | Carrito expira 1 h | Cerrado | Sí |
| C05 | Cancelación mín. 1 h antes | Cerrado | Sí |
| C06 | Catálogo demo como base de datos | Cerrado | `catalogo_demo_estudiantes` → Supabase |

## Cómo llenar poco a poco

1. Anota el valor en la columna **Notas / valor confirmado**.
2. Pasa el **Estado** a `Parcial` o `Cerrado`.
3. Copia el valor a la sección correspondiente de `prd.md` (matriz §4.4 o preguntas §7).
4. Corre `./scripts/menu.sh` → `[3]` para re-auditar → `[2]` para subir a GitHub.
