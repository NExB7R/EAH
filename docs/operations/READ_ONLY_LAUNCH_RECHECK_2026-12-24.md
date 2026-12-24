# EAH — Read-only launch readiness recheck

**Date:** 24 December 2026  
**Decision:** `NO-GO` for public marketing launch  
**Scope:** GitHub source and CI, Supabase project/catalog metadata, read-only PostgreSQL catalog queries, and Vercel project/deployment/environment metadata. No SQL writes, migrations, Auth/Storage mutations, secret decryption, deployment, billing, DNS or hosting-setting changes were performed.

## Executive status

The source CI baseline is strong, but the platform is not launch-ready. The remaining blockers are:

1. QA has no EAH application schema or migration history. The encrypted backup passed integrity checks, but a remote PostgreSQL 17 restore drill and canonical clean-install schema are not verified.
2. Production still has live direct-read and direct-write boundaries that current source migrations were designed to close. Ten timestamped source migrations are not recorded in Production.
3. Vercel remains on Hobby, which is limited to personal/non-commercial use. Preview is locked and its QA-only `SUPABASE_SERVICE_ROLE_KEY` is absent.
4. GitHub branches `develop`, `main` and `production-release` are not protected.
5. QA and Production contain configuration/security drift that requires review before database bootstrap or release.

No existing Production row, user, business, offer, order, audit record or Storage object should be deleted or treated as test data.

## 1. GitHub and CI

