# QA PostgreSQL Function ACL Inventory — 24 December 2026

> **HISTORICAL INVENTORY — SUPERSEDED FOR LIVE QA STATE.** This earlier snapshot says QA has no EAH application schema/functions; a newer read-only catalog query found a substantial EAH schema and 5 anon-/43 authenticated-executable public SECURITY DEFINER functions. The current default-function state still includes PostgreSQL's implicit global `PUBLIC EXECUTE` default plus explicit Storage-schema browser-role defaults. Use [READ_ONLY_QA_SCHEMA_RECHECK_2026-12-24.md](./READ_ONLY_QA_SCHEMA_RECHECK_2026-12-24.md) and [issue #124](https://github.com/NExB7R/EAH/issues/124) for current evidence. This historical inventory is retained for provenance and must not authorize any ACL action.


**Status:** READ-ONLY INVENTORY — NO ACL CHANGE AUTHORIZED  
**Project:** `eah-qa` (`qtuiklyvlboazwcgyvoz`)  
**Database:** PostgreSQL 17.12  
**Active source checkpoint:** `develop` `cce8227601fd9e8084ce76d6781943115fe67ac3`  
**Current develop checkpoint:** `045f9b67e28b47bbe5c71f47a0976433fca50de9`; the CodeQL workflow now uploads findings directly to GitHub Code Scanning and does not publish downloadable SARIF/database artifacts.  
**Related controls:** PR #114 (fail-closed pre-DDL guard), PR #117 (manual public table/sequence bootstrap), issue #124 (function/default-ACL caller inventory)

> This report separates the live QA catalog from functions found in EAH source migrations. QA currently has no EAH application schema, so source candidates below are not claimed to exist in QA or Production. All live database queries used for this report were SELECT-only.

## 1. Live QA state

- Project status: `ACTIVE_HEALTHY`, PostgreSQL `17.12.0.002`.
- `public` and `private`: no EAH application tables; the table listing returned no rows.
- Migration ledger: empty.
- No `private` schema was returned by the current non-system namespace query.
- No EAH application functions currently exist in `public` or `private`.
- The encrypted backup checksum/integrity check previously passed, but remote PostgreSQL 17 restore is **NOT VERIFIED**.
- The canonical QA baseline manifest remains `NOT_READY`; schema, migration inventory and external manifest hash evidence are not established.
- `pgtap` (default 1.3.3) and `fuzzystrmatch` (default 1.2) have no installed version in the extension inventory.
- Supabase Security Issues check was `complete` with no warning-severity issues. This does not supersede the direct catalog ACL findings.

## 2. PostgreSQL-owned default ACLs

A direct read of `pg_default_acl` and `aclexplode`, filtered to objects owned by `postgres`, found explicit schema-scoped defaults in both `public` and `storage`:

| Schema | Object | `anon` / `authenticated` defaults |
|---|---|---|
| `public` | Tables | DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| `public` | Sequences | SELECT, UPDATE, USAGE |
| `public` | Functions | EXECUTE |
| `storage` | Tables | DELETE, INSERT, MAINTAIN, REFERENCES, SELECT, TRIGGER, TRUNCATE, UPDATE |
| `storage` | Sequences | SELECT, UPDATE, USAGE |
| `storage` | Functions | EXECUTE |

The explicit rows also contain `postgres` and `service_role`; retain intended server-side privileges deliberately rather than using a broad blanket revoke.

**Global function default:** there is no global `pg_default_acl` row for postgres-owned functions. PostgreSQL's built-in global `EXECUTE TO PUBLIC` default therefore remains effective for newly created functions. A schema-specific revoke cannot cancel this global grant; a separately reviewed global default-function design is required. The global change must not be attempted until the caller inventory and helper-grant plan are complete.

**PR #117 preflight interaction:** the merged `verifyQaDefaultAcl()` query limits table/sequence checks to global + `public`, but includes schema-specific defaults from **all schemas** for functions (the query adds `OR defaclobjtype = 'f'`). Its manual applier runs this function-only preflight before the `public` table/sequence SQL. Because the live QA catalog has postgres-owned `storage` function defaults granting EXECUTE to `anon` and `authenticated`, the current applier will still stop at that preflight even after the manifest is ready and the global implicit `PUBLIC EXECUTE` issue is resolved. This does not justify changing Storage defaults: first read back Dashboard Exposed Schemas, confirm the platform's intended Storage behavior, and distinguish future postgres-created functions from existing `supabase_storage_admin`-owned functions. Do not bypass the preflight or blanket-revoke Storage privileges.

