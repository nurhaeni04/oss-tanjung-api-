-- Supabase profiles preflight: read-only SQL only.
-- Run this file only after migration 20261126134358_create_profiles.sql.

-- ============================================
-- Profiles table and its 12 columns
-- ============================================

select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name = 'profiles';

select
  table_name,
  column_name,
  data_type,
  is_nullable,
  column_default
from information_schema.columns
where table_schema = 'public'
  and table_name = 'profiles'
order by ordinal_position;

-- ============================================
-- Row-level security and policies
-- ============================================

select
  schemaname,
  tablename,
  rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename = 'profiles';

select
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
from pg_policies
where schemaname = 'public'
  and tablename = 'profiles'
  and policyname in (
    'profiles_select_own_active',
    'profiles_update_own_active'
  )
order by policyname;

-- ============================================
-- Constraints and indexes
-- ============================================

select
  conname,
  contype,
  conrelid::regclass as table_name,
  pg_get_constraintdef(oid, true) as definition
from pg_constraint
where conrelid = to_regclass('public.profiles')
  and conname in (
    'profiles_pkey',
    'profiles_full_name_nonblank',
    'profiles_email_nonblank',
    'profiles_nik_unique',
    'profiles_nik_format',
    'profiles_birth_place_nonblank',
    'profiles_gender_valid',
    'profiles_phone_indonesia_mobile',
    'profiles_active_disabled_at_consistent'
  )
order by conname;

select
  schemaname,
  tablename,
  indexname,
  indexdef
from pg_indexes
where schemaname = 'public'
  and tablename = 'profiles'
order by indexname;

-- ============================================
-- Triggers and functions
-- ============================================

select
  event_object_schema,
  event_object_table,
  trigger_name,
  action_timing,
  event_manipulation,
  action_statement
from information_schema.triggers
where event_object_schema = 'public'
  and event_object_table = 'profiles'
  and trigger_name in (
    'profiles_set_updated_at',
    'profiles_validate_auth_identity'
  )
order by trigger_name;

select
  n.nspname as schema_name,
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner,
  p.prosecdef,
  p.provolatile,
  p.proconfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'set_profiles_updated_at',
    'validate_profile_auth_identity',
    'current_user_has_active_profile'
  )
order by p.proname, pg_get_function_identity_arguments(p.oid);

-- Function ACLs, including the default PUBLIC EXECUTE privilege.
select
  n.nspname as schema_name,
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner,
  p.proacl,
  case
    when exists (
      select 1
      from aclexplode(coalesce(p.proacl, acldefault('f', p.proowner))) acl
      where acl.grantee = 0
        and acl.privilege_type = 'EXECUTE'
    ) then 'PUBLIC_EXECUTE_GRANTED'
    else 'PUBLIC_EXECUTE_NOT_GRANTED'
  end as public_execute_status
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'set_profiles_updated_at',
    'validate_profile_auth_identity',
    'current_user_has_active_profile'
  )
order by p.proname, pg_get_function_identity_arguments(p.oid);

select
  r.rolname,
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  has_function_privilege(r.oid, p.oid, 'EXECUTE') as can_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
cross join pg_roles r
where n.nspname = 'public'
  and p.proname in (
    'set_profiles_updated_at',
    'validate_profile_auth_identity',
    'current_user_has_active_profile'
  )
  and r.rolname in ('anon', 'authenticated', 'service_role')
order by p.proname, pg_get_function_identity_arguments(p.oid), r.rolname;

-- ============================================
-- Table and column privileges
-- ============================================

select
  grantee,
  table_schema,
  table_name,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name = 'profiles'
order by grantee, privilege_type;

select
  grantee,
  table_name,
  column_name,
  privilege_type
from information_schema.column_privileges
where table_schema = 'public'
  and table_name = 'profiles'
order by grantee, column_name, privilege_type;

select
  r.rolname,
  has_table_privilege(r.oid, 'public.profiles', 'SELECT') as can_select,
  has_table_privilege(r.oid, 'public.profiles', 'INSERT') as can_insert,
  has_table_privilege(r.oid, 'public.profiles', 'UPDATE') as can_update,
  has_table_privilege(r.oid, 'public.profiles', 'DELETE') as can_delete
from pg_roles r
where r.rolname in (
  'anon',
  'authenticated',
  'service_role',
  'postgres',
  'supabase_auth_admin',
  'supabase_admin'
)
order by r.rolname;

-- ============================================
-- Profile data integrity checks
-- ============================================

select
  lower(email) as normalized_email,
  count(*) as profile_count
from public.profiles
group by lower(email)
having count(*) > 1;

select
  id,
  is_active,
  disabled_at
from public.profiles
where is_active = true
  and disabled_at is not null;
