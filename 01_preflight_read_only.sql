-- Supabase staging preflight: read-only SQL only.
-- Run this file only against staging. Do not run against production.

-- ============================================
-- A. Environment and role preflight
-- ============================================

select
  current_database() as database_name,
  current_user as current_user,
  session_user as session_user,
  current_setting('server_version', true) as postgres_version;

select
  rolname,
  rolsuper,
  rolinherit,
  rolcreaterole,
  rolbypassrls,
  rolcanlogin
from pg_roles
where rolname in (
  'postgres',
  'authenticator',
  'anon',
  'authenticated',
  'service_role',
  'supabase_auth_admin',
  'supabase_admin'
)
order by rolname;

select rolname
from pg_roles
where rolname ilike '%migration%'
   or rolname ilike '%supabase%'
   or rolname ilike '%auth%'
order by rolname;

select n.nspname as schema_name,
       r.rolname,
       has_schema_privilege(r.oid, n.nspname, 'USAGE') as can_use
from pg_namespace n
cross join pg_roles r
where n.nspname in ('auth', 'public')
  and r.rolname in (
    'postgres',
    'authenticator',
    'anon',
    'authenticated',
    'service_role',
    'supabase_auth_admin',
    'supabase_admin'
  )
order by n.nspname, r.rolname;

-- Supabase Auth availability
select
  to_regnamespace('auth') as auth_schema_oid,
  to_regclass('auth.users') as auth_users_relation;

select
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner,
  p.prosecdef
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'auth'
  and p.proname in ('uid', 'role')
order by p.proname;

-- ============================================
-- B. Pre-migration data checks
-- These queries do not require foundation tables.
-- Run only where the table or column is known to exist.
-- ============================================

select
  id,
  email,
  phone
from auth.users
limit 100;

select
  email,
  count(*) as auth_user_count
from auth.users
where email is not null
group by email
having count(*) > 1;

-- ============================================
-- C. Post-migration object inventory
-- Run only after the migration has been applied to staging.
-- ============================================

select table_name
from information_schema.tables
where table_schema = 'public'
  and table_name in (
    'profiles',
    'departments',
    'user_department_memberships',
    'modules',
    'permissions',
    'module_permissions',
    'user_module_permissions',
    'audit_logs'
  )
order by table_name;

select
  n.nspname as schema_name,
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner,
  p.prosecdef,
  p.proconfig
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'set_updated_at',
    'protect_profile_identity_columns',
    'prevent_profile_delete',
    'handle_auth_user_changed',
    'handle_auth_user_deleted',
    'has_module_permission',
    'is_admin_oss',
    'admin_set_profile_active',
    'admin_revoke_user_permission',
    'prevent_audit_log_mutation'
  )
order by p.proname, pg_get_function_identity_arguments(p.oid);

-- Every SECURITY DEFINER function in public
select
  n.nspname as schema_name,
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prosecdef
order by p.proname;

-- Functions are checked by exact signature, not name alone.
select
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner,
  p.proacl
from pg_proc p
join pg_namespace n on p.pronamespace = n.oid
where n.nspname = 'public'
  and p.proname in (
    'handle_auth_user_changed',
    'handle_auth_user_deleted',
    'has_module_permission',
    'is_admin_oss',
    'admin_set_profile_active',
    'admin_revoke_user_permission',
    'protect_profile_identity_columns',
    'prevent_profile_delete'
  )
order by p.proname, pg_get_function_identity_arguments(p.oid);

-- PUBLIC EXECUTE check: PUBLIC does not exist in pg_roles.
-- NULL proacl means PostgreSQL default EXECUTE is granted to PUBLIC.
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
    else 'PUBLIC_EXECUTE_NOT_GRANTED_OR_DEFAULT_ACL_NULL'
  end as public_execute_status
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.proname in (
    'handle_auth_user_changed',
    'handle_auth_user_deleted',
    'has_module_permission',
    'is_admin_oss',
    'admin_set_profile_active',
    'admin_revoke_user_permission',
    'protect_profile_identity_columns',
    'prevent_profile_delete'
  )
order by p.proname, pg_get_function_identity_arguments(p.oid);

-- named-role function privileges
select
  r.rolname,
  n.nspname as schema_name,
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  has_function_privilege(r.oid, p.oid, 'EXECUTE') as can_execute
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
cross join pg_roles r
where n.nspname = 'public'
  and p.proname in (
    'handle_auth_user_changed',
    'handle_auth_user_deleted',
    'has_module_permission',
    'is_admin_oss',
    'admin_set_profile_active',
    'admin_revoke_user_permission',
    'protect_profile_identity_columns',
    'prevent_profile_delete'
  )
  and r.rolname in (
    'anon',
    'authenticated',
    'service_role'
  )
order by p.proname, pg_get_function_identity_arguments(p.oid), r.rolname;

-- Owner table privileges
select
  p.proname,
  pg_get_function_identity_arguments(p.oid) as arguments,
  pg_get_userbyid(p.proowner) as owner,
  has_table_privilege(p.proowner, 'public.profiles', 'SELECT') as profile_select,
  has_table_privilege(p.proowner, 'public.profiles', 'INSERT') as profile_insert,
  has_table_privilege(p.proowner, 'public.profiles', 'UPDATE') as profile_update,
  has_table_privilege(p.proowner, 'public.profiles', 'DELETE') as profile_delete,
  has_table_privilege(p.proowner, 'public.audit_logs', 'SELECT') as audit_select,
  has_table_privilege(p.proowner, 'public.audit_logs', 'INSERT') as audit_insert,
  has_table_privilege(p.proowner, 'public.audit_logs', 'UPDATE') as audit_update,
  has_table_privilege(p.proowner, 'public.audit_logs', 'DELETE') as audit_delete