These are future-object defaults. They do not by themselves describe the ACLs of existing functions, nor do they prove that an object is reachable through PostgREST.

## 3. Existing Storage function catalog — Supabase-managed ownership

The live `storage` schema contains **24 functions**, all owned by `supabase_storage_admin`, not by the EAH application role `postgres`.

### 3.1 Explicit ACL functions

| Function | SECURITY DEFINER | Explicit ACL / effective browser access |
|---|---:|---|
| `protect_active_lifecycle_states()` | Yes | Only `supabase_storage_admin`; anon/authenticated/service_role cannot EXECUTE |
| `reconcile_lifecycle_state(text, boolean)` | Yes | `supabase_storage_admin` and `service_role`; anon/authenticated cannot EXECUTE |
| `wake_lifecycle_state()` | Yes | Only `supabase_storage_admin`; anon/authenticated/service_role cannot EXECUTE |
| `delete_lifecycle_objects(uuid[])` | No | `supabase_storage_admin` and `service_role`; anon/authenticated cannot EXECUTE |

All three Storage SECURITY DEFINER routines have `search_path=pg_catalog` in `proconfig`.

### 3.2 Remaining functions with `proacl IS NULL`

For these 20 functions, `has_function_privilege` returned EXECUTE=true for `anon`, `authenticated` and `service_role` in the current database catalog:

```text
allow_any_operation(text[])
allow_only_operation(text)
can_insert_object(text, text, uuid, jsonb)
enforce_bucket_lifecycle_service_role()
enforce_bucket_name_length()
enforce_versioning_status_transition()
extension(text)
filename(text)
foldername(text)
get_common_prefix(text, text, text)
get_size_by_bucket(text, text)
list_multipart_uploads_with_delimiter(text, text, text, integer, text, text, text)
list_objects_with_delimiter(text, text, text, integer, text, text, text, text, text, timestamptz, text)
operation()
protect_bucket_control_columns()
protect_delete()
search(text, text, integer, integer, integer, text, text, text, text, text)
search_by_timestamp(text, text, integer, integer, text, text, text, text, text, text, text)
search_v2(text, text, integer, integer, text, text, text, text, text, text, timestamptz, text, boolean)
update_updated_at_column()
```

Catalog EXECUTE plus schema USAGE is **not proof of a public RPC**. The three Storage SECURITY DEFINER functions above have restricted ACLs; the other functions are not SECURITY DEFINER in this snapshot. Do not modify any Supabase-managed Storage function or Storage default privilege based solely on this catalog result.

The `anon`, `authenticated` and `service_role` roles currently have USAGE on schema `storage`. Queries of `current_setting('pgrst.db_schemas', true)` and related PGRST settings returned NULL in this SQL context. This does **not** reveal the configured Data API Exposed Schemas. Obtain a read-back from Supabase Dashboard → API Settings → Exposed Schemas (or an explicitly supported configuration source) before drawing any PostgREST exposure conclusion.

## 4. EAH source-migration function candidates — not installed on QA

The active source tree at source checkpoint `cce8227601fd9e8084ce76d6781943115fe67ac3` contains **31 canonical SQL migrations** under `web/supabase/migrations/`. A static scan of their function definitions identifies these **16 distinct signatures** (some are redefined by later migrations):

