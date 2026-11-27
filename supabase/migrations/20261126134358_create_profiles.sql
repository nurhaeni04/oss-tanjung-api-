create table public.profiles (
  id uuid primary key,
  full_name text not null,
  email text not null,
  nik text not null,
  birth_place text not null,
  birth_date date not null,
  gender text not null,
  phone text not null,
  is_active boolean not null default false,
  disabled_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint profiles_full_name_nonblank
    check (length(btrim(full_name)) > 0),
  constraint profiles_email_nonblank
    check (length(btrim(email)) > 0),
  constraint profiles_nik_unique unique (nik),
  constraint profiles_nik_format
    check (nik ~ '^[0-9]{16}$'),
  constraint profiles_birth_place_nonblank
    check (length(btrim(birth_place)) > 0),
  constraint profiles_gender_valid
    check (gender in ('Laki-laki', 'Perempuan')),
  constraint profiles_phone_indonesia_mobile
    check (phone ~ '^[+]628[1-9][0-9]{7,10}$'),
  constraint profiles_active_disabled_at_consistent
    check (not is_active or disabled_at is null)
);

create unique index profiles_email_lower_unique
  on public.profiles (lower(email));

create function public.set_profiles_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := pg_catalog.now();
  return new;
end;
$$;

revoke all on function public.set_profiles_updated_at()
  from public, anon, authenticated;

create trigger profiles_set_updated_at
before update on public.profiles
for each row
execute function public.set_profiles_updated_at();

create function public.validate_profile_auth_identity()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
declare
  auth_email text;
begin
  select u.email
    into auth_email
    from auth.users as u
    where u.id = new.id;

  if not found or auth_email is null then
    raise exception 'Profile requires an existing Auth user with an email address'
      using errcode = '23514';
  end if;

  if pg_catalog.lower(new.email) is distinct from pg_catalog.lower(auth_email) then
    raise exception 'Profile email must match the Auth user email'
      using errcode = '23514';
  end if;

  return new;
end;
$$;

revoke all on function public.validate_profile_auth_identity()
  from public, anon, authenticated, service_role;

create trigger profiles_validate_auth_identity
before insert or update of id, email on public.profiles
for each row
execute function public.validate_profile_auth_identity();

create function public.current_user_has_active_profile()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1
      from auth.users as u
      join public.profiles as p on p.id = u.id
      where u.id = (select auth.uid())
        and u.email is not null
        and p.is_active
        and p.disabled_at is null
        and pg_catalog.lower(p.email) = pg_catalog.lower(u.email)
        and pg_catalog.length(pg_catalog.btrim(p.full_name)) > 0
        and pg_catalog.length(pg_catalog.btrim(p.email)) > 0
        and p.nik ~ '^[0-9]{16}$'
        and pg_catalog.length(pg_catalog.btrim(p.birth_place)) > 0
        and p.gender in ('Laki-laki', 'Perempuan')
        and p.phone ~ '^[+]628[1-9][0-9]{7,10}$'
  );
$$;

revoke all on function public.current_user_has_active_profile()
  from public, anon;
grant execute on function public.current_user_has_active_profile()
  to authenticated;

alter table public.profiles enable row level security;

revoke all on table public.profiles
  from public, anon, authenticated;
grant select on table public.profiles to authenticated;
grant update (full_name, birth_place, birth_date, gender, phone)
  on table public.profiles to authenticated;

create policy profiles_select_own_active
  on public.profiles
  for select
  to authenticated
  using (
    id = (select auth.uid())
    and (select public.current_user_has_active_profile())
  );

create policy profiles_update_own_active
  on public.profiles
  for update
  to authenticated
  using (
    id = (select auth.uid())
    and (select public.current_user_has_active_profile())
  )
  with check (
    id = (select auth.uid())
    and (select public.current_user_has_active_profile())
  );
