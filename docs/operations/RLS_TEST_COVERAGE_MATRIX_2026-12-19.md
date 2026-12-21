# EAH — SQL test coverage and execution policy

**Date:** 19 December 2026  
**Total SQL files:** 35 (34 `.test.sql` files plus `rls-audit.sql`)  
**QA/production execution status:** database suite has not been run; only source/CI mutation-safety checks passed.

## Summary

| Class | Count | Automatic CI | Policy |
|---|---:|---|---|
| Catalog/structural/read-only pgTAP | 26 | Selected | Read-only assertions over catalogs, grants, policy definitions, constraints, and existing configuration rows. |
| Fixture/DML-writing or DML-attempting | 7 | Excluded | Legacy only; never execute under the no-test-data rule. |
| Behavioral SECURITY DEFINER RPC calls | 1 | Deferred | Requires a separate function-body and side-effect review; do not execute yet. |
| Standalone read-only RLS audit | 1 | Selected separately | Catalog/report query only. |

The 26 selected pgTAP files are passed through `web/scripts/verify-rls-tests-read-only.mjs`, together with `rls-audit.sql`. Quality Gate [50528658700](https://github.com/NExB7R/EAH/actions/runs/50528658700) passed the 27-file mutation scan and the inventory guard verified the 34-file partition. This verifies source inventory only; the database job remains SKIPPED.

## Selected read-only pgTAP files (26)

1. `reputation-policy.test.sql`
2. `phone-search-privacy.test.sql`
3. `admin-policy-alignment.test.sql`
4. `legacy-ads-rls.test.sql`
5. `registered-interaction-auth.test.sql`
6. `comment-parent-integrity.test.sql`
7. `business-branch-primary.test.sql`
8. `business-owner-single-activity.test.sql`
9. `function-search-path.test.sql`
10. `can-interact-scope.test.sql`
11. `atomic-subscription-approval.test.sql`
12. `security-definer-rpc-boundaries.test.sql`
13. `security-definer-legacy-rpc-lockdown.test.sql`
14. `server-only-table-read-grants.test.sql`
15. `foreign-key-indexes.test.sql`
16. `standing-and-trigger-rpc-permissions.test.sql`
17. `public-child-privacy-boundaries.test.sql`
18. `public-discovery-rpc-boundaries.test.sql`
19. `security-boundary-catalog.test.sql` — 88 catalog assertions
20. `audit-phone-search-rls-initplan.test.sql`
21. `business-owner-trial-trigger-removal.test.sql`
22. `business-type-rejection-status.test.sql`
23. `home-footer-ad-pricing.test.sql`
24. `merchant-order-settings-rls.test.sql`
25. `order-request-customer-identity.test.sql`
26. `user-badges-rpc-lockdown.test.sql`

The seven added tests perform read-only catalog checks or inspect configuration data established by their paired schema migrations. They do not create profiles, Auth users, activities, offers, orders, branches, media, or fixtures. The corresponding baseline migrations must be present before a future QA run; the curated CI patch list alone is not a clean-install baseline.



### Business-media catalog assertions — added 19 December 2026

The 88-assertion catalog suite now includes four read-only checks for the primary logo/cover safety boundary:

1. A valid partial unique index named `business_media_one_published_primary_per_business` on `(business_id, media_type)`, limited to published `logo` and `cover` rows.
2. No effective table-level INSERT/UPDATE/DELETE/TRUNCATE/MAINTAIN or column-level INSERT/UPDATE privileges for `anon` or `authenticated`, while `service_role` retains the CRUD required by the server routes.
3. Public media SELECT remains limited to published media under `private.is_public_non_qa_business(business_id)`.
4. The image-column sync trigger remains SECURITY DEFINER with an empty search path and calls its private helper.

A fresh **read-only** production catalog check on 19 December found: zero rows in `business_media`, zero duplicate published primary groups, the existing sync trigger and public-read policy, but **no required partial unique index**. It found `anon` table-level `MAINTAIN`, `authenticated` table-level INSERT/UPDATE/DELETE/MAINTAIN, and independent column-level INSERT/UPDATE grants for `authenticated` on all eight columns. A `has_column_privilege` aggregate confirmed eight columns with effective browser write privileges. These assertions describe the required target state, not the current production state. Draft PR #72 adds a QA-only migration to create the index and revoke the grants, but no database has received it. The database suite has not run; do not treat the source scan as a live pass.

The QA-only migration is staged in Draft PR #72 at `web/supabase/migrations/20261219202715_business_media_primary_unique_and_revoke_browser_dml.sql`; it is not merged or applied. It fails closed if duplicate published logo/cover groups exist, creates the partial unique index, and revokes both table- and column-level browser write privileges. It must remain limited to the isolated QA project after verified backup/restore and schema baseline review. Do not point this change at production. The two upload routes already handle the named `23505` conflict and use exact read-back for ambiguous writes, but route-level handling does not replace the database uniqueness invariant.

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

The RLS workflow applies 46 curated schema/security patch files when enabled. That step is DDL and remains disabled until the dedicated QA project has a verified QA-only backup/restore, a canonical clean-install schema baseline, migration provenance, and explicit owner approval. Do not point it at the production EAH project.


## Follow-up: stronger scanner and manual-only QA DDL gate (19 December 2026)

The source scanner now masks SQL comments and literals, preserves line numbers, and checks forbidden statements throughout the SQL text rather than only at line starts. It detects DML/DDL/privilege changes, same-line statements, data-modifying CTEs, `SELECT INTO`, commit/locking operations, psql meta-commands, malformed lexical constructs, and selected sequence/notification/large-object/dblink side-effect functions. Eleven Node regression cases were added. This remains a conservative static guard, not a full PostgreSQL parser or a guarantee about arbitrary called functions.

The RLS/pgTAP database job can run only through a manual `workflow_dispatch` on `main`, with four required boolean confirmations (all default false), the repository gate `EAH_RLS_TESTS_ENABLED=true`, and the `eah-qa-ddl` GitHub Environment. A normal push cannot run the migration sequence. Configure required reviewers on that environment before any approved DDL execution.

The strengthened scanner/workflow and updated 88-assertion catalog source passed the Quality Gate on `43b5485` (`50528658700`). The database suite itself remains SKIPPED / NOT RUN; the catalog assertions have not been executed against a database.


## Live production drift found after source CI — 19 December 2026

The selected `security-definer-rpc-boundaries.test.sql` asserts the high-impact RPC boundaries listed below. On 20 December it was extended from 55 to 56 planned assertions with an effective column-privilege check covering every column in `chats` and `messages`. The latest assertion has not yet received a completed CI run and has **not** been executed against a database because RLS/pgTAP is SKIPPED / NOT RUN.

| Live production finding (read-only verification) | Existing source migration | Catalog assertions already present |
|---|---|---|
| Direct `businesses` column SELECT is granted to anon (41 columns) and authenticated (57 columns), while the public policy currently applies to both and checks only publication; role-scoped read returned all 50 published QA rows | `20261211120000_restrict_direct_business_reads_to_public_anon.sql` (present in source/QA list, absent in Production ledger) | Catalog test requires `businesses_public_select` roles to equal anon only, require `is_published`, exclude all 3 QA/demo prefixes, and preserve owner/admin policies; fixture-based role test remains excluded |
| Direct authenticated table-level and column-level INSERT/UPDATE on `chats` and `messages`; participant policies still allow direct writes | `20261216122000_make_chat_writes_rpc_only.sql` plus staged `20261220110000_revoke_chat_message_column_writes.sql` | Browser-role table grants and effective `has_column_privilege` checks are expected false; service-role writes remain true |
| `start_chat` lacks QA/demo slug exclusions and uses SELECT-then-INSERT | `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` + `20261216123000_make_start_chat_idempotent_under_concurrency.sql` | Published/non-QA guards; unique (business, customer) index; ON CONFLICT + row lock |
| `review_promo_post` can replay an approval and extend the subscription again | `20261216120000_make_promo_post_review_transition_idempotent.sql` | Only pending rows transition; benefit follows successful transition |
| Partner accept/reject functions lack row locks and pending-state transition checks | `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` | Both invitation functions must contain FOR UPDATE |
| `merchant_business_report` accepts unbounded historical periods | `20261216121000_bound_merchant_business_report_period.sql` | Period clamped to 1–365 days |

The live chat/message policies involved are `chats_customer_insert`, `messages_chat_insert`, `chats_participants_update`, and `messages_chat_update`. A read-only count found 50 published activities with demo/QA slug prefixes; the direct chat INSERT policy itself does not enforce publication or QA exclusions. This is why RPC-level checks alone are insufficient while direct table grants remain.

All five source migrations remain absent from the production migration ledger (latest recorded version `20261211110948`). No migration was applied to Production or QA. The QA backup/restore, canonical schema baseline, exact migration provenance and owner-approved manual DDL workflow remain prerequisites.


### Production chat/write boundary clarification — 20 December 2026

The read-only Production recheck confirms the unique `(business_id, customer_id)` chat index **already exists and is valid**; Production currently has zero chat rows and zero duplicate business/customer groups. The outstanding concurrency defect is in the live `start_chat` function: it uses SELECT-then-INSERT without `ON CONFLICT` / row lock, so a concurrent loser can receive a unique violation rather than reuse the winning chat. The source migration `20261216123000_make_start_chat_idempotent_under_concurrency.sql` adds the missing idempotent path and all three QA/demo slug exclusions.

The same live recheck found:
- Authenticated retains direct table INSERT/UPDATE grants and independent column-level INSERT/UPDATE grants on all 9 `chats` columns and all 6 `messages` columns; anon has no effective write grants.
- The direct chat INSERT policy checks the caller's `customer_id` and registered-account status, but not parent-business publication or QA/demo visibility.
- The message UPDATE policy authorizes either conversation participant and does not require the updated message's `sender_id` to remain the caller. With direct UPDATE still granted, a participant can alter the other side's message row.
- Production has 50 published activities with the three QA/demo slug prefixes, so the missing direct-write revocation and missing `start_chat` prefix checks remain relevant even though no chat rows exist yet.

The existing source migrations and catalog tests express the target boundary, but the migrations are absent from the Production ledger and live RLS tests remain NOT RUN. Do not create a chat/message or activity fixture to test this. Verify the revoke and RPC boundary only on the isolated QA database after backup/restore and schema-baseline gates.

### Business review moderation boundary — 20 December 2026

Production currently has zero review rows. The table has strong existing insert/update triggers that force pending state, validate delivered-order verification, prevent self-review, protect moderation fields and allow one owner reply. Those triggers mean the broad grants are not by themselves proof of a moderation bypass.

The read-only ACL/RLS check found:
- anon has column-level SELECT grants but no SELECT policy, so anonymous direct reads return zero rows. The business-detail public review loader previously used the anon client, so public reviews could not be fetched through that path.
- authenticated has table SELECT/INSERT/UPDATE plus column-level grants across all 19 columns. RLS restricts rows to approved reviews, the review author, the business owner or an admin, but readable moderation/verification fields exceed what merchant insights needs.
- Draft PR #72 adds 20261220130000_business_reviews_safe_server_projection.sql: browser table writes/reads are revoked, independent column grants are removed, and authenticated users receive only id,business_id,dimensions,comment,status,created_at,merchant_reply,merchant_reply_at,sentiment.
- Public reviews are moved to a server-side projection after published/non-QA parent verification. Submission/reply and moderation writes use the server-side service client after session/order/owner/admin checks. Reply requires the row still be approved and unanswered; admin status transitions require pending/flagged.
- The catalog plan is now 88 assertions. It verifies no anonymous review reads, no browser write privileges, exact authenticated safe-column allowlist and service-role CRUD. The static coverage guard checks the source projection, owner-only status lookup, conditional reply/moderation and the QA migration sequence.

No database received this migration, and no review rows exist to modify. These assertions have not been run against QA because RLS/pgTAP remains SKIPPED / NOT RUN.
