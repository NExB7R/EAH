# EAH — Superseding live verification delta

**Refreshed:** 25 December 2026, Cairo (after the 03:13 UTC Production migration batch).  
**Decision:** `NO-GO` for public/commercial launch.  
**Important:** This addendum supersedes conflicting observations in the earlier 00:47 checkpoint below. This is a read-only verification. No Production/QA writes, migrations, Auth/Storage changes, secret decryption, deployment, billing, DNS, or hosting-setting changes were performed.

## 1. GitHub and release branches

- Repository `NExB7R/EAH` remains **Public**. The long-lived branches `develop`, `main`, and `production-release` remain **unprotected**; no repository Rulesets were found.
- `develop` = `f7e9ae3abb886ff8dfbdf76f19fa8e66414b24e5`; `main` = `edd5a4f6f1356fb5b7703dcd1f3ec8ca7bd6f92e`; `production-release` = `f92a5b50b627660ef4036adff4fec152583530bc`. Do not merge or rebase these branches automatically.
- Compare remains divergent: `develop` is 43 ahead / 3 behind `main`; `main` is 3 ahead / 0 behind `production-release`.
- PR #151 remains Draft. Its exact head `073a785564f5d28458b5ffd221d4bb9171d4356d` passed five source CI checks (157 test files / 921 tests); independent current-head review, signed-in buyer/seller/admin acceptance and installed desktop/mobile PWA tests remain open.
- PR #166 remains Draft and its restore workflow has **not** been dispatched. Its proposed drill exports the QA database to temporary plaintext files on a GitHub-hosted runner before restoring to disposable PostgreSQL 17. No dump artifact is uploaded and cleanup removes temporary files, but this data transfer still requires the owner's explicit approval.
- PR #156 remains stale/non-mergeable and Draft. Do not merge or apply its staged SQL set.

## 2. Supabase — refreshed live findings

- Production `npmpiivmdksdirrumbmt` is ACTIVE_HEALTHY. Its migration ledger now has **113** records; latest is `20261225031309_bound_merchant_business_report_period`.
- QA `qtuiklyvlboazwcgyvoz` is ACTIVE_HEALTHY, has 85 public tables plus one private application table, but has **zero** Supabase migration records. Its source lineage, canonical schema dump, restore and baseline manifest remain NOT VERIFIED / NOT READY. pgTAP is installed, but RLS/pgTAP has not passed against a verified baseline.
- Active `develop/web/supabase/migrations` currently contains 32 SQL files. **11 source migration versions are absent from the Production ledger**, while the Production ledger also contains applied version identifiers that do not have same-version files in that active directory. Reconcile both directions and preserve exact applied SQL before any clean replay or future QA restore; do not bulk-apply the missing files.
- **Production business public-read policy is now corrected in the live catalog.** `businesses_public_select` targets `anon` only and requires published status while excluding `demo-%`, `qa-test-%`, and `eah-qa-test-%`. Owner/admin policies remain separate. This supersedes the earlier P0 claim that this exact direct-read policy was still broad.
- The Production table still contains **50 published QA/demo-prefixed businesses**, 50 associated contact-method rows and 10 associated offers. Aggregate checks found no related business-media, reviews or comments. These rows remain stored; do not delete, unpublish or rename them during this remediation.
- **Current P0 — direct order creation remains possible.** Production still grants `authenticated` table-level INSERT and UPDATE on `public.order_requests`. Its permissive customer INSERT policy requires a non-null `customer_profile_id = auth.uid()`, and a restrictive policy requires a registered non-anonymous session, but the database does not yet require the target business to be published/non-QA, owned by an eligible merchant, accepting online orders, or operational. The table currently has zero rows. The source migration `20261222160000_restrict_order_requests_to_validated_server_writes.sql` exists on `develop` but is not recorded in Production. It revokes browser INSERT and installs a locked, fail-closed eligibility trigger. Validate on verified QA first, then request separate Production approval.
- Direct browser INSERT/UPDATE privileges on `chats` and `messages` are now false for `authenticated`; their remaining RLS policies do not by themselves restore table privileges. This supersedes the older direct-chat-write finding.
- Live Production function definitions now include the pending-only `review_promo_post` transition, row-locked pending-only partner invitation decisions, a 1–365 day bound on `merchant_business_report`, and QA/demo exclusions plus conflict-safe reuse in `start_chat`. Production's `get_my_referral_summary()` is now VOLATILE; QA's remains STABLE while its body can update a profile, so QA still differs and is not a validated baseline. The newer develop-only parent-row `FOR SHARE` lock in `start_chat` is not confirmed in Production.
- All 85 Production public tables have RLS enabled. Supabase Security Advisor reports 5 anon-executable and 43 authenticated-executable SECURITY DEFINER functions, 114 multiple-permissive-policy findings, 8 RLS-enabled/no-policy tables, 68 unused-index findings, and leaked-password protection disabled. The current query returned no critical-severity Advisor result. Review individual functions/policies; do not blanket-revoke.
- Browser-role table ACLs remain excessive: `anon` has MAINTAIN on 75/85 public tables; `authenticated` on 77/85; both roles have TRUNCATE and TRIGGER on eight tables. The `postgres` default table ACL in `public` also grants MAINTAIN/TRUNCATE/TRIGGER to browser roles for future tables. Supabase-managed `supabase_admin` defaults are a separate platform boundary and must not be changed.
- `private.phone_search_hmac_keys` has RLS disabled and one Production row, but read-only catalog checks found no direct anon/authenticated table grants. Actual PostgREST exposure of the `private` schema remains NOT VERIFIED. Do not blindly enable RLS or change helper grants without proving the intended server-only access path.
- In Production, `business_media` has RLS enabled but authenticated table DML grants remain despite SELECT-only policies; its reviewed one-primary partial unique index is absent. Current business-media rows are zero. Treat this as a least-privilege/race-condition finding, not proof of a current direct browser write path.