| Function signature | SECURITY DEFINER | Source search_path | Source/caller note |
|---|---:|---|---|
| `public.can_interact(uuid)` | Yes | `pg_catalog, public` | Source revokes PUBLIC/anon/authenticated and explicitly grants authenticated + service_role |
| `public.admin_manage_standing(uuid, text, text, timestamptz, text)` | Yes | `pg_catalog, public` | Explicit authenticated grant after admin/identity checks |
| `private.is_public_non_qa_business(uuid)` | Yes | empty | Private RLS helper; explicit EXECUTE for anon + authenticated |
| `public.search_businesses(text, text, text, text, integer, integer)` | Yes | `pg_catalog, public` | Public discovery RPC candidate; exact intended API exposure still needs review |
| `public.get_business_follower_count(uuid)` | Yes | `pg_catalog, public` | Read/count RPC candidate; verify callers |
| `public.get_follower_counts(uuid[])` | Yes | `pg_catalog, public` | Read/count RPC candidate; redefined in later migrations |
| `public.search_customer_by_phone(text, uuid)` | Yes | `pg_catalog, public` | Explicitly revoked from browser roles; granted to service_role |
| `public.is_business_owner(uuid, uuid)` | Yes | `pg_catalog, public, private` | Ownership helper candidate; classify RLS/policy and RPC callers |
| `public.get_referral_list(uuid, integer)` | Yes | `pg_catalog, public` | Referral read candidate; confirm caller and authorization contract |
| `public.get_referral_stats(uuid)` | Yes | `pg_catalog, public` | Referral read candidate; confirm caller and authorization contract |
| `public.start_chat(uuid, text)` | Yes | `pg_catalog, public` | Authenticated chat-write RPC candidate; redefined in later migrations |
| `public.accept_partner_invitation(uuid)` | Yes | `pg_catalog, public` | Partner transition RPC candidate |
| `public.reject_partner_invitation(uuid)` | Yes | `pg_catalog, public` | Partner transition RPC candidate |
| `public.review_promo_post(uuid, boolean, text)` | Yes | `pg_catalog, public` | Promotion-review transition candidate |
| `public.merchant_business_report(uuid, integer)` | Yes | `public, private, pg_temp` | Merchant report candidate; review caller identity and temporary-schema path |
| `public.enforce_order_request_business_eligibility()` | Yes | `pg_catalog, public, auth` | Trigger function; source migration explicitly revokes direct EXECUTE from PUBLIC, anon, authenticated and service_role |

### 4.1 Caller evidence from current source and SQL tests

The following is a callsite/role matrix from the current EAH source tree. It is intentionally conservative: a SQL test proves a required behavior or expected privilege in the test fixture, but does not prove that an application UI currently calls the RPC.

| Function | Verified application/RLS call path | Role evidence / unresolved point |
|---|---|---|
| `public.can_interact(uuid)` | `web/lib/auth/standing.ts` and `web/app/api/offline/flush/route.ts` use the session-bound server client. `web/lib/data/health-checks.ts`, `web/lib/data/launch-readiness.ts` and `web/app/api/admin/verify-launch/route.ts` use the trusted service client. | Function body allows an authenticated user to inspect only their own ID; the trusted `service_role` may make server-authorized cross-account checks. Migration explicitly grants authenticated + service_role. |
| `public.admin_manage_standing(...)` | Called by `web/app/admin/users/actions.ts` through `ctx.supabase` after app-side admin validation. | SQL body independently checks `auth.uid()` and `public.is_admin()`; migration revokes PUBLIC/anon/auth and grants authenticated. Do not replace this with service_role merely because the action is admin-only. |
| `private.is_public_non_qa_business(uuid)` | Called by RLS policies on public child resources; the migration documents it as a private helper, not a public RPC. | Requires EXECUTE for anon/authenticated because those roles evaluate the policies, plus private schema USAGE. Keep the schema non-exposed; verify the actual Dashboard Exposed Schemas separately. |
| `public.search_customer_by_phone(text, uuid)` | Called from `web/lib/actions/phone-search.ts` and `web/app/api/find-by-phone/route.ts`. Both first verify a registered session, then call with a server-created service client and the session-derived user ID. | Source migration revokes PUBLIC/anon/authenticated and grants service_role only. This is the clearest server-only RPC boundary in the current source inventory. |
| `public.get_referral_list(uuid, integer)`, `public.get_referral_stats(uuid)` | A wrapper exists in `web/lib/data/referrals.ts` and uses the session-bound server client; code search found no separate TypeScript caller of those wrapper exports in this snapshot. | SQL functions restrict the target to `auth.uid()`, admin, or service_role. Catalog tests require authenticated EXECUTE and test that a user cannot read another user's referral data. Keep explicit caller grants and the identity predicate together. |
| `public.is_business_owner(uuid, uuid)` | Used by two `business_partners` RLS policies; no direct TypeScript RPC caller was found. | Catalog tests require authenticated EXECUTE and deny anon. Keep this as an authenticated RLS helper unless a reviewed caller inventory proves otherwise. |
| `public.search_businesses(...)` | SQL boundary tests explicitly call it and assert anon + authenticated EXECUTE. The TypeScript AI tool named `search_businesses` is **not** this RPC: `web/lib/ai/tools.ts` performs its own service-role query against `businesses`. | Tests establish a public discovery RPC contract; preserve anon/auth only if the external RPC contract is intentionally retained. Add explicit grants rather than relying on global PUBLIC defaults. |
| `public.get_business_follower_count(uuid)`, `public.get_follower_counts(uuid[])` | Public-discovery SQL tests exercise their result and QA-prefix boundaries; no direct TypeScript RPC callsite was found. | Exact Data API caller/exposure is unresolved. Do not grant anon/auth by inference; confirm whether these are external public RPCs, internal helpers or unused legacy routines. |
| `public.start_chat(uuid, text)` | The chat-write migration says this is the validated entry point after direct authenticated INSERT/UPDATE on chats/messages is revoked. No direct TypeScript RPC callsite was found in the current code search. | Function body requires a registered authenticated caller and a published non-QA business. Before a global default revoke, either wire/verify the intended authenticated caller or explicitly classify the RPC as unused; test its EXECUTE privilege. |
| `public.accept_partner_invitation(uuid)`, `public.reject_partner_invitation(uuid)` | SQL tests verify caller/state checks and row locking; no direct TypeScript callsite was found. | These are user-bound transition candidates, but the intended application entry point and exact authenticated EXECUTE grant remain unproven. |
| `public.review_promo_post(uuid, boolean, text)` | SQL tests assert anon cannot execute and authenticated can; function body independently requires `super_admin`. No direct TypeScript caller was found. | The SQL test defines an authenticated admin RPC contract; verify the actual admin UI/action before retaining the grant. |
| `public.merchant_business_report(uuid, integer)` | SQL tests verify the 1–365 day bound; no direct TypeScript caller was found. | Function body permits only admin or the business owner. The exact authenticated RPC callsite/grant is not established by the current source search. |
| `public.enforce_order_request_business_eligibility()` | Trigger function; not an application RPC. | Migration revokes direct EXECUTE from PUBLIC, anon, authenticated and service_role. Preserve trigger-only execution. |

