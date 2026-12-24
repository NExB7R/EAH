# Read-only QA schema and ACL recheck — 24 December 2026

**Disposition: QA is NOT READY. It is not an empty-schema project; it contains an EAH application schema whose migration lineage and canonical baseline are unverified.**

## Scope and non-mutation

- Target: Supabase project `eah-qa`, ref `qtuiklyvlboazwcgyvoz`, PostgreSQL 17.12, `ACTIVE_HEALTHY`.
- Evidence came from project metadata, `list_migrations`, Supabase security checks and read-only PostgreSQL catalog/aggregate `SELECT` statements.
- No row payloads, names, UUIDs, phone numbers, messages or user profile data were fetched. The row checks below returned counts only.
- No QA or Production DDL/DML, grants, RLS policy changes, migration writes, Auth/Storage writes, deployment, secret, billing, DNS or Vercel setting changes occurred.

## Schema and migration provenance

- The QA database contains many EAH relations in both `public` and `private`; this supersedes the previous canonical note that QA contained only Supabase-managed relations.
- `supabase_migrations.schema_migrations` is absent, and Supabase `list_migrations` returns an empty migration list.
- The current `develop` source has `web/supabase/qa-baseline/manifest.json` with status `NOT_READY`, empty migration/source inventories, null hashes, and a `NOT_VERIFIED` remote PG17 restore and default-ACL review.
- The manifest references `web/supabase/qa-baseline/schema.sql`, but that file is absent from the current `develop` tree.
- Therefore, the current schema cannot safely be treated as a clean replay of the source migrations. Its exact origin and migration lineage remain unproven.

## Aggregate-only data checks

The following tables each returned zero rows:

| Relation | Rows |
|---|---:|
| `public.businesses` | 0 |
| `public.profiles` | 0 |
| `public.offers` | 0 |
| `public.order_requests` | 0 |
| `public.chats` | 0 |
| `public.messages` | 0 |
| `public.business_reviews` | 0 |
| `public.business_media` | 0 |

Eight public tables with RLS enabled and no policies also returned zero rows: `ad_events`, `ad_slot_pricing`, `badge_catalog`, `loyalty_tiers`, `order_counters`, `rate_limits`, `standing_events` and `user_2fa`. These counts do **not** establish that every relation in QA is empty.

## RLS, function grants and default ACL

- Supabase's QA security checks report **5** public `SECURITY DEFINER` functions executable by `anon` and **43** executable by `authenticated`. The five anon-executable functions are `auth_is_admin()`, `get_business_follower_count(uuid)`, `get_follower_counts(uuid[])`, `is_admin()` and `search_businesses(...)`. This is an inventory for per-function review, not a reason for blanket revokes.
- Eight public tables have RLS enabled and no policies. Their aggregate row counts are zero; the lack of policies means client-role access is fail-closed, but the intended server-only contracts still need documentation/tests.
- The `pg_default_acl` catalog has no global row for postgres-created functions, so PostgreSQL's built-in global `EXECUTE TO PUBLIC` default remains active for newly created functions. The explicit schema-specific `public` function default ACL lists `postgres` only; it does not cancel the global default. The `storage` schema also has explicit postgres-owned function default EXECUTE entries for `anon`, `authenticated` and `service_role`; do not alter Supabase-managed Storage defaults.
- The default ACL for postgres-created tables in `public` still contains `MAINTAIN`, `TRIGGER` and `TRUNCATE` for `anon` and `authenticated`. The current QA guard file `web/supabase/qa-baseline/public-default-acl.sql` requires browser/PUBLIC table and sequence privileges to be absent and expects the specific `service_role` DML defaults; the observed ACL does not satisfy that verification. The guard has not been applied.
- Supabase-managed `storage` schema defaults were observed but not modified.
- The `private` schema exists and has schema `USAGE` for `anon` and `authenticated`. Its `phone_search_hmac_keys` table has no direct table grants to those roles. The SQL session did not establish the project's PostgREST exposed-schema setting; whether `private` is exposed is **NOT VERIFIED** and must not be inferred from schema existence or USAGE alone.

## QA businesses policy parity

A read-only catalog SELECT shows that QA currently has `businesses_public_select` targeting `anon` only, requiring `is_published IS TRUE` and excluding `demo-%`, `qa-test-%` and `eah-qa-test-%`. The dedicated authenticated `businesses_owner_select` and `businesses_admin_all` policies are present. This matches the intended source policy shape, but because the migration ledger is absent it does **not** prove how or when the policy was created. Production still has the broad `anon, authenticated` policy.

## Expanded effective table ACL counts

Across 85 existing `public` tables, the effective PostgreSQL privileges are:

| Privilege | anon | authenticated |
|---|---:|---:|
| SELECT | 14 | 44 |
| INSERT | 0 | 29 |
| UPDATE | 0 | 26 |
| DELETE | 0 | 22 |
| MAINTAIN | 75 | 77 |
| TRUNCATE | 8 | 8 |
| TRIGGER | 8 | 8 |

SELECT/INSERT/UPDATE/DELETE are subject to RLS. MAINTAIN, TRUNCATE and TRIGGER are separate table privileges. PostgreSQL 17 defines MAINTAIN for maintenance operations including VACUUM, ANALYZE, REINDEX, REFRESH MATERIALIZED VIEW, CLUSTER and LOCK TABLE. No direct PostgREST arbitrary-DDL/maintenance route was demonstrated or invoked.

## Existing table ACLs — direct TRUNCATE/TRIGGER grants

A follow-up catalog-only query found eight existing public application tables where both `anon` and `authenticated` have effective `TRUNCATE`, `TRIGGER` and `MAINTAIN` privileges:

