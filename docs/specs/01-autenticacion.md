# Spec: autenticación

**Historias:** US-1.1, US-1.2, US-1.3  
**Estado:** implementada  
**Pantalla:** `/login`

## Comportamiento

- El formulario tiene dos modos: entrar y crear cuenta. Crear cuenta pide nombre, correo y contraseña (mínimo 8).
- `signIn` y `signUp` aceptan solo dos dominios: `@estud.usfq.edu.ec` (estudiantes) y `@usfq.edu.ec` (personal). Cualquier otro correo muestra "Usa un correo @estud.usfq.edu.ec (estudiantes) o @usfq.edu.ec (personal)".
- `@estud.usfq.edu.ec` nace con `role='usuario'` y nunca es admin automático. `@usfq.edu.ec` nace `usuario`, salvo bootstrap (si no existe ningún admin, ese primer `@usfq.edu.ec` nace `admin`).
- Ser admin exige promoción manual de un admin existente en Admin → Usuarios. Un estudiante en pasantía solo puede ser admin por esa vía; un trigger en Supabase impide que un usuario cambie su propio `role` (ver migración `domain_split_estud_staff`).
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

1. Correo `persona@gmail.com`: el formulario no abre sesión y muestra el mensaje de dominios.
2. `estudiante.demo@estud.usfq.edu.ec` (crear cuenta una vez): nace `usuario`, entra y la barra muestra Cerrar sesión y Mis reservas, sin Administración.
3. `admin.demo@usfq.edu.ec`: además muestra Administración.
4. Un `@estud.usfq.edu.ec` no puede hacerse admin por la API ni desde el registro; solo un admin ya existente lo promueve en Admin → Usuarios.
5. Cerrar sesión oculta Mis reservas y Administración.
