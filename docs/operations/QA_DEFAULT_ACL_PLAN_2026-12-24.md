# QA public default ACL remediation plan — 24 December 2026

## Current observed state

A read-only catalog audit of the isolated QA project `qtuiklyvlboazwcgyvoz` on PostgreSQL 17.12 found that the `postgres` role's schema-specific defaults in `public` grant all table privileges and all sequence privileges to `anon`, `authenticated`, and `service_role`. The `public` function defaults grant `EXECUTE` to those roles. PostgreSQL's built-in global function default also grants `EXECUTE` to `PUBLIC`.

This is a future-object risk, not evidence that an application table currently exists. QA still has zero EAH application relations and no EAH migration records.

## Intended least-privilege defaults

| Object created by `postgres` in `public` | `anon` / `authenticated` / `PUBLIC` | `service_role` |
|---|---|---|
| Tables | No default privileges | `SELECT, INSERT, UPDATE, DELETE` |
| Sequences | No default privileges | `USAGE, SELECT, UPDATE` |
| Functions | No default privileges | `EXECUTE` |

These are defaults for future objects only. Existing object grants require a separate object-by-object audit.

## Global function-privilege consequence

PostgreSQL grants `EXECUTE` to `PUBLIC` for new functions by default. A schema-specific `REVOKE` cannot remove this global grant. The proposed QA bootstrap SQL therefore revokes global `EXECUTE` from `PUBLIC` for functions created by `postgres`.

That statement is **global across schemas**, not limited to `public`. Every private-schema function needed by RLS policies or other callers must receive an explicit `GRANT EXECUTE` in the canonical schema/migration source. The post-migration catalog suite must verify those grants and ensure no unintended `PUBLIC EXECUTE` remains. Do not run this step until the full schema and migration inventory has been reviewed for all such helper functions.

## Explicitly out of scope

- No default privileges are changed for `supabase_admin`; these are Supabase-managed.
- No existing Storage objects, tables, sequences, functions, rows, Auth identities, or migration records are modified by this future-default plan. The global function-default change will apply to future functions created by `postgres` in every schema, including `storage` if that role creates a function there; inventory that use before execution.
- Production is not a target. The Production project's defaults are not copied as a baseline.

## Required execution gate

The checked-in `web/supabase/qa-baseline/public-default-acl.sql` is a QA-only script, pinned by SHA-256 in the canonical manifest. The manual `eah-qa-ddl` job invokes it only after the exact project-ref guard, PostgreSQL 17 check, external manifest hash pin, verified remote restore evidence, and verified schema/default-ACL evidence all pass. It runs before `schema.sql` so newly created objects inherit the intended defaults.

The manifest remains `NOT_READY`. Remote restore proof, canonical schema, full function grant inventory, default-ACL review evidence and external manifest hash are not verified. No SQL from this plan has been executed on QA or Production.
