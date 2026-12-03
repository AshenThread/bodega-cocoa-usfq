# DESIGN.md — Bodega COCOA USFQ

Sistema de diseño de **Bodega COCOA USFQ** — Sistema de reservas de equipos audiovisuales de la Universidad San Francisco de Quito.

**Diseño y brand board:** Paula Hidalgo, Amelia Duclos  
**Documentación de sistema / repo:** Ismael Zambrano · Grupo 1

## Concepto

**Bodega COCOA USFQ**  
Sistema de reservas de equipos audiovisuales.

**Frase:** We want more humans, more dragons.

**Palabras clave:** Reserva · Crea · Explora

Plataforma clara, institucional y directa. El rojo USFQ marca las acciones principales; el negro y el blanco dan estructura y legibilidad. El brand board (`docs/diseno/brand-board.html` y `brand-board.jpg`) es la fuente visual; este archivo traduce esas decisiones a reglas para el equipo y el agente.

## Usuarios y contexto de uso

- Estudiantes y profesores de COCOA / USFQ reservan equipos y espacios desde laptop o celular.
- Administradores de la Bodega (Santiago y Luis Daniel) gestionan principalmente desde escritorio.
- Prioridad de responsive en ambas interfaces (admin optimizado para computadora).

## Principios

1. El estado de un equipo o reserva debe entenderse al instante (texto + color, nunca solo color).
2. Respetar la identidad visual del brand board (rojo, negro, blanco, tipografías definidas).
3. Acciones primarias siempre en rojo USFQ.
4. Nada automatizado en el flujo de aprobación (según el cliente).
5. Transparencia controlada: el usuario ve mantenimiento; el admin ve daño/extravío / baja.

## Colores

| Nombre       | Hex       | Contraste s/ blanco | Uso |
|--------------|-----------|---------------------|-----|
| Rojo USFQ    | `#E11B22` | (blanco sobre rojo OK) | Botones primarios, acentos, títulos destacados |
| Negro        | `#231F20` | ≥ 4.5:1 | Textos principales, fondos oscuros, encabezados |
| Gris         | `#939598` | &lt; 4.5:1 | Solo bordes y elementos neutros — **no** como texto crítico |
| Gris texto   | `#5C5E60` | ≥ 4.5:1 | Textos secundarios legibles |
| Blanco       | `#FFFFFF` | — | Fondos, contraste |
| Success      | `#15803D` | **5.02:1** | Texto/badge Disponible / Aprobada / Completada / éxito |
| Warning      | `#B45309` | **5.02:1** | Texto/badge En mantenimiento / Pendiente / Atrasada |
| Danger       | `#DC2626` | **≈ 4.8:1** | Texto/badge Rechazada / error / Dañado / Extraviado |

> Corrección v1.2: los valores anteriores `#16A34A` (≈ 3.3:1) y `#F59E0B` (≈ 2.2:1) **no** cumplen 4.5:1 como texto sobre blanco. Quedan reemplazados por `#15803D` y `#B45309` en brand board, tokens y UI.

Contraste de texto: negro sobre blanco y blanco sobre rojo/negro cumplen ≥ 4.5:1. No usar gris `#939598` como único color de texto sobre fondos claros para contenido crítico.

## Tipografía

Familias de marca (print / referencia) y **alternativas web con licencia** (obligatorias en producto):

| Rol | Referencia de marca | Web (licencia) | Uso |
|-----|---------------------|----------------|-----|
| Sans UI | Helvetica Neue LT Std | **IBM Plex Sans** (SIL OFL) | UI, cuerpo, botones, navegación. Helvetica Neue no está licenciada para servirla en la web |
| Serif | Baskerville | **Libre Baskerville** (SIL OFL) | Títulos secundarios y citas |
| Display de campaña | Zalando Sans Expanded | **Zalando Sans Expanded** (SIL OFL, en Google Fonts) | Frase de campaña y títulos de marca. Es la familia que el toolkit v7 usa y la app no tenía |

Fuente: `USFQ WE WANT MORE TOOLKIT-v7 .pdf`, en la raíz del proyecto. Ese PDF no se versiona. El toolkit no usa University Roman ni Cinzel. Cinzel queda fuera.

