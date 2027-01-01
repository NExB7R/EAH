# EAH — SQL test coverage and execution policy

**Date:** 1 January 2027  
**Total SQL files:** 37 (36 `.test.sql` files plus `rls-audit.sql`)  
**QA/production execution status:** database suite has not been run; only source/CI mutation-safety checks passed.

## Summary

| Class | Count | Automatic CI | Policy |
|---|---:|---|---|
| Catalog/structural/read-only pgTAP | 28 | Selected | Read-only assertions over catalogs, grants, policy definitions, constraints, and existing configuration rows. |
| Fixture/DML-writing or DML-attempting | 7 | Excluded | Legacy only; never execute under the no-test-data rule. |
| Behavioral SECURITY DEFINER RPC calls | 1 | Deferred | Requires a separate function-body and side-effect review; do not execute yet. |
| Standalone read-only RLS audit | 1 | Selected separately | Catalog/report query only. |

The 28 selected pgTAP files are passed through `web/scripts/verify-rls-tests-read-only.mjs`, together with `rls-audit.sql`. Quality Gate [50528658700](https://github.com/NExB7R/EAH/actions/runs/50528658700) passed the 29-file mutation scan and the inventory guard verifies the 36-file partition. This verifies source inventory only; the database job remains SKIPPED.

## Selected read-only pgTAP files (28)

1. `phone-search-privacy.test.sql`
2. `system-health-runs-privacy.test.sql`
3. `public-table-acl-hardening.test.sql`
4. `admin-policy-alignment.test.sql`
5. `legacy-ads-rls.test.sql`
6. `registered-interaction-auth.test.sql`
7. `comment-parent-integrity.test.sql`
8. `business-branch-primary.test.sql`
9. `business-owner-single-activity.test.sql`
10. `function-search-path.test.sql`
11. `can-interact-scope.test.sql`
12. `atomic-subscription-approval.test.sql`
13. `security-definer-rpc-boundaries.test.sql`
14. `security-definer-legacy-rpc-lockdown.test.sql`
15. `server-only-table-read-grants.test.sql`
16. `foreign-key-indexes.test.sql`
17. `standing-and-trigger-rpc-permissions.test.sql`
18. `public-child-privacy-boundaries.test.sql`
19. `public-discovery-rpc-boundaries.test.sql`
20. `security-boundary-catalog.test.sql` — 117 catalog assertions
21. `audit-phone-search-rls-initplan.test.sql`
22. `business-owner-trial-trigger-removal.test.sql`
23. `business-type-rejection-status.test.sql`
24. `home-footer-ad-pricing.test.sql`
25. `merchant-order-settings-rls.test.sql`
26. `order-request-customer-identity.test.sql`
27. `user-badges-rpc-lockdown.test.sql`
28. `reputation-policy.test.sql`

## Excluded legacy tests — do not execute (7)

- `rls.test.sql` — includes an INSERT attempt inside a pgTAP assertion.
- `business-media-sync.test.sql` — inserts/updates/deletes synthetic business and media rows inside a rollback transaction.
- `public-qa-fixture-boundary.test.sql` — inserts synthetic businesses, offers, media, and contact methods.
- `profiles-self-only-read.test.sql` — inserts synthetic profile rows.
- `start-chat-qa-boundary.test.sql` — inserts a synthetic published business before invoking the chat RPC.
- `business-direct-read-role-boundary.test.sql` — inserts synthetic business rows.
- `branch-location-qa-visibility.test.sql` — inserts synthetic businesses, branches, and locations.

These files have leading warnings in source and are excluded from the automatic command. A transaction rollback does not make their temporary application writes acceptable. Their data-dependent row-visibility and trigger behaviors remain **NOT VERIFIED**.

## Deferred behavioral RPC test (1)

- `security-definer-badge-verification-identity.test.sql` — invokes four SECURITY DEFINER functions with sentinel UUIDs under an authenticated role lacking a subject. It is not part of the read-only catalog suite because function execution may have side effects not established by the static grant/body checks. First review the complete function bodies and dependencies; keep deferred until side-effect-free behavior is proven or a no-write alternative is built.

## Standalone SQL audit

- `rls-audit.sql` runs as a separate step after pgTAP. It is also included in the 27-file static scanner. It must remain SELECT/catalog-only.

## Interpretation

A successful CI scan proves only that the selected source files contain no detected DML/DDL/permission mutation commands. A successful run of these pgTAP tests would prove the asserted catalog predicates only. It does **not** prove row-level visibility across real identities, browser behavior, Storage, or complete Auth/RLS integration. Those remain **NOT VERIFIED** under the current no-fixture policy.

The former live-QA DDL job is retired. The normal Quality Gate contains no database connection, DDL, ACL or migration path; it records database tests as NOT RUN. The separate manual `qa-isolated-security-migration-drill.yml` performs a schema-only QA export and uses a disposable loopback PostgreSQL 17 target. It excludes database roles and application rows, and does not restore Auth or Storage objects. Do not point it at Production.


## Follow-up: stronger scanner and manual-only QA DDL gate (19 December 2026)

The source scanner now masks SQL comments and literals, preserves line numbers, and checks forbidden statements throughout the SQL text rather than only at line starts. It detects DML/DDL/privilege changes, same-line statements, data-modifying CTEs, `SELECT INTO`, commit/locking operations, psql meta-commands, malformed lexical constructs, and selected sequence/notification/large-object/dblink side-effect functions. Eleven Node regression cases were added. This remains a conservative static guard, not a full PostgreSQL parser or a guarantee about arbitrary called functions.

**Retired policy (31 December 2026):** the previous live QA workflow used four boolean confirmations and the `eah-qa-ddl` environment to apply DDL to the persistent project. That execution path has been removed. The replacement workflow is manual-only on `develop`, requires the exact string confirmation `RUN-EAH-QA-ISOLATED-SECURITY-DRILL`, reads schema only from the exact QA project, and applies allow-listed migrations only on the disposable PostgreSQL target. Its result is not a clean-install baseline and does not authorize a persistent QA or Production write.

The strengthened scanner and current 117-assertion catalog source passed source-only Quality Gate checks; database tests remain NOT RUN. The database suite itself remains SKIPPED / NOT RUN; the catalog assertions have not been executed against a database.


## Live production drift found after source CI — 19 December 2026

The selected `security-definer-rpc-boundaries.test.sql` already asserts the correct future behavior for the high-impact RPC paths listed below. The assertions passed source-only scanner/Quality Gate checks on `43b5485`, but they have **not** been run against a database because RLS/pgTAP is SKIPPED / NOT RUN.

| Live production finding (read-only verification) | Existing source migration | Catalog assertions already present |
|---|---|---|
| Direct authenticated INSERT/UPDATE on `chats` and `messages`; participant policies still allow direct writes | `20261216122000_make_chat_writes_rpc_only.sql` | Authenticated/anon browser-role grants are expected false; service-role writes remain true |
| `start_chat` lacks QA/demo slug exclusions and uses SELECT-then-INSERT | `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` + `20261216123000_make_start_chat_idempotent_under_concurrency.sql` | Published/non-QA guards; unique (business, customer) index; ON CONFLICT + row lock |
| `review_promo_post` can replay an approval and extend the subscription again | `20261216120000_make_promo_post_review_transition_idempotent.sql` | Only pending rows transition; benefit follows successful transition |
| Partner accept/reject functions lack row locks and pending-state transition checks | `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` | Both invitation functions must contain FOR UPDATE |
| `merchant_business_report` accepts unbounded historical periods | `20261216121000_bound_merchant_business_report_period.sql` | Period clamped to 1–365 days |

The live chat/message policies involved are `chats_customer_insert`, `messages_chat_insert`, `chats_participants_update`, and `messages_chat_update`. A read-only count found 50 published activities with demo/QA slug prefixes; the direct chat INSERT policy itself does not enforce publication or QA exclusions. This is why RPC-level checks alone are insufficient while direct table grants remain.

All five source migrations remain absent from the production migration ledger (latest recorded version `20261211110948`). No migration was applied to Production or QA. The QA backup/restore, canonical schema baseline, exact migration provenance and owner-approved manual DDL workflow remain prerequisites.



## Follow-up: server-only order creation boundary — 22 December 2026

The current source version of `security-boundary-catalog.test.sql` now plans **107 assertions**: the previous 87 catalog assertions plus 20 read-only catalog assertions for the new order-creation boundary. The additional checks require:

1. No table-level or column-level INSERT privilege for `anon` or `authenticated`; `service_role` retains the INSERT capability required by the server-only action.
2. An enabled `BEFORE INSERT` trigger, `a_enforce_order_request_business_eligibility`, backed by a non-RPC-executable SECURITY DEFINER function with fixed `search_path`.
3. The trigger binds authenticated customers to `auth.uid()`, rejects anonymous/NULL identities, requires a published non-QA business, a linked merchant owner, online ordering, active `merchant_order_settings`, positive deadline/ETA values, and no active offline/suspension window.
4. Business, owner-role and settings rows are locked during eligibility validation; the trigger resets client-supplied lifecycle state and derives deadlines from the locked settings.

The paired source migration is `web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql`. It is appended to the existing-schema manual QA migration sequence only. The migration does not form part of a clean-install baseline and has **not** been applied to Production or QA. The server action now writes through its server-only service client after session, rate-limit, business, settings and attachment-proof validation; the database trigger independently rechecks the business boundary.

A Quality Gate run on the first catalog update failed only because this coverage guard still hard-coded the historical 87 assertion plan. The guard has now been corrected to require plan 107, all 20 named order assertions, a safe transaction ending, and inclusion of the paired migration in the manual QA chain. The rerun result must be recorded separately; the database suite remains **SKIPPED / NOT RUN** because QA has no EAH schema. This is source/CI coverage, not proof of live RLS behavior.

No synthetic order, account, business or fixture is created by these catalog assertions. Do not enable the manual QA DDL gate or apply the migration until the QA backup/restore, clean-install schema baseline, migration lineage and exact owner approvals are complete.


## Follow-up: public-schema Default ACL regression coverage — 23 December 2026

The current `security-boundary-catalog.test.sql` plan is **111 assertions**. Four read-only catalog assertions cover:

1. Effective `anon` privileges on existing `public` tables: no `MAINTAIN`, `TRUNCATE`, `TRIGGER` or `REFERENCES`.
2. Effective `authenticated` privileges on existing `public` tables: the same four privileges are absent.
3. Global and `public`-schema default ACLs for objects created by `postgres`: no elevated table privilege is granted to either browser role, any inherited role membership or `PUBLIC`.
4. Global and `public`-schema default ACLs for objects created by `supabase_admin`: no table privilege is granted to browser roles, their inherited role memberships or `PUBLIC`.

`web/scripts/verify-rls-test-coverage.mjs` requires each assertion message and `SELECT plan(111)`. Quality Gate [51381952099](https://github.com/NExB7R/EAH/actions/runs/51381952099), CodeQL [51381951322](https://github.com/NExB7R/EAH/actions/runs/51381951322), Invariants [51381951548](https://github.com/NExB7R/EAH/actions/runs/51381951548), Context Map [51381951328](https://github.com/NExB7R/EAH/actions/runs/51381951328) and Full Git History Secret Scan [51381951415](https://github.com/NExB7R/EAH/actions/runs/51381951415) succeeded on `3db3b39`. These are source and static CI checks only. The DB companion job is **NOT RUN** and RLS/pgTAP is **SKIPPED**; do not treat them as live ACL verification. No migration or database permission was changed.


## Follow-up: supported Default ACL and internal owner boundaries — 23 December 2026

The 111-plan `security-boundary-catalog.test.sql` suite includes four Default ACL assertions. The fourth assertion does **not** require revoking `supabase_admin` defaults: Supabase documents these internal-role defaults as unchangeable by `postgres`. Instead it asserts that `supabase_admin` owns no public relations or functions. A fresh read-only ownership audit found none in either Production or QA. Keep extensions and managed objects outside `public`.

The two existing-object assertions reject effective anon/authenticated `MAINTAIN/TRUNCATE/TRIGGER/REFERENCES` on public tables. The `postgres` future-object assertion checks global and public-schema defaults for any table privilege reaching browser roles or `PUBLIC`, including inherited memberships. On 23 December this exposed a QA/Production drift: QA grants all eight table privileges to both browser roles by default; Production grants only `MAINTAIN/TRUNCATE/TRIGGER` to them. QA has no EAH application relations yet. The assertions are read-only and were not executed against either database.

Quality Gate [51386110962](https://github.com/NExB7R/EAH/actions/runs/51386110962), CodeQL [51386111017](https://github.com/NExB7R/EAH/actions/runs/51386111017), Invariants [51386110959](https://github.com/NExB7R/EAH/actions/runs/51386110959), Context Map [51386111048](https://github.com/NExB7R/EAH/actions/runs/51386111048), and Full Git History Secret Scan [51386111382](https://github.com/NExB7R/EAH/actions/runs/51386111382) succeeded on `d1de9f8`. DB companion is NOT RUN and RLS/pgTAP is SKIPPED. No database grants, defaults, extensions, schema or rows were changed.
