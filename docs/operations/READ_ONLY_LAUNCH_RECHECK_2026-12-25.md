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