Cargar desde Google Fonts. No depender de Helvetica Neue ni de Baskerville instaladas en el sistema.

| Token | Tamaño | Uso |
|-------|--------|-----|
| `--text-xs` | 12px | Metadatos, badges |
| `--text-sm` | 14px | Labels, ayuda |
| `--text-md` | 16px | Cuerpo |
| `--text-lg` | 20px | Subtítulos |
| `--text-xl` | 24px | Títulos de sección |
| `--text-2xl` | 32px | Títulos de página |
| `--text-3xl` | 40px | Display / hero |

## Espaciado

| Token | Valor | Uso |
|-------|-------|-----|
| `--space-1` | 4px | Micro gaps |
| `--space-2` | 8px | Entre icono y texto |
| `--space-3` | 16px | Padding interno de controles |
| `--space-4` | 24px | Separación entre bloques |
| `--space-5` | 32px | Separación de secciones |
| `--space-6` | 48px | Márgenes de página |

## Radios

| Token | Valor | Uso |
|-------|-------|-----|
| `--radius-sm` | 4px | Inputs (no badges ni botones) |
| `--radius-md` | 8px | Tarjetas (no botones) |
| `--radius-lg` | 12px | Paneles / modales |
| `--btn-tip` | 20px | Punta triangular derecha de botones de acción (solo hover/focus) |

## Variables CSS (`tokens.css`)

```css
:root {
  --color-rojo: #E11B22;
  --color-rojo-hover: #C4101C;
  --color-negro: #231F20;
  --color-gris: #939598;
  --color-gris-texto: #5C5E60;
  --color-blanco: #FFFFFF;
  --color-success: #15803D;
  --color-warning: #B45309;
  --color-danger: #DC2626;

  --radius-sm: 4px;
  --radius-md: 8px;
  --radius-lg: 12px;
  --btn-tip: 20px;

  --space-1: 4px;
  --space-2: 8px;
  --space-3: 16px;
  --space-4: 24px;
  --space-5: 32px;
  --space-6: 48px;

  --text-xs: 12px;
  --text-sm: 14px;
  --text-md: 16px;
  --text-lg: 20px;
  --text-xl: 24px;
  --text-2xl: 32px;
  --text-3xl: 40px;

  --font-sans: "IBM Plex Sans", system-ui, sans-serif;
  --font-serif: "Libre Baskerville", Georgia, serif;
  --font-display: "Zalando Sans Expanded", "IBM Plex Sans", sans-serif;
}
```

## Componentes

### Botones
- Navegación superior: **rectos** (sin punta triangular, sin `border-radius`)
- Botones de acción (`.btn`): **rectos en reposo**; en hover/focus la silueta pasa a **punta triangular** a la derecha (`clip-path`); **sin** `border-radius`
- Primario: fondo `#E11B22`, texto blanco, altura ≥ 44px → “Reservar equipo →”
- Secundario / outline: borde `#231F20`, fondo blanco, texto negro → “Ver disponibilidad →”
- Peligro / rechazo: borde `#DC2626`, fondo blanco, texto danger
- Hover primario: `#C4101C` + punta triangular
- Deshabilitado: fondo/borde gris, forma recta, sin acción
- Badges de estado (Disponible, etc.): rectos, `border-radius: 0`

### Campos
- Fondo blanco, borde `#939598`, radio 4px, texto `#231F20`
- Label arriba en IBM Plex Sans Regular 14px
- Focus: borde `#E11B22`
- Error: borde `#DC2626` + mensaje debajo en danger
- Placeholder en gris texto; nunca sustituye al label

### Tarjeta de equipo / espacio
- Foto (1–2), nombre, **ID único** de la unidad
- Badge de estado de ítem (Disponible / En mantenimiento)
- Botón “Reservar equipo” (deshabilitado si no aplica)
- Ítems dañados/extraviados/baja: no se muestran al usuario; solo en admin

### Estados de reserva (alineados al PRD §4.1)

