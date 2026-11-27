# Staging Risk Register

## Critical

### Trusted function owner is not proven

- The migration does not explicitly establish and verify a trusted function owner.
- `handle_auth_user_changed()` and `handle_auth_user_deleted()` use `SECURITY DEFINER`.
- `protect_profile_identity_columns()` must not treat same-owner functions as automatically trusted.
- `session_user`, `current_user`, and JWT claims must be measured in real staging execution contexts.

**Decision required:** Define a trusted function owner model compatible with Supabase. Document how trusted operations are distinguished from untrusted calls.

### Auth and Admin execution contexts are unverified

- Auth trigger execution context may differ from SQL Editor and API contexts.
- SQL Editor results are not evidence of real Auth trigger or JWT execution context.
- Availability of `auth.uid()` and `auth.role()` inside Auth triggers must be tested.
- Admin OSS authorization must be tested using real authenticated JWT claims.

**Decision required:** Do not approve migration until real staging evidence is recorded.

### Unauthorized profile mutation

- Direct profile INSERT, UPDATE, and DELETE must be denied to client roles.
- `authenticated` and `service_role` privileges must be evaluated separately.
- Table privileges, column privileges, inherited role membership, and default privileges must all be examined.
- Supabase platform defaults must not be assumed to match the intended security model.

**Decision required:** Verify effective privileges and test direct API requests using staging credentials.

## High

### Owner privilege and audit-log access

- Auth conflict logging requires the trusted function owner to INSERT into `public.audit_logs`.
- The owner needs only the profile privileges required by the implemented functions.
- The owner must not receive unnecessary DELETE privileges on profiles.
- Audit-log insertion must not create a client-accessible INSERT path.

**Decision required:** Verify function owner, effective privileges, and audit-log access in staging.

### Auth deletion and soft-deactivation

- `handle_auth_user_deleted()` updates the corresponding profile after Auth deletion.
- Trigger failure may cause the Auth deletion operation to fail or roll back.
- Soft-deactivation must not activate profiles or modify membership, permission, or audit history unexpectedly.

**Decision required:** Test deletion through the real Supabase Auth Admin path using synthetic accounts.

### Migration rerun and data integrity

- Constraint retrofits may fail when existing data violates new constraints.
- Trigger and policy replacement must not leave unintended security gaps.
- Backfill reconciliation and audit inserts may change existing data.
- Existing profile identity, status, membership, permission, and history must not be overwritten unexpectedly.

**Decision required:** Compare object and data snapshots before and after rerun. Document every expected change.

### Role membership and default privileges

- `pg_auth_members` may reveal inherited privileges not visible from direct grants alone.
- `pg_default_acl` may grant privileges to objects created in the future.
- Role membership options and inherited privileges must be evaluated in the actual staging environment.

**Decision required:** Verify role membership, inheritance, and default privileges before approving the migration.

### Admin authorization functions

- All Admin functions must verify active profile status and the required Admin OSS permission.
- Ordinary users must not be able to invoke administrative operations.
- Self-deactivation must be rejected if required by the security design.
- The exact list and signatures of Admin functions must match the migration.

**Decision required:** Identify every Admin function from the actual migration and test each one with authorized and unauthorized JWTs.

## Medium

### Email and phone reconciliation

- Existing duplicate Auth emails may prevent migration or profile reconciliation.
- Auth email conflicts must not overwrite another profile.
- Phone normalization must have an explicitly defined expected format.
- NULL and empty phone representations must be tested separately.

**Decision required:** Define normalization rules and operational remediation for unresolved conflicts.

### Constraint retrofitting

- Semantically equivalent constraints with different names may be overlooked.
- Existing orphan rows, duplicate memberships, and invalid status values may cause migration failure.
- Migration errors must be clear and must not trigger unintended data deletion or rewriting.

**Decision required:** Resolve data integrity issues before migration.

### Column-level privileges

- Table-level grants do not prove that column-level grants are safe.
- Existing ACLs and inherited role privileges may preserve access after a revoke.

**Decision required:** Verify table and column privilege matrices for all relevant roles.

### PUBLIC function EXECUTE

- `PUBLIC` is not represented as an ordinary row in `pg_roles`.
- Function ACLs must account for default privileges when `proacl` is NULL.
- Sensitive functions must not be executable by unauthorized roles.

**Decision required:** Inspect effective function ACLs and verify explicit grants and revokes.

### Staging test data cleanup

- Synthetic Auth users and related records may remain after testing.
- Cleanup must not delete records that are intended to remain as audit evidence.
- Test accounts must not be confused with real users.

**Decision required:** Define cleanup steps, retained evidence, and verification of remaining synthetic data.

## Preflight-to-staging decisions

### Before migration

- Confirm role inventory and migration role.
- Confirm Auth schema and required Auth functions.
- Inspect existing profiles and Auth users.
- Check duplicate emails and data integrity.
- Inspect role memberships and default privileges.
- Record a staging snapshot.
- Stop if prerequisites are not satisfied.

### After migration

- Verify all eight foundation tables.
- Verify functions, owners, `SECURITY DEFINER`, and search paths.
- Verify triggers, RLS policies, grants, revokes, constraints, and indexes.
- Verify role membership and default privileges.
- Verify direct profile DML denial.
- Verify real JWT Admin and ordinary-user behavior.
- Verify Auth signup, email update, phone update, and deletion.
- Verify audit append-only behavior.
- Verify migration rerun and compare data snapshots.

## Evidence classification

### Static review evidence

Can be assessed without executing the migration:

- SQL structure and intended operations.
- Function definitions and declared security settings.
- Intended grants, revokes, triggers, and policies.
- Potential migration rerun hazards.

### Staging SQL evidence

Must be collected from the actual staging database:

- Function and table ownership.
- Effective privileges and ACLs.
- Role membership and default privileges.
- RLS and policy definitions.
- Constraints, indexes, and data integrity.

### Staging behavioral evidence

Must be tested through actual Auth or authenticated API paths:

- Auth trigger execution context.
- Signup, email update, phone update, and deletion.
- Admin and ordinary-user authorization.
- Direct profile mutation attempts.
- Audit-log append-only behavior.
- Migration rerun safety.

## Residual unresolved items

- Trusted function owner and its effective privileges.
- Actual Supabase Auth trigger execution context.
- Availability of `auth.uid()` and `auth.role()` inside Auth triggers.
- Exact Admin function list and signatures.
- Service-role direct DML behavior.
- Email conflict remediation procedure.
- Phone normalization rules.
- Staging evidence for migration rerun safety.

## Staging readiness conclusion

This risk register is a planning and audit document. It does not prove that the migration is safe or has been executed.

Migration approval remains blocked until the migration SQL is restored or reconstructed, statically reviewed, and successfully tested in a dedicated Supabase staging environment.

Production migration is not authorized by this document.