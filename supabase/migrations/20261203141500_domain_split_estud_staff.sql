-- Dominio por rol: estudiantes @estud.usfq.edu.ec vs personal @usfq.edu.ec
-- Decisión del equipo 03/12/26 (ver PRD §6 Cierre del equipo y spec 01).
-- Aplicar en el proyecto Supabase bodega-cocoa-usfq.
--
-- Regla:
--   * @estud.usfq.edu.ec -> nace con role = 'usuario' (nunca admin automático).
--   * @usfq.edu.ec       -> nace 'usuario', EXCEPTO el bootstrap: si aún no
--     existe ningún admin, ese @usfq.edu.ec nace 'admin'.
--   * Un estudiante en pasantía puede pasar a 'admin' solo por promoción
--     manual de un admin ya existente (Admin -> Usuarios). Nunca por registro.
--   * Correos que no son institucionales no crean perfil.
--
-- Además un trigger impide que un usuario cambie su propio rol por la API
-- (aunque el gate de React se salte con DevTools): saolo is_admin() puede
-- cambiar profiles.role. Esto cierra la auto-promoción de un @estud.
--
-- NOTA (D14): el SQL original de orders/profiles/RLS + handle_new_user
-- aplicado en remoto no estaba volcado en el repo. Esta migración deja
-- documentada y re-aplicable la parte de dominios/roles.

-- ---------------------------------------------------------------------------
-- 1. handle_new_user: crea el perfil al registrarse en auth.users
-- ---------------------------------------------------------------------------

create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
declare
  v_email text := lower(new.email);
  v_role text;
  has_admin boolean;
begin
  -- Solo correos institucionales crean perfil.
  if v_email not like '%@usfq.edu.ec'
     and v_email not like '%@estud.usfq.edu.ec' then
    return new;
  end if;

  if v_email like '%@estud.usfq.edu.ec' then
    v_role := 'usuario';
  elsif v_email like '%@usfq.edu.ec' then
    select exists (select 1 from public.profiles where role = 'admin')
      into has_admin;
    v_role := case when has_admin then 'usuario' else 'admin' end;
  else
    v_role := 'usuario';
  end if;

  insert into public.profiles (id, email, full_name, role)
  values (
    new.id,
    v_email,
    coalesce(
      nullif(trim(new.raw_user_meta_data ->> 'full_name'), ''),
      trim(split_part(v_email, '@', 1))
    ),
    v_role
  )
  on conflict (id) do nothing;

  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
drop trigger if exists handle_new_user_trigger on auth.users;

create trigger on_auth_user_created
  after insert on auth.users
  for each row
  execute function public.handle_new_user();

-- ---------------------------------------------------------------------------
-- 2. No auto-promoción: nadie cambia su role salvo un admin existente
-- ---------------------------------------------------------------------------

create or replace function public.prevent_role_self_change()
returns trigger
language plpgsql
security definer
set search_path to 'public'
as $$
begin
  if old.role is distinct from new.role then
    if not exists (
      select 1 from public.profiles
      where id = auth.uid() and role = 'admin'
    ) then
      raise exception 'Solo un administrador puede cambiar el rol'
        using errcode = '42501';
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_prevent_role_self_change on public.profiles;
drop trigger if exists prevent_role_self_change on public.profiles;

create trigger profiles_prevent_role_self_change
  before update of role on public.profiles
  for each row
  execute function public.prevent_role_self_change();

-- ---------------------------------------------------------------------------
-- Verificación manual (después de aplicar):
--   1. Registrarse con @estud.usfq.edu.ec -> profiles.role = 'usuario'
--   2. Intentar update profiles set role='admin' como ese usuario -> 42501
--   3. Un @usfq.edu.ec ya existente admin promueve al estudiante en
--      Admin -> Usuarios -> el update sí pasa.
--   4. primer @usfq.edu.ec (sin ningún admin en profiles) -> 'admin'
-- ---------------------------------------------------------------------------