Other server/maintenance routines already covered by active tests have clearer roles: `expire_standings()`, `check_trigger_status(text,text)`, `get_business_features(uuid)`, `get_business_funnel(uuid,integer)`, `get_trial_status(uuid)`, `get_business_subscription(uuid)`, `get_user_points(uuid)`, `has_feature(uuid,text)` and `get_referral_settings()` are tested as service_role-only; notification, autopilot, phone-privacy and timestamp helpers are tested as non-browser trigger/maintenance functions. These are referenced by current active migrations/tests but are not all newly defined in the 32-file migration set, so their source-of-truth definitions and live owners must be included in the full baseline inventory.

**Important interpretation:** this is a source-definition inventory, not a live privilege report. A function definition may be replaced later, and a GRANT/REVOKE may appear in a separate migration. Do not infer final effective ACLs from a definition row or from the absence of a grant in the same migration. The 112 files under `docs/migrations/` are historical/archive material and were not treated as active migration state.

The source inventory must be joined to the actual policy/trigger/function call graph and the complete grant history before classifying a function as:
- Data API RPC (anon or authenticated caller);
- internal server-only RPC (service_role);
- RLS helper called by a policy;
- trigger-only function;
- Supabase-managed routine;
- obsolete/disabled RPC.

## 5. Required sequence before any QA ACL write

1. Complete the signature-by-signature source and live catalog inventory, including owner, SECURITY DEFINER, fixed search_path, explicit and inherited EXECUTE grants, and actual callers.
2. Verify Supabase Dashboard → API Settings → Exposed Schemas. Do not infer PostgREST exposure from schema USAGE, catalog EXECUTE or NULL PGRST GUCs.
3. Preserve Supabase-managed `storage` ownership and routines. Any change to its defaults or functions requires a separate platform-impact review.
4. Complete the remote disposable PostgreSQL 17 restore drill and independently verify the canonical schema, full migration inventory, default-ACL evidence and external manifest hash.
5. Design the global `PUBLIC EXECUTE` default-function revocation together with explicit least-privilege caller grants, including the private RLS helper. Do not blanket-GRANT EXECUTE or weaken PR #114's fail-closed gate.
6. Add pgTAP/offline assertions for global implicit PUBLIC EXECUTE, explicit PUBLIC grants, inherited-role grants, and schema-specific defaults.
7. Only after the above evidence is complete, obtain explicit owner approval for the QA-only protected workflow and verify the postcondition. Production remains completely out of scope.

## 6. Decision

- QA baseline: **NOT_READY**.
- Existing application schema/migrations: **absent**.
- Global and schema-specific function defaults: **unsafe / unresolved**.
- Storage API exposure: **not established**.
- RLS/pgTAP: **NOT RUN**.
- Remote PostgreSQL 17 restore: **NOT VERIFIED**.
- Production: **READ ONLY**.

**No SQL, DDL, DML, ACL mutation, migration, Auth/Storage write, project setting, deployment or hosting change was performed for this inventory.**