| Relation | Rows at review time | RLS policies |
|---|---:|---:|
| `ad_slot_pricing` | 0 | 0 |
| `area_requests` | 0 | 4 |
| `audit_events` | 0 | 2 |
| `customer_order_stats` | 0 | 1 |
| `order_reactions` | 0 | 3 |
| `phone_search_log` | 0 | 2 |
| `standing_events` | 0 | 0 |
| `user_2fa` | 0 | 0 |

The explicit table ACLs include `anon=Dtm` and `authenticated=Dtm`; `area_requests` has additional browser-role privileges. RLS does not restrict SQL `TRUNCATE`, so these grants cannot be treated as protected by row policies. This finding does not prove the PostgREST HTTP API exposes an operation that invokes TRUNCATE; it is a confirmed database privilege misconfiguration requiring per-object review. The eight relations were checked by aggregate row counts only. No row content was fetched.

The postgres-owned `public` table default ACL also grants `MAINTAIN`, `TRIGGER` and `TRUNCATE` to browser roles, creating a future-object risk distinct from the existing grants. Do not use a blanket revoke across `public` or `storage`.

The same eight tables also grant `MAINTAIN`; effective MAINTAIN applies to 75/85 public tables for `anon` and 77/85 for `authenticated`. The future-object public table default ACL includes browser-role MAINTAIN/TRIGGER/TRUNCATE.

The function inventory found 158 public functions, 144 SECURITY DEFINER. All 144 have explicit but varying per-function `search_path` settings; this is not a blanket safe pass. Fifteen public functions have anon EXECUTE, 53 have authenticated EXECUTE; 5/43 respectively are SECURITY DEFINER subsets. Six RETURNS TRIGGER functions are executable by both browser roles: `check_branch_name_unique()`, `check_business_location()`, `ensure_single_primary_branch()`, `prevent_merchant_toggle_orders_enabled()`, `set_new_until()`, `touch_updated_at()`. They are SECURITY INVOKER. The only non-internal trigger among the eight affected tables is `user_2fa_touch` on `user_2fa`. `area_requests` is the only affected table with browser-role row DML grants (authenticated SELECT/INSERT). No trigger was created or invoked.

No direct HTTP/PostgREST arbitrary-DDL path was demonstrated. Track existing-object table grants in [issue #158](https://github.com/NExB7R/EAH). Function defaults and legitimate caller scopes remain under [issue #124](https://github.com/NExB7R/EAH/issues/124).

## Latest source and PR evidence

- QA's current businesses direct-read policy matches the intended anon-only/three-prefix exclusion shape; owner/admin policies remain present. Production still has the broad policy under issue #128.

- Local `develop` fast-forwarded cleanly to `efd32b1aa32c56dcc2ed5ff09bac589c4c5212d0`. That commit changes only the SQL literal in `20261224120000_lock_business_parent_during_chat_creation.sql` from the malformed `COALESCE(p_body, ')` to `COALESCE(p_body, '')`.
- The live QA `public.start_chat(uuid,text)` definition contains that corrected expression and the row-locking logic. This one-function match does not prove the rest of the schema or migration lineage.
- Push checks on `efd32b1`: Quality Gate [51587368336](https://github.com/NExB7R/EAH/actions/runs/51587368336), CodeQL [51587368442](https://github.com/NExB7R/EAH/actions/runs/51587368442), Invariants [51587368337](https://github.com/NExB7R/EAH/actions/runs/51587368337) and Full Git History Secret Scan [51587368383](https://github.com/NExB7R/EAH/actions/runs/51587368383) all succeeded.
- PR #151 remains OPEN and Draft. Its current head is `a677e4a6929161391773e93f8a2ba0af2f5072ab`, based on current develop `c5e11055e3f04bc03bcb33a1818c33ec918b599a`, 7 commits ahead / 0 behind, and touches 20 application/test files. All five exact-head checks succeeded: Quality Gate [51599825414](https://github.com/NExB7R/EAH/actions/runs/51599825414), CodeQL [51599825118](https://github.com/NExB7R/EAH/actions/runs/51599825118), Invariants [51599825173](https://github.com/NExB7R/EAH/actions/runs/51599825173), Secret Scan [51599825147](https://github.com/NExB7R/EAH/actions/runs/51599825147) and Public UI Smoke [51599825201](https://github.com/NExB7R/EAH/actions/runs/51599825201). Independent review, QA Preview, role journeys and installed PWA acceptance remain open.

## Required disposition

1. Keep QA frozen for schema/migration/ACL writes. Do not run the current migration set over this unbaselined schema or revoke existing table/function privileges in bulk.
2. Produce a controlled, read-only schema-only snapshot of QA and pin its hash. Do not export user data.
3. Replay the complete source migration inventory on a **separate disposable PostgreSQL 17** database and compare the resulting schema/catalog to the QA snapshot. Investigate every difference; do not mark migrations applied manually.
4. Verify the PostgREST exposed-schema configuration, schema ownership, every existing table/sequence/function grant (including #158's TRUNCATE/TRIGGER privileges), function bodies/callers and both global/schema-specific default ACLs (including global PUBLIC EXECUTE and Storage-specific defaults).
5. Only after exact lineage and restore evidence are established, regenerate the canonical `schema.sql`, inventories and externally pinned manifest. Then run QA-only ACL remediation, RLS/pgTAP and role tests under a separately reviewed change.
6. Production remains a separate gate. Issue #128's P0 direct-read policy drift is still open; no Production migration or data change is authorized by this recheck.

**No mutation occurred.** All database queries in this recheck were catalog or aggregate `SELECT` statements.