## 3. Vercel Preview — current state

- The latest recorded CLI deployment is **READY** from `develop` SHA `f7e9ae3`: https://eah-n1f8ffhb9-eah-74a0.vercel.app
- Project `eah` remains on Hobby with `live=false`; SSO deployment protection is enabled. Git deployments remain locked by `web/vercel.json`.
- Environment metadata confirms a `SUPABASE_SERVICE_ROLE_KEY` entry targeted to Preview, plus QA URL, publishable key and project allow-list. Secret values were not decrypted; the entry's existence does **not** prove that the key is valid or that its source is the QA-only project.
- `GROQ_API_KEY` is absent from the Preview project-level inventory; browser speech recognition may work, but the optional Groq transcription fallback is not ready. Cloudinary, Upstash, Turnstile and OpenRouter have Preview entries; resource isolation from Production is NOT VERIFIED.
- Preview being READY is build/deployment status only. No authenticated role journey, order submission, image upload, PWA install/update or runtime acceptance is claimed.

## 4. Product/design acceptance

- The repository has a documented EAH visual identity and a componentized RTL/mobile shell. `docs/CONTEXT_MAP.md` inventories 115 routes and 118 components (last generated 23 December).
- `docs/SACRED.md` protects the identity/core layout files, including `web/app/globals.css`, `web/app/layout.tsx`, `web/app/page.tsx`, `web/components/home-hero.tsx`, `featured-bento`, `business-card`, and `floating-capsule`. Do not alter these core files without explicit file-specific owner approval.
- Visual acceptance on authenticated buyer/seller/admin screens, responsive widths, accessibility, reduced-motion, image loading, PWA and performance budgets remains NOT RUN. Do not describe the UI as fully approved based on source CI.

## 5. Current order of work

1. Owner makes the GitHub repository Private and configures protection for `develop`, `main` and `production-release`; keep the branches separate.
2. Owner reviews PR #166 and explicitly approves or declines the temporary QA export to the ephemeral GitHub-hosted runner. Do not dispatch without that approval.
3. Complete the restore drill, canonical schema/source inventory, PG17 clean replay and default-ACL proof. Keep QA write-frozen until those gates pass.
4. Reconcile the Production migration ledger with source files; validate the staged order-request boundary, remaining ACL fixes and RLS/pgTAP on the verified QA baseline.
5. Test the real Preview flows with existing authorized sessions; do not create fake Auth users or persisted synthetic activity. Complete the PWA/design/accessibility/runtime acceptance.
6. Only after approval, promote reviewed source changes through `develop → main → production-release`, separately approve exact Production migrations, and separately request a Production deployment.

