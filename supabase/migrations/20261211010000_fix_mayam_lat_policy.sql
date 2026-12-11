-- Corrige mayam_lat_full_access: el rol authenticated no puede leer auth.users,
-- así que la subconsulta hacía fallar toda lectura del blog con sesión iniciada.
-- La verificación del correo ya la garantiza Supabase ("Confirm email" activo:
-- sin correo confirmado no hay sesión).
drop policy if exists "mayam_lat_full_access" on public.blog_posts;
create policy "mayam_lat_full_access"
  on public.blog_posts
  for all
  to authenticated
  using (lower(auth.jwt() ->> 'email') like '%@mayam.lat')
  with check (lower(auth.jwt() ->> 'email') like '%@mayam.lat');