from pg_proc p
join pg_namespace n on n.oid = p.pronamespace
where n.nspname = 'public'
  and p.prosecdef
  and p.proname in (
    'handle_auth_user_changed',
    'handle_auth_user_deleted',
    'has_module_permission',
    'is_admin_oss',
    'admin_set_profile_active',
    'admin_revoke_user_permission'
  )
order by p.proname;

-- Schema privileges for each SECURITY DEFINER owner
select distinct
  pg_get_userbyid(p.proowner) as owner,
  nsp.nspname as schema_name,
  has_schema_privilege(p.proowner, nsp.nspname, 'USAGE') as can_use,
  has_schema_privilege(p.proowner, nsp.nspname, 'CREATE') as can_create
from pg_proc p
join pg_namespace fn on fn.oid = p.pronamespace
cross join pg_namespace nsp
where fn.nspname = 'public'
  and p.prosecdef
  and nsp.nspname in ('public', 'auth')
  and p.proname in (
    'handle_auth_user_changed',
    'handle_auth_user_deleted',
    'has_module_permission',
    'is_admin_oss',
    'admin_set_profile_active',
    'admin_revoke_user_permission'
  )
order by owner, nsp.nspname;

-- Trigger inventory
select
  event_object_schema,
  event_object_table,
  trigger_name,
  action_timing,
  event_manipulation,
  action_statement
from information_schema.triggers
where trigger_name in (
  'on_auth_user_changed',
  'on_auth_user_deleted',
  'profiles_set_updated_at',
  'profiles_protect_identity_columns',
  'profiles_prevent_direct_delete',
  'audit_logs_append_only',
  'departments_set_updated_at',
  'modules_set_updated_at'
)
order by event_object_schema, event_object_table, trigger_name;

-- RLS state
select
  schemaname,
  tablename,
  rowsecurity
from pg_tables
where schemaname = 'public'
  and tablename in (
    'profiles',
    'departments',
    'user_department_memberships',
    'modules',
    'permissions',
    'module_permissions',
    'user_module_permissions',
    'audit_logs'
  )
order by tablename;

-- RLS policies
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
order by tablename, policyname;

-- Table-level privileges
select
  grantee,
  table_schema,
  table_name,
  privilege_type
from information_schema.role_table_grants
where table_schema = 'public'
  and table_name in (
    'profiles',
    'departments',
    'user_department_memberships',
    'modules',
    'permissions',
    'module_permissions',
    'user_module_permissions',
    'audit_logs'
  )
order by table_name, grantee, privilege_type;

-- Profile table column privileges
select
  grantee,
  table_name,
  column_name,
  privilege_type
from information_schema.column_privileges
where table_schema = 'public'
  and table_name = 'profiles'
order by grantee, column_name, privilege_type;

-- Profile privilege matrix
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

-- Constraints
select
  conname,
  contype,
  conrelid::regclass as table_name,
  pg_get_constraintdef(oid, true) as definition
from pg_constraint
where connamespace = 'public'::regnamespace
order by conrelid::regclass::text, conname;

-- Indexes
select
  schemaname,
  tablename,
  indexname,
  indexdef
from pg_indexes
where schemaname = 'public'
  and tablename in (
    'profiles',
    'departments',
    'user_department_memberships',
    'modules',
    'permissions',
    'module_permissions',
    'user_module_permissions',
    'audit_logs'
  )
order by tablename, indexname;

-- Required columns
select
  table_name,
  column_name,
  data_type,
  is_nullable
from information_schema.columns
where table_schema = 'public'
  and table_name in (
    'profiles',
    'departments',
    'user_department_memberships',
    'modules',
    'permissions',
    'module_permissions',
    'user_module_permissions',
    'audit_logs'
  )
order by table_name, ordinal_position;

-- Post-migration integrity checks
select email, count(*) as profile_count
from public.profiles
where email is not null
group by email
having count(*) > 1;

select
  id,
  is_active,
  disabled_at,
  disabled_by
from public.profiles
where
  (is_active = true and disabled_at is not null)
  or
  (is_active = false and disabled_at is null)
  or
  (is_active = true and disabled_by is not null);

select u.*
from public.user_department_memberships u
left join public.profiles p on p.id = u.profile_id
left join public.departments d on d.id = u.department_id
where p.id is null or d.id is null;

select u.*
from public.user_module_permissions u
left join public.profiles p on p.id = u.profile_id
left join public.modules m on m.id = u.module_id
left join public.permissions perm on perm.id = u.permission_id
left join public.module_permissions mp
  on mp.module_id = u.module_id
 and mp.permission_id = u.permission_id
where p.id is null
   or m.id is null
   or perm.id is null
   or mp.module_id is null;

select a.*
from public.audit_logs a
left join public.profiles p on p.id = a.actor_id
where a.actor_id is not null and p.id is null;

select profile_id, department_id, count(*) as row_count
from public.user_department_memberships
where deleted_at is null
group by profile_id, department_id
having count(*) > 1;

select profile_id, count(*) as row_count
from public.user_department_memberships
where is_primary = true
  and deleted_at is null
group by profile_id
having count(*) > 1;

select
  profile_id,
  module_id,
  permission_id,
  department_id,
  count(*) as row_count
from public.user_module_permissions
where revoked_at is null
group by profile_id, module_id, permission_id, department_id
having count(*) > 1;

select
  profile_id,
  module_id,
  permission_id,
  count(*) as row_count
from public.user_module_permissions
where department_id is null
  and revoked_at is null
group by profile_id, module_id, permission_id
having count(*) > 1;
