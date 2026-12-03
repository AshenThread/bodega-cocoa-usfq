# Épica 1. Autenticación y usuarios

Pantalla: `web/src/pages/LoginPage.tsx`. Sesión: `web/src/context/AuthContext.tsx`.

## US-1.1 Entrar con correo institucional

**Estado:** Implementada  
**Como** estudiante o administrador  
**quiero** entrar con mi correo de la USFQ  
**para** ver el catálogo con mi carrito y, si me corresponde, el panel de la bodega.

Criterios:

- DADO que escribo un correo que no es `@estud.usfq.edu.ec` ni `@usfq.edu.ec`
- CUANDO intento entrar o crear la cuenta
- ENTONCES veo "Usa un correo @estud.usfq.edu.ec (estudiantes) o @usfq.edu.ec (personal)" y no se abre sesión

- DADO que el correo es institucional y la contraseña es correcta
- CUANDO envío el formulario de entrada
- ENTONCES quedo autenticado y vuelvo al inicio

- DADO que la contraseña no coincide
- CUANDO envío el formulario
- ENTONCES veo "Correo o contraseña incorrectos"

`@estud.usfq.edu.ec` (estudiante) nace `usuario`; `@usfq.edu.ec` (personal) nace `usuario` salvo bootstrap. Solo un admin promueve a `admin` en Admin → Usuarios.

## US-1.2 Cerrar sesión

**Estado:** Implementada  
**Como** usuario con sesión abierta  
**quiero** cerrar sesión desde la barra  
**para** dejar el equipo sin mi carrito visible.

Criterios:

- DADO que tengo sesión
- CUANDO elijo "Cerrar sesión"
- ENTONCES dejo de ver Mis reservas y, si era admin, dejo de ver Administración

## US-1.3 Crear cuenta de la demo

**Estado:** Implementada, con deuda D09  
**Como** usuario de la demo  
**quiero** registrar un correo institucional  
**para** probar el flujo sin que el equipo cree la fila a mano.

Criterios:

- DADO que el correo es institucional y la contraseña tiene al menos 8 caracteres
- CUANDO creo la cuenta
- ENTONCES Supabase Auth crea el usuario y el perfil

Esta historia no es el modelo final. El PRD deja la creación de cuentas en el administrador. Ver D09 en `docs/deuda-tecnica.md`.

## US-1.4 Bloquear a un usuario

**Estado:** No implementada  
**Como** administrador  
**quiero** bloquear a un usuario por un plazo, con una razón  
**para** frenar un préstamo después de un atraso o un daño.

Criterios:

- DADO que indico una razón y no indico duración
- CUANDO bloqueo
- ENTONCES el plazo queda en 7 días

- DADO que el plazo venció
- CUANDO el usuario vuelve a entrar
- ENTONCES ya no está bloqueado

No la pidieron de nuevo el 2 dic. Sigue en el MVP y no entra delante de la lista del 16 de diciembre.
