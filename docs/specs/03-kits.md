# Spec: kits

**Historia:** US-2.3, US-2.5  
**Estado:** implementada para consulta, reserva y edición admin.  
**Pantallas:** `/kits`, `/admin/kits`

## Comportamiento

- Lee `v_kits`.
- Estados: cargando ("Cargando kits…"), error, vacío ("No hay kits en el catálogo."), lista.
- Cada kit muestra foto, nombre, descripción, disponibles si el dato viene, cantidad de componentes y la lista de piezas.
- "Reservar kit" exige sesión. Sin sesión, el mensaje pide entrar.
- Con sesión, `addLine({ kind: 'kit', kitId, label })` crea **una** línea con `kit_id`. No copia las piezas como líneas sueltas.
- El botón se deshabilita mientras esa alta está en curso.

## Qué ve el admin (US-2.5)

- `/admin/kits` crea kits, añade o quita piezas (`kit_items` con `source: 'admin'`), desarma (deja `published_on_web = false` y borra las piezas) y cambia la foto en el bucket `catalogo`.
- La reserva del estudiante sigue siendo una sola línea con `kit_id`.

## Qué no hace en esta pantalla

- No lista espacios ni aulas. No están en el catálogo demo.

## Verificación

1. `/kits` lista los 5 kits del demo, con sus piezas.
2. Reservar uno, con sesión, deja una sola línea en `/carrito` con el id del kit.
3. No aparece un control para editar las piezas.
