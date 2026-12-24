# EAH QA — schema import and security recheck

Date: 24 December 2026 (Cairo)
Target: isolated Supabase project eah-qa (qtuiklyvlboazwcgyvoz), PostgreSQL 17.12
Disposition: NOT READY — NO FURTHER DDL

## Owner-performed actions

The owner downloaded the encrypted prelaunch export, decrypted it locally, extracted the schema file only and manually ran that schema in the SQL Editor for eah-qa. The separate data dump and encryption key were not uploaded to this review. The owner then ran a local SQL file named eah-qa-upgrade-and-test.sql and reported 365 passed / 54 failed.

This is a schema-only import, not a verified full-database restore to a disposable PostgreSQL 17 target. The upgrade SQL is not committed in Git and its per-assertion failure output was not attached. Therefore the aggregate is recorded as owner-reported diagnostic output, not release acceptance.

## Read-only QA inventory

- Application relations: 85 tables in public and one table in private.
- All 85 public tables have RLS enabled.
- Eight public tables have no policies; each needs explicit least-privilege classification before client routes rely on it.
- pgTAP 1.3.3 is installed.
- supabase_migrations.schema_migrations is absent; Supabase reports no applied application migrations.
- Each queried table is empty: businesses, business_media, site_designs, subscription_plans, business_subscriptions, ad_slots and ad_slot_pricing.
- postgres public-table defaults still grant MAINTAIN, TRUNCATE and TRIGGER to anon and authenticated.

## Focused test observations

- Business-type/rejection status: 4/4 passed.
- Merchant order settings: 9/9 passed.
- Server-only table read grants: 14/14 passed.
- Legacy SECURITY DEFINER RPC lockdown: 30/30 passed.
- Public child privacy: 28/30. Both remaining failures concern the missing guarded comment soft-delete path: the restrictive update policy does not yet allow an owner to set `status='deleted'` after the parent is hidden, and the comment guard trigger is not installed.
- The 114-assertion security boundary catalog initially showed 19 failures. After aligning stale assertions with current policy contracts and rerunning every assertion read-only inside a rolled-back transaction, **11 failures remain**:
  - #3 and #4: existing public-table grants still give anon/authenticated elevated MAINTAIN, TRUNCATE, TRIGGER or REFERENCES privileges.
  - #5: postgres default table ACL still grants privileges to browser roles/PUBLIC.
  - #6: service_role future-table defaults include MAINTAIN/REFERENCES/TRIGGER/TRUNCATE beyond intended DML.
  - #8: service_role future-sequence USAGE/SELECT/UPDATE defaults are missing.
  - #44: the current comment update policy does not permit a verified owner's soft-delete after the parent business is hidden; the staged migration adds that narrow exception and keeps content edits publication-gated.
  - #51: the guarded comment update/soft-delete trigger is not installed.
  - #64: request_promo_post does not yet enforce owner + published non-QA parent.
  - #65: reply_to_review does not yet enforce an approved review on a published non-QA parent.
  - #91: partial unique index for one published logo/cover per business/media type is absent.
  - #92: business_media still has excessive browser table/column write privileges.
  Exact breakdown: **5 ACL/default-ACL + 2 comment controls + 2 RPC guards + 2 business-media protections = 11**.
- Updated public child privacy suite is **28/30**; its two remaining failures match the missing hidden-parent soft-delete policy exception and the absent comment guard trigger. The clean-schema site_designs expectation and activity/like/follow self-removal assertions pass.
- The comment-parent guard is absent in live QA. Home-footer slot/pricing remains intentionally absent. The atomic subscription migration requires the Basic/Featured Monthly plans and a valid active/trial unique index. A separate source-only catalog migration now restores exactly the 14 reviewed Production plan rows and 4 current ad-slot rows, verifies equality on full restores, rejects partial/divergent catalogs, creates no home_footer slot and adds no duration-pricing rows.

## Source branch prepared, not applied

Branch: fix/qa-database-security-and-test-drift-2026-12-24

Seven staged SQL migrations (source only; none has been executed):

1. Revoke excess browser-role MAINTAIN/TRUNCATE/TRIGGER/REFERENCES on existing public tables.
2. Harden review replies and promo submissions; correct referral-summary volatility/search path.
3. Add fail-closed business-media primary uniqueness and remove browser DML/column grants.
4. Reconcile the owner-link runtime marker only if legacy auto-trial trigger/function are absent; stop on unexpected state.
5. Restore comment-parent integrity and guarded edits/soft deletion; revoke direct trigger-function execution.
6. Add atomic subscription approval/trial/expiry RPCs, but abort unless authentic Basic and Featured Monthly plans and the active-subscription unique index exist.

The branch also updates stale catalog assertions, adds a 10-assertion plan/ad-slot catalog pgTAP suite to the guarded quality workflow, and requires all seven migrations in the QA manifest verifier. Home-footer migration is deliberately excluded because its historical form activates the slot and changes pricing metadata, which requires separate pricing approval.

None of these migrations has been executed on QA or Production. The branch is not permission to run SQL.

## Remaining hard gates

1. Complete a remote disposable PostgreSQL 17 restore drill.
2. Build the canonical schema file and complete, hashed inventory of every SQL source/migration.
3. Complete the QA default-ACL evidence and external manifest hash pin.
4. Apply only the staged non-personal catalog migration after the baseline gates; do not add placeholder prices, fake users or activity records.
5. Only after those gates, apply the pinned baseline and ordered migrations through the guarded workflow, then run named pgTAP assertions.

Production is not a QA target. No Production record should be deleted, unpublished, renamed or modified as part of this work.
