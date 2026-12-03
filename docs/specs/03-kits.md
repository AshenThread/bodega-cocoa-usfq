# Spec: kits

**Historia:** US-2.3  
**Estado:** implementada para consulta y reserva. Sin edición.  
**Pantalla:** `/kits`

## Comportamiento

- Lee `v_kits`.
- Estados: cargando ("Cargando kits…"), error, vacío ("No hay kits en el catálogo."), lista.
- Cada kit muestra foto, nombre, descripción, disponibles si el dato viene, cantidad de componentes y la lista de piezas.
- "Reservar kit" exige sesión. Sin sesión, el mensaje pide entrar.
- Con sesión, `addLine({ kind: 'kit', kitId, label })` crea **una** línea con `kit_id`. No copia las piezas como líneas sueltas.
- El botón se deshabilita mientras esa alta está en curso.

## Qué no hace

- No añade ni quita piezas.
- No desarma un kit.
- No crea un kit nuevo.
- Eso es US-2.5, prioridad alta del 16 dic.

## Verificación

1. `/kits` lista los 5 kits del demo, con sus piezas.
2. Reservar uno, con sesión, deja una sola línea en `/carrito` con el id del kit.
3. No aparece un control para editar las piezas.
