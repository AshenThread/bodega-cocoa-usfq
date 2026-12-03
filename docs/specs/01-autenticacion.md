# Spec: autenticación

**Historias:** US-1.1, US-1.2, US-1.3  
**Estado:** implementada  
**Pantalla:** `/login`

## Comportamiento

- El formulario tiene dos modos: entrar y crear cuenta. Crear cuenta pide nombre, correo y contraseña (mínimo 8).
- `signIn` y `signUp` rechazan un correo que no termina en `@usfq.edu.ec`. El mensaje es "Usa un correo @usfq.edu.ec".
- Un correo `@estud.usfq.edu.ec` pasa, porque termina en `@usfq.edu.ec`.
- Los errores frecuentes de Supabase Auth se muestran en español (credenciales, correo sin confirmar, usuario ya registrado, red, límite de envíos).
- Al cargar la app se restaura la sesión y se lee `profiles` (`id`, `email`, `full_name`, `role`, `blocked_until`, `block_reason`).
- `isAdmin` es `profile.role === 'admin'`.
- Cerrar sesión está en la barra (`Layout`) y llama a `signOut`.
- Si ya hay sesión, `/login` redirige a `/`.

## Qué no hace

- No impide el registro público. Deuda D09.
- No consulta `blocked_until` para negar la entrada. Deuda D10.
- No hay recuperación de contraseña en esta pantalla.

## Verificación

1. Correo `persona@gmail.com`: el formulario no abre sesión y muestra el mensaje del dominio.
2. `estudiante.demo@usfq.edu.ec`: entra y la barra muestra Cerrar sesión y Mis reservas.
3. `admin.demo@usfq.edu.ec`: además muestra Administración.
4. Cerrar sesión oculta Mis reservas y Administración.
