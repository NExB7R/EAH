# QA public default ACL remediation plan — 24 December 2026

## Current observed state

A read-only catalog audit of the isolated QA project `qtuiklyvlboazwcgyvoz` on PostgreSQL 17.12 found that the `postgres` role's schema-specific defaults in `public` grant broad table privileges and sequence privileges to `anon`, `authenticated`, and `service_role`. This is a future-object risk; the QA project currently has zero EAH application relations and no EAH migration records.

The same audit found a function-default issue: PostgreSQL globally grants `EXECUTE` to `PUBLIC` on new functions. The project's private-schema/RLS helper inventory is not yet complete enough to safely revoke that global default.

## Scope of the current source PR

The pinned QA bootstrap changes **future tables and sequences created by `postgres` in `public` only**:

| Object | `anon` / `authenticated` / `PUBLIC` | `service_role` |
|---|---|---|
| Tables | No default privileges | `SELECT, INSERT, UPDATE, DELETE` |
| Sequences | No default privileges | `USAGE, SELECT, UPDATE` |
| Functions | **Unchanged in this PR** | **Unchanged in this PR** |

It does not revoke grants on existing objects. Existing grants require a separate object-by-object audit. The SQL verifier checks both global and `public`-schema default ACL entries for browser-role inheritance before allowing the bootstrap to commit.

## Why function defaults are intentionally unchanged

The global PostgreSQL function default grants `EXECUTE` to `PUBLIC`. A schema-specific `REVOKE` cannot remove this global grant; removing it requires a global change for functions created by `postgres`, across every schema.

The source tree contains policy-facing private helpers such as `private.is_public_non_qa_business(uuid)` with explicit grants, while the complete inventory and explicit EXECUTE grants for all RLS/private helper functions are not yet reconciled. Other functions referenced by policy definitions (including admin/role helpers) also need a signature-by-signature source and runtime review. Applying a global revoke before that inventory is complete could break policies and authenticated journeys.

Therefore this PR deliberately **does not alter any function default ACL**. A separate reviewed change must first:
1. inventory every private/public helper referenced by RLS policies, triggers and RPCs;
2. identify exact signatures and intended caller roles;
3. add explicit EXECUTE grants in the canonical schema/migration source where required;
4. add catalog assertions for those precise grants and for the intended Data API exposure boundary;
5. only then consider a global `PUBLIC EXECUTE` default revoke on an isolated restored QA database.

## Explicitly out of scope

- No default privileges are changed for `supabase_admin`; these are Supabase-managed.
- No Storage schema/defaults, existing tables, sequences, functions, rows, Auth identities, or migration records are modified by this table/sequence plan.
- Production is not a target. Production ACLs are not copied as a baseline.

## Required execution gate

The checked-in `web/supabase/qa-baseline/public-default-acl.sql` is QA-only and pinned by SHA-256 in the canonical manifest. The manual `eah-qa-ddl` workflow calls it only after the exact project-ref guard, PostgreSQL 17 check, external manifest pin, verified remote restore, verified canonical schema, and verified default-ACL evidence. It runs before `schema.sql` so new public tables/sequences inherit the intended defaults.

The manifest remains `NOT_READY`. Remote restore proof, canonical schema, default-ACL review evidence and external manifest hash are not verified. No SQL from this plan has been executed on QA or Production.