| Estado | Código PRD | Color | Texto visible |
|--------|------------|-------|---------------|
| En carrito | `en_carrito` | Gris texto `#5C5E60` | En carrito |
| Pendiente de aprobación | `pendiente` | Warning `#B45309` | Pendiente de aprobación |
| Aprobada | `aprobada` | Success `#15803D` | Aprobada |
| Rechazada | `rechazada` | Danger `#DC2626` | Rechazada |
| Cancelada | `cancelada` | Gris texto `#5C5E60` | Cancelada |
| En préstamo | `en_prestamo` | Success `#15803D` | En préstamo |
| Atrasada | `atrasada` | Warning `#B45309` | Atrasada |
| Completada | `completada` | Success `#15803D` | Completada |

### Estados de ítem (inventario)

| Estado | Visible para | Color | Texto |
|--------|--------------|-------|-------|
| Disponible | Usuario y admin | Success | Disponible |
| Ocupado | Usuario y admin | Gris texto | Ocupado |
| En reparación | Usuario y admin | Warning | En reparación |
| Dañado | Solo admin | Danger | Dañado |
| Extraviado | Solo admin | Danger | Extraviado |

### Estados de interfaz

| Estado | Comportamiento |
|--------|----------------|
| Carga | Skeleton o spinner negro/gris; no bloquear layout completo si es parcial |
| Vacío | Mensaje claro + CTA (“Aún no tienes reservas”, “Explorar equipos”) |
| Error | Texto danger + acción de reintento cuando aplique |
| Éxito | Confirmación breve (“Tu solicitud fue enviada”, “Reserva aprobada”) |

## Datos y textos

- Fechas: `DD/MM/YYYY`
- Horarios: formato 24h (`HH:mm`). Horas elegibles: **09:00 a 18:00**
- Domingo, y las horas fuera de ese rango, se muestran deshabilitadas (gris). El usuario no se entera recién al enviar
- Sábado: aulas y espacios sí. Equipos no
- El campo de uso es opcional, va arriba del envío y, si se escribe, llega a 280 caracteres
- En el celular el carrito es un ícono fijo en la barra, con la cantidad
- El comprobante se imprime en A5
- Cantidades: enteros. IDs de equipo siempre visibles en tarjetas y en el comprobante
- Estados: exactamente los textos de las tablas anteriores, más Ocupado para la unidad ya apartada
- Nombre de producto en UI y título de página: **Bodega COCOA USFQ**

El prototipo del 2 dic todavía valida el horario al enviar, pide el uso obligatorio y genera el comprobante en A4. Esos huecos están en `docs/deuda-tecnica.md` (D01, D02, D06, D08). Esta sección es la regla visual acordada.

## Tono de voz

Directo, claro e institucional.

**Así sí**  
“Reserva el equipo que necesitas.”  
“Tu reserva fue aprobada. Descarga el PDF.”  
“Este equipo está en reparación.”  
“Tu carrito expira en 60 minutos.”  
“La bodega atiende de 09:00 a 18:00.”

**Así no**  
“Request processed.”  
“Item unavailable.”  
“Oops! Something went wrong.”  
Lenguaje ambiguo o en inglés en la UI principal.

## Accesibilidad

- Contraste mínimo **4.5:1** en todo texto (incluidos badges de estado).
- Botones e inputs táctiles ≥ 44 px de altura.
- Estados no solo por color (texto + icono/badge).
- Focus visible en teclado (borde rojo USFQ).

## No hacemos

- Aprobaciones automáticas.
- Ocultar equipos en reparación al usuario.
- Mostrar “dañado”, “extraviado” o “baja” a usuarios finales.
- Renovaciones de reservas.
- Interfaz solo en un dispositivo.
- Librerías de UI (Tailwind, Bootstrap, MUI, etc.) salvo indicación contraria.
- Colores o tipografías fuera de este sistema.
- Usar `#16A34A` o `#F59E0B` como color de texto.

---

Este `DESIGN.md` está alineado con el brand board y con el PRD v1.3 (visita del 2 de diciembre de 2026). Donde la pantalla todavía no cumple una regla de esa visita, manda `docs/deuda-tecnica.md`. Créditos de identidad visual: **Paula Hidalgo** y **Amelia Duclos**.
