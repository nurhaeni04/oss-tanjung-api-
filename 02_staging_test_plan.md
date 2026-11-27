# Staging Test Plan

This plan uses Supabase staging only. It does not describe a production rollout.

## Before migration

1. Create a staging snapshot or branch backup.
2. Record PostgreSQL, Supabase project, and migration role versions.
3. Run the environment and pre-migration sections of `01_preflight_read_only.sql`.
4. Confirm `auth.users`, `auth.uid()`, `auth.role()`, `authenticated`, `anon`, `service_role`, and migration role are present.
5. Do not assume `session_user` is `authenticated`:
   - `session_user` identifies the database role that established the session.
   - `current_user` is normally the `SECURITY DEFINER` owner inside the function.
   - JWT claims and `auth.uid()`/`auth.role()` represent request context and must be checked separately.
6. Check duplicate Auth emails, existing profiles, orphan rows, duplicate unique indexes, and inconsistent status before migration.
7. Stop if the migration cannot create required objects or existing data violates a new constraint.

## Apply migration on staging

The migration application is a staging operator action outside this read-only package.

After migration:

1. Run every post-migration section of `01_preflight_read_only.sql`.
2. Verify all eight foundation tables exist.
3. Verify every trigger, function, RLS policy, grant, revoke, FK, check constraint, and index.
4. Verify owner and default ACL values exactly.
5. Confirm the migration rerun can be performed without duplicate objects or data changes.

## Auth INSERT

**Method:** Use the real Supabase Auth signup path or staging Auth Admin API, not SQL Editor impersonation.

**Expected:** Profile is created, inactive, with normalized phone and synchronized email.

**Failure risk:** Signup fails, profile is orphaned, or profile is accidentally active.

## Auth UPDATE email

**Method:** Change email with the real Supabase Auth user-management path.

**Expected:** Only matching profile email changes; ID/status/full_name/administrative fields stay unchanged.

**Failure risk:** Stale email or trigger rejection.

## Auth UPDATE phone

**Method:** Update phone through Auth, then set NULL and empty string in separate staging tests.

**Expected:** Profile phone becomes NULL for both NULL and empty representations.

**Failure risk:** Empty string or old phone persists.

## Email conflict

**Method:** Change two synthetic Auth users to share an email that is already owned by another profile.

**Expected:** No profile is overwritten; conflict audit row is written; conflict warning is visible.

**Failure risk:** Wrong profile email is overwritten or Auth operation fails.

## Auth DELETE

**Method:** Delete a synthetic user through Auth Admin, not `DELETE FROM auth.users` from SQL Editor.

**Expected:** Profile remains, becomes inactive, and retains membership, permission, and audit history.

**Failure risk:** Auth deletion fails or profile/history is lost.

## Admin activation

**Method:** Use a valid JWT for an active Admin OSS user and call `admin_set_profile_active()` through API/RPC.

**Expected:** Target becomes active; disabled_at/by become NULL; updated_by is the Admin UUID.

**Failure risk:** Permission not recognized or administrative metadata wrong.

## Admin deactivation

**Method:** Use a valid JWT for an active Admin OSS user and call `admin_set_profile_active()` for another user.

**Expected:** Target becomes inactive with accurate disabled_by and updated_by.

**Failure risk:** Wrong actor attribution or status change denied.

## Admin self-deactivation

**Method:** Use the valid JWT of an Admin and target the same profile.

**Expected:** Function raises `account_cannot_deactivate_itself`.

**Failure risk:** Administrator can deactivate itself.

## Ordinary user attempts status change

**Method:** Use a valid JWT from a user without Admin OSS permission.

Test both direct profile UPDATE and `admin_set_profile_active()`.

**Expected:** Table privilege and function authorization deny both.

**Failure risk:** Privilege escalation or status bypass.

## Direct profile UPDATE by authenticated

**Method:** Use API authenticated request, not SQL Editor.

Attempt to update:

- `id`
- `email`
- `phone`
- `is_active`
- `disabled_at`
- `disabled_by`
- `full_name`
- `updated_by`

**Expected:** Every direct UPDATE is denied at privilege/RLS/trigger layers.

**Failure risk:** Direct identity or administrative update.

## Direct service_role profile UPDATE/DELETE

**Method:** Use a staging service-role secret in a server-side staging test.

Test UPDATE and DELETE separately.

**Expected:** Direct profile UPDATE and DELETE are denied. Auth/Admin logic must use explicitly scoped definer functions if it needs profile writes.

**Failure risk:** Accidental data loss or excessive server privilege.

## Invalid Admin permission

**Method:** Use active authenticated JWT without `admin-oss/manage`.

**Expected:** Both Admin functions deny execution.

**Failure risk:** Regular user can activate/deactivate or revoke permission.

## Inactive profile access

**Method:** Deactivate a synthetic profile, then use its JWT for protected reads.

**Expected:** Profile and membership/permission/module data are not exposed by active-only policies.

**Failure risk:** Deactivated session retains protected access.

## Membership and department permission

**Method:** Exercise active/inactive membership and active/inactive department combinations.

**Expected:** Department/global permissions follow active membership and active department rules.

**Failure risk:** Permission from inactive department or deleted membership remains usable.

## Audit append-only

**Method:** Test authenticated and service-role mutation attempts separately.

**Expected:** Authenticated UPDATE/DELETE is denied and no authenticated INSERT policy exists. Auth function can still write conflict rows only through its owner/definer context.

**Failure risk:** Audit history can be altered or fabricated through client APIs.

## Migration rerun

**Method:** Rerun only on staging after applying once.

1. Run on staging with no synthetic data.
2. Run again with synthetic users and relations.

Identify migration operations:

- `CREATE TABLE IF NOT EXISTS`
- `ALTER TABLE` constraint retrofits
- `DROP TRIGGER IF EXISTS`
- `CREATE TRIGGER`
- `CREATE OR REPLACE FUNCTION`
- `INSERT ... ON CONFLICT`
- `UPDATE` reconciliation/backfill
- `DROP POLICY IF EXISTS` and `CREATE POLICY`
- `GRANT` and `REVOKE`

**Expected:** No duplicate objects, seed rows, trigger rows, or policy rows. Existing profile identity/status/history is not deleted or overwritten except explicit reconciliation fields.

**Failure risk:** Migration fails, duplicate data appears, or existing profile data is overwritten.
