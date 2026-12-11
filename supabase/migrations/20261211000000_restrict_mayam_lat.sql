-- Solo correos @mayam.lat pueden crear cuenta y editar el blog.

-- 1. Rechaza registros (o cambios de correo) fuera del dominio @mayam.lat
create or replace function public.enforce_mayam_lat_email()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  if new.email is null or lower(new.email) not like '%@mayam.lat' then
    raise exception 'Solo se permiten correos @mayam.lat'
      using errcode = 'check_violation';
  end if;
  return new;
end;
$$;

drop trigger if exists enforce_mayam_lat_email on auth.users;
create trigger enforce_mayam_lat_email
  before insert or update of email on auth.users
  for each row execute function public.enforce_mayam_lat_email();

-- 2. Solo usuarios @mayam.lat con correo verificado pueden editar el blog
drop policy if exists "auth_full_access" on public.blog_posts;
create policy "mayam_lat_full_access"
  on public.blog_posts
  for all
  to authenticated
  using (
    lower(auth.jwt() ->> 'email') like '%@mayam.lat'
    and exists (
      select 1 from auth.users u
      where u.id = auth.uid() and u.email_confirmed_at is not null
    )
  )
  with check (
    lower(auth.jwt() ->> 'email') like '%@mayam.lat'
    and exists (
      select 1 from auth.users u
      where u.id = auth.uid() and u.email_confirmed_at is not null
    )
  );
