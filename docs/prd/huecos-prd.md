# Huecos del PRD

**Proyecto:** Bodega COCOA USFQ  
**Última revisión:** 2026-12-02 (PRD v1.3, visita a la bodega)  
**Fuente oficial:** [`prd.md`](prd.md) v1.3  
**Registro de la visita:** [`../visitas/2026-12-02.md`](../visitas/2026-12-02.md)

Estados: `Abierto` | `Parcial` | `Cerrado`  
Cuando el cliente confirma un dato, el valor vive en `prd.md`. Este archivo es la cola, no una segunda fuente.

## Checklist

| ID | Tema | Estado | Notas / valor confirmado |
| --- | --- | --- | --- |
| H01 | Matriz de días por categoría | Cerrado | Equipos lun a vie. Espacios y aulas lun a sáb. Nunca domingo. Visita 2 dic. §4.5 |
| H02 | Excepciones por producto o kit | Cerrado | La regla es por tipo (equipo vs espacio), no por producto suelto. Visita 2 dic |
| H03 | Horario de la bodega | Cerrado | 09:00 a 18:00. El control deshabilita el resto en gris. Sustituye la nota previa de 08:00 a 17:00 |
| H04 | Kits como una línea de carrito | Cerrado | Sí. Además el admin edita las piezas (H19) |
| H05 | stock_items por cantidad | Cerrado | Por cantidad |
| H06 | Dañado / extraviado / reparación / ocupado | Cerrado | Esos cuatro más Disponible son los que la bodega reconoció. Dañado y extraviado solo admin |
| H07 | Campo de uso | Cerrado | Opcional, visible arriba. Tope 280 si se escribe. Cae el mínimo de 20 caracteres y el de 5 palabras |
| H08 | Comprobante | Cerrado | El contenido actual sirve. Tamaño A5, dos copias en una A4 |
| H09 | Duración default del bloqueo | Cerrado | 7 días |
| H10 | Fines de semana | Parcial | Domingo cerrado. Sábado solo espacios y aulas. Feriados no se hablaron el 2 dic (H20) |
| H11 | Dominio de correo | Cerrado | `@usfq.edu.ec` y `@estud.usfq.edu.ec` |
| H12 | Aprobación por pedido completo | Cerrado | Pedido completo |
| H13 | Modelo de espacios | Parcial | Mismo flujo, con sábado. No están en el catálogo demo |
| H14 | Proyecto Supabase | Cerrado | `bodega-cocoa-usfq` · https://gptxccsgblbuwbljgqox.supabase.co |
| H15 | Deploy Render | Cerrado | https://bodega-cocoa-catalogo.onrender.com |
| H16 | Tolerancia de atraso | Cerrado | 30 min |
| H17 | Columnas del export | Cerrado | id, estado, usuario, uso, retiro, devolución, líneas |
| H18 | Ciclo de estados | Cerrado | §4.1 |
| H19 | Editar líneas, alta de equipos, editar kits | Abierto | Pedido el 2 dic. Prioridad alta para el 16 dic. Aún no está en el prototipo |
| H20 | Feriados USFQ | Abierto | No se cerró en la visita |
| H21 | Vehículo del formulario de alta | Abierto | Resultado cerrado (formulario en el admin, foto, sync sola, sin Excel). Falta elegir formulario propio, Google Forms o Sheets |
| H22 | Tipografía en la UI | Abierto | El equipo lo nombró como pendiente en la visita. El brand board ya define IBM Plex Sans, Libre Baskerville y Cinzel |
| H23 | Salas de uso múltiple | Abierto | Deseo posterior. Fuera del corte del 16 dic |

## Confirmado (no moverlo sin una visita nueva)

| ID | Tema | Estado | Valor |
|----|------|--------|-------|
| C01 | Pedido multi-ítem | Cerrado | Sí |
| C02 | Admin aprueba o rechaza a mano | Cerrado | Nada automático |
| C03 | ID único por unidad | Cerrado | Sí |
| C04 | Carrito expira a la hora | Cerrado | 60 minutos |
| C05 | Cancelación mínima | Cerrado | 60 minutos antes del retiro |
| C06 | Catálogo demo | Cerrado | `catalogo_demo_estudiantes` en Supabase |
| C07 | Export del admin | Cerrado | Le gustó el corte mensual |
| C08 | Sábado | Cerrado | Espacios y aulas sí. Equipos no |
| C09 | Comprobante impreso | Cerrado | Sirve para salir de la U. Formato A5 |
| C10 | Apartado por orden de llegada | Cerrado | La primera solicitud deja la unidad ocupada |
| C11 | Notas internas y estados de inventario | Cerrado | Le gustaron |
| C12 | Dirección visual del prototipo | Cerrado | Muy visual y sencilla. Quiere implementarla pronto |

## Cómo seguir

1. Lo que falta construir está ordenado en la visita, sección "Lista de cambios para el 16 de diciembre".
2. Al cerrar H20 o H21, se actualiza este archivo y la sección 7 del PRD.
3. `./scripts/menu.sh` opción `[3]` no vuelve a pintar la matriz en PENDIENTE: el bloque trae la marca `Confirmado 2026-12-02`.