**Final gate:** the business public-read policy is corrected, but order-request direct-write, migration provenance/drift, ACL, Auth, role-journey, PWA and design acceptance gates remain open. Public/commercial launch remains **NO-GO**.

---

# EAH — Earlier 25 December checkpoint (historical; superseded above)

# EAH — Read-only launch checkpoint

**Date:** 25 December 2026 (Cairo)  
**Decision:** `NO-GO` for public/commercial launch.  
**Scope:** GitHub source/CI, Supabase project metadata and Security Advisor, and Vercel deployment/environment metadata. No database writes, migrations, Auth/Storage changes, secret decryption, deployment, billing, DNS or hosting-setting changes were performed in this checkpoint.

## 1. Repository and release branches

- Local `develop` was confirmed clean and fast-forwarded to `f7e9ae3abb886ff8dfbdf76f19fa8e66414b24e5`.
- `main`: `edd5a4f6f1356fb5b7703dcd1f3ec8ca7bd6f92e`.
- `production-release`: `f92a5b50b627660ef4036adff4fec152583530bc`.
- Do not merge/rebase long-lived branches automatically. Repository rulesets currently return an empty list. Direct branch-protection reads are denied to this integration (HTTP 403); the earlier branch audit recorded all three long-lived branches as unprotected. Keep [issue #102](https://github.com/NExB7R/EAH/issues/102) open for owner-side ruleset/branch-protection setup.

## 2. Current pull requests

### PR #151 — account updates and PWA refresh

- [PR #151](https://github.com/NExB7R/EAH/pull/151) remains **OPEN / Draft**.
- Exact head: `073a785564f5d28458b5ffd221d4bb9171d4356d`; base `develop` `f7e9ae3abb886ff8dfbdf76f19fa8e66414b24e5`; **13 ahead / 0 behind**; 22 application/test files.
- Exact-head source CI: Quality Gate [51694894613](https://github.com/NExB7R/EAH/actions/runs/51694894613), CodeQL [51694894688](https://github.com/NExB7R/EAH/actions/runs/51694894688), Invariants [51694894697](https://github.com/NExB7R/EAH/actions/runs/51694894697), Full Git History Secret Scan [51694894682](https://github.com/NExB7R/EAH/actions/runs/51694894682), Public UI Smoke [51694894719](https://github.com/NExB7R/EAH/actions/runs/51694894719): **all SUCCESS**. Quality Gate reports **157 test files / 921 tests passed**; TypeScript, ESLint, Stylelint, webpack build and changed-file formatting passed; Production-only npm audit reports **0 vulnerabilities**. The full dependency tree reports 3 informational vulnerabilities (1 moderate, 2 high); repository-wide Prettier baseline debt remains informational.
- The current source removes retired QA-preview shortcuts from the admin drawer and removes the obsolete `qaPreviewAvailable` UI prop chain. Regression tests confirm those QA links stay hidden while the separately role-gated Ramadan/Eid campaign previews remain available.
- Manual source review confirms the earlier P1 legacy private-cache correction remains present. It does not substitute for a fresh independent security review of exact head `073a785`, installed desktop/mobile PWA testing or authenticated buyer/seller/admin journeys using existing genuine sessions.
- Still required: protected QA-only Preview, current-head independent security review, allowed signed-in role journeys, and installed desktop/mobile update-consent, one-time-reload and private-cache acceptance. Do not merge or deploy based on CI alone.

### PR #156 — staged QA database remediations

- [PR #156](https://github.com/NExB7R/EAH/pull/156) remains **OPEN / Draft / non-mergeable**.
- Head `22858310a055b4dfb35cc320743741570710c580`; base is stale `develop` SHA `efd32b1aa32c56dcc2ed5ff09bac589c4c5212d0`. Against current `develop`, it is **52 ahead / 5 behind**.
- Quality Gate [51595095917](https://github.com/NExB7R/EAH/actions/runs/51595095917), CodeQL [51595095782](https://github.com/NExB7R/EAH/actions/runs/51595095782), Invariants [51595095919](https://github.com/NExB7R/EAH/actions/runs/51595095919) and Full Git History Secret Scan [51595095794](https://github.com/NExB7R/EAH/actions/runs/51595095794) are **SUCCESS**. RLS/pgTAP and database-security checks remain **SKIPPED / NOT RUN**.
- The seven migrations include DDL and DML, including owner-link markers, comment policy/trigger changes and subscription lifecycle/catalog operations. They remain source-only. Do not merge, apply or use Production as a test target.
- Latest reviewed QA snapshot has 11 failures / 114 assertions in `security-boundary-catalog.test.sql` and 28/30 in `public-child-privacy-boundaries.test.sql`. The missing comment soft-delete policy/trigger is a shared outstanding issue. This snapshot is not a passing acceptance run.

### PR #166 — isolated QA restore drill

- [PR #166](https://github.com/NExB7R/EAH/pull/166) remains **OPEN / Draft**.
- Current head: `79c5273735feccb23dd254cca73680597e393aba`; base `main` `edd5a4f6f1356fb5b7703dcd1f3ec8ca7bd6f92e`; **20 commits ahead / 0 behind**.
- The RLS diagnostic handling was corrected: `rls-audit.sql` output is captured as CSV and reduced to per-check counts only. Table, column and function identifiers are not copied into the workflow summary. This report is explicitly informational, not a security pass/fail gate; selected pgTAP remains the blocking test suite. Regression tests cover safe summarization and malformed output.
- Exact-head Quality Gate [51693996983](https://github.com/NExB7R/EAH/actions/runs/51693996983), CodeQL and Invariants are **SUCCESS**. Vitest completed **149 files / 865 tests passed**. Production-only npm audit found **0 vulnerabilities**. The full dependency-tree install audit remains informational and reported **3 vulnerabilities (1 moderate, 2 high)**; it did not fail the gate. Changed-file formatting passed; repository-wide Prettier baseline debt remains informational and is not treated as clean.
- RLS/pgTAP and database-security companion jobs are **SKIPPED**. The restore workflow has **NOT been dispatched** and there is no restore result.
- The workflow file is not yet present on `main`; it is therefore not dispatchable from `main` while this PR remains unmerged. The proposed restore exports QA database contents to temporary plaintext files on a GitHub-hosted runner before restoring into a disposable local PostgreSQL 17 target. No dump artifact is uploaded and cleanup removes temporary files, but the data transfer itself still requires the owner's explicit approval. Do not merge or dispatch until that specific approval is given.
- This drill does not establish migration provenance, Auth/Storage restoration or a reproducible clean-install baseline. Keep the canonical QA manifest `NOT_READY`.

### PR #167 — launch-state documentation

- [PR #167](https://github.com/NExB7R/EAH/pull/167) remains documentation-only and Draft, based directly on current `develop`. It records this checkpoint and does not change app code, SQL, databases, secrets or hosting.

## 3. Supabase — current read-only status

- QA `eah-qa`, ref `qtuiklyvlboazwcgyvoz`: `ACTIVE_HEALTHY`, PostgreSQL 17.12.
- Production `EAH`, ref `npmpiivmdksdirrumbmt`: `ACTIVE_HEALTHY`, PostgreSQL 17.6.1.
- QA schema exists (85 public tables + 1 private table), but the migration ledger `supabase_migrations.schema_migrations` is absent; source migration lineage and canonical schema baseline remain unverified. Restore drill remains `NOT_VERIFIED`; the manifest remains `NOT_READY`.
- Current Security Advisor (25 Dec 2026): QA reports 5 anon-executable and 43 authenticated-executable `SECURITY DEFINER` functions. Production reports the same counts plus leaked-password protection disabled. The checks returned no critical-severity findings in this query. These warnings need a per-function review of body, caller, grants and intended role; do not blanket-revoke `EXECUTE`.

- Direct live-definition comparison of the 43 public `SECURITY DEFINER` functions executable by `authenticated` found **five body-hash differences** between QA and Production (the other 38 match): `review_promo_post`, `merchant_business_report`, `start_chat`, `accept_partner_invitation`, `reject_partner_invitation`.
  - Production `review_promo_post` updates by id without requiring `status='pending'`; a replayed admin approval can extend an active subscription another 15 days on every replay. QA's live body permits only the pending → reviewed transition and limits the review note to 500 characters.
  - Production `merchant_business_report` has no upper bound on `p_days`; QA clamps it to 1–365.
  - Production `start_chat` accepts any published business, including the known QA/demo slug families, and uses a non-atomic read/insert. QA excludes all three slug prefixes and uses unique-key conflict handling; QA's current body also holds a `FOR SHARE` lock on the eligible business row.
  - Production invitation accept/reject routines do not lock the invitation row or recheck pending state in the update. QA locks each row and performs a pending-only transition.
- Production's migration ledger lookup returned no rows for `20261211115000`, `20261216120000`, `20261216121000`, or `20261216123000`; the corresponding source migrations are present in `main` but are not recorded as applied. The extra QA business-row `FOR SHARE` lock is from the develop-only `20261224120000_lock_business_parent_during_chat_creation.sql`.
- `get_my_referral_summary()` is `STABLE SECURITY DEFINER` in both QA and Production while its body conditionally updates `profiles.referral_code`. This write/volatility mismatch is likely to fail for a profile without a referral code; a proposed `VOLATILE` correction exists only under `docs/migrations/` and is not recorded in the live migration ledger.
- The five public `SECURITY DEFINER` functions executable by `anon` were inspected: caller-scoped admin predicates, public-only/aggregate follower helpers, and public business search with QA/demo exclusions. No unguarded sensitive return was apparent in these five bodies; this does not close the separate direct-table P0.
- Browser roles cannot CREATE in either `public` or `private`. Both projects nevertheless grant browser-role USAGE on `private`, and selected private helpers have browser-role EXECUTE grants. `pgrst.db_schemas` and `pgrst.db_extra_search_path` were NULL from SQL in both projects, so actual PostgREST schema exposure remains **NOT VERIFIED**. Do not describe private helpers as API-callable until the configured exposed-schema list is independently checked.
- Production still has the confirmed P0 direct-read policy mismatch for 50 published QA/demo-prefixed business rows, plus browser-role ACL over-grants and migration drift recorded in the canonical session state. Preserve every existing Production row. Do not delete, unpublish, rename, bulk-revoke or migrate Production during this review.
- **Supabase-managed owner boundary:** both projects have broad `supabase_admin` default privileges for future objects in `public`; these platform-managed defaults are not modified by the application bootstrap. A fresh ownership-only catalog query found all current public objects owned by `postgres`: QA **86 relations / 158 functions**, Production **86 relations / 157 functions**. The PR #156 security catalog test separately asserts that `supabase_admin` owns no public relations or functions. This is a future-object owner boundary, not evidence that current public objects are owned by `supabase_admin`; do not revoke platform-managed defaults. QA `postgres` default-ACL review and evidence remain **NOT_VERIFIED** pending the restore/baseline gate.
- No SQL/DDL/DML, grants, policies, Auth or Storage operations were executed in this checkpoint.

## 4. Vercel

- Project `eah` remains `live=false`; Git deployment lock remains enabled.
- Latest recorded `main` deployment is still an old failed build because the QA-only Preview `SUPABASE_SERVICE_ROLE_KEY` is absent. This is intentional fail-closed behavior; never reuse the Production key.
- The owner-approved Hobby exception is limited to private, SSO-protected, non-commercial Preview testing. It is not approval for public/commercial launch or billing changes.
- Preview provider/resource isolation remains unverified, and Preview `GROQ_API_KEY` is absent. Do not add secrets or create deployments without a separate owner action.

## 5. Required sequence

1. Finish exact-head CI and review on PR #166; retain Draft until the specific QA data-transfer approval is explicit.
2. After an approved and successfully executed restore drill, produce a complete hashed QA catalog/source inventory and replay the source migration chain in a separate disposable PostgreSQL 17 environment to prove provenance. Do not set the manifest to VERIFIED based on backup checksums alone.
3. Reconcile PR #156 to current `develop` only after baseline/provenance; deep-review each migration and its dependent runtime code. Apply no SQL until a separate QA-only approval.
4. Run the named read-only RLS/pgTAP catalog suite against verified QA, then complete real-role journeys without creating fake Auth users or synthetic persisted data.
5. Obtain independent exact-head security review and installed desktop/mobile PWA acceptance for PR #151.
6. Configure required branch protections/rulesets through owner-authorized GitHub settings. Resolve QA-only Preview credentials/provider provenance and keep Vercel Git deployments locked until approved.
7. Resolve the Production P0 and ACL/migration drift through individually reviewed and separately approved Production changes. Production is never a QA target.

**Final gate:** source CI success is not database security proof, restore success, runtime acceptance or launch approval. Public/commercial launch remains **NO-GO**.
