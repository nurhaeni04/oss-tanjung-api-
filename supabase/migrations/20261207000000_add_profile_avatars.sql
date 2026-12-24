begin;

insert into storage.buckets (
  id,
  name,
  public,
  file_size_limit,
  allowed_mime_types
)
values (
  'avatars',
  'avatars',
  false,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do nothing;

do $$
begin
  if not exists (
    select 1
      from storage.buckets
      where id = 'avatars'
        and name = 'avatars'
        and public = false
        and file_size_limit = 5242880
        and cardinality(allowed_mime_types) = 3
        and allowed_mime_types @> array['image/jpeg', 'image/png', 'image/webp']
        and allowed_mime_types <@ array['image/jpeg', 'image/png', 'image/webp']
  ) then
    raise exception
      'Bucket avatars already exists with unexpected settings; review it manually before applying this migration';
  end if;
end;
$$;

alter table public.profiles
  add column if not exists avatar_path text;

alter table public.profiles
  drop constraint if exists profiles_avatar_path_format;

alter table public.profiles
  add constraint profiles_avatar_path_format
  check (
    avatar_path is null
    or avatar_path ~ (
      '^' || id::text
      || '/[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}'
      || '/avatar\.(jpg|png|webp)$'
    )
  );

grant update (avatar_path) on table public.profiles to authenticated;

drop policy if exists avatars_select_own on storage.objects;
drop policy if exists avatars_insert_own on storage.objects;
drop policy if exists avatars_update_own on storage.objects;
drop policy if exists avatars_delete_own on storage.objects;
drop policy if exists avatars_select_own_guard on storage.objects;
drop policy if exists avatars_insert_own_guard on storage.objects;
drop policy if exists avatars_update_own_guard on storage.objects;
drop policy if exists avatars_delete_own_guard on storage.objects;
drop policy if exists avatars_select_anon_guard on storage.objects;
drop policy if exists avatars_insert_anon_guard on storage.objects;
drop policy if exists avatars_update_anon_guard on storage.objects;
drop policy if exists avatars_delete_anon_guard on storage.objects;
drop policy if exists avatars_select_authenticated_guard on storage.objects;
drop policy if exists avatars_insert_authenticated_guard on storage.objects;
drop policy if exists avatars_update_authenticated_guard on storage.objects;
drop policy if exists avatars_delete_authenticated_guard on storage.objects;

create policy avatars_select_own
  on storage.objects
  for select
  to authenticated
  using (
    bucket_id = 'avatars'
    and (select public.current_user_has_active_profile())
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (storage.foldername(name))[2] ~
      '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and array_length(storage.foldername(name), 1) = 2
    and storage.filename(name) in ('avatar.jpg', 'avatar.png', 'avatar.webp')
  );

create policy avatars_insert_own
  on storage.objects
  for insert
  to authenticated
  with check (
    bucket_id = 'avatars'
    and (select public.current_user_has_active_profile())
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (storage.foldername(name))[2] ~
      '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and array_length(storage.foldername(name), 1) = 2
    and storage.filename(name) in ('avatar.jpg', 'avatar.png', 'avatar.webp')
  );

create policy avatars_delete_own
  on storage.objects
  for delete
  to authenticated
  using (
    bucket_id = 'avatars'
    and (select public.current_user_has_active_profile())
    and (storage.foldername(name))[1] = (select auth.uid())::text
    and (storage.foldername(name))[2] ~
      '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    and array_length(storage.foldername(name), 1) = 2
    and storage.filename(name) in ('avatar.jpg', 'avatar.png', 'avatar.webp')
  );

create policy avatars_select_anon_guard
  on storage.objects
  as restrictive
  for select
  to anon
  using (bucket_id <> 'avatars');

create policy avatars_insert_anon_guard
  on storage.objects
  as restrictive
  for insert
  to anon
  with check (bucket_id <> 'avatars');

create policy avatars_update_anon_guard
  on storage.objects
  as restrictive
  for update
  to anon
  using (bucket_id <> 'avatars')
  with check (bucket_id <> 'avatars');

create policy avatars_delete_anon_guard
  on storage.objects
  as restrictive
  for delete
  to anon
  using (bucket_id <> 'avatars');

create policy avatars_select_authenticated_guard
  on storage.objects
  as restrictive
  for select
  to authenticated
  using (
    bucket_id <> 'avatars'
    or (
      (select public.current_user_has_active_profile())
      and (storage.foldername(name))[1] = (select auth.uid())::text
      and (storage.foldername(name))[2] ~
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and array_length(storage.foldername(name), 1) = 2
      and storage.filename(name) in ('avatar.jpg', 'avatar.png', 'avatar.webp')
    )
  );

create policy avatars_insert_authenticated_guard
  on storage.objects
  as restrictive
  for insert
  to authenticated
  with check (
    bucket_id <> 'avatars'
    or (
      (select public.current_user_has_active_profile())
      and (storage.foldername(name))[1] = (select auth.uid())::text
      and (storage.foldername(name))[2] ~
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and array_length(storage.foldername(name), 1) = 2
      and storage.filename(name) in ('avatar.jpg', 'avatar.png', 'avatar.webp')
    )
  );

create policy avatars_update_authenticated_guard
  on storage.objects
  as restrictive
  for update
  to authenticated
  using (bucket_id <> 'avatars')
  with check (bucket_id <> 'avatars');

create policy avatars_delete_authenticated_guard
  on storage.objects
  as restrictive
  for delete
  to authenticated
  using (
    bucket_id <> 'avatars'
    or (
      (select public.current_user_has_active_profile())
      and (storage.foldername(name))[1] = (select auth.uid())::text
      and (storage.foldername(name))[2] ~
        '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
      and array_length(storage.foldername(name), 1) = 2
      and storage.filename(name) in ('avatar.jpg', 'avatar.png', 'avatar.webp')
    )
  );

commit;
