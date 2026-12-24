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
- Public child privacy: 29/30; the remaining assertion expected a drafted site-design row although clean QA has no fixture data.
- The 114-assertion security boundary catalog showed 19 failures in the current state. They include stale expectations around helper delegation, user self-removal after a parent is hidden, soft-deleted comments, disabled legacy RPCs and trigger formatting, plus real gaps in default ACLs, review/promo RPC guards, comment update validation and business-media uniqueness/grants.
- The comment-parent guard is absent. Home-footer ad slot/pricing is not configured. Atomic subscription approval/trial/expiry RPCs are absent and the real system plan catalog is empty.

## Source branch prepared, not applied

Branch: fix/qa-database-security-and-test-drift-2026-12-24

Staged SQL migrations:

1. Revoke excess browser-role MAINTAIN/TRUNCATE/TRIGGER/REFERENCES on existing public tables.
2. Harden review replies and promo submissions; correct referral-summary volatility/search path.
3. Add fail-closed business-media primary uniqueness and remove browser DML/column grants.
4. Reconcile the owner-link runtime marker only if legacy auto-trial trigger/function are absent; stop on unexpected state.
5. Restore comment-parent integrity and guarded edits/soft deletion; revoke direct trigger-function execution.
6. Add atomic subscription approval/trial/expiry RPCs, but abort unless authentic Basic and Featured Monthly plans and the active-subscription unique index exist.

The branch also updates stale catalog assertions and requires these migrations in the QA manifest verifier. Home-footer migration is deliberately excluded because its historical form activates the slot and changes pricing metadata, which requires separate pricing approval.

None of these migrations has been executed on QA or Production. The branch is not permission to run SQL.

## Remaining hard gates

1. Complete a remote disposable PostgreSQL 17 restore drill.
2. Build the canonical schema file and complete, hashed inventory of every SQL source/migration.
3. Complete the QA default-ACL evidence and external manifest hash pin.
4. Recover authentic system plan configuration; no placeholder prices, fake users or activity records.
5. Only after those gates, apply the pinned baseline and ordered migrations through the guarded workflow, then run named pgTAP assertions.

Production is not a QA target. No Production record should be deleted, unpublished, renamed or modified as part of this work.