- `develop`: `fa071ac64996f6a27e3e12dbeff558b6b02a5f2d`.
- `main`: `f92a5b50b627660ef4036adff4fec152583530bc`.
- `production-release`: `f92a5b50b627660ef4036adff4fec152583530bc`.
- PR #87 is merged into `develop` as `5d2c46725e7087785d4d862da75d1617a81fcee9`. It added the fail-closed QA schema/restore/default-ACL verifier and manifest-only bootstrap runner. Its exact feature head `79b96b4a4c168507aacfc55f7ea46670b88e9f39` passed Quality Gate, CodeQL, Invariants, Full Git History Secret Scan and Public UI Smoke.
- On current `develop` SHA `fa071ac64996f6a27e3e12dbeff558b6b02a5f2d`, Quality Gate run [51471687149](https://github.com/NExB7R/EAH/actions/runs/51471687149), CodeQL [51471687118](https://github.com/NExB7R/EAH/actions/runs/51471687118), Invariants [51471687249](https://github.com/NExB7R/EAH/actions/runs/51471687249) and Full Git History Secret Scan [51471687207](https://github.com/NExB7R/EAH/actions/runs/51471687207) succeeded.
- RLS/pgTAP is **SKIPPED** and the database security companion is **NOT RUN**. Source tests and SQL mutation scans do not prove live database behavior.
- The latest Quality Gate run reported 149 passing Vitest test files, 90 QA fixture-safety tests, 8 QA database-target guard tests, 13 SQL scanner regression tests, the 27-file SQL mutation scan, and a 34-file RLS SQL test inventory (26 selected read-only, 7 blocked legacy, 1 deferred). Production-only npm audit reported zero vulnerabilities; the full dependency-tree informational audit reported 3 findings (1 moderate, 2 high).
- All three branches currently report `protected=false`; no branch rulesets are active. Configure required PR reviews/status checks, prohibit force-push/deletion, and require explicit owner approval for `production-release` before enabling any deployment path.

## 2. Supabase QA — `eah-qa`

**Project:** `qtuiklyvlboazwcgyvoz`  
**Status:** `ACTIVE_HEALTHY`, PostgreSQL `17.12.0.002`, region `eu-central-1`.

- The inspected `public` and `private` application schemas contain no EAH application tables; the application migration ledger is empty. Supabase-managed Auth/Storage/Realtime schemas and their internal objects still exist.
- `pgtap` is available at default version 1.3.3 but has no installed version. Do not install it before the approved schema bootstrap.
- The current `postgres` default ACL for new objects in `public` is too broad: new tables receive all eight table privileges (SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER/MAINTAIN) for `anon`, `authenticated` and `service_role`; sequences receive SELECT/UPDATE/USAGE; new functions receive EXECUTE for those roles. Correct this on QA only, after the owner reviews the exact least-privilege plan. Do not change Supabase-managed `supabase_admin` defaults.
- The encrypted QA backup passed archive/checksum verification. A restore drill to a remote disposable PostgreSQL 17 target is **NOT VERIFIED**.
- The merged manifest `web/supabase/qa-baseline/manifest.json` deliberately remains `NOT_READY`: no source commit, schema hash, migration inventory, inventory hash, restore evidence, default-ACL evidence or external GitHub manifest-hash pin is present. The canonical `schema.sql` is not established.
- Therefore the QA DDL workflow must remain blocked before its first DDL statement, even when manual confirmation inputs are selected. Do not enable its repository gate or set the external manifest hash until schema lineage and recovery evidence are reviewed.

## 3. Supabase Production — read-only live findings

**Project:** `npmpiivmdksdirrumbmt`  
**Status:** `ACTIVE_HEALTHY`, PostgreSQL `17.6.1.166`.

### Migration drift

Production has 104 recorded application migrations, ending at `20261111110948`. The current `main` source contains 31 timestamped Supabase migrations; these ten are not recorded in Production:

- `20261211113000_grant_server_reads_for_badges_and_standing_events.sql`
- `20261211114000_index_reviewed_foreign_key_columns.sql`
- `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql`
- `20261211120000_restrict_direct_business_reads_to_public_anon.sql`
- `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`
- `20261216120000_make_promo_post_review_transition_idempotent.sql`
- `20261216121000_bound_merchant_business_report_period.sql`
- `20261216122000_make_chat_writes_rpc_only.sql`
- `20261216123000_make_start_chat_idempotent_under_concurrency.sql`
- `20261222160000_restrict_order_requests_to_validated_server_writes.sql`

These are not a batch-apply instruction. Reconcile dependencies and exact live catalog state on recovered QA, test each approved change there, and obtain a separate approval before any Production DDL.

### Confirmed direct-read exposure

- A read-only count found 50 published businesses with QA/demo prefixes; all 50 are still covered by the current `businesses_public_select` policy.
- That policy currently targets both `anon` and `authenticated` and checks only `is_published = true`; it does not exclude QA/demo slugs.
- `anon` has 41 column-level SELECT grants on `public.businesses`. `authenticated` has 57; those include `owner_profile_id`, `trust_score` and `engagement_score`.
- The intended source correction `20261211120000_restrict_direct_business_reads_to_public_anon.sql` is not recorded in the Production migration ledger. Do not delete the 50 existing rows; close the policy/grant boundary through a reviewed and tested migration.

### Confirmed direct-write and RPC drift

- `authenticated` currently has direct INSERT and UPDATE privileges on `chats` and `messages`, and direct INSERT and UPDATE on `order_requests`. `anon` has no INSERT privilege on those sampled tables.
- The current RPC/source boundary is not yet fully reflected in Production: `start_chat` lacks the QA/demo slug exclusions, partner invitation accept/reject do not have the intended row-lock/pending-state transition, `review_promo_post` lacks the pending-only idempotent transition, and `merchant_business_report` lacks the 1–365 day bound.
- The paired source migrations are listed in the migration-drift section. Existing RLS predicates do not replace the planned server-only grant boundary or the additional checks inside the SECURITY DEFINER functions.

### Additional security review items

- Supabase's table inventory flags `private.phone_search_hmac_keys` as RLS-disabled (critical advisor). The read-only privilege check found no direct table privileges for `anon`, `authenticated` or `service_role`; the table is owned by `postgres`. The only application SECURITY DEFINER function found referencing it is `public.search_customer_by_phone(text, uuid)`, executable by `service_role` only, and the server action derives the searcher identity from a verified session. This is not proof that the key is publicly readable. However, the Production API → Exposed schemas configuration is not visible to the connected read-only tools; confirm `private` is not exposed before release. Do not blindly enable RLS or revoke helper grants without reviewing the function's access path and required policy.
- Supabase Issues reports warnings for 5 anon-executable and 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy combinations, and disabled leaked-password protection. Review function bodies and intended API surfaces individually; do not apply blanket EXECUTE revocations or remove policies just to reduce warning counts.

## 4. Vercel and deployment

- Vercel is the only intended host. Team `eah-74a0` is on Hobby; project `eah` reports `live=false` and SSO is enabled on existing deployment URLs. `web/vercel.json` keeps Git deployments disabled.
- The owner-approved branch map is: `develop` = QA integration; `main` = stable Preview-only source; `production-release` = intended Production branch/source. Production deployment remains a separate manual action from an exact approved SHA.
- Current Preview environment metadata contains the QA Supabase URL, publishable key and allow-list, but no `SUPABASE_SERVICE_ROLE_KEY` entry. The last recorded Preview attempt failed closed at build time for this missing QA-only key. Do not copy the Production service-role key into Preview.
- Preview metadata also contains third-party integration variable names (Cloudinary, OpenRouter, Upstash and Turnstile). Values were not decrypted or compared; their QA/provider provenance and necessity remain unverified. No secret was edited.
- Vercel's Terms of Service and Pricing page restrict Hobby to personal/non-commercial use. Since EAH intends paid packages and advertising, do not use Hobby for public/commercial operation without written Vercel approval for this exact use or an owner-approved eligible plan. References: [Vercel Terms of Service](https://vercel.com/legal/terms) and [Vercel Pricing](https://vercel.com/pricing).
- Vercel Functions default to a 4.5 MB request-body limit. The 20 MiB Public Beta requires Pro/Enterprise, Fluid compute, Performance (4 GB) memory and `VERCEL_SUPPORT_LARGE_REQUEST_BODY=1`; Edge runtime stays at 4.5 MB, and Routing Middleware cannot read request bodies when the larger limit is enabled. Design larger uploads as direct browser-to-storage uploads where possible; do not assume an application-level body-size setting overrides the platform limit. References: [Vercel Functions Limits](https://vercel.com/docs/functions/limitations) and [20 MiB request-body changelog (20 November 2026)](https://vercel.com/changelog/vercel-functions-now-support-request-bodies-up-to-20mib).

## 5. Required sequence to reach launch

1. Keep Production data untouched and keep the `web/vercel.json` deployment lock in place.
2. Obtain owner approval for the exact remote disposable PostgreSQL 17 restore target and any cost; perform and document the restore drill.
3. Establish the canonical clean-install schema from verified provenance. Classify every tracked SQL source file exactly once, pin file hashes and order, and prove that the complete bootstrap does not rely on an unreviewed historical/one-off patch.
4. Review and correct QA `postgres` default ACLs, then capture evidence. Independently review the Production Exposed schemas setting and resolve the private-schema access question.
5. Only after steps 2–4, pin the verified manifest hash and run the manual QA-only DDL/bootstrap workflow with the four required approvals. Verify schema/migration results and run the selected read-only RLS/pgTAP catalog suite.
6. Test no-fixture role journeys and the ten Production-drift migrations on QA. Keep legacy DML-writing SQL tests blocked; do not create fake users or persisted synthetic fixtures.
7. Reconcile Production changes migration-by-migration and obtain separate owner approval for every Production DDL operation. No automated or implicit Production migration follows QA success.
8. Protect `develop`, `main` and `production-release` with required PR reviews/status checks and no force-push/deletion.
9. Resolve Vercel commercial eligibility, QA secret provenance, Preview environment readiness and Dashboard branch/root-directory settings. Only then authorize a protected Preview from `main`.
10. Complete desktop/mobile/PWA and all buyer/seller/admin journeys on Preview. Promote code through reviewed PRs to `production-release`; deploy Production manually only after a separate explicit owner request.

**Final interpretation:** CI success is source verification, not live database proof. RLS/pgTAP remains SKIPPED / NOT RUN, QA baseline remains NOT_READY, live Production drift remains open, and public marketing launch remains NO-GO.

## Post-detachment verification addendum — 24 December 2026

This addendum records events after the read-only snapshot above; the original findings remain a time-stamped record of the earlier state.

- The owner confirmed manually detaching the Netlify GitHub App/repository access and the Netlify site link from EAH.
- PR #91, the documentation-only release-branch alignment, was merged into `main` by squash as `961524a4124e9a5e0514325c2f4c8748d596728a`. Its 12 changed files were documentation only; no application code, SQL, secrets, billing, DNS or hosting settings changed.
- Immediately after that merge, the observed branch heads were: `main` = `961524a4124e9a5e0514325c2f4c8748d596728a`; `develop` = `c51e33a0d238a84c6d6a219a4444278e3e458e7b`; `production-release` = `f92a5b50b627660ef4036adff4fec152583530bc`. The `main` advance is documentation-only; Production source was not advanced.
- The merged commit had no GitHub commit-status contexts and zero check runs, including no Netlify context. Vercel deployment lookup for this exact SHA returned zero deployments. `web/vercel.json` still sets `git.deploymentEnabled=false`; the Vercel project remains `live=false`.
- Netlify's earlier failure on the pre-detachment PR #91 head (`875b6181dcd141a8bbdf6587e48f1bb6f8a7b47c`) is historical and is not evidence of a post-detachment deployment.
- Full Git History Secret Scan run [51478438425](https://github.com/NExB7R/EAH/actions/runs/51478438425) for the merge commit was **CANCELLED**. It must not be counted as PASS. The current `develop` head's Quality Gate, CodeQL, Invariants, Public UI Smoke and Full Git History Secret Scan were observed successful in their respective latest push runs.
- All three long-lived branches still report `protected=false`, with no active repository rulesets. Branch protections remain an owner action.
- Launch decision remains **NO-GO**: QA restore/schema baseline is not verified, RLS/pgTAP is skipped, Production migration/security drift is open, Vercel commercial eligibility is unresolved, and no Preview is active. No database write or deployment was performed.
