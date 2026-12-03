-- La lectura pública de assets evalúa is_admin() también para visitantes.
-- Sin EXECUTE, Postgres niega el catálogo entero en vez de tratar la función como false.
-- La función solo devuelve un booleano. Sin auth.uid(), el resultado es false,
-- así que dañado, extraviado y baja siguen ocultos para quien no es admin.

grant execute on function public.is_admin() to anon;
