# QA public default ACL remediation runbook — 24 December 2026

## Scope

This runbook describes the exact source-controlled bootstrap merged by PR #117 into `develop` at `cce8227601fd9e8084ce76d6781943115fe67ac3`.

It applies only to **future objects created by role `postgres` in schema `public`**. It does not change existing object grants, global table/sequence defaults, function EXECUTE defaults, `storage`, `supabase_admin`, or Production.

## Read-only findings

The isolated QA project `eah-qa` (`qtuiklyvlboazwcgyvoz`) runs PostgreSQL 17.12 and has zero EAH application relations/migrations. Read-only catalog inspection found broad `postgres` default privileges attached to `public` tables and sequences. A separate managed-schema ACL entry exists for `storage`; it is outside the scope of this fix.

The live ACL verifier evaluates both global (`*`) and `public`-schema default ACL entries for browser-role inheritance. The SQL bootstrap itself only edits schema-specific defaults for `public`.

## Exact behavior of merged SQL

Source file: `web/supabase/qa-baseline/public-default-acl.sql`.

| Future object created by `postgres` in `public` | `PUBLIC`, `anon`, `authenticated` | `service_role` |
|---|---|---|
| Tables | No default privileges | `SELECT, INSERT, UPDATE, DELETE` |
| Sequences | No default privileges | `USAGE, SELECT, UPDATE` |
| Functions | Unchanged by this PR | Unchanged by this PR |

The file:
1. starts a transaction with 5-second lock timeout and 30-second statement timeout;
2. requires current role `postgres` and PostgreSQL 17;
3. revokes all existing default table privileges in `public` from `PUBLIC`, `anon`, `authenticated` and `service_role`, then grants DML to `service_role`;
4. revokes all existing default sequence privileges in `public` from those principals, then grants `USAGE, SELECT, UPDATE` to `service_role`;
5. verifies the resulting exact service-role privileges and rejects browser/PUBLIC default table or sequence grants in global/public scopes;
6. commits only after the verification block succeeds.

These statements affect **future object defaults only**. They do not revoke privileges on existing tables/sequences.

## Function EXECUTE is intentionally unchanged

PostgreSQL's built-in default grants `EXECUTE` on new functions to `PUBLIC`. Removing that grant requires a global change for functions created by `postgres`, across schemas. The project's private/RLS helper inventory and exact caller grants are not yet reconciled.

Therefore PR #117 does **not** run `ALTER DEFAULT PRIVILEGES ... ON FUNCTIONS` and does not revoke global `PUBLIC EXECUTE`. Its applier first runs a read-only function-only ACL preflight across all schemas. If global/public function defaults or inherited browser-role EXECUTE remain unsafe, it exits before invoking the table/sequence SQL.

A separate change must inventory every helper referenced by RLS policies, triggers, RPCs and server code; identify exact function signatures and caller roles; add and test explicit grants; and only then consider a global function-default change.

## Exact guarded execution order

The manually dispatched `eah-qa-ddl` workflow is intended to run this sequence:

1. confirm exact isolated QA project ref and PostgreSQL 17;
2. read and verify the manifest, remote restore proof, canonical schema, complete migration inventory, ACL review evidence and external manifest SHA-256 pin;
3. perform read-only function-default preflight across schemas;
4. apply the pinned `public` table/sequence ACL bootstrap;
5. run the full live default-ACL verifier across global and `public` scopes;
6. only if every check passes, apply canonical schema, pinned migrations, enable pgTAP and run RLS tests.

The applier itself repeats exact QA target and manifest/recovery checks, so direct invocation cannot bypass the project/NOT_READY guard.

## Current status — do not execute

`web/supabase/qa-baseline/manifest.json` remains `NOT_READY` (schema version 2). Its remote restore evidence, canonical schema/hash, full migration inventory, default-ACL review evidence and external manifest hash are not verified; `default_acl_sha256` is null. Consequently, the applier exits before `psql`. In addition, the function-only live preflight is expected to block the current QA ACL state until the helper-function grant inventory is resolved.

**No ACL SQL, DDL, migration, DML, Auth or Storage mutation has been executed on QA or Production.** Do not set the manifest to `VERIFIED` by inference. Production is never a target for this runbook.
