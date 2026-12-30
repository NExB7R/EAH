## PRODUCTION-READ-ONLY-RECONCILIATION-2026-12-30 — 30 December 2026

**Priority: P1/P2 — UPDATED LIVE EVIDENCE. No production or QA mutation. This section supersedes the 23 December migration-count statements below.**

- **Migration ledger:** Production has 114 applied migration records, latest `20261227022707`. The 31 timestamped migration filenames currently on `main` were compared to the live ledger by migration name: 29 names match. `restrict_order_requests_to_validated_server_writes` is absent by source name, but its intended security boundary is already active under applied migration `20261227022707_restrict_order_request_insert_to_server`; do not replay the source migration. The live trigger `a_enforce_order_request_business_eligibility` is enabled; `anon` and `authenticated` have no table-level or column-level INSERT privilege on `order_requests`, while `service_role` retains table INSERT. Its live SECURITY DEFINER function verifies registered caller identity, published/non-QA business, merchant owner, operational order settings and derives server-side initial status/deadlines.
- **One remaining source migration not found by name or equivalent predicate:** `20261211121000_scope_branch_and_location_reads_to_public_businesses`. Production `business_branches` and `business_locations` each currently have **0 rows**. Both have RLS enabled and no table-wide SELECT grant, but column-level SELECT is present for 13 columns and 7 columns respectively for `anon` and `authenticated`. Current `branches_public_read`/`bl_read_public` policies check active/published parent state without explicitly invoking `private.is_public_non_qa_business`. Parent `businesses` RLS now narrows anon reads to published non-synthetic rows, so no current branch/location row disclosure was found (the child tables are empty); however, the stronger parent boundary should be installed and behaviorally tested before any branch/location records are added or imported. Treat this as a pre-data hardening gate, not evidence of current leaked child rows.
- **Production Advisor:** latest checks show zero Critical findings. Warnings: 5 anon-executable SECURITY DEFINER functions, 43 authenticated-executable SECURITY DEFINER functions, leaked-password protection disabled, and 114 multiple-permissive-policy combinations. Informational: 9 RLS-enabled/no-policy objects and 68 unused indexes. Each SECURITY DEFINER function and permissive policy requires intent/caller review; no blanket revoke/drop/index deletion is authorized.
- **Decision:** preserve the already-live server-only order-request boundary; reconcile the source migration filename/version with the applied production migration history before any future automated migration run. Keep the branch/location policy hardening open and do not create branch/location data until the controlled migration + QA verification path is ready.
- **Safety:** all checks used migration names, catalog metadata, ACL booleans, policy definitions, trigger metadata and zero-row counts only. No order/customer/business payloads or secrets were read. No SQL writes, migration, grant, RLS, role or application-row changes were performed.

**Status: ORDER-REQUEST WRITE BOUNDARY LIVE-VERIFIED; BRANCH/LOCATION HARDENING OPEN; PRODUCTION RELEASE NO-GO.**

---

## RELEASE-ENGINEERING-AND-HOSTING-GATES-2026-12-30 — 30 December 2026

**Priority: P1 — OPEN / PRE-LAUNCH GOVERNANCE AND COMMERCIAL-HOSTING BLOCKERS. Read-only audit; no provider or billing mutation.**

- **GitHub protection:** live branch metadata reports `main`, `develop` and `production-release` with `protected=false`; required status-check enforcement is `off` and contexts are empty. Repository rulesets inventory is empty. Repository visibility is `public`. Thus reviewed PR workflow and CI exist, but the release branches themselves do not enforce required checks or prohibit direct pushes through branch protection. Configure an owner-approved ruleset/branch protection policy and required checks before accepting production changes; no policy was changed here.
- **Vercel plan terms:** connected team `eah-74a0` is on Hobby. Vercel's current Terms of Service, section 4, limit Hobby to personal or non-commercial use; EAH's intended paid activity packages/advertising are commercial. A public commercial beta must not run on this plan. The owner must select and approve a suitable paid plan before commercial launch. This is based on Vercel's current [Terms](https://vercel.com/legal/terms) and [Hobby plan documentation](https://vercel.com/docs/plans/hobby); no plan, billing or payment setting was changed. **Data-use term:** section 3 additionally says Vercel may use `Your Content` from Hobby/trial Pro accounts to train AI/ML models and share it with third parties for product development; paid Pro disables Model Training by default unless the customer opts in. Before any real-user beta, the owner must review the exact content/data categories handled by Vercel and the current DPA/privacy obligations. This is a separate data-governance reason not to treat Hobby as launch-ready.
- **Deployment provenance:** latest Vercel deployment with `target=production` is READY but was created 14 November 2026 from branch `main`, SHA `62e152d3a1d834416a4a307a279a9403298fb18f`. Latest READY Preview was created 29 December 2026 from `feature/brand-lamp-motion-preview-2027`, SHA `f5757b21baf013fbb34f5ff4c29d33adce753436`; a `develop` Preview from 28 December is also READY. The currently configured Vercel production branch was not included in the available readback and must be verified in Project → Git before any release; do not treat a historical deployment's branch as proof of current configuration.
- **Deployment protection:** project SSO protection is enabled for all deployment URLs except custom domains; password protection is disabled. This does not establish the access policy of any future custom production domain. No protection settings were changed.
- **Preview environment provenance:** a Preview-scoped `SUPABASE_SERVICE_ROLE_KEY` record now exists, alongside the Preview QA URL, publishable key and exact QA project allow-list. The key value was not decrypted or tested. Third-party integration variable names have records in both Preview and Production (Cloudinary, OpenRouter, Upstash and Turnstile); values were not decrypted or compared, so this does not prove equality or a leak. Their QA account/project provenance and necessity remain UNVERIFIED. Never copy Production credentials into Preview.
- **Required owner decisions:** approve a paid commercial hosting plan; approve and configure branch protection for the three release branches; verify the Vercel Production Branch against the agreed `production-release` model; and validate the Preview provider accounts/keys through the secure dashboard. These are persistent external changes and are not performed by this audit.
- **Final code validation is separate:** consolidated PR #180 source tree passed Quality Gate [52661777142](https://github.com/NExB7R/EAH/actions/runs/52661777142), CodeQL [52661777164](https://github.com/NExB7R/EAH/actions/runs/52661777164) and Invariants [52661777226](https://github.com/NExB7R/EAH/actions/runs/52661777226). The QA restore itself remains NOT RUN / NOT VERIFIED; database security companion is NOT RUN and RLS/pgTAP is SKIPPED.

**Status: OPEN — NO-GO FOR COMMERCIAL PUBLIC BETA UNTIL HOSTING/RELEASE GOVERNANCE IS APPROVED AND THE DATABASE/SECURITY GATES ARE CLOSED.**

---

## QA-RESTORE-EXTENSION-INVENTORY-01 — 30 December 2026

**Priority: P2 — FIXED IN SOURCE / QUALITY GATE + CODEQL + INVARIANTS VERIFIED on code SHA `65c2c136`; LIVE RESTORE NOT RUN. No database mutation.**

- **Finding:** the schema-only restore compared every installed `pg_extension` row, but the pinned Supabase PostgreSQL image's fresh database does not automatically activate all extensions installed in QA. The current QA inventory includes `fuzzystrmatch` 1.2 and `pgtap` 1.3.3 in schema `extensions`, as well as `supabase_vault` 0.3.2 in platform-managed schema `vault`. Supabase CLI's schema dump excludes managed `extensions` and extension-owned schemas, so those extension definitions are not guaranteed to be recreated by `schema.sql`.
- **Source evidence:** the Supabase CLI `dumpSchemaScript` explicitly runs `pg_dump --schema-only --exclude-schema` with `MANAGED_SCHEMAS`; the Supabase Postgres image initializes the baseline extensions and `pg_stat_statements`, but does not create QA's `pgtap` or `fuzzystrmatch` extensions as part of the fresh template.
- **Correction:** the restore utility now reads source and target extension inventories, creates missing non-platform application extensions in the disposable target at the exact source version and schema, and fails closed on unsupported schemas or installed version/schema drift. Platform-managed `supabase_vault` and system `plpgsql` are excluded from application-extension parity; Vault secrets remain excluded. No extension statement runs against QA or Production.
- **Additional safety:** the export workspace path is now constrained to a dedicated child of the OS/GitHub runner temporary directory before the cleanup routine can remove it.
- **Regression coverage:** tests cover missing extension provisioning, version/schema mismatch refusal, platform-managed Vault exclusion, invalid extension inventory and temporary-workspace deletion boundaries. CI for the updated head is pending at the time of this entry.
- **Remaining gate:** a successful live schema-only restore is still required after PR review/merge and separate owner dispatch. No actual restore has run; no database schema, extension, role, privilege or row was changed.

**Status: OPEN — SOURCE CORRECTION STAGED; RESTORE NOT VERIFIED.**

---

## QA-RESTORE-CATALOG-ACL-COVERAGE-01 — 30 December 2026

**Priority: P2 — FIXED IN SOURCE / QUALITY GATE + CODEQL + INVARIANTS VERIFIED on code SHA `65c2c136`; LIVE RESTORE NOT RUN. No database mutation.**

- **Finding:** the first catalog parity implementation compared table/sequence, routine and schema ACLs, but omitted column-level and custom-type ACLs. PostgreSQL can grant privileges on selected columns independently of the table ACL, and custom types have their own USAGE ACL semantics.
- **Correction:** the catalog snapshot now includes normalized `pg_attribute.attacl` column grants and `pg_type.typacl` type grants, filtered to `PUBLIC` and the three Supabase API roles. The catalog comparison and required-snapshot validation include both categories.
- **Role dependency guard:** schema-only export excludes role definitions and passwords. A read-only QA inventory found zero non-platform roles outside the Supabase/PostgreSQL reserved-role namespace. The drill now fails closed if any custom non-platform role exists, because `schema.sql` could otherwise include grants/ownership references to a role absent from the disposable target.
- **Related current QA feature inventory:** no inheritance edges, partitioned relations, domain/range/custom composite types, custom collations/operators/opclasses, extended statistics, foreign tables or sequence-ownership dependencies were found in `public`/`private`. These are read-only aggregate counts; no row or credential values were inspected.
- **Regression coverage:** catalog-difference tests detect column ACL and type ACL changes; role tests allow platform-reserved roles and reject custom role names. Latest Quality Gate/CodeQL/Invariants on the resulting head must pass before review.
- **Safety:** no QA/Production DDL, DML, grants, role changes, extension changes, migration, deployment, secret access or fixture/account creation occurred.

**Status: OPEN — SOURCE-ONLY CORRECTION STAGED; RESTORE NOT VERIFIED.**

---

## QA-RESTORE-PUBLIC-TEMPLATE-PRESERVATION-01 — 30 December 2026

**Priority: P2 — FIXED IN SOURCE / QUALITY GATE + CODEQL + INVARIANTS VERIFIED on code SHA `65c2c136`; LIVE RESTORE NOT RUN. No database mutation.**

- **Finding:** restore preparation could drop the template database's entire `public` schema when the source dump contains `CREATE SCHEMA public`. That would also drop platform-managed per-schema default ACLs for `supabase_admin`, despite the corrected policy not issuing `ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin` statements. Preserving those platform defaults is required for a faithful Supabase baseline.
- **Correction:** the temporary target now preserves the existing image-provided `public` schema and its platform defaults. It drops only the known template marker table `public.schema_migrations` before applying the dump. Supabase CLI rewrites `CREATE SCHEMA` as `CREATE SCHEMA IF NOT EXISTS`, so source schema ownership and ACL statements can apply to the preserved schema. The disposable target's `private` schema may still be replaced when the source dump explicitly recreates it.
- **Regression coverage:** tests assert the target prep always drops only `public.schema_migrations`, never drops `public`, and still drops `private` when the source schema dump recreates it.
- **Safety:** this change is limited to the disposable GitHub Actions PostgreSQL container. No QA/Production schema, role, ACL, row, extension, Auth/Storage setting, provider setting or deployment was changed.

**Status: OPEN — SOURCE CORRECTION STAGED; LIVE RESTORE NOT VERIFIED.**

---

## QA-RESTORE-UNMODELED-CATALOG-FEATURES-01 — 30 December 2026

**Priority: P2 — FIXED IN SOURCE / QUALITY GATE + CODEQL + INVARIANTS VERIFIED on code SHA `65c2c136`; LIVE RESTORE NOT RUN. No database mutation.**

- **Finding:** the catalog parity checker did not model every PostgreSQL feature that could alter a schema restore, including inheritance/partitioning, domain/range/standalone composite types, custom collations/operators/opclasses, extended statistics, foreign tables and sequence ownership dependencies.
- **Correction:** sequence ownership edges are now included in exact source/target catalog comparison. A read-only source preflight fails closed if any unsupported feature exists in `public`/`private`, rather than claiming parity for an object category the dump/comparator does not preserve.
- **Read-only QA evidence:** the source has zero inheritance edges, partitioned relations, domain/range/standalone composite types, non-array custom base types, custom collations/operators/opclasses, extended statistics, foreign tables or sequence ownership edges. There are 89 automatically generated array types (`typelem <> 0`), not user-defined base types; the preflight excludes those generated arrays.
- **Regression coverage:** tests prove zero-valued inventories pass, nonzero unsupported feature counts are rejected, malformed inventories fail, and sequence ownership changes are included in catalog-difference results.
- **Safety:** the inventory is metadata-only. No source schema, data, role, ACL, extension, Auth/Storage object, deployment or hosting setting was changed.

**Status: OPEN — SOURCE-ONLY CORRECTION STAGED; FINAL CI AND LIVE RESTORE PENDING.**

---

## QA-RESTORE-LIVE-CATALOG-SQL-01 — 30 December 2026

**Priority: P2 — SOURCE CATALOG SQL LIVE-VALIDATED READ-ONLY; RESTORE NOT RUN. No database mutation.**

- Executed the exact `CATALOG_SNAPSHOT_SQL` from `web/scripts/qa-restore-drill.mjs` (blob `821522a03cf2ca349a84040d30e1f7c644fcc9d3`) as a read-only SELECT against QA PostgreSQL 17.12 and wrapped the result to return only validity and array counts. The snapshot returned valid JSON.
- Inventory counts: 87 relations in `public`/`private`, 910 columns, 335 indexes, 231 RLS policies, 173 routines, 58 triggers, 2 custom types, 7 enum labels, 321 constraints, 190 column ACL entries, 178 type ACL entries, 998 relation ACL entries, 183 function ACL entries, 6 schema ACL entries, 10 postgres default ACL entries, 1 publication and 6 event triggers. No catalog definitions or row data were returned by the wrapper.
- Sequence definitions and sequence ownership edges are both inventoried; current QA has zero application sequence definitions/ownership edges. Unsupported catalog feature preflight was separately checked by aggregate-only SELECTs; no unsupported inheritance, partitioning, domain/range/standalone types, custom collations/operators/opclasses, extended statistics or foreign tables were found. The 89 base-type catalog rows are generated arrays; zero non-array custom base types exist.
- This verifies the source-side PostgreSQL catalog SQL and QA metadata accessibility only. It does not run a target restore, compare two live databases, verify DDL execution, run pgTAP/RLS behavior, or validate application journeys. Restore remains NOT RUN / NOT VERIFIED.
- No QA/Production schema, row, role, ACL, extension, Auth or Storage state was changed.

**Status: SOURCE CATALOG QUERY VERIFIED READ-ONLY; RESTORE/BEHAVIORAL TESTS OPEN.**

---

## QA-RESTORE-EXTENSION-OWNER-PARITY-01 — 30 December 2026

**Priority: P2 — SOURCE HARDENING + QUALITY GATE / CODEQL / INVARIANTS VERIFIED; LIVE RESTORE NOT RUN. No database mutation.**

- **Finding:** extension parity compared name/version/schema but not the extension owner. The target could create a missing extension under the default `supabase_admin` connection even when QA's owner is `postgres`, causing a real ownership mismatch or a failed catalog parity result.
- **QA evidence:** read-only `pg_extension` inventory reports `pgtap` 1.3.3 and `fuzzystrmatch` 1.2 owned by `supabase_admin`; `pgcrypto` 1.3, `uuid-ossp` 1.1 and `pg_stat_statements` 1.11 owned by `postgres`; platform-managed `supabase_vault` 0.3.2 and system `plpgsql` are excluded from the application extension restore scope.
- **Correction:** extension snapshot rows now include the owner role. Missing app extensions are created only in `extensions` schema, at the exact version, under an explicit `SET ROLE` matching the source owner (`postgres` or `supabase_admin`) followed by `RESET ROLE`. Existing target extension version/schema/owner drift fails closed; unsupported owners are rejected.
- **Regression coverage:** tests verify the exact `SET ROLE`/CREATE/RESET sequence, extension owner comparison, and refusal on owner/version/schema drift. The updated exact `CATALOG_SNAPSHOT_SQL` was separately run against QA as read-only SELECT and returned valid JSON.
- **Safety:** `SET ROLE` statements exist only in the future ephemeral target-preparation command. No QA/Production role, extension owner, extension, ACL, schema or row was changed.

**Status: SOURCE CORRECTION CI VERIFIED; LIVE RESTORE NOT RUN / NOT VERIFIED.**

---

## LAUNCH-READINESS-AUDIT-2026-12-23 — 23 December 2026

**Priority: P1 — OPEN / PRE-LAUNCH RELEASE BLOCKERS CONFIRMED BY READ-ONLY SOURCE, GITHUB, SUPABASE AND VERCEL REVIEW. NO DATABASE OR DEPLOYMENT MUTATION.**

- **Production migration drift:** read-only Supabase migration inventory reports 104 applied migrations, latest `20261111110948`. The current Git tree contains 31 timestamped application migrations; **10 source migrations are not in the Production migration ledger**: `20261211113000`, `20261211114000`, `20261211115000`, `20261211120000`, `20261211121000`, `20261216120000`, `20261216121000`, `20261216122000`, `20261216123000`, and `20261222160000`. These include direct public-business read restrictions, chat/message write restrictions, order-request write validation, report bounds, promo idempotency, partner-invitation transitions, badge/standing reads and FK indexes. No migration was applied during this audit.
- **Production Supabase Advisor:** security/performance/health checks completed. Warnings include 5 anon-executable and 43 authenticated-executable SECURITY DEFINER functions, leaked-password protection disabled, and 114 multiple-permissive-policy findings. Informational findings include 8 RLS-enabled relations with no policies, 3 unindexed foreign keys and 65 unused indexes. Do not blanket-revoke functions, drop policies or delete unused indexes; inspect each object's intended purpose and callers. Leaked-password protection requires Supabase Pro or above; no plan was changed.
- **Data protection:** previous read-only review confirmed 50 QA/demo-prefixed published activities and associated QA/demo records already exist in Production. Preserve all of them. The source fix excluding QA/demo activities from direct public reads remains unapplied; treat this as a confirmed pre-launch exposure until the exact migration has been tested on recoverable QA and separately approved for Production.
- **Isolated QA:** project `eah-qa` is healthy on PostgreSQL 17.12 but has zero EAH application migrations and zero EAH relations in `public`/`private`. Its encrypted backup is integrity-verified, but restore is NOT VERIFIED and no provenance-backed clean-install baseline or pre-DDL artifact verifier exists. QA DDL/RLS/pgTAP must remain blocked.
- **Vercel:** team plan is Hobby; project SSO protection is enabled for all deployment URLs except future custom domains, and password protection is off. The latest main build failed closed in `preview-safety.ts` because Preview lacks a QA-only `SUPABASE_SERVICE_ROLE_KEY`. The Production service-role key exists only in Production; never copy it into Preview. The 38 environment-variable records include 10 Preview records, including third-party integration credentials whose values were not decrypted or compared; QA account/project provenance and necessity remain unverified. Project `live=false`; the latest deployment record is ERROR with no deployment target. No deployment was triggered.
- **Monitoring source foundation:** the app already contains an admin health center, server-authorized health checks, client error intake, a 30-second critical-error pulse while the admin view is open, and a daily scheduled admin health check that creates in-app admin notifications. Vercel Cron runs only on Production deployments; on Hobby the existing daily schedules are within the once-per-day limit, but execution is not verified while the latest build is failing and there is no current verified Production deployment. Cron delivery may be missed or duplicated; alert delivery is currently in-app only (push is disabled for these alerts). No monitoring service or user-facing dashboard change was enabled in this audit.
- **GitHub:** repository remains Public and main protection is not confirmed as enabled; the rulesets inventory returned empty. The GitHub integration could not verify the branch-protection endpoint. Added `.github/dependabot.yml` in commit `da7d67e9e89d40f802211efd34a601c55076c726` for grouped weekly npm and GitHub Actions update PRs (maximum five open PRs per ecosystem). This does not enable branch protection, private repository visibility or all repository security settings.
- **Vercel settings request:** an API update request for Git Fork Protection and protected source maps was sent. The available project readback omitted those fields, so their final state is **UNVERIFIED**; do not count them as enabled until the Vercel dashboard or an authoritative setting read confirms them.

**Launch estimate:** approximately **50%** as an operational checklist estimate, not an automated metric. Application source and CI are substantially built; live database alignment, QA recovery/baseline, secure hosting, real role journeys and production monitoring are not release-approved.

**Next safe sequence:** remote disposable PostgreSQL 17 restore (exact target/cost approved) → canonical schema baseline and verifier → correct QA default ACL under separate approval → validate the 10 source migration gaps on isolated QA → separate review/approval for each Production migration → confirm commercial hosting and private Preview isolation → authenticated admin/seller/buyer testing → launch decision.

**Status: OPEN — NO-GO.** No QA/Production SQL, schema, grant, extension, row, Auth, Storage or fixture write occurred; no secrets were decrypted; no hosting deployment, plan/billing, DNS or Production setting was changed.

---

## QA-BACKUP-WORKING-DIRECTORY-01 — 23 December 2026

**Priority: P2 — FIXED IN SOURCE; CORRECTED EXPORT AND LOCAL INTEGRITY VERIFICATION SUCCESSFUL. RESTORE REMAINS UNVERIFIED.**

- **Symptom:** manual QA backup run [51438735547](https://github.com/NExB7R/EAH/actions/runs/51438735547) failed while starting a shell process because its working directory `web/` did not exist yet.
- **Root cause:** job-level `defaults.run.working-directory: web` was inherited by steps that execute before checkout and by cleanup. The checkout had not created the repository directory at the time the first shell step started.
- **Correction:** source/tooling commit `3479348ae859ef4bae7e73b1324e316a5dc80e5e` removes the job-level working-directory default and sets `working-directory: web` only on the export step after checkout. It also explicitly supplies the backup root to the encryption step.
- **CI verification on the correction commit:** Quality Gate [51439484592](https://github.com/NExB7R/EAH/actions/runs/51439484592), CodeQL [51439484519](https://github.com/NExB7R/EAH/actions/runs/51439484519), Invariants [51439484660](https://github.com/NExB7R/EAH/actions/runs/51439484660), and Full Git History Secret Scan [51439484840](https://github.com/NExB7R/EAH/actions/runs/51439484840) all **SUCCESS**.
- **Successful rerun:** [51440302867](https://github.com/NExB7R/EAH/actions/runs/51440302867) completed export, encryption, upload and plaintext cleanup. Artifact [17707423188](https://github.com/NExB7R/EAH/actions/runs/51440302867/artifacts/17707423188) contains ciphertext and checksum only. The owner downloaded/decrypted it and verified the checksum, archive contents, QA ref, PostgreSQL major version and all three SQL-file hashes/byte counts.
- **Safety boundary:** first failed run did not reach the database. Successful run performed read-only export only. No DDL, DML, migration, grant, extension, seed/cleanup, restore or Production operation occurred. RLS/pgTAP remains SKIPPED / NOT RUN.
- **Remaining gate:** `restore_drill: NOT_VERIFIED`; workstation resource constraints mean no local PostgreSQL/Docker installation. A future drill requires an explicitly approved remote disposable PostgreSQL 17 target.

**Status: CLOSED — WORKFLOW FIXED; ENCRYPTED BACKUP AND LOCAL INTEGRITY VERIFIED. RESTORE AND SCHEMA BASELINE REMAIN OPEN GATES.**

---

## QA-BACKUP-WORKFLOW-CONTEXT-01 — 23 December 2026

**Priority: P2 — FIXED IN SOURCE; FIRST WORKFLOW-FILE VALIDATION FAILED, CORRECTED BEFORE ANY BACKUP RUN.**

- **Symptom:** the first QA backup workflow commit `29626448b3b2895176affd8d382454f7af2f6e3e` produced GitHub Actions workflow-file check `51394425747` with `failure` and no job payload. The manual backup workflow did not execute; no database connection was attempted and no backup was created.
- **Root cause:** `runner.temp` was referenced in `jobs.backup.env`. GitHub's context-availability matrix does not allow the `runner` context in `jobs.<job_id>.env`; it is available in `jobs.<job_id>.steps[*].env`. See [GitHub Actions contexts reference](https://docs.github.com/en/actions/reference/workflows-and-actions/contexts).
- **Correction:** commit `79d5dee6bc72c40bfa6dc6a253375545f225d550` moved `EAH_QA_BACKUP_ROOT` to the export and cleanup steps' `env` blocks. The workflow-file validation failure no longer appeared on the corrected commit.
- **Verification on corrected commit `79d5dee6`:** Quality Gate `51394623456` SUCCESS; CodeQL `51394623484` SUCCESS; Invariants `51394623379` SUCCESS; Full Git History Secret Scan `51394623258` SUCCESS. The workflow is manual-only and was not dispatched. The earlier source commit `29626448` also passed Quality Gate `51394428558` and Public UI Smoke `51394428608`.
- **Safety boundary:** this was a workflow-definition validation error, not a database/backup failure. No secrets, Environment settings, database objects/data, backups, restores, or hosting settings were changed. RLS/pgTAP remains SKIPPED / NOT RUN.

**Status: CLOSED — WORKFLOW CONTEXT CORRECTED; REAL QA BACKUP AND RESTORE DRILL STILL NOT VERIFIED.**

---

## QA-BOOTSTRAP-ATTESTATION-GUARD-01 — 23 December 2026

**Priority: P2 — OPEN / QA DDL SAFETY GATE IS HUMAN-ATTESTED, NOT ARTIFACT-VERIFIED. No database mutation performed.**

- **Evidence:** at main `39ab8687682efa9cc5cccc36f3e222dd30be0d6e`, `.github/workflows/quality.yml` allows the RLS/pgTAP job only on manual dispatch from `main`, with four Boolean confirmations and `EAH_RLS_TESTS_ENABLED=true`. `verify-qa-db-target.mjs` validates the exact allow-listed non-Production project ref; it does not validate that the target has the EAH schema or that a canonical baseline file exists.
- The `confirm_qa_schema_baseline` input is only a human checkbox. No tracked baseline artifact, SHA-256 manifest, provenance verifier or live-catalog baseline check is run before the database job's first DDL. The job creates the `pgtap` extension before attempting its curated **47-file** migration/patch sequence.
- **Target state:** read-only Supabase inspection confirms QA `eah-qa` (`qtuiklyvlboazwcgyvoz`) has zero EAH application relations in `public`/`private` and zero application migration records. Production has 86 application relations (85 public and one private); generated TypeScript types are not a schema dump and omit critical restore/security definitions such as triggers, policies, grants and indexes.
- **Source provenance:** the current Git tree contains 197 SQL files (112 historical `docs/migrations/`, 31 timestamped `web/supabase/migrations/`, 35 SQL tests and 19 ancillary files). The historical directory is not a linear migration chain; the 31 timestamped files and 47 curated patches are not an initial schema. Core Production objects cannot be recreated from the current ordered migrations alone.
- **Failure mode:** if all manual confirmations and the environment flag are set now, the database job can install pgTAP on the empty QA project and then attempt patches that assume existing EAH objects. The target-ref guard prevents a Production URL; it does not prevent a partial or misleading QA bootstrap attempt.
- **Required remediation:** do not dispatch the job. First obtain a provenance-backed schema-only baseline and QA-only encrypted backup; document and verify a restore drill; reconcile the full migration lineage; then add a fail-closed baseline manifest verifier (safe path, exact QA project ref, PostgreSQL major version, source provenance, SHA-256, fresh-install/catalog evidence and restore evidence) **before** the pgTAP installation step. Correct QA's broader `postgres` default ACL before creating application objects. Do not mark any evidence field verified until its corresponding check has actually passed.
- **Change/deployment boundary:** `netlify.toml` configures `web/` builds in the branch-deploy context, including the `main` branch preview. Its live privacy and environment scopes are still unverified. No source/workflow change was pushed and no deployment was triggered during this review, to avoid an unverified branch build.

**Backup execution update — 23 December:** the corrected QA-only encrypted-export workflow ran successfully as [51440302867](https://github.com/NExB7R/EAH/actions/runs/51440302867), uploading encrypted artifact [17707423188](https://github.com/NExB7R/EAH/actions/runs/51440302867/artifacts/17707423188). The owner verified the downloaded ciphertext checksum, decrypted archive, manifest identity/version and all three per-file hashes/byte counts. This resolves the missing-backup prerequisite only; restore remains NOT VERIFIED, the schema baseline and verifier are absent, and the QA DDL gate remains closed.

**Status: OPEN — MANUAL QA DDL MUST REMAIN DISABLED. No QA/Production SQL, schema, role, grant, extension, data, backup, restore, secret or hosting setting was changed.**

---


## ORDER-EXPIRY-CONCURRENT-STALE-BATCH-01 — 23 December 2026

**Priority: P2 — FIXED IN SOURCE; MOCKED REGRESSION TEST PASSED; LIVE DATABASE CONCURRENCY AND HISTORICAL DUPLICATE AUDIT REMAIN UNVERIFIED.**

- **Source evidence:** web/lib/data/orders-expire.ts at blob a51ad977870239949fd9534b4140769c4cb2b252. expireStaleOrders() first reads up to 100 candidate orders in sent/seen status, then runs a guarded UPDATE with the same status predicate but does not call .select('id') or otherwise obtain the rows actually transitioned.
- A successful HTTP response from that UPDATE does not establish that every originally selected row was updated. The function nevertheless continues with the original stale array: it performs a separate read-then-insert dedupe for order_reactions(action='expired'), recomputes missed-order counters/suspension and sends a merchant notification for those original candidates. Its return value is also stale.length rather than the number of rows actually changed.
- **Concurrency path:** global expiry runs on /admin/orders and a business-scoped expiry runs on /merchant/orders; /admin also launches global expiry without awaiting it. Two overlapping calls can select the same candidates; one can transition them while another's guarded UPDATE affects zero matching rows without a database error. Because the second call does not inspect returned IDs, it may still process stale candidates and duplicate audit/notification side effects. The reaction dedupe itself is a separate SELECT followed by INSERT, not an atomic claim.
- The historical order_reactions table definition in docs/migrations/2026-10-23-orders-v2-recovery.sql shows ordinary order/time indexes, not a unique (order_id, action) idempotency constraint. This is source evidence only; it does not establish the complete live Production catalog or prove that duplicate rows have occurred.
- **Notification sink check:** web/lib/notifications/server.ts at blob 141406d4670e11cba0e32bf92e8cba176ced9999 shows createNotification() always INSERTs a new notifications row (lines 80–86) and does not persist or check pushTag; pushTag is used only as the Web Push payload tag (lines 90–97). Therefore the stale-batch race can create duplicate in-app notification rows even when the browser coalesces push notifications with the same tag.
- **Required correction:** obtain IDs from the guarded UPDATE (for example, .select('id')), map only those rows back to their metadata, and run all subsequent counters/reactions/notifications only for the confirmed transitions. For durable once-only side effects, review an atomic transaction/outbox or database-side claim with explicit retry/error handling; do not treat a read-then-insert check as concurrency-safe.
- **Verification limits:** source inspection only. No dedicated orders-expire unit test was found; existing orders-auto-core tests cover separate pure helpers. No runtime concurrency test, QA database behavior test, Production query or row write was performed. Any DB-backed concurrency validation remains blocked until isolated QA recovery/baseline and approval are complete.

**Source correction and verification — 23 December 2026:** commit `4ca567bfc7735b12c8b5b3e35a5a53000b30d9d5` captures the guarded UPDATE's returned IDs with `.select('id')` and limits reactions, counters/suspension, notifications and the return count to confirmed transitions. The mocked lost-race regression was added by `5946186ba6b138b474c673b95ab2ec2c18861bc2`. Quality Gate [51374274638](https://github.com/NExB7R/EAH/actions/runs/51374274638) **SUCCESS** on `5946186`, so that regression test is included in a successful run. Public UI Smoke [51374274541](https://github.com/NExB7R/EAH/actions/runs/51374274541) also passed 24/24 public no-database checks. The separate read-then-insert reaction check is not atomic by itself, but a losing guarded update now exits before reaching it. **Remaining boundary:** no live database concurrency run and no historical duplicate row/notification query; QA remains empty. No Production/QA rows or schemas changed.

---

## HOST-VERCEL-PREVIEW-ENV-SCOPE-DRIFT-01 — 23 December 2026

**Priority: P1 — OPEN / PREVIEW CREDENTIAL PROVENANCE AND SCOPE REVIEW.**

- **Evidence:** a read-only Vercel environment metadata inventory (`decrypt=false`) confirms the core QA Preview settings `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `EAH_QA_ALLOWED_PROJECT_REF`. Preview additionally has records for `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_CLOUD_NAME`, `OPENROUTER_API_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `UPSTASH_REDIS_REST_URL`, `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`; `NEXT_PUBLIC_APP_VERSION` is scoped to Development/Preview/Production.
- The Cloudinary, OpenRouter, Upstash and Turnstile integration variable names also have Production-scoped records. No value was decrypted or compared, so there is **no evidence that the Preview values equal Production values**, and no confirmed credential leak. Their QA-specific provider/account/project provenance and actual need remain unverified.
- `SUPABASE_SERVICE_ROLE_KEY` is currently Production-scoped only and absent from Preview. This matches the fail-closed error on Preview deployment `dpl_J2NPHp7iXMPSMPNETHB7xFXnWSgk` at `assertVercelPreviewServiceRoleKeyIsConfigured`; do not solve it by copying the Production key.
- **Required action:** before any separately authorized Preview, the owner must verify each Preview integration value and provider/account/project in the secure Vercel UI, confirm it is QA-specific and necessary, and explicitly approve any removal/change. Add a distinct QA Service Role key only after backup/restore and schema-baseline gates. No environment values were decrypted, edited, copied or deleted in this review.

## DB-PUBLIC-DEFAULT-ACL-HARDENING-01 — 23 December 2026

**Priority: P1 — OPEN / PRE-LAUNCH LEAST-PRIVILEGE AND QA/PRODUCTION FUTURE-TABLE PARITY. A direct REST table-wipe exploit is not confirmed.**

- **Production existing objects (read-only):** all 85 public base tables are owned by `postgres` and have RLS enabled. `anon` has effective `MAINTAIN` on 75/85 tables and `authenticated` on 77/85. Both browser roles have `TRUNCATE` and `TRIGGER` on eight tables: `ad_slot_pricing`, `area_requests`, `audit_events`, `customer_order_stats`, `order_reactions`, `phone_search_log`, `standing_events`, and `user_2fa`.
- **Production future-table defaults:** the `postgres` default ACL for `public` grants `MAINTAIN`, `TRIGGER` and `TRUNCATE` to both browser roles, not table CRUD by default.
- **QA future-table defaults:** QA's `postgres` default ACL for `public` grants all eight table privileges (`SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER/MAINTAIN`) to both `anon` and `authenticated`. QA has no EAH application relations in `public` or `private` and no application migration records, so this is a future-object parity defect, not evidence of a current EAH table endpoint. Correct the wider QA default before creating the application schema.
- **Supabase-managed `supabase_admin` defaults:** both projects show the platform's internal all-table-privilege ACL for API roles. Supabase documents that `postgres` cannot change this internal-role default; it applies only to objects actually created/owned by `supabase_admin`. Read-only inspection found zero public relations and zero public functions owned by that role in either project. Do not attempt `ALTER DEFAULT PRIVILEGES FOR ROLE supabase_admin`; keep extensions/internal objects out of `public` and test that this role owns no public relations/functions.
- **QA extension differences:** QA lacks `pgtap` and `fuzzystrmatch`; `supabase_vault` is 0.3.2 on QA and 0.3.1 on Production. Inventory only; no extension changes were authorized or performed.
- **Exploitability boundary:** PostgreSQL RLS does not govern `TRUNCATE` or `REFERENCES`; standard PostgREST table routes do not expose `TRUNCATE`. The read-only scan found no relevant app-schema RPC body with `TRUNCATE` or dynamic SQL, but private-schema API exposure remains unverified. This is a confirmed least-privilege/default-ACL defect, not a proven public REST table-wipe exploit.
- **Source regression coverage:** the suite plans 111 assertions and checks effective existing browser grants, no `postgres` global/public default table privileges reaching browser roles or `PUBLIC`, and no public relations/functions owned by `supabase_admin`. Quality Gate [51386110962](https://github.com/NExB7R/EAH/actions/runs/51386110962), CodeQL [51386111017](https://github.com/NExB7R/EAH/actions/runs/51386111017), Invariants [51386110959](https://github.com/NExB7R/EAH/actions/runs/51386110959), Context Map [51386111048](https://github.com/NExB7R/EAH/actions/runs/51386111048), and Full Git History Secret Scan [51386111382](https://github.com/NExB7R/EAH/actions/runs/51386111382) all SUCCESS on `d1de9f8`. Database companion = NOT RUN; RLS/pgTAP = SKIPPED. Assertions have not been run against a database.
- **Required remediation:** recover QA and establish a reproducible application-schema baseline first. Before creating its schema, disable automatic exposure of newly created tables and set explicit least-privilege defaults for objects created by `postgres`; disabling automatic exposure removes API CRUD defaults but leaves elevated maintenance privileges, so reviewed `ALTER DEFAULT PRIVILEGES` revokes are still needed for browser roles. Add explicit table grants only in corresponding reviewed migrations. Preserve service-role and RLS behavior. No Production/QA grants, defaults, extensions, schema or rows were changed.
## DB-START-CHAT-PARENT-ELIGIBILITY-TOCTOU-01 — 23 December 2026

**Priority: P2 — OPEN / SOURCE-ONLY CONCURRENCY HARDENING GAP; NOT A LIVE-PRODUCTION REMEDIATION CLAIM.**

- **Scope:** reviewed staged migrations `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` and `20261216123000_make_start_chat_idempotent_under_concurrency.sql`. Their current `start_chat` body checks that the business is published and its slug is not a demo/QA prefix, then creates/reuses the chat and inserts the message. The eligibility read does not lock the parent `businesses` row.
- **Risk:** a concurrent transaction could unpublish the business or change its slug to a QA/demo prefix after the eligibility check but before the chat/message writes. The unique chat constraint and `ON CONFLICT` path solve duplicate first-contact creation; they do not serialize parent eligibility changes.
- **Remediation:** add a parent-row `SELECT ... FOR SHARE` (or equivalent explicit shared row lock) while validating publication and slug, then add catalog coverage and a real concurrency/behavior test on the complete isolated QA schema. Do not edit/apply database migrations against Production; the QA baseline and recovery gates still block execution.
- **Verification:** source inspection only on GitHub main `18fe3caf`; the migration sequence is unapplied, QA has zero application tables and zero migration records, and no database function was invoked. No data, permission, environment or hosting setting changed.

## 2026-12-22 clarification — Partner invitation state transitions

The precise live distinction is recorded above: accept already checks pending but lacks an atomic lock/conditional update; reject lacks both the pending check and row lock. The original summary wording that both omitted the pending-state check was too broad. The reviewed source migration hardens both paths. No database action was performed.

---

## PROD-REFERRAL-SUMMARY-VOLATILITY-01 — 22 December 2026

**Priority: P2 — AUTHENTICATED RPC FUNCTIONALITY DEFECT; CORRECTION EXISTS AS A HISTORICAL PATCH BUT IS NOT APPLIED IN PRODUCTION.**

- **Live definition:** Production `public.get_my_referral_summary()` is `SECURITY DEFINER`, executable by `authenticated` and not `anon`, but its `pg_proc.provolatile` is `s` (`STABLE`). The function body conditionally performs `UPDATE public.profiles SET referral_code = ...` when the current caller's code is NULL/empty.
- **Root cause:** a PostgreSQL `STABLE` function is not permitted to perform data-changing SQL. Calls that reach the lazy-code-generation branch can fail instead of creating the caller's referral code. This is a functional availability/integrity issue, not evidence of cross-user access or data disclosure.
- **Current observed scope:** an aggregate-only read of Production profiles returned 0 rows without a referral code and 1 row with a referral code at this check. No profile contents were read. Therefore no currently counted profile was observed to hit the lazy-generation branch; legacy/future rows without a code remain affected. A GitHub source search surfaced the migration/test but no active application caller, so current UI reachability was not confirmed.
- **Existing source correction:** `docs/migrations/2026-12-19-referral-summary-volatility.sql` changes the function to `VOLATILE` and fixes `search_path` to `pg_catalog, public, extensions`. `web/supabase/tests/security-definer-rpc-boundaries.test.sql` includes a catalog assertion for both properties and the persisted-code behavior. The patch is in the historical `docs/migrations/` path, is not one of the nine timestamped pending source migrations, is not listed in the current migration ledger sequence, and is absent from the live Production migration history (which ends at `20261211110948`).
- **Verification limits:** the source test is not a live pass; the isolated QA database still has no application schema and RLS/pgTAP is SKIPPED/NOT RUN. No function invocation, SQL mutation, migration, GRANT/REVOKE or profile update was performed.
- **Required path:** explicitly add this patch to the reviewed historical-patch dependency list; validate it against a complete isolated QA schema and the read-only catalog assertion; then prepare a separate Production diff/recovery plan and obtain exact owner approval before any application.

**Status: OPEN — SOURCE PATCH EXISTS; PRODUCTION FIX NOT APPLIED.**

---

## PROD-PRIVATE-SCHEMA-API-BOUNDARY-01 — 22 December 2026

**Priority: P2 — CONDITIONAL API EXPOSURE; DASHBOARD EXPOSED-SCHEMAS SETTING UNVERIFIED. READ-ONLY REVIEW; NO DATABASE CHANGE.**

- **Scope and direct evidence:** Production PostgreSQL catalog inspection confirmed USAGE on schema private for anon and authenticated (neither has CREATE). pg_db_role_setting contains no pgrst.* entries, but that does not expose or prove the live Supabase Dashboard setting under API → Exposed schemas.
- **Granted private routines:** anon has EXECUTE on private.is_public_non_qa_business(uuid). authenticated has EXECUTE on private.admin_set_business_permission(...), private.authorize(...), private.has_business_permission(...), private.has_role(...) and private.is_admin(...). The inspected definitions are SECURITY DEFINER.
- **Private table boundary:** `private.phone_search_hmac_keys` is the one current private base table with RLS disabled, but catalog inspection shows no SELECT/INSERT/UPDATE/DELETE privileges for `anon` or `authenticated` and no row policies. This is not evidence of current browser access; retain the check as part of confirming that `private` is absent from Exposed schemas.
- **Function-level review:** private.admin_set_business_permission checks private.is_admin(auth.uid()) before changing permissions. The boolean helper functions accept explicit user IDs (or an optional user ID defaulting to auth.uid()) and return role/permission checks; if private were API-exposed, those grants could allow authenticated UUID-based role/permission probing. The anonymous is_public_non_qa_business helper returns only a public/non-QA publication predicate. This is a conditional API surface, not evidence that the schema is currently exposed, that a request succeeded, or that privilege escalation occurred.
- **Configuration boundary:** Supabase documents that public is exposed by default and custom schemas must be explicitly added in Dashboard API → Exposed schemas; see https://supabase.com/docs/guides/api/using-custom-schemas. The connected project tools cannot inspect that dashboard setting. Therefore private API reachability remains UNVERIFIED.
- **Required action:** check the Production Dashboard's Exposed schemas and ensure private is absent unless intentionally required and separately reviewed. Do not blindly revoke schema USAGE or helper EXECUTE, since internal RLS policies/functions rely on these definitions. Any privilege changes require dependency review, an isolated QA schema, and a separately approved migration.
- **Verification limits:** no Data API request was made against a private routine; no Production/QA SQL mutation, GRANT/REVOKE, Auth/Storage change, provider setting or deployment was performed.

**Status: OPEN — CONDITIONAL; OWNER DASHBOARD CHECK REQUIRED.**

---

## UI-ADMIN-MOBILE-NAV-USER-ICON-01 — 22 December 2026

**Priority: P2 — SOURCE CORRECTION AND QUALITY GATE VERIFIED; AUTHENTICATED ADMIN VISUAL FLOW NOT TESTED.**

- **Symptom:** the mobile admin navigation introduced a shortcut to `/admin/users` using `UserIcon`, but the symbol was not imported. Quality Gate on parent UI commit `0e140586ccf7fa4c3ed027d177dbd948ee984c83` failed at TypeScript with `TS2304: Cannot find name 'UserIcon'`.
- **Root cause:** the new shortcut referenced an existing icon export without adding it to the import list in `web/components/mobile-app-navigation.tsx`.
- **Correction:** commit `d1cb953a71eaf1e35ce326f1ceb68034005a221e` imports the existing `UserIcon` from `./icons`. No icon component or asset was duplicated.
- **Related responsive refinements:** `2cc0b9ede0ba9d730ac3e500373cf5314b0605cd` places the admin business wizard action controls in normal flow on mobile; `977d2ddd9937bc6db33a1643ab7a20d03e1a990c` surfaces admin quick-control groups across mobile widths; `b06fa33346e6efed251e3950431af6f221a0f2f7` normalizes admin form touch targets and avoids iOS input zoom.
- **Verification on latest source `b06fa33346e6efed251e3950431af6f221a0f2f7`:** Quality Gate [50959215341](https://github.com/NExB7R/EAH/actions/runs/50959215341) completed **SUCCESS** (149/149 test files, 871/871 unit tests; TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack, QA/static SQL guards, production npm audit 0 vulnerabilities, Knip and jscpd). CodeQL [50959215394](https://github.com/NExB7R/EAH/actions/runs/50959215394), Invariants [50959215295](https://github.com/NExB7R/EAH/actions/runs/50959215295), Context Map [50959215285](https://github.com/NExB7R/EAH/actions/runs/50959215285), and Full Git History Secret Scan [50959215455](https://github.com/NExB7R/EAH/actions/runs/50959215455) completed **SUCCESS**. Public UI Smoke [50959215250](https://github.com/NExB7R/EAH/actions/runs/50959215250) completed **SUCCESS — 24/24**. This confirms the source correction and no-database public shell/responsive checks. It does **not** establish authenticated admin-role rendering or full admin interaction; those remain unverified because the smoke suite has no Supabase login and no synthetic account was created. The full dependency-tree audit retains two informational high-severity findings; the production-only audit is clean.
- **Database boundary:** RLS/pgTAP is SKIPPED and the database job is NOT RUN because QA lacks the EAH application schema. No synthetic data or database writes were made.
- **Status:** VERIFIED — SOURCE/CI; AUTHENTICATED ADMIN VISUAL QA OPEN.

---

## PROD-ACTIVE-RLS-RPC-DRIFT-01 — 22 December 2026

**Priority: P1 — CONFIRMED LIVE POLICY/PRIVILEGE GAPS; SOURCE FIXES STAGED, NOT APPLIED. NO DATABASE WRITE.**

- **Target and evidence:** primary Supabase project `EAH`, PostgreSQL 17.6.1.166, ACTIVE_HEALTHY. A read-only catalog query returned the current policy definitions, table/column privileges, live SECURITY DEFINER bodies and row counts. Production migration history currently ends at `20261211110948`; the later boundary fixes described below are present in Git but not recorded as applied.
- **Direct business-row exposure:** `businesses_public_select` still targets `anon, authenticated` with only `is_published = true`; it does not exclude `demo-*`, `qa-test-*` or `eah-qa-test-*`. Both browser roles have selected-column SELECT grants (not table-wide SELECT); the current broad permissive policy combines with those grants to expose **50 published QA/demo-prefixed businesses** to direct column reads. The scoped `search_businesses` RPC is not a substitute for direct-table RLS. Source fix `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql` narrows the direct-read policy to `anon` and excludes all three prefixes while retaining owner/admin policies. It remains unapplied to Production.
- **Direct chat/message writes:** `authenticated` currently has SELECT/INSERT/UPDATE privileges on `public.chats` and `public.messages`. Permissive policies `chats_customer_insert`, `chats_participants_update`, `messages_chat_insert` and `messages_chat_update` allow participant writes outside the validated `start_chat` workflow; the restrictive registered-account checks do not enforce public/non-QA parent visibility. Current table counts were **0 chats / 0 messages** at the check, so this is a reachable write path, not evidence of prior abuse. Source migration `20261216122000_make_chat_writes_rpc_only.sql` revokes browser-role INSERT/UPDATE; it is not applied.
- **Child branch/location visibility:** `business_branches.branches_public_read` and `business_locations.bl_read_public` still check publication without the shared non-QA parent helper. `anon` has column-level SELECT grants on both tables (no table-wide SELECT), but both tables currently contain **0 rows** and a previous direct anonymous branch query failed closed at the parent-table permission boundary; no actual child-row disclosure is confirmed. Migration `20261211121000_scope_branch_and_location_reads_to_public_businesses.sql` is staged but not applied. Its behavioural test inserts fixture rows and is excluded as DO NOT EXECUTE under the no-synthetic-data rule.
- **RLS policy-overlap interpretation:** a 22 December read-only pair comparison found **zero exact duplicate permissive policies** when table, roles, command, `qual` and `with_check` were all identical. The Advisor's 114 overlap warnings are therefore not 114 duplicate definitions; inspect each policy pair according to its admin/owner/self/public responsibility, and do not batch-drop policies.
- **Live SECURITY DEFINER definitions are behind the reviewed source:**
  - `start_chat` checks publication but not QA/demo slug prefixes and uses SELECT-then-INSERT. Source `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` adds the non-QA guard; `20261216123000_make_start_chat_idempotent_under_concurrency.sql` adds concurrency-safe reuse.
  - `request_promo_post` checks registration and ownership but does not require a published non-QA parent. `docs/migrations/2026-12-02-public-search-definer-hardening.sql` contains the stricter parent check.
  - `reply_to_review` does not require an approved review, prevent an existing reply, or exclude QA/demo parents. The reviewed public-search hardening migration contains the single-reply/approved/non-QA contract.
  - `review_promo_post` updates by ID without `status = 'pending'`; replayed approval can repeatedly extend active subscriptions by 15 days. `20261216120000_make_promo_post_review_transition_idempotent.sql` makes the pending transition single-use.
  - `accept_partner_invitation` checks that the invite is `pending` but reads without `FOR UPDATE` and updates by ID without an atomic `status = 'pending'` condition, leaving an accept/reject race. `reject_partner_invitation` verifies the caller is the invitee but does not check `pending` or lock the row, so an already accepted invitation can be changed to rejected by that same invitee. `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` adds row locks and pending-only conditional transitions to both.
- **Current empty tables:** `chats`, `messages`, `promo_posts` and `business_reviews` each had 0 rows. This narrows evidence to policy/function reachability; it does not eliminate the risk once real activity begins.
- **Verification boundary:** the CI source catalog and pgTAP files contain relevant assertions, and the Quality Gate's SQL scanner checks read-only test source. RLS/pgTAP remains SKIPPED/NOT RUN because QA has no application schema. Source tests are not a live database pass.
- **Required path:** verify QA backup/restore and a canonical clean baseline; apply the ordered reviewed set to isolated QA only; execute the no-fixture catalog and functional RLS suites; review Production migration diff and recovery plan; then seek separate explicit approval for any Production migration. Do not run this SQL against Production or treat a source migration as live remediation.
- **Safety:** no SQL, DDL, DML, GRANT/REVOKE, migration, fixture, Auth/Storage change, backup/restore, deployment, secret, provider setting or billing change was performed during this review.


### Source-order and caller review addendum — 22 December 2026

- Compared all 30 current timestamped source migration version IDs with the read-only Production ledger: 21 are present and nine are absent. The separate prerequisite helper migration `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` is already recorded as applied. The relevant Quality workflow segment places that helper before the branch/location policy fix and places the concurrency-safe `start_chat` replacement after the earlier QA/partner guard.
- Reviewed the related source callers in public discovery/detail, seller ownership, admin business operations, reviews, activities, tracking and contact endpoints, sitemap and AI discovery. The reviewed public reads use server-side data access; owner checks are scoped by the caller's own `owner_profile_id`; reviewed review/activity/tracking paths reject QA/demo slugs. This focused source review found no clear normal public-page dependency on the broad authenticated public-parent policy, but it is not an exhaustive repository proof or runtime authorization test.
- The catalog suite can inspect the intended parent policy, grants, private helper use, branch/location policies, RPC bodies, chat write grants and index metadata without inserting application rows. The direct business and branch/location behavioural RLS tests create synthetic rows and remain **DO NOT EXECUTE**. Do not run them, even if they roll back.
- The workflow's ten-item security migration segment has a documented dependency order, but its 46-file curated migration sequence still assumes an existing EAH schema. It is not a clean-install baseline. The separate historical `docs/migrations/2026-12-02-public-search-definer-hardening.sql` remains outside the nine-file delta and requires separate lineage review.
- **Status unchanged:** confirmed Production P1/P2 findings remain open; all nine fixes are source-only. QA has no application schema, private backup/restore or canonical bootstrap; RLS/pgTAP remains SKIPPED/NOT RUN. No SQL, data, grants, indexes, Auth/Storage objects or provider settings were changed.

---

## PROD-SERVER-ONLY-READ-GRANTS-AND-INDEXES-01 — 22 December 2026

**Priority: P2 — LIVE SERVER READS BLOCKED BY MISSING SELECT GRANTS; ADDITIVE INDEXES ABSENT; SOURCE FIXES STAGED, NOT APPLIED.**

- **Target and evidence:** primary Supabase project EAH, PostgreSQL 17.6.1.166. Read-only privilege checks confirmed that both `public.badge_catalog` and `public.standing_events` have RLS enabled, zero policies, and **no SELECT privilege for anon, authenticated, or service_role**. The application badge reader uses a caller-scoped server/service client after authenticating the caller and checking whether the requested badge target is self/admin. The admin standing-history reader uses `createAdminServiceClient()` after its admin-gated path. Both reads therefore fail at the current database ACL boundary; browser roles remain unable to read the tables directly.
- **Source correction:** `web/supabase/migrations/20261211113000_grant_server_reads_for_badges_and_standing_events.sql` grants SELECT only to `service_role`, explicitly rejects browser SELECT privileges and rejects service-role INSERT/UPDATE/DELETE. `web/supabase/tests/server-only-table-read-grants.test.sql` contains 14 read-only catalog assertions. The migration is not present in Production's applied ledger.
- **Missing indexes:** live catalog inspection found none of `idx_business_subscriptions_approved_by`, `idx_standing_events_admin_id` or `idx_standing_events_user_id`. Additive source migration `20261211114000_index_reviewed_foreign_key_columns.sql` and the 3-assertion `foreign-key-indexes.test.sql` cover them. No existing index was removed or rewritten.
- **Impact classification:** this is an availability/functionality defect for server-only reads, not a public data exposure. The missing foreign-key indexes are a performance concern, not a standalone authorization bypass.
- **Verification boundary:** the source SQL and tests are staged only. The test files are catalog/read-only but have not run against an EAH application schema on isolated QA; RLS/pgTAP remains SKIPPED/NOT RUN.
- **Required path:** reconcile the complete migration baseline, establish a backed-up isolated QA schema, apply and verify the two changes there, then prepare a separate owner-approved Production change plan. No direct SQL/GRANT/CREATE INDEX action is authorized by this finding.
- **Safety:** no grants, indexes, rows, migrations, Auth/Storage objects, secrets or provider settings were changed.

---

## OPS-SESSION-STATE-PARSER-01 — 22 December 2026

**Priority: P2 — SOURCE FIX APPLIED; INVARIANTS VERIFIED.**

- **Symptom:** after the owner fast-forwarded local `main` to `41e29fb5`, `node scripts/session-start.mjs --check` reported `Session state freshness: UNAVAILABLE` although `docs/SESSION_STATE.md` contains the application checkpoint.
- **Root cause:** the parser matched only `Latest application/UI code:`, while the canonical snapshot uses `Latest application/UI source checkpoint:`. The parser's diagnostic was correct for its unmatched pattern but did not support the current canonical heading.
- **Correction:** `scripts/session-start.mjs` accepts both the current `source checkpoint` label and the legacy `code` label. The fixture in `scripts/session-start.test.mjs` now uses the exact canonical heading and includes a backward-compatibility test for the old heading.
- **First verification:** Invariants [50939859363](https://github.com/NExB7R/EAH/actions/runs/50939859363) passed on `53b5e25291774451cea01577befd47ce2cab7af1`; Quality Gate [50939859187](https://github.com/NExB7R/EAH/actions/runs/50939859187), CodeQL [50939859131](https://github.com/NExB7R/EAH/actions/runs/50939859131), Context Map [50939859099](https://github.com/NExB7R/EAH/actions/runs/50939859099) and Full Git History Secret Scan [50939859206](https://github.com/NExB7R/EAH/actions/runs/50939859206) all subsequently completed SUCCESS.
- **Follow-up clarification:** after the owner fast-forwarded to `63e14b5`, the tool correctly reported STALE because `126f07e` was a UI-runtime checkpoint while the latest source commit in its comparison scope was `d2272f6` (the RLS scanner/catalog-test tooling). This was not another parser failure. The canonical snapshot now records separate `Latest source/tooling checkpoint` and `Latest application/UI runtime checkpoint` fields. The bootstrap accepts the new label plus both previous labels; regression fixtures cover all three.
- **Latest verification:** parser commit `9ef5a78284266ea675fff6b2da84ee146601bfe3` passed Quality Gate [50954181540](https://github.com/NExB7R/EAH/actions/runs/50954181540), CodeQL [50954181517](https://github.com/NExB7R/EAH/actions/runs/50954181517), Context Map [50954181431](https://github.com/NExB7R/EAH/actions/runs/50954181431) and Invariants [50954181471](https://github.com/NExB7R/EAH/actions/runs/50954181471). The first history-scan run [50954181556](https://github.com/NExB7R/EAH/actions/runs/50954181556) was cancelled when the next commit superseded it; the complete history scan then passed on test commit [50954189506](https://github.com/NExB7R/EAH/actions/runs/50954189506) and documentation head [50954275497](https://github.com/NExB7R/EAH/actions/runs/50954275497).
- **Test commit:** `159d59ea5429c1912405dd82bfc1fc1e94590809` passed Quality Gate [50954189632](https://github.com/NExB7R/EAH/actions/runs/50954189632) (149 test files / 871 unit tests; typecheck, lint, changed-file Prettier, Stylelint, Webpack, QA/static SQL guards, production-only npm audit, Knip and jscpd), CodeQL [50954189522](https://github.com/NExB7R/EAH/actions/runs/50954189522), Invariants [50954189529](https://github.com/NExB7R/EAH/actions/runs/50954189529), Context Map [50954189490](https://github.com/NExB7R/EAH/actions/runs/50954189490) and Full Git History Secret Scan [50954189506](https://github.com/NExB7R/EAH/actions/runs/50954189506). The database security job explicitly reported **NOT RUN**, and RLS/pgTAP was skipped; no DB validation is implied.
- **Prevention:** keep a regression fixture tied to the exact label in `docs/SESSION_STATE.md`; when that heading changes, update parser and test together. The bootstrap remains offline, read-only and non-blocking.
- The owner's last confirmed local HEAD is `41e29fb5d46ac7feec9a1cd84df1e549e188fecb`; the two commits containing this fix are pending local fast-forward.

---

## PROD-SUPABASE-ADVISOR-WARNINGS-01 — 22 December 2026

**Priority: P1 — OPEN; READ-ONLY REVIEW / NO DATABASE CHANGE.**

- **Target:** primary Supabase project `EAH` (PostgreSQL 17.6.1.166), status `ACTIVE_HEALTHY`.
- **Fresh advisor result:** all check categories reported complete; the Critical-severity query returned **0 findings**. Warning-level results include 5 anon-executable `SECURITY DEFINER` functions, 43 authenticated-executable `SECURITY DEFINER` functions, 114 multiple-permissive-policy combinations, and disabled leaked-password protection.
- **Interpretation:** advisor findings are risk indicators, not proof that every function is exploitable. Some public search/follower RPCs and admin wrappers are intentional; the 114 policy overlaps need table/action-by-table/action review because permissive policies combine by OR, and may be intentional. Do not blanket-revoke EXECUTE or drop policies.
- **Prior evidence:** the 5 anon-executable functions were previously inspected as bounded public discovery or admin-boolean helpers; the 43 authenticated functions have not all received a complete body/caller audit. Existing source migrations address selected gaps, but have not been applied to Production.
- **Next safe work:** continue a per-function inventory from source and callers, prioritize functions accepting explicit user/business IDs and state-changing operations, correlate each with exact grants and tests, and prepare reviewed SQL only after an isolated QA schema/baseline and recovery plan exist. Evaluate enabling leaked-password protection as a separate owner-approved Auth setting.
- **Limits:** the QA project is active but has zero application tables in `public/private`, zero migrations and no Auth identities; its clean advisor result is not evidence that EAH application security has passed.
- **Safety:** no Production SQL, DDL, DML, GRANT/REVOKE, function change, policy change, Auth setting, migration, backup, deploy, secret or billing change was performed.

---

## FEATURE-SEASONAL-ADMIN-HOME-INTEGRATION-01 — 21 December 2026

**Priority: P1 — OPEN; protected home-page change requires owner approval.**

- **Symptom:** the new admin seasonal-edition control and its seven preview links look complete, but the selection and most preview actions do not reach the public homepage's resolver.
- **Evidence:** `web/app/admin/settings/settings-form.tsx` emits `/?season=<edition-id>`; `web/app/page.tsx` accepts `campaignPreview`. The page only fetches a verified session for `ramadan-2027` and `eid-fitr-2027`, while the resolver supports seven edition IDs. Separately, page mode is still read from `EAH_SEASONAL_EDITION` and ignores the persisted `app_settings.seasonal_edition_mode`.
- **Impact:** the saved admin mode does not control the public campaign; the seven preview links are not all functional. This is a real integration gap, not a styling issue.
- **Required fix after specific owner approval:** update protected `web/app/page.tsx` to use a narrow server-only typed mode accessor with safe fallback/cache invalidation, normalize/validate all seven `campaignPreview` IDs before fetching a server-verified session, preserve the `super_admin` check and environment override policy, and correct the admin links to use the canonical parameter. Keep seasonal preview fully separate from `qaPreview=1`.
- **Verification:** add tests for all seven IDs, invalid IDs, non-admin and null roles, environment override precedence, cache refresh after save, and safe fallback. Re-run Quality Gate and Public UI Smoke on the exact resulting SHA.
- **Safety:** the protected home page was read-only reviewed but not edited. No database, Auth, Storage or deployment operation was performed.

---

## OPS-SESSION-CONTEXT-FRESHNESS-01 — 21 December 2026

**Priority: P2 — SOURCE FIX IMPLEMENTED; REGRESSION TESTED IN INVARIANTS.**

- **Symptom:** even with a canonical `docs/SESSION_STATE.md`, a later agent could read it without knowing that newer application code had landed after the documented checkpoint.
- **Root cause:** the read-only session bootstrap reported local HEAD and upstream divergence but did not compare the recorded application-code checkpoint with the latest local application/source commit.
- **Correction:** `scripts/session-start.mjs` now reads only the canonical session snapshot and local Git history. It prints CURRENT, STALE, CHECK REQUIRED or UNAVAILABLE. Staleness is a non-blocking warning; it does not fetch, modify refs, stage files, access provider APIs, read environment files or fail `--check`. The count excludes documentation-only commits and the bootstrap implementation/test files themselves.
- **Regression evidence:** Invariants [50820278956](https://github.com/NExB7R/EAH/actions/runs/50820278956) completed SUCCESS on `9030d872897149fa30206d2676860794ef20ceb2`, including the two new native Node tests for current and stale checkpoints. The first CI iterations caught two test/implementation details and were corrected: Markdown bold delimiters after the checkpoint heading, and counting intervening docs-only commits as source changes.
- **Prevention:** every session starts with `node scripts/session-start.mjs`, reads AGENTS.md and then SESSION_STATE.md, and must reconcile/refresh the canonical snapshot before relying on release claims when the tool reports STALE or CHECK REQUIRED.
- This work does not establish QA database recovery, RLS/pgTAP, or launch readiness.

---

## OPS-SESSION-CONTEXT-DRIFT-01 — 21 December 2026

**Priority: P2 — VERIFIED FIXED IN SOURCE AND CI (21 December 2026).**

- **Symptom:** new coding sessions repeatedly rediscovered the same project state and sometimes treated older SHA/status snapshots as current.
- **Evidence:** operational facts were duplicated across NEW_SESSION_BRIEF.md, the top of HANDOFF.md, PROGRESS.md, AI_HANDOFF.md, AI_ONBOARDING.md, NEXT_SESSION.md and long session logs. Several current-looking sections referenced earlier heads and different CI run IDs. SESSION_STATE.md did not previously exist as the single operational source.
- **Root cause:** there was no mandatory, low-cost session bootstrap that reported the actual local branch/HEAD/working-tree state, and no explicit precedence rule separating current state from historical evidence.
- **Correction:** introduced a read-only scripts/session-start.mjs, five native Node regression tests, a mandatory bootstrap skill and one docs/SESSION_STATE.md. Converted NEW_SESSION_BRIEF.md to a pointer; marked HANDOFF.md/PROGRESS.md/SESSION_LOG.md as archives; aligned AGENTS.md, AI_PLAYBOOK.md, BRAIN.md, AI_HANDOFF.md, AI_ONBOARDING.md, NEXT_SESSION.md, WORKFLOW_CONSTRAINED.md, DEVELOPER_HANDBOOK.md, PROJECT_CONTINUITY.md, OWNER_WORKING_GUIDE.md, MASTER_BRIEF.md and DEVELOPMENT_GUIDE.md.
- **Safety:** the bootstrap must not fetch/pull, switch branches, stage/commit, read environment files, print secrets, contact GitHub/Supabase/Vercel or mutate project state. It reports only local Git metadata; synchronization remains a deliberate separately reviewed action.
- **Verification:** all five bootstrap tests passed in Invariants on afd1584 (run 50811260576) and again on UI checkpoint ac60ad7 (run 50813694030). Quality Gate (50813694028), CodeQL (50813694280), Context Map (50813694100), Full Git History Secret Scan (50813694072) and Public UI Smoke (50813694085, 24/24) also passed on ac60ad7.
- **Prevention:** every future material status change updates SESSION_STATE.md and its supporting chronological record; old snapshots are explicitly superseded, never silently reused.

---

## LEGACY-SQL-ROLLBACK-AND-LAUNCH-CHECK-01 — 21 December 2026

**Priority: P1 — RESOLVED IN WORKING TREE; SQL FILES RETIRED FAIL-CLOSED.**

- Two historical launch-verification SQL files queried synthetic test Auth accounts, demo activities, delivered orders and reviews; one historical profile migration also normalized data and inserted a role for a fixed test-account UUID. Those assumptions conflict with the owner's no-synthetic-data policy and are not a valid current launch gate.
- Five old rollback files would re-enable weaker access: public activity reads, older ads INSERT policy, broad anon/authenticated business SELECT, NULL customer order identity, and authenticated-wide profile SELECT.
- None of the 20 retired SQL files was executed: 19 ancillary QA/rollback/seed files plus the historical docs/migrations/2026-09-25-normalize-profiles.sql one-off. Each is now an exception-only stub with an explicit RETIRED / DO NOT EXECUTE banner and a syntactically complete END;. Historical original content remains in Git history and is not an approved recovery command.
- Regression coverage in `web/scripts/seed-qa-accounts.disabled.test.mjs` (run by `qa:test`) verifies eight targeted paths contain `RAISE EXCEPTION`, including the historical one-off migration and no executable DDL, DML, GRANT or REVOKE statements. The first CI attempt (`50802177831`) correctly caught a test-scanner false positive because the forbidden word `grant` appeared in the exception message; the scanner now strips SQL comments and single-quoted string literals before checking executable text.
- Final verification after the END; syntax correction: Quality Gate [50808005297](https://github.com/NExB7R/EAH/actions/runs/50808005297) **SUCCESS**; QA safety 61/61, DB target guard 8/8, SQL scanner 11/11 and 147 files / 859 unit tests passed. CodeQL [50808005254](https://github.com/NExB7R/EAH/actions/runs/50808005254), Invariants [50808005352](https://github.com/NExB7R/EAH/actions/runs/50808005352), Context Map [50808005234](https://github.com/NExB7R/EAH/actions/runs/50808005234) and full-history Gitleaks [50808005347](https://github.com/NExB7R/EAH/actions/runs/50808005347) also succeeded (4,991 commits / 14.06 MB; no leaks).
- **Prevention:** do not restore these statements or run them from Git history. Any required rollback needs a new forward-safe recovery plan, exact target review and owner approval; never roll back to weaker security policies.
- No database operations or data changes occurred.

---

## PRIVATE-SCHEMA-API-EXPOSURE-REVIEW-01 — 22 December 2026

**Priority: P2 — CONDITIONAL CONFIGURATION CHECK / NOT A CONFIRMED API EXPOSURE.**

- Read-only Production catalog inspection confirms `private` has schema USAGE for both `anon` and `authenticated`.
- The current `authenticated` role has EXECUTE on five SECURITY DEFINER helpers in `private`: `admin_set_business_permission(uuid,uuid,text,boolean)`, `authorize(text,uuid)`, `has_business_permission(uuid,text,uuid)`, `has_role(uuid,app_role)` and `is_admin(uuid)`. The anonymous role has EXECUTE only on `private.is_public_non_qa_business(uuid)` among the inspected set.
- Four of those helpers accept explicit identity/business UUIDs and return permission/role results; `private.admin_set_business_permission` checks `private.is_admin(auth.uid())` before writing. Existing server callers are guarded, and RLS requires the internal helper grants. If `private` is exposed through PostgREST, the boolean permission helpers may become directly callable with caller-supplied UUIDs.
- The available Postgres read-only view does **not** expose the Supabase API → Exposed schemas configuration. `current_setting('pgrst.db_schemas', true)` returned NULL and no database/role override was found in `pg_db_role_setting`; neither result proves which schemas are enabled in the hosted API.
- Supabase documents that only `public` is exposed by default; custom schemas must be explicitly added. Before launch, verify that `private` is absent from Production Exposed schemas. If it is exposed, keep launch blocked until direct execution of identity-parameter helpers is constrained without breaking RLS usage.
- Reference: https://supabase.com/docs/guides/api/using-custom-schemas
- No grant, schema, API setting, database row or deployment was changed.
- **Further body review — 22 December:** the public `admin_review_business_change_request` wrapper delegates to `private.apply_business_change_request`, whose body explicitly requires `private.is_admin(auth.uid())`, row-locks the request, and rejects non-pending states. The public `submit_business_change_request` wrapper delegates to `private.submit_business_change_request`, which requires an authenticated UID and `business.edit` permission. `private.admin_set_business_owner` also checks the calling user's admin status, and direct authenticated EXECUTE is false for that helper; `private.apply_business_change_request` and `private.submit_business_change_request` likewise have no direct authenticated EXECUTE grant. These reviewed paths did not demonstrate a privilege-escalation bypass. The conditional concern remains the identity/permission boolean oracle if `private` is added to the hosted API Exposed schemas list.


---

## GITLEAKS-GIT-SHA-FALSE-POSITIVE-01 — 21 December 2026

**Priority: P2 — RESOLVED WITH EXACT-FINGERPRINT ALLOWLIST AND REGRESSION TEST.**

- Full-history Gitleaks run `50797954499` reported three `generic-api-key` detections in Markdown hand-off files. Inspection confirmed the matches were Git commit object identifiers, not passwords, API keys or credentials.
- Added only three exact commit/file/rule/line fingerprints to `.gitleaksignore`; no detector-wide allowlist, regex, wildcard or rule suppression was added. The existing test now asserts the exact seven-entry allowlist (four historical 2FA fixture fingerprints plus these three documentation false positives) and rejects wildcards.
- Initial corrective Full Git History Secret Scan `50798374655` completed SUCCESS: 4,948 commits / 13.96 MB scanned; no leaks found. A later full-history scan after the hand-off and RPC review documentation commits, `50799350305`, also completed SUCCESS: 4,957 commits / 13.96 MB; no leaks found.
- Quality Gate `50798368419` completed SUCCESS: 147 test files / 859 tests, with changed-file formatting, TypeScript, ESLint, Stylelint, webpack build, dependency audit, Knip and jscpd passing. CodeQL `50798368360`, Invariants `50798368468`, and Context Map `50798368530` also succeeded.
- Database security job remains SKIPPED / NOT RUN; the successful source checks do not validate live RLS/pgTAP.
- No credential was exposed or rotated as part of this false-positive fix. The QA DB password reset remains a separate credential-management dependency for any future manually approved database workflow.

---

## PR-72-BASE-DIVERGED-01 — 21 December 2026

**Priority: P1 — MERGE BLOCKED UNTIL BRANCH RECONCILIATION AND REVALIDATION.**

- The initial static review compared Draft PR #72 head `fb7a97ebe8ecb241a91c27f15d6d54dbeef3b14b` with main and found 144 commits ahead / 39 behind. The latest 21 December recheck against main `f0a02972cc42a90d4feb56e9ef52bb170ec378cb` shows it has drifted further: **144 commits ahead / 176 behind**, merge base unchanged at `a38d9a729ce87110459d5837b90af3f8a46ed893`.
- Quality Gate, CodeQL and Invariants passed on the older PR head, but that evidence does not validate a combined result after syncing current main.
- **Prevention:** keep PR Draft/unmerged; reconcile branch with current main deliberately, inspect the full changed-file diff, and rerun Quality Gate/CodeQL/Invariants on the exact new head. Do not force-push or merge as a shortcut.
- Database RLS/pgTAP still SKIPPED / NOT RUN. No DDL, migration or merge approval is implied.
- **New integration blocker on current main:** `web/app/reviews/actions.ts` still writes submissions and merchant replies via the session Supabase client; `web/app/admin/moderation/actions.ts` still writes approve/reject/delete via `ctx.supabase`. PR migration `20261220130000_business_reviews_safe_server_projection.sql` revokes browser table privileges. Applying it before those PR server-action changes are reconciled would break review submission/replies/moderation. Do not run this migration first.
- The PR catalog test also repeats identical `ILIKE '%is_public_non_qa_business%'` predicates in several assertions; duplicate checks must be corrected before treating the 88-count as independent coverage.
- Business-media route writes on current main use the service client, but every upload/cleanup/failure path still needs QA verification after a recoverable schema baseline exists.
- Static review and current-main recheck: `docs/operations/PR_72_STATIC_REVIEW_2026-12-21.md`.

---

## QA-LOCAL-POSTGRES-TCP-01 — 21 December 2026

**Priority: P1 — LOCAL DATABASE TOOLING BLOCKED / QA READ-ONLY INTEGRATION AVAILABLE.**

- The owner’s local `psql` connection to the dedicated `eah-qa` shared Session Pooler timed out on TCP 5432. A separate TCP check also found Transaction Pooler port 6543 unreachable.
- DNS resolved to three IPv4 addresses. The HTTPS REST endpoint on port 443 responded with HTTP 401. Supabase Dashboard Network Restrictions explicitly showed access allowed from all IP addresses; no IP restriction was active.
- A connected Supabase integration successfully executed explicit `BEGIN READ ONLY ... ROLLBACK` checks against the exact QA project. It verified PostgreSQL 17.12, empty public application schema, no migration ledger, zero Auth users/identities and zero Storage buckets/objects. `list_migrations` returned an empty list.
- **Confirmed:** local PostgreSQL TCP reachability is unavailable from the current network. **Not confirmed:** whether the exact cause is the ISP/router, local firewall, VPN/security software or another network path. This is not evidence of an invalid password because the connection times out before authentication.
- The previous script `qa:backup:prelaunch` is scoped by code to the primary EAH project ref; it must not be used for the separate QA project.
- **Prevention:** do not repeat database-password resets for TCP timeouts; do not loosen Network Restrictions (already unrestricted); do not run QA DDL/DML/migrations/pgTAP; do not claim an empty-state catalog read is a backup.
- **Next safe path:** continue read-only inventory through the Supabase integration. Before QA writes, arrange a private/encrypted backup destination and a verified restore path, then establish the canonical schema baseline. Supabase documents IPv4-only GitHub-hosted runners and use of the shared pooler as a possible remote backup route; never upload a cleartext backup artifact to this Public repository.
- No database writes, migrations, settings changes, credentials, backups, restores or deployments occurred.

---

## HOST-VERCEL-BUSINESS-IMAGE-BODY-01 — 16 December 2026

**Priority: P2 — BUSINESS IMAGE PATH MITIGATED IN CODE / VERCEL RUNTIME NOT YET VERIFIED.**

- The old 5 MiB browser-to-Function request could exceed Vercel's 4.5 MB Function body limit.
- Admin single-image, admin menu/gallery and merchant logo/cover uploads now run a browser-side WebP compression helper for larger images. Source selection remains 5 MiB; upload output target is 3.75 MiB; API file cap is 4 MiB and multipart request cap is 4.25 MiB.
- Server-side signature/MIME validation, admin/merchant ownership/auth, rate limits, Cloudinary signing, media compare-and-set/persistence checks remain unchanged. Remote-image URL ingestion retains its independent server-to-server 5 MiB limit.
- CI on source commit a7a81c4a5385d29adcb9f152105b9342eafac690: Quality Gate PASS (147 Vitest files / 838 tests), Playwright Public UI Smoke 23/23 PASS, CodeQL/Invariants/Context Map PASS.
- No real Vercel Preview was deployed, so runtime upload and delivery remain unverified.
- Order attachments (5 MiB), comment images (5 MiB) and AI transcription/voice (up to 10 MiB) remain above the request cap and are separate open blockers. Do not assume this mitigation covers them.

---

## DEP-SEMVER-REDOS-01 — RESOLVED 16 December 2026

<badge color="success">Resolved and CI-verified</badge>

- The finding was caused by vulnerable semver 6.3.1 and 7.8.5 entries in the dependency tree, including semver 7.8.5 under @serwist/next and is-bun-module.
- Applied targeted npm overrides in web/package.json: semver@^6.3.1 -> 6.3.2; semver@^7.7.1 -> 7.8.6; semver@7.8.5 -> 7.8.6. Updated matching package-lock entries and verified npm ci.
- Kept @serwist/next 9.6.0 unchanged. No force downgrade or unrelated major update.
- CI on commit 8d38b9256b538563ddf7f85bfe67b6503bf431fd confirms full dependency-tree audit = 0 vulnerabilities (0 critical, 0 high, 0 moderate, 0 low); production-only audit passes; audit fix dry-run proposes 0 package changes. Quality Gate, build and 147 Vitest files / 838 tests pass.
- Public UI Smoke passes 23/23; CodeQL, Invariants and Context Map pass.
- RLS/pgTAP remains skipped because the QA app schema/CI database connection are not ready; this dependency fix does not change that database release blocker.

---

## HOST-VERCEL-PREVIEW-QA-ISOLATION-01 — 2026-12-16

**Priority: P1 — PARTIALLY FIXED / FIRST VERCEL PREVIEW STILL BLOCKED.**

- Owner selected Vercel as the primary private Preview host; Netlify is a temporary fallback.
- Linked Vercel team remains Hobby. Commercial EAH Preview/Production is not eligible under current Terms/Fair Use until Pro/Enterprise is active. No upgrade or deployment occurred.
- Production Supabase URL, publishable key and Service Role key are now Production-only. Preview has QA-only URL, publishable key and `EAH_QA_ALLOWED_PROJECT_REF` for `eah-qa` (`qtuiklyvlboazwcgyvoz`). No secret values were decrypted or changed.
- QA Service Role key remains absent from Vercel Preview; owner must add the QA-specific key through the Vercel UI, never copy Production key.
- Source adds a fail-closed Preview guard for exact QA URL/ref and for presence of a Preview-only QA Service Role key; dynamic CSP, Next image host and Service Worker host now follow the QA URL, while Server Actions are restricted to the current Preview host. Canonical URL, noindex, Admin Settings environment label and exact-host/ref fixture gating are corrected.
- Latest SHA `902cfcac87dec8a58bd20cb36b6c0dfada5a57b3`: Quality Gate PASS (146 files / 830 tests), Public UI Smoke PASS (23/23), CodeQL, Invariants and Context Map PASS. RLS/pgTAP was SKIPPED, not passed.
- The QA database has no application schema, no verified backup/restore, no complete baseline and no RLS/pgTAP pass. First real activity is not ready.
- No Vercel or Netlify deployment, production DB mutation, secret-value change, DNS or billing action occurred.

---

## HOST-VERCEL-RETURN-RECHECK-01 — 2026-12-15

**Priority: P1 — OPEN / COMMERCIAL AND RUNTIME GO-NO-GO.**

- The read-only Vercel team inventory after the owner-reported return date still shows the linked `eah-74a0` team on Hobby. The latest deployment returned by the API remains READY from 14 November 2026 on SHA `62e152d3a1d834416a4a307a279a9403298fb18f`; current main is newer.
- Hobby is restricted to personal/non-commercial use under current Vercel Terms/Fair Use. EAH's intended advertising and paid packages make this plan ineligible for public/commercial Production unless Vercel gives written approval for this exact use. No upgrade, trial, purchase or billing change is authorized.
- This is not a deployment failure diagnosis. No Vercel build, Preview, redeploy, project setting, billing, DNS or environment mutation was performed. See `docs/operations/VERCEL_MIGRATION_READINESS_2026-12-15.md`.

---

## HOST-VERCEL-PREVIEW-SERVICE-ROLE-SCOPE-01 — 2026-12-15

**Priority: P1 — HISTORICAL FINDING / SUPERSEDED BY 23 DECEMBER 2026 READ-ONLY METADATA RECHECK.**

- **Historical note:** the 15 December inventory reported `SUPABASE_SERVICE_ROLE_KEY` in Production, Preview and Development. The 23 December inventory now shows this key in Production only, absent from Preview and Development. The current missing-Preview-key failure is tracked in `HOST-VERCEL-PREVIEW-ENV-SCOPE-DRIFT-01`; preserve this entry as the history of the earlier scope state.
**Priority: P1 — OPEN / PREVIEW AND DEVELOPMENT ISOLATION BLOCKER.**

- Read-only Vercel metadata lists `SUPABASE_SERVICE_ROLE_KEY` for Production, Preview and Development. No secret value was decrypted or compared, so the inventory does not prove whether the three records contain the same or different values.
- No dedicated non-production Supabase project is currently verified. Preview/Development must not run until a QA project and distinct QA service-role key exist, the primary production key is removed from non-production targets, and all other environment scopes are reviewed.
- `NEXT_PUBLIC_SITE_URL` targets Preview and Production and currently has the Production origin `https://eah-sq.vercel.app` in both scopes. Give an approved Preview its own canonical origin before running it.
- Do not widen fixture preview allowlists or point Preview/Development at the primary EAH database. No environment settings were changed.

---

## HOST-ORDER-HOUSEKEEPING-REQUEST-TRIGGER-01 — 2026-12-15

**Priority: P2 — OPEN / RESOURCE AND AUTHORITY BOUNDARY.**

- `autoDeliverDueOrders()` and `sendFeedbackReminders()` perform cross-business maintenance using the Service Role and are invoked during buyer, merchant and admin order-page rendering. `expireStaleOrders()` also runs on merchant/admin order views, and the admin dashboard starts global expiry/auto-delivery work.
- Normal page visits can therefore trigger global due-order scans, updates, reaction writes and notification work. This is a plausible source of avoidable Function/Active CPU, not a proven cause of the historical Hobby CPU pause and not evidence of unauthorized order-data disclosure.
- Do not remove the page-triggered calls until a scheduled replacement preserves order-delivery/expiry/reminder timing. Hobby schedules can run no more than once daily, which is insufficient to replace the current timing without a product change. A more frequent schedule requires an approved eligible plan or separate scheduler.
- Tests for concurrent runs, idempotency and exact notification timing must use an isolated Supabase QA project. No DB change or code removal was performed.

---

## HOST-REMINDER-CLAIM-IDEMPOTENCY-01 — 2026-12-15

**Priority: P2 — OPEN / DUPLICATE-NOTIFICATION RACE.**

- Review reminders and order feedback reminders use a read/check → send notification → mark-sent sequence. Overlapping requests can both pass the initial check and send duplicate notifications before either write completes.
- The send/mark flow needs an atomic DB-side claim/idempotency operation or durable outbox, with retry and failure handling. This requires a reviewed migration/RPC and concurrent pgTAP tests in isolated QA. Do not add a claim migration or alter the live database during host preparation.

---

## BUSINESS-MEDIA-WRITE-CONFIRMATION-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / CI VERIFIED ON `34b0a47f6560815a3aa0695143a4134cee22553c`; EMPTY-SET CONCURRENT INSERT SERIALIZATION REMAINS OPEN.**

- Admin and merchant business-image POST routes previously treated an ambiguous database write response as proof that persistence failed. The route could delete the newly uploaded object even if the database had committed the reference and only the response was lost.
- Both routes now read back the exact `business_media` reference by business, category and uploaded URL after an update/insert error or missing returned row. A confirmed reference is treated as success. If read-back is unavailable, the route returns 503 and retains the object. Cleanup is allowed only after a successful read proves the exact new URL is unreferenced.
- Existing canonical-row replacement now uses compare-and-set conditions over row ID, business ID, media type, previously read `storage_path`, and published state. A stale request cannot overwrite a newer replacement; a no-match is reconciled by exact read-back.
- Added four regression scenarios to each admin/merchant route suite (eight total): ambiguous update that actually committed; unavailable confirmation; confirmed absence and safe cleanup; ambiguous first insert that committed. Existing tests also assert the compare-and-set filters. All DB/provider dependencies are mocked.
- The first implementation commit `39e4006d3f162fbb8e0036ffc8b9544c5b1c33cb` exposed a TypeScript inference error for the already-validated merchant category. The value was narrowed to `Category` in corrective commit `34b0a47f6560815a3aa0695143a4134cee22553c`; runtime validation was not weakened.
- Quality Gate `49287047400`: PASS — **144 Vitest files / 817 tests**; TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture-safety tests, production npm audit (**0 vulnerabilities**), Knip and jscpd passed.
- CodeQL `49287047408`, Invariants `49287047246`, Context Map `49287047348`, and Public UI Smoke `49287047261`: PASS; Playwright public-route suite **23/23**.
- The repository-wide informational Prettier baseline still reports style differences in **427 files**; the blocking check for changed files passed.
- RLS/pgTAP was skipped because no dedicated non-production Supabase database is configured. This is not an RLS pass. Tests use mocks; no live DB or provider object was changed.
- Important residual: compare-and-set protects replacement of an existing canonical row. When no row exists yet, simultaneous first-time inserts are not serialized here; a database transaction/RPC or a suitable uniqueness/locking design is still required before claiming concurrent-writer safety.
- Old provider-object retirement, global reference accounting, and durable cleanup/retry/outbox remain separate open lifecycle work. Do not delete old or ambiguous objects.

---

## BUSINESS-MEDIA-CANONICAL-BATCH-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON `49851db8d4bde668fff84e716fe921783ee65752`; CONCURRENT-WRITER SERIALIZATION REMAINS OPEN.**

- Both admin and merchant logo/cover upload paths previously used capped result sets (`limit(20)` and `limit(10)`) before choosing a canonical row and cleaning duplicates. They could silently leave additional published duplicates while reporting the upload as successful.
- Both routes now request an exact count and fetch up to 1000 rows in the same canonical trigger order (`sort_order`, `created_at`, `id`). Before any media-row insert/update/delete, they require an array result whose length exactly equals the exact count and whose count does not exceed 1000.
- Unknown counts/results return 503. Truncated, mismatched or over-cap results return 409. No `business_media` mutation is issued in either case; the newly uploaded but unreferenced object goes through the existing best-effort cleanup path.
- Six new route regression cases cover truncation, unavailable count and exactly 1000 rows for both roles. Test doubles prevent any real database or provider access.
- Corrected verification: Quality Gate `49257426608` PASS (**144 files / 809 tests**); TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd passed. CodeQL `49257426534`, Invariants `49257426462`, Context Map `49257426439`, and Public UI Smoke `49257426445` passed (23/23).
- Initial attempt `d1d3950` failed TypeScript because the admin test setup did not return its media lookup mock; fixed in `49851db`, which passed the full suite.
- RLS/pgTAP was explicitly skipped because no dedicated non-production Supabase DB exists. Skipping is not an RLS pass. No live DB/provider object or deployment was used.
- This preflight does not serialize concurrent writers after the query. A transaction/RPC or database constraint/locking strategy is still needed to guarantee duplicate-free writes under simultaneous requests. Old provider objects and durable retryable cleanup also remain open.

**Production recheck — 23 December 2026 (SELECT-only):** `business_media` still has 0 rows and 0 duplicate published logo/cover groups. RLS is enabled, not forced; only owner/public SELECT policies exist, with no write policies. `authenticated` has table-level INSERT/UPDATE/DELETE/MAINTAIN and independent INSERT/UPDATE on all eight columns; `anon` has MAINTAIN but no DML; `service_role` retains CRUD. Browser DML is therefore currently denied by RLS, but browser grants remain excessive. The partial unique index is absent, and both current server upload routes can race on their first INSERT because they use the service-role client after admin/merchant authorization. Draft PR #72 contains `20261219202715_business_media_primary_unique_and_revoke_browser_dml.sql`, which checks for duplicate groups before creating the partial unique index and revoking table/column browser privileges. It is not on current `main` and has not been applied. PR #72 is open Draft/non-mergeable and diverged from current main (144 PR-only commits / 331 main-only commits since merge base); isolate the required migration rather than merging the full PR. No database/provider change occurred.

---
## COMMENT-IMAGE-OWNERSHIP-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON 182b5ceec2f25973021675a3262cfbfbe8a3ee60. ABANDONED-UPLOAD CLEANUP REMAINS OPEN.**

- `createComment()` previously accepted any HTTPS URL that passed the generic image URL schema. Since comment images are rendered from public comments, this allowed a caller to submit a URL from another user's media namespace or another media class rather than an image uploaded for their own comment.
- The action now requires every image URL to resolve through the strict Cloudinary public-image parser for the exact configured Cloudinary account and to have a public ID under `eah/comments/{authenticated user ID}/` with an additional object segment.
- Foreign users, another Cloudinary cloud, external hosts, business/avatar namespaces, private authenticated order media, malformed URLs and owner-prefix lookalikes are rejected before comment insertion. Existing database rows were not changed.
- New helper: `web/lib/comment-image-ownership.ts`. Tests: 9 parser/ownership cases plus 7 `createComment()` action cases in `web/lib/comment-image-ownership.test.ts` and `web/app/comments/actions.test.ts`.
- Verification: Quality Gate `49255727964` PASS (**144 Vitest files / 803 tests**); TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit (0 vulnerabilities), Knip and jscpd passed. CodeQL `49255727896`, Invariants `49255727986`, Context Map `49255727892`, and Public UI Smoke `49255727975` passed (23/23).
- RLS/pgTAP was explicitly SKIPPED because no dedicated non-production Supabase DB exists. The skipped gate is not an RLS pass. Tests use mocked service dependencies; no live DB or provider object was touched.
- This change does not solve abandoned comment uploads: upload and comment persistence are still separate requests. Soft-deleted comments retain `image_urls`; no cleanup is safe until global references and a durable retryable cleanup registry/outbox exist.

---
## PROFILE-AVATAR-UPLOAD-CAS-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON dcf7267591cac47e28d0d630a765e5cc93cef4e5; OLD AVATAR RETIREMENT REMAINS OPEN.**

- The avatar POST route previously performed an unconditional profile pointer update after upload. Concurrent uploads could overwrite a newer avatar reference, and a failed/ambiguous DB write could leave the just-uploaded provider object orphaned or tempt unsafe cleanup.
- The route now reads the existing avatar URL before upload and performs compare-and-set using the previous URL, or IS NULL when there was no previous avatar. If the update is not confirmed, it performs a read-back for the exact newly uploaded URL.
- The new object is deleted only after a successful verification read proves that the database does not reference it. A concurrent mismatch returns 409; a confirmed DB write failure returns 500; if the verification read fails, the route returns 503 and retains the new object because it may be referenced. An ambiguous write that is confirmed by read-back is treated as success.
- Added seven POST regression cases while retaining five DELETE cases in web/app/api/upload/avatar/route.test.ts. The tests mock database/provider operations and do not connect to the real Supabase or Cloudinary services.
- Verification: Quality Gate 49246124545 PASS (142 Vitest files / 787 tests); TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit, Knip and jscpd passed. CodeQL 49246124554, Invariants 49246124613, Context Map 49246124537, and Public UI Smoke 49246124522 passed.
- RLS/pgTAP was explicitly SKIPPED because no dedicated non-production Supabase DB is configured; the skipped gate is not an RLS pass. No live DB or provider object was modified.
- Remaining: the previous avatar is intentionally not deleted after replacement. Durable provider-object retirement remains blocked on global reference accounting and a retryable asset registry/outbox.

---
## ADMIN-MEDIA-DELETE-BATCH-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON `6d50200c534110942e7fbac55ff70c26165156e8`; PROVIDER OBJECTS ARE NOT DELETED.**

- The admin logo/cover DELETE path previously fetched at most 20 matching `business_media` rows and then returned success after deleting only those IDs. If more than 20 existed, the database trigger could select a surviving row and restore its logo/cover mirror, so the UI could report success while an image remained visible.
- The route now selects with `count: 'exact'`, fetches up to 1000 IDs, and requires `mediaCount === mediaRows.length` before changing `businesses.cover_image_url` or deleting any media row. If count is missing or the result is truncated (for example, 1001 matching rows), it returns 409 and performs no pointer update or row deletion.
- `web/app/api/admin/upload-business-image/route.delete.test.ts` verifies a complete 23-row deletion batch, refusal of a truncated 1001-row batch without mutation, and cover pointer update only after complete count validation.
- Verification on corrected SHA: Quality Gate `49244362405` PASS (**142 Vitest files / 780 tests**), CodeQL `49244362392`, Invariants `49244362398`, Context Map `49244362458`, Public UI Smoke `49244362442` PASS (23/23). TypeScript, ESLint, changed-file Prettier, Stylelint, build, fixture checks, production npm audit, Knip and jscpd all passed.
- RLS/pgTAP was explicitly SKIPPED after the isolated-QA guard. No live DB or provider object was changed.
- Remaining: provider objects remain after row/reference deletion. Do not delete them until all URL references (including legacy mirrors, comment arrays and other consumers) are accounted for via a durable asset registry/outbox.

---

## ADMIN-MEDIA-CANONICAL-SELECT-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON `1e224441f7048d7920308d851b8f9ae731ec7e1a`.**

- The admin logo/cover upload route previously selected an existing `business_media` row using only `sort_order ASC`, without filtering to published media or applying stable tie-breakers. The database trigger `private.refresh_business_media_image_column()` selects only published rows and orders by `sort_order`, `created_at`, `id`; the route could therefore update a different row than the one mirrored to `businesses.logo_url` / `cover_image_url`.
- The route now filters `is_published = true` and uses the same three-column ordering as the trigger before choosing the primary row and removing duplicates.
- Added `web/app/api/admin/upload-business-image/route.test.ts` verifying the published filter, exact sort order, duplicate ID set and primary update target.
- Quality Gate `49243224972` PASS (**141 Vitest files / 777 tests**), including TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, production npm audit, Knip and jscpd. CodeQL `49243225059`, Invariants `49243225114`, Context Map `49243224952`, and Public UI Smoke `49243225221` PASS.
- The RLS job confirmed no isolated QA database and explicitly skipped Supabase setup, migrations, pgTAP and RLS audit; database-role tests remain BLOCKED/UNVERIFIED.
- This fix aligns canonical selection only. Replacing business media still leaves prior provider objects unretired, and admin DELETE still removes database references without deleting provider objects; those lifecycle issues remain in `MEDIA-ASSET-LIFECYCLE-01`.

---

## MERCHANT-MEDIA-DUPLICATE-CLEANUP-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON `ccafc771cf1e41f951249f6b317c6e6edd7b7bab`; SECONDARY ROW CLEANUP MAY REMAIN PENDING.**

- Previous merchant image upload flow updated the canonical `business_media.storage_path`, then attempted to delete duplicate rows. If duplicate cleanup failed, it called `discardUnpersistedImage(upload.url)` even though the updated primary row already referenced that URL. This could leave the database pointing at a deleted image.
- The route now selects published media and orders the canonical row to match the database image-sync trigger: `sort_order ASC`, `created_at ASC`, `id ASC`.
- If the primary row update succeeds but deletion of secondary duplicate rows fails, the route preserves the uploaded file, logs a generic warning, returns success with `duplicateCleanupPending: true`, and leaves the duplicate rows for later cleanup. If the primary database write itself fails, it still discards the unpersisted upload.
- Added `web/app/api/merchant/upload-business-image/route.test.ts` for cleanup failure after save, primary update failure, and successful duplicate cleanup.
- The first tests on `e7656645f7297124d1eea176543e42efe521bb2b` failed before route logic because Node `Request.formData()` returned a `File` from a different realm than jsdom's global `File`; `instanceof File` therefore rejected the test file with 400. The test helper now supplies a same-realm mocked `formData()` in `ccafc771`; no production validation guard was loosened.
- Verification: Quality Gate `49242104392` PASS (**140 Vitest files / 776 tests**); CodeQL `49242104263`, Invariants `49242104369`, Context Map `49242104327`, and Public UI Smoke `49242104293` PASS.
- RLS/pgTAP remains `SKIPPED/BLOCKED` because no dedicated QA project is available. The route tests use mocks; no real database or Cloudinary object was changed.
- Remaining: durable duplicate-row cleanup queue/admin visibility, reference-safe retirement of old media, admin upload-path lifecycle review, and provider-neutral asset registry/garbage collection.

---

## AVATAR-DELETE-ORDER-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON `86f788bc7d583a46056290a11a28ff20dbe06798`; PROVIDER CLEANUP IS BEST-EFFORT.**

- Previous `DELETE /api/upload/avatar` deleted the Cloudinary object before clearing `profiles.avatar_url`. A subsequent database write failure could therefore leave the profile pointing at a missing image.
- The route now performs a compare-and-clear update (`id` plus the exact previously-read `avatar_url`) before calling `deleteImage()`. If the DB write fails, no provider request is made. If a concurrent upload has changed the URL, the conditional update returns no row and the route responds 409 without deleting either asset.
- After a successful detach, provider deletion is best-effort. A false result logs a generic cleanup warning and the route keeps the avatar detached; there is no durable retry/outbox yet. This protects pointer integrity but can leave an orphan object.
- Regression coverage in `web/app/api/upload/avatar/route.test.ts` checks deletion order, DB failure, concurrent replacement, provider failure and the no-avatar path.
- Quality Gate `49240522607` PASS, including **139 Vitest files / 773 tests**, build, TypeScript, ESLint, changed-file Prettier, Stylelint, fixture checks, production npm audit, Knip and jscpd. CodeQL `49240522567`, Invariants `49240522532`, Context Map `49240522648` and Public UI Smoke `49240522496` PASS.
- RLS/pgTAP SQL was SKIPPED/BLOCKED because no isolated QA database is available. No real provider delete, DB mutation, credential change or deployment was performed by this review.
- Separate avatar POST replacement still leaves the previous object behind; durable asset accounting, retries and shared-reference checks remain open.

---
## ORDER-PROOF-UPLOAD-CLEANUP-01 — 2026-12-14

**Priority: P2 — PARTIALLY FIXED / BEST-EFFORT CLEANUP; DURABLE RETRY REMAINS OPEN.**

- Before the fix, `POST /api/orders/upload` returned 503 if `createOrderAttachmentProof()` failed after a successful authenticated image/voice upload, but did not attempt to destroy that newly uploaded object.
- `web/lib/cloudinary.ts` now exports `deleteAuthenticatedOrderAsset(url, kind)`. It verifies the exact configured Cloudinary cloud, authenticated delivery signature, resource type/kind and `eah/orders` path before calling the existing signed authenticated-destroy helper.
- Both image and voice proof-failure branches in `web/app/api/orders/upload/route.ts` now attempt cleanup. Failed deletion emits only a generic server log; the client still receives the existing 503 response.
- `web/lib/cloudinary-authenticated-delete.test.ts` uses mocked fetch to verify image/video destroy endpoints, exact `public_id`, invalidation flag, refusal of public URLs, altered signatures, foreign clouds and wrong-kind URLs, and upstream failure handling. No real Cloudinary API call or object was touched.
- First implementation commit `067bac2df40d261b4524e236fd7c0f82a4f09605` failed ESLint because a test variable was named `module` (`@next/next/no-assign-module-variable`). It was renamed to `cloudinaryModule` in `e3c75ae7d2c4019992cf99387d15079fd726ed8d`; no lint rule was disabled.
- Verification on corrected SHA: Quality Gate `49239491057` PASS (TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, fixture safety, **138 Vitest files / 768 tests**, production npm audit, Knip and jscpd); CodeQL `49239491114` PASS; Invariants `49239491059` PASS; Context Map `49239491124` PASS; Public UI Smoke `49239491168` PASS.
- RLS/pgTAP SQL execution remained SKIPPED/BLOCKED because no dedicated QA project is available. The public UI smoke test is intentionally database-free.
- Remaining: persist failed cleanup attempts in a durable transactional outbox/dead-letter queue with bounded retries and admin visibility. This patch is not proof of live provider deletion and does not close the general media asset-lifecycle finding.

---
## SUPABASE-CLI-BACKUP-COMPAT-01 — 2026-12-14

**Priority: P3 — OPEN / FUTURE MAJOR-UPGRADE COMPATIBILITY; CURRENT V2 PIN IS VALID.**

- `.github/workflows/prelaunch-encrypted-backup.yml` uses the `supabase/setup-cli` action at action tag `v3.2.0` but deliberately installs the Supabase CLI `v2.stable`. These are separate version numbers.
- `web/scripts/backup-prelaunch.mjs` uses `supabase db dump --db-url`. Supabase CLI v3 defaults database commands to the local stack and deprecates `--db-url` in favor of `--remote=<ref|branch|url>`; v3 still accepts the old flag, while v4 removes it. The existing v2 pin prevents an immediate compatibility break.
- Required before a CLI major upgrade: port the backup script to explicit v3 target syntax; preserve EAH Project Ref and Session Pooler validation; run CLI help/version checks and test the path against a dedicated non-production target; update tests/runbook before changing the workflow pin.
- Supabase also documents that `db dump` excludes managed `auth` and `storage` schemas. The current backup must not be called a full platform backup; Auth users/factors and Storage object bytes/bucket settings need separate recovery procedures. References: https://supabase.com/changelog/supabase-cli-v3 ; https://supabase.com/docs/reference/cli/supabase-db-dump.
- No CLI upgrade, workflow run, database export, provider action or restore test was performed in this review.

---

## MEDIA-ASSET-LIFECYCLE-01 — 2026-12-14

**Priority: P2 — OPEN / ORPHANED OBJECTS AND NON-ATOMIC DETACH.**

- Source review of `web/app/api/upload/avatar/route.ts` shows avatar replacement still updates `profiles.avatar_url` without retiring the previous object. Avatar DELETE was changed to conditionally clear the exact old pointer before provider deletion; DB failure or a concurrent replacement now prevents deletion, while provider failure leaves an orphan but not a broken profile URL.
- Merchant/admin business-media replacement updates `business_media.storage_path` without retiring the previous object. Both POST routes now select the published canonical media row in the trigger's `sort_order`, `created_at`, `id` order. The merchant route preserves the newly persisted object if secondary duplicate-row cleanup fails and reports `duplicateCleanupPending`; admin and merchant replacement still do not retire old provider objects. The admin logo/cover DELETE path now rejects truncated batches before DB changes, but it detaches rows/mirrors only and does not delete provider objects.
- Comment uploads are separate from `createComment()`. Abandoned/rejected creation can orphan objects; `deleteComment()` soft-deletes the row and retains `image_urls`. The order proof-failure path now attempts verified best-effort deletion of the newly uploaded authenticated object; if provider deletion fails, only a generic server log remains because there is no durable retry/outbox.
- No complete provider-neutral object registry, transactional outbox, reference counter or verified garbage collector was found in the reviewed paths. Actual orphan count and shared-reference inventory are unknown.
- Risk: storage-cost growth and, if cleanup is added naively, deletion of still-referenced legacy/shared/private media. Do not run folder-wide or age-based cleanup.
- Required: define canonical object identity and visibility, durable asset/reference records, after-commit deletion queue, conditional pointer updates, grace period, idempotent retries, dead-letter monitoring, per-class retention and isolated-QA tests. Keep private order assets separate from public-media policy.
- No object listing/deletion, database mutation, provider setting, secret, app code or deployment was performed during this review.

---

## MEDIA-DELETE-URL-SCOPE-01 — 2026-12-14

**Priority: P2 — FIXED IN CODE / VERIFIED ON `de4be8084b009a4260528805bee7ef2f9e50118a`; EXPLOITABILITY WAS NOT ESTABLISHED.**

- The source finding was defensive: the previous `extractPublicId()` accepted any URL on `res.cloudinary.com` containing an `/upload/` segment, without proving that it named the configured EAH cloud or a public EAH image.
- Fix: `web/lib/cloudinary-delete-url.ts` now derives a destructive ID only from HTTPS `res.cloudinary.com/<configured-cloud>/image/upload` URLs, exact configured cloud name, no credentials/non-default port/query/fragment/encoded path, valid version/transformation syntax, recognized image extension where present, and the `eah/avatars`, `eah/comments` or `eah/businesses` namespaces. Authenticated order media and video/raw resources are rejected and remain on their separate path.
- `web/lib/cloudinary-delete-url.test.ts` adds 10 unit cases covering valid versioned/unversioned/transformed URLs, allowed namespaces and rejection boundaries.
- Initial code commit `1f9555152801a707ba2604c2be1ed5adefea0424` exposed strict-TypeScript error TS2538. The missing-index guard was corrected in `de4be8084b009a4260528805bee7ef2f9e50118a`; the first failed run is retained as evidence, not counted as a pass.
- Verification on corrected SHA: Quality Gate run `49238462314` PASS (TypeScript, ESLint, changed-file Prettier, Stylelint, webpack build, QA fixture-policy tests, 137 Vitest files / 764 unit tests, production npm audit, Knip, jscpd); CodeQL `49238462243` PASS; Invariants `49238462343` PASS; Context Map `49238462400` PASS; Public UI Smoke `49238462352` PASS.
- The repository-wide Prettier baseline still reports historical formatting debt; changed files pass the blocking check. The RLS/pgTAP SQL execution steps were SKIPPED because no dedicated non-production Supabase QA URL is available; do not describe database-role verification as passed.
- No arbitrary avatar/profile URL control or successful external exploit was demonstrated. No data, provider object, secret, storage setting or database record was changed by this fix.
---

## DATA-MIGRATION-LINEAGE-01 — 2026-12-14

**Priority: P1 — OPEN / CLEAN-QA-BOOTSTRAP AND RECOVERY REPRODUCIBILITY.**

- The Git tree contains 111 SQL files under docs/migrations/ and 26 under web/supabase/migrations/. Both directories are referenced by CI/QA; neither is proven to be a complete standalone baseline.
- quality.yml explicitly applies a curated list of 42 migration files with psql; docs/qa/README.md separately defines an 11-step boundary sequence. The Supabase CLI config has no custom path mapping or complete baseline manifest.
- This does not prove the live database is broken. It means a new maintainer cannot infer a clean-room bootstrap or disaster-recovery sequence from filenames alone.
- The documented applied-state evidence identifies 20261211092523_business_owner_link_disable_legacy_auto_trial.sql as applied to primary EAH during a separate owner-approved window. Do not infer other files are applied.
- No dedicated QA DB, live migration-history reconciliation or schema comparison was performed for this review. No SQL was run.
- Required: reconcile file checksums/dependencies against migration history and a schema snapshot on a dedicated isolated QA project, test the exact sequence from a clean QA baseline, and align CI/QA docs/ledger before any new bootstrap or restore. Never run this procedure on the primary EAH project.

---

## PROJECT-CONTINUITY-GAP-01 — 2026-12-14

**Priority: P1 — OPEN / OWNER-CUSTODY AND RESTORE PLAN.**

- The remote encrypted backup design exports application roles/schema/data but excludes Supabase-managed Auth users and Storage objects/configuration. Docs do not establish a completed restore drill; GitHub artifact retention is seven days.
- The public repository previously contained personal owner contact details in onboarding documentation and a historical product brief. The current-branch copies are being redacted; the Git history is not rewritten by this change. Avoid adding contact or recovery details to public source control.
- No external provider ownership, MFA/recovery, age private-key escrow, secondary maintainer or successor transfer was verified during this review.
- Required: complete PROJECT_CONTINUITY.md through a private owner-controlled process, establish trusted custodians, account recovery and a verified restore drill, and define separate Auth/Storage recovery. This document deliberately stores no credentials.

---

---

## HOST-STORAGE-UPLOAD-ARCHITECTURE-CONFLICT-01 — 2026-12-13

**الأولوية: P1 — الحالة: OPEN / STORAGE PROVIDER DECISION REQUIRED.**

- An earlier upload recommendation suggested signed direct-to-Cloudinary uploads. That conflicts with `docs/PALESTINE_POLICY.md`, which marks Cloudinary replacement P0 and classifies Cloudinary as a temporary dependency only.
- Do not add more Cloudinary-specific client upload coupling. The target is an owner-approved S3-compatible provider behind a provider-neutral storage adapter; Garage and SeaweedFS remain research candidates, not approved infrastructure.
- The Vercel 4.5 MB Function request-body mismatch remains open. Design the upload flow after storage selection, preserve signed/short-lived authorization, account/business ownership, max size/type checks, authenticated/private delivery for order attachments, HMAC proof, deletion/rollback and rate limiting.
- Do not create buckets, move assets, add storage providers/secrets or mutate Supabase in this review. Keep old Cloudinary URLs readable until a separately approved migration is complete.

---

## HOST-VERCEL-HOBBY-COMMERCIAL-USE-01 — 2026-12-13

**الأولوية: P1 — الحالة: OPEN / COMMERCIAL PLAN GO-NO-GO.**

- Vercel Terms of Service and Fair Use Guidelines currently restrict the Hobby plan to personal/non-commercial use. Their commercial-use definition includes deployments used for financial gain by parties involved in producing the website.
- EAH is a business discovery/marketing platform with planned advertising and paid packages. Therefore Hobby is not an approved public/commercial EAH production target unless Vercel confirms in writing that this exact use is permitted. This is a policy/contract risk, not an assertion that the current pre-launch development activity has already violated terms.
- The 15 Dec 2026 unpause does not change plan eligibility. No Pro upgrade, credit purchase, billing or auto-recharge without explicit owner budget approval.
- Netlify's official Free plan FAQ says commercial projects are permitted within the 300 monthly credit allowance and no auto-recharge; usage exhaustion may pause service. Check actual Usage before public launch.
- **Decision gate:** written Vercel confirmation or separately approved compatible commercial plan/provider before public commercial deployment. Official links: https://vercel.com/legal/terms ; https://vercel.com/docs/limits/fair-use-guidelines ; https://www.netlify.com/pricing/ ; https://answers.netlify.com/t/can-i-use-netlifys-free-plan-for-commercial-projects/ .

---

## HOST-VERCEL-UPLOAD-BODY-LIMIT-01 — 2026-12-13

**الأولوية: P1 — الحالة: OPEN / FUNCTIONAL MIGRATION BLOCKER.**

- Vercel Functions currently cap request bodies at 4.5 MB. The limit is enforced before route code and includes multipart overhead; excess requests may return 413 `FUNCTION_PAYLOAD_TOO_LARGE`.
- `/api/orders/upload`: 5 MiB file cap + 256 KiB request overhead; `/api/upload/comment-image`: 5 MiB image default and 5.2 MiB body cap; `/api/merchant/upload-business-image` and `/api/admin/upload-business-image`: 5 MiB files plus 512 KiB overhead; `/api/ai/transcribe`: 10 MiB file and 11 MiB request cap. These contracts can exceed Vercel's incoming limit.
- `/api/upload/avatar` caps image at 3 MiB with multipart overhead and is likely under the limit, but must still be tested. `/api/orders/[orderId]/attachments/[index]` streams the authenticated response and supports Range; verify streaming and >4.5 MB playback under Vercel.
- 20 MiB request-body Beta is not a Hobby-compatible fix: it requires 4 GB Performance memory, while Hobby is limited to 2 GB.
- Candidate fix: server-signed direct uploads to the owner-approved S3-compatible storage target, with narrow per-user/business scope, short TTL, allowed resource/format/size, provider-response signature verification, ownership check and retention of order HMAC proof/authenticated delivery/cleanup/rate limits. Alternative: client-side compression and an explicitly approved lower file-size limit. No unsigned preset and no silent cap reduction.
- No source changes or upload tests performed; the issue remains open until implementation is reviewed and upload/order/auth E2E passes on isolated QA.

---

## HOST-NEXT16-MIDDLEWARE-MIGRATION-01 — 2026-12-13

**الأولوية: P2 — الحالة: REVIEW REQUIRED / NO CHANGE.**

- Current code has `web/middleware.ts` only; it uses Edge runtime for nonce CSP and protected-route Supabase cookie refresh. No `web/proxy.ts` exists.
- Next.js 16 deprecates Middleware in favor of Proxy, but Proxy runs on Node.js and changes runtime semantics. Do not rename mechanically; maintain Netlify compatibility and test nonce/CSP, cookies, roles and caching on isolated QA before migration.

---

## HOST-ENV-EXAMPLE-SITEURL-01 — 2026-12-15

**Priority: P3 — FIXED IN SOURCE / DOCUMENTATION.**

- `web/.env.example` previously used a Netlify-specific `NEXT_PUBLIC_SITE_URL` placeholder, which could mislead Vercel or local environment setup because the application prioritizes this variable for canonical URL construction.
- Replaced it with the neutral example `https://your-domain.example`. This changes no live provider variable, canonical URL or host setting.

---

## HOST-DEPLOYMENT-INFO-PUBLIC-METADATA-01 — 2026-12-13

**الأولوية: P3 — الحالة: REVIEWED / NO SECRET EXPOSURE FOUND.**

- `/api/deployment-info` is public and returns only `{matches, environment}` after validating a 40-character SHA query. It does not return the deployed SHA, credentials or secret values.
- Repository search found no internal call site; an external health monitor may use it. The environment label and match boolean are low-sensitivity metadata, not a secret leak. Keep no-store headers and the strict SHA format; review access needs before adding more fields.

---

## HOST-VERCEL-GIT-GUARD-UNVERIFIED-01 — 2026-12-13

**الأولوية: P1 — الحالة: OPEN / PRE-UNPAUSE DEPLOYMENT-SAFETY GATE.**

- web/vercel.json أُضيف إليه git.deploymentEnabled=false في 5 ديسمبر 2026 الساعة 19:55 UTC، ثم github.enabled=false الساعة 20:00 UTC. آخر Vercel Deployment مسترجع Production READY بتاريخ 14 نوفمبر 2026 الساعة 22:02 UTC، على SHA 62e152d3a1d834416a4a307a279a9403298fb18f؛ أي قبل إضافة القفلين.
- لم يحدث Deployment بعد Commit القفل، لذلك لم نثبت أن Vercel قرأ web/vercel.json وطبّق التعطيل. كذلك واجهة قراءة المشروع لا تعرض Root Directory أو Toggle Git auto-deploy. القيمة المتوقعة web/ لكنها غير مؤكدة.
- إذا كان Vercel Root Directory مختلفًا أو Git integration مفعّلًا في Dashboard، فلا يجوز افتراض أن قفل المصدر وحده سيمنع event عند عودة الحساب.
- الإجراء المطلوب: فحص Dashboard فقط قبل أي push/event بعد رفع الإيقاف: Root Directory=web/، Git auto-deploy disabled، GitHub Deploy Hooks disabled. لا تُنشئ Deployment تجريبيًا للتحقق. لا تغيّر الإعدادات قبل موافقة المالك.
- لم يحدث Deployment أو setting mutation في مراجعة 13 ديسمبر.

---

## HOST-GITHUB-AUTOMATION-REVIEW-01 — 2026-12-13

**الأولوية: P3 — الحالة: REVIEWED / NO AUTOMATIC VERCEL DEPLOY WORKFLOW FOUND IN REVIEWED WORKFLOWS.**

- Dependabot schedule أسبوعي الاثنين 03:00 UTC؛ يفتح PRs مجمعة حتى 5. CodeQL schedule أسبوعي الاثنين 06:00 UTC. لا يُنشئ أي منهما Vercel Deploy مباشرة.
- e2e.yml وprelaunch-encrypted-backup.yml وdependency-remediation.yml تعمل فقط عبر workflow_dispatch. E2E يرفض مشروع Supabase الأساسي؛ Backup يحتاج نص تأكيد محدد ويصدر نسخة مشفرة للقراءة فقط؛ Dependency Remediation يرفع branch ويفتح PR ولا يدمج تلقائيًا.
- لم يتم تشغيل أي workflow يدويًا في هذه المراجعة. آخر GitHub runs بقيت على SHA التطبيق 63b5ca50؛ لا run جديد بسبب تحديثات الوثائق.
- GitHub API أعاد 0 PR مفتوح حاليًا، وثلاثة فروع فقط: main وnetlify-prod-lock وفرع Dependabot؛ main غير محمي بحسب API. لم نغيّر branch protection.
- لا توجد في ملفات workflow التي تمت مراجعتها أوامر vercel deploy. هذا لا يلغي احتمال Git provider integration خارج GitHub Actions؛ قفل Vercel غير مثبت كما في HOST-VERCEL-GIT-GUARD-UNVERIFIED-01.
- مهام GitHub المجدولة تستهلك موارد GitHub Actions لا حصة Vercel Deployment/Fluid CPU. راقب PR previews على Netlify وفق إعداد allowlist؛ لا تفترض أن config وحده يثبت إعداد الواجهة.

---

## HOST-VERCEL-QA-PREVIEW-ORIGIN-01 — 2026-12-13

**الأولوية: P1 — الحالة: OPEN / PRIVATE QA MIGRATION BLOCKER; FAIL-CLOSED BY CURRENT CODE.**

- `canPreviewQaHomepage()` in `web/lib/data/published-business-pool.ts` permits the public QA fixture preview for ordinary buyer/merchant roles only when configured origin and request Host exactly equal `https://main--eah-app.netlify.app` / `main--eah-app.netlify.app`. A Vercel Preview host will not match. A `super_admin` session and explicit local-development opt-in are separate allowed paths.
- `getAdminQaPreviewData()` invokes Service Role readers only after this gate passes. Therefore the ordinary-role QA preview is expected to remain closed on Vercel; do not broaden the hostname allowlist as a quick fix.
- The exact `NEXT_PUBLIC_SITE_URL` value was not read from Vercel. `web/lib/site-config.ts` gives it precedence over `VERCEL_PROJECT_PRODUCTION_URL` and `VERCEL_URL`; a stale Netlify value could therefore produce incorrect canonical URLs/metadata on Vercel if configured for that deployment.
- **Required before approved migration:** decide whether QA fixture preview should stay disabled on Vercel or be moved to an isolated QA host and dedicated QA Supabase credentials; audit `NEXT_PUBLIC_SITE_URL` targets/values securely in the dashboard; confirm `VERCEL_ENV`/robots/sitemap behavior and browser metadata. Never reveal env values in Git/chat.
- **Verification:** source review only; no env values decrypted, no Preview created, no fixture data read/written or exposed, and no deployment performed.

---

## HOSTING-POLICY-STALE-RUNBOOK-01 — 2026-12-13

**الأولوية: P1 — الحالة: FIXED IN DOCUMENTATION.**

- `docs/MIGRATION_GUIDE.md` (2026-09-24) contained unsafe stale instructions: Vercel Production/auto-deploy described as active and Preview recommended on every push; it also suggested Preview as a workaround for local build failures.
- `docs/operations/HOSTING_POLICY.md` contained 6 December state claims contradicted by the newer owner-supplied 13 December Netlify `branch-deploy` build log and current Vercel/Git evidence; its review date also no longer matched the owner-provided 15 December unpause time.
- **Correction:** the old migration guide is now prominently marked historical/non-operational; hosting policy was rewritten with current verified and owner-supplied state, explicit Vercel quota and secret boundaries, remaining verification gaps, and the no-deploy rule. `docs/SECRETS_MANAGEMENT.md` now references Netlify `main` branch-deploy rather than the stale `netlify-qa` context.
- This was a docs-only update. No provider settings, secret values, deployments, builds, workflows, DNS or Supabase data changed.

---

## HOST-VERCEL-DEPLOY-RATE-LIMIT-HISTORY-01 — 2026-12-13

**الأولوية: P2 — الحالة: HISTORICAL INCIDENT RECORDED; PREVENTION POLICY ACTIVE.**

- **حادثة أكتوبر:** `docs/AI_PLAYBOOK.md` يسجل أن دفعة تطوير واحدة أنشأت نحو 100 preview deployment من branch redesign/admin-control-center إضافة إلى نحو 20 push إلى `main`; بعدها حُجب Production لمدة 24 ساعة بسبب Hobby deployment quota. هذا سجل تاريخي للمشروع، وليس تفسيرًا لإيقاف Fluid Active CPU الحالي.
- **حادثة 3 نوفمبر:** سجل `docs/ERROR_REGISTER.md` القديم يوثق استجابة HTTP 402 باسم `api-deployments-free-per-day` و`retryAfter=86400` عند طلب Preview على SHA `31f9bbe`. ظل آخر Production deployment ظاهرًا READY. هذا يثبت أن حد عدد Deployments سبق أن منع التجارب/النشر في المشروع.
- **التمييز:** deployment-rate limit يحكم عدد طلبات إنشاء Deployment، بينما إيقاف نوفمبر الحالي حسب لقطة المالك بسبب Fluid Active CPU fair-use. لا تدمج المؤشرين ولا تستنتج أن أحدهما سبب الآخر.
- **الوقاية:** أبقِ `git.deploymentEnabled=false` و`github.enabled=false`; اجمع تغييرات التطوير في commits قليلة ومراجعة؛ لا تستخدم Preview أو CLI أو redeploy أو Deploy Hook كاختبار. راجع العداد وحدود الفريق من Usage قبل أي نشر واحد معتمد.
- **الحالة الحالية:** لم يتم تشغيل Deployment أو طلبه في مراجعة 13 ديسمبر. آخر Deployment مسترجع يعود إلى 14 نوفمبر. يلزم إعادة فحص حدود الفريق عند 15 ديسمبر 00:00 القاهرة؛ الموعد ليس إذنًا للنشر.

---

## HOST-VERCEL-PREVIEW-SECRET-SCOPE-01 — 2026-12-13

**الأولوية: P1 — الحالة: OPEN / PRE-DEPLOYMENT ISOLATION BLOCKER; METADATA-ONLY REVIEW.**

- **الاكتشاف:** جرد Vercel read-only للمشروع `eah` أعاد 35 سجل Environment Variables. سجل `SUPABASE_SERVICE_ROLE_KEY` يستهدف `production`, `preview` و`development`.
- **حدود الدليل:** استُخدم `decrypt=false`; لم تُقرأ أو تُطبع أي قيمة سرية. الجرد يثبت نطاق الاستهداف المسجل، لكنه لا يثبت أن القيمة الحالية صالحة أو تكشف قيمة المفتاح. لا يُسجل ذلك كتسرب مؤكد.
- **الخطر:** عند إنشاء Preview/Development، قد يصل سياق غير إنتاجي إلى Service Role الخاص بقاعدة EAH الأساسية إذا كانت القيمة الفعلية فعالة. ذلك يتعارض مع قاعدة عدم استخدام قاعدة EAH الأساسية كبيئة QA ويزيد خطر الكتابة العرضية بامتيازات كاملة.
- **الضابط:** لا تُنشئ Preview متصلًا بقاعدة البيانات ولا تغيّر النطاقات الآن. قبل أي تجربة مصرح بها، راجع أسماء المتغيرات وأهدافها داخل لوحة Vercel دون كشف القيم، واعزل مفاتيح Preview/Development على مشروع QA مستقل معتمد. لا يوجد مشروع QA مستقل متحقق منه حاليًا.
- **التحقق:** لا Deploy، لا تغيير Secrets/Environment، لا DB/Auth/Storage mutation. يلزم تحقق آمن من لوحة Vercel ومراجعة إعدادات Supabase المعزولة قبل الإغلاق.

---

## HOST-VERCEL-ORDER-HOUSEKEEPING-CPU-01 — 2026-12-13

**الأولوية: P2 — الحالة: OPEN / RESOURCE RISK; ROOT CAUSE NOT ESTABLISHED.**

- **الاكتشاف:** `autoDeliverDueOrders()` و`sendFeedbackReminders()` في `web/lib/data/orders-auto.ts` تستخدمان Service Role لصيانة طلبات عبر جميع الأنشطة. استدعاؤهما موجود عند فتح صفحات طلبات المشتري والبايع والأدمن؛ كما تُشغّل صفحة الأدمن الرئيسية صيانة التسليم تلقائيًا.
- **الأثر المحتمل:** زيارات الصفحات المتكررة قد تكرر استعلامات ومسارات تحديث/إشعارات على دفعات حتى 50 طلبًا، وتزيد Function Active CPU. هذا خطر موارد واقعي يستحق القياس والتصميم، لكنه لا يثبت أنه سبب إيقاف Vercel في 15 نوفمبر؛ لا يوجد ربط زمني أو سجل تنفيذ يثبت ذلك.
- **مشكلة التزامن:** التذكيرات تعتمد قراءة/إرسال/تحديث حالة، ولا يوجد claim ذري يضمن exactly-once؛ فشل تحديث حالة الإرسال بعد إنشاء الإشعار قد يؤدي لإعادة الإرسال. توجد مراجعة تفصيلية في `docs/operations/SERVICE-ROLE-API-AUDIT-2026-12-13.md`.
- **الضابط:** لا تحذف استدعاءات الصفحات قبل بديل موثوق يحافظ على التسليم التلقائي وتوقيت التذكير. أي إعادة تصميم تحتاج claim/idempotency وحماية التزامن واختبارات على Supabase QA مستقلة. لا تستخدم قاعدة EAH الأساسية للاختبار، ولا تضف Scheduler أو مزودًا مدفوعًا دون موافقة.
- **التحقق:** مراجعة مصدر واستدعاءات فقط؛ لم يُشغّل حمل أو اختبار DB، ولم تُغيّر الجداول أو الدوال.

---

## HOST-VERCEL-CRON-SCHEDULE-REVIEW-01 — 2026-12-13

**الأولوية: P3 — الحالة: REVIEWED / NO CONFIRMED HOBBY SCHEDULE VIOLATION.**

- يحتوي `web/vercel.json` على 7 تعريفات Cron يومية. ثلاثة تعريفات منفصلة تستهدف `/api/cron/review-reminder` في 10:00 و15:00 و20:00 UTC؛ كل تعريف نفسه يعمل مرة واحدة يوميًا.
- حدود Hobby المرجعية تسمح حتى 100 تعريف Cron لكل مشروع، وتقيّد كل تعريف بتكرار لا يزيد عن مرة يوميًا. العدد والجدولة الحاليان لا يثبتان وحدهما وجود تعارض؛ لا تُحذف التعريفات أو تقلل مرات التذكير دون تحليل أثرها.
- كود المسار يراجع طلبات تم تسليمها منذ 2–24 ساعة؛ لذلك تقليل التشغيل إلى مرة واحدة يوميًا قد يفوّت نافذة تذكير لبعض الطلبات. comment داخل الملف الذي يصف التشغيل بأنه «كل ساعة» قديم مقارنة بالجدول الحالي، لكنه لا يغيّر الجدول.
- **الحالة:** لا تعديل في `vercel.json` ولا Cron settings؛ تُراجع قابلية multiple schedules لنفس المسار عند أول مراجعة إعدادات، دون نشر تجريبي.

---

## HOST-CONTEXT-MAP-NETLIFY-SKIP-01 — 2026-12-13

**الأولوية: P3 — الحالة: FIXED IN SOURCE; NO BUILD/DEPLOY TRIGGERED.**

- كان `.github/workflows/context-map.yml` ينشئ commit توثيقيًا برسالة `[skip ci]` فقط، دون `[skip netlify]`. قد يحاول ذلك تشغيل Netlify Branch Deploy على تحديث توثيقي لا يغير مجلد التطبيق `web/`.
- **الإصلاح:** أُضيف `[skip netlify]` إلى رسالة commit الآلي: `docs(context-map): auto-regenerate [skip ci] [skip netlify]`.
- **Commit:** `ece4c0afa509ca48d0918916495083400a23c8ad`.
- **التحقق:** أُعيد جلب الملف من `main` والتأكد من وجود العلامتين. لم يُشغّل GitHub Actions بسبب `[skip ci]` ولم يُطلب Netlify Build/Deploy. Vercel Git deployment guard لم يتغير.

---

---

## SEC-PHONE-LOOKUP-PRIVACY-01 — 2026-12-13
**الأولوية: P1 — الحالة: CLOSED IN APPLICATION CODE; LEGACY DB RPC RETIREMENT DEFERRED.**

- **المشكلة:** public `POST /api/find-by-phone` used a server-side service-role call to legacy `public.find_by_phone(text)` after IP rate limiting and Cloudflare Turnstile, but without a verified user session. The legacy SECURITY DEFINER lookup returned identity fields regardless of the target profile's phone-lookup privacy mode, display-name mode or avatar-hide setting. Turnstile is an abuse control, not authorization.
- **DB evidence:** read-only inspection found direct EXECUTE privileges on the old function for postgres/service_role only; anon/authenticated direct EXECUTE were false. However, the public Next.js route itself used the service role to invoke it, so the app proxy still exposed the lookup.
- **Correction:** require `auth.getUser()` with a non-anonymous user before creating the service client; derive searcher ID exclusively from that session; invoke only `search_customer_by_phone(text, uuid)`, which checks the searcher profile, applies per-user limits and implements anonymous/trust-only/full privacy modes. Use a response allowlist, generic fallback on absent privacy mode, no premium/phone/role/profile ID/bio/trust fields, and `private, no-store` caching headers. Add a sign-in prompt to the UI when the endpoint returns 401.
- **Verification:** 8 dedicated route tests, plus complete Quality Gate [49036164878](https://github.com/NExB7R/EAH/actions/runs/49036164878) **PASS — 749 tests / 135 files**; Public UI Smoke [49036164841](https://github.com/NExB7R/EAH/actions/runs/49036164841) **PASS 23/23**; CodeQL, Invariants and Context Map PASS on SHA `5377f3e`.
- **First test run:** commit `0cbf742` showed one failing assertion because the test double confused the RPC payload's domain `error` value with the transport `error`. Fixed in `5377f3e`; the application route did not need a behavior change for this test-only correction.
- **Deferred database cleanup:** old `public.find_by_phone(text)` function still exists but is no longer called by the application. Do not drop it or modify privileges on the primary DB. Prepare an isolated-DB migration only after reviewing the remaining callers and running the appropriate pgTAP suite.
- **No DB writes, migrations, grants, Auth/Storage updates or production deployment were performed.**

---

## SECURITY-PRIVATE-HMAC-RLS-01 — 2026-12-13
**الأولوية: P2 — الحالة: OPEN / REVIEWED, NO DATABASE CHANGE.**

- Supabase inventory reports RLS disabled on private.phone_search_hmac_keys (relrowsecurity=false). Treat the advisor as a real policy-hardening warning; do not silently dismiss it.
- Read-only ACL evidence: owner postgres; table ACL grants only postgres. Direct SELECT/INSERT/UPDATE checks for anon, authenticated and service_role all returned false. private schema USAGE by itself does not provide table access.
- Only application function found referencing the key is public.search_customer_by_phone(text, uuid): SECURITY DEFINER, fixed search_path pg_catalog/public, key table fully schema-qualified, EXECUTE restricted to postgres/service_role.
- web/lib/actions/phone-search.ts verifies the current session with auth.getUser(), rejects missing/anonymous sessions, and supplies user.id from that verified session to the service-role RPC. No direct API-role table access was demonstrated.
- **Decision:** no RLS SQL or policy change applied. A policy decision still requires deliberate review of the SECURITY DEFINER owner, BYPASSRLS behavior and service-only invocation. Do not grant anon/authenticated direct access to the key table.
- **Verification:** read-only table ACL and function ACL/definition inspection only; no data values, HMAC key secret, SQL writes or migrations were accessed/performed.
- **Latest QA recheck — 30 December 2026:** `private.phone_search_hmac_keys` still has RLS disabled and zero rows. Effective direct table privileges for `anon`, `authenticated` and `service_role` are false for SELECT/INSERT/UPDATE/DELETE/TRUNCATE/REFERENCES/TRIGGER. The first two roles have schema USAGE on `private`, but that alone does not grant table access; `service_role` does not have schema USAGE. `public.search_customer_by_phone(text, uuid)` is SECURITY DEFINER, owned by `postgres`, and EXECUTE is true only for `service_role` among the three API roles. The server action verifies a non-anonymous session and supplies the user ID from `auth.getUser()`. No `pgrst.db_schemas` database-role setting was found; the Supabase Dashboard Exposed Schemas setting remains inaccessible and therefore unverified. This is no direct table-access exploit demonstrated, but the RLS finding stays OPEN pending exposure review.

---

## PUBLIC-ROUTE-LANDMARKS-02 — 2026-12-13
**الأولوية: P2 (accessibility / route-title completeness) — الحالة: CLOSED AND VERIFIED.**

- **النطاق:** صفحات EAH العامة /about/presentation و/find. تم كشف الحالتين في Public UI Smoke run 49033099005 على SHA 92485c6c2ff15dbe8738c19c5eafb50523346f3f؛ اجتازت 21 صفحة وفشل اختباران.
- **الخلل الأول — العرض التقديمي:** مكوّن PresentationClient كان يرجع جذرًا من نوع div فقط، رغم أن الصفحة تمثل المحتوى الرئيسي الكامل. لم يكن هناك main landmark في الصفحة، وهو نقص دلالي/إتاحة حقيقي وليس افتراض اختبار.
- **الإصلاح الأول:** تغيّر العنصر الجذر من div إلى main مع الحفاظ على className وref ومعالجات الحركة نفسها. CSS الخاص بـ.presentation لم يتغير.
- **الخلل الثاني — البحث بالرقم:** FindPage مرر title="ابحث برقم" إلى SecondaryHero بدون Icon. عقد المكوّن يرسم SectionTitle فقط عندما يوجد الاثنان، لذلك كان عنوان القسم غائبًا فعليًا.
- **الإصلاح الثاني:** استيراد SearchIcon وتمريره إلى SecondaryHero، فأصبح العنوان ظاهرًا ومتاحًا لقارئ الشاشة.
- **تعديل الاختبار:** يتحقق الآن من main landmark على العرض التقديمي، ومن heading بعنوان «ابحث برقم» بدل البحث عن نص كان غير موجود.
- **التحقق النهائي:** SHA f1e02f2e6a0b57ca841aaaf613299ce47819abcf؛ Playwright run 49033566237 **PASS — 23 passed in 2.2m**. Quality Gate 49033566313، CodeQL 49033566302، Invariants 49033566281، Context Map 49033566253 كلها **PASS**.
- **الوقاية:** أي صفحة تستخدم SecondaryHero مع title يجب أن تزود Icon أيضًا، أو تستخدم PageHeader.title إذا كان ذلك هو النمط المقصود. صفحات العرض/الشرائح كاملة الشاشة يجب أن توفر landmark رئيسيًا مناسبًا. لا تعتمد اختبارات الوصول على محددات غير متحققة من عقد DOM.
- **الحدود:** RLS/pgTAP وباقي DB tests بقيت SKIPPED لغياب قاعدة QA معزولة. لا تم اختبار تسجيل الدخول أو الأدوار أو العمليات الحقيقية، ولم تُكتب بيانات في Supabase الأساسي.

---

## QA-PUBLIC-SMOKE-HARNESS-01 — 2026-12-13
**الأولوية: P3 — الحالة: CLOSED (TEST HARNESS CORRECTED; SECOND RUN PASSED 7/7).**

- **النطاق:** أول تشغيل لمسار `Public UI Smoke (no database)` على GitHub Actions run `49032042783`، commit `c1cc60a55d6668ab14d2a76de7aca18454e23bec`.
- **العَرَض:** فشل 4 assertions من 7 بينما 3 اجتازت. لم تظهر مشكلة في تهيئة Runner أو تثبيت الحزم أو Chrome؛ كل هذه الخطوات انتهت بنجاح.
- **الأسباب المؤكدة في الاختبار:** (1) استخدم الاختبار exact accessible name لعبارة CTA قصيرة بينما الرابط يحتوي اسم الكارت الكامل. (2) افترض وجود `main h1` في صفحات الخصوصية والشروط، لكن مكوّن LegalPage يعرض عنوان القسم عبر SectionTitle بعنوان h2. (3) أعاد الاختبار التنقل إلى الصفحة الرئيسية خمس مرات لقياس العروض المختلفة، ما أدى إلى تنقلات متكررة ومهلات غير ضرورية.
- **الإصلاح:** تعديل `.github/eah-public-no-db.spec.ts` في commit `2d1b1e43a40b669a2e2f04b2b3b2a80523c656cb`: مطابقة accessible name للكارت بالعنوان الفعلي، التحقق من محتوى قانوني ثابت مع ظهور main بدل فرض h1، وتحميل Home مرة واحدة ثم تغيير viewport.
- **التحقق بعد الإصلاح:** run `49032478836` **PASS — 7 passed in 40.8s**. يغطي Home، أربع صفحات عامة، PWA manifest، وقياس العرض من 320 إلى 1280px. Artifact المحاولة الأولى `16641397382` محفوظ لمدة 7 أيام.
- **الوقاية:** اختبارات الواجهة تتحقق من عقد DOM الفعلي وإمكانية الوصول بدل فرض نوع heading موحد على صفحات مختلفة؛ لا تعِد page navigation عند قياس responsive layout إن كان تغيير viewport يكفي.
- **حدود مهمة:** هذا تصحيح للاختبار وليس إصلاحًا لخلل في كود المنتج. الـWorkflow يستخدم عنوان Supabase مغلقًا ومفاتيح وهمية؛ لا يختبر البيانات أو RLS/Auth أو أدوار المستخدمين. وظيفة pgTAP ما زالت SKIPPED لغياب DB QA مستقلة. لا تغيرات أو كتابات على مشروع EAH الأساسي ولا نشر إنتاجي.

---

## HOST-NETLIFY-MAIN-BRANCH-DEPLOY-02 — 2026-12-13
**الأولوية: P3 — الحالة: BUILD + BRANCH DEPLOY SUCCESS CONFIRMED BY SUPPLIED NETLIFY LOG; BROWSER/RUNTIME QA OPEN.**

- **دليل النشر:** سجل Netlify المرسل من المالك يحدد `Context = branch-deploy` و`refs/heads/main`، `Build ID = 6b1dbd9292c0f358d66a3b11` و`Deploy ID = 6b1dbd9292c0f358d66a3b13`. انتهى `next build --webpack` على Next.js `16.5.0` بنجاح (33.1 ثانية)، واكتمل Netlify Build (50.9 ثانية)، ثم سُجل `Site is live` و`Site deploy was successfully initiated`.
- **دليل الأمان:** فحص Netlify عدد 4,099 ملفًا ولم يعثر على أسرار مكشوفة. تم تجميع Next.js Server Function وEdge Function؛ أظهر سجل رفع الموقع 5 ملفات جديدة ووظيفة واحدة جديدة. لا يحتوي النص المرسل على SHA commit صريح، لذلك لا نربط Deploy بتجزئة محددة دون دليل.
- **حد الإنتاج:** السياق هو `branch-deploy`، وليس `production`. إعدادات `netlify.toml` ما زالت تحتوي حواجز Production وDeploy Preview. لا يعني `Site is live` أن الموقع نُشر إنتاجيًا أو أن فحص جميع الصفحات اكتمل.
- **تحذير Next.js:** ظهر أن `middleware.ts` convention deprecated في Next.js 16. الكود الحالي `web/middleware.ts` يجمع nonce CSP وتحديث جلسة Supabase والتحكم في بادئات `/account`, `/merchant`, `/admin`, `/notifications`. توثيق Next.js يوضح أن `proxy.ts` يعمل افتراضيًا على Node.js ولا يتيح اختيار runtime؛ وتوثيق Netlify يصف Middleware بأنه يُنفذ عبر Edge Functions. لذلك لا تشغّل codemod أو rename آليًا قبل اختبار تكافؤ runtime على Netlify، خصوصًا CSP nonce وcookies وredirects والحماية. المرجع: https://nextjs.org/docs/app/api-reference/file-conventions/proxy وhttps://docs.netlify.com/build/frameworks/framework-setup-guides/nextjs/overview/.
- **تحذير Serwist:** سجل البناء يقول إن التسجيل التلقائي غير مفعل بسبب `register: false`. لكن الكود يحتوي `web/components/sw-register.tsx` داخل `app/layout.tsx` ويسجل `/sw.js` يدويًا عبر `navigator.serviceWorker.register` مع `updateViaCache: 'none'`؛ المسار موجود، لكن لا نعتبر PWA runtime مكتملًا قبل فحص `navigator.serviceWorker.controller`، التفعيل، offline fallback، وWeb Push من متصفح فعلي. المرجع: https://serwist.pages.dev/docs/next/configuring/register.
- **إصدار إضافة Netlify:** البناء استخدم `@netlify/plugin-nextjs@5.16.10` وسجل أن `5.16.11` أحدث. هذا تحذير تحديث غير حاجب؛ لم يُغير package/lockfile في هذه المهمة لأن البناء نجح، ويُراجع كتحديث مستقل بعد تثبيت smoke test للمعاينة.
- **المتبقي:** زيارة معاينة `main--eah-app.netlify.app` عبر جلسة المستخدم، وفحص الصفحة الرئيسية/الاستكشاف/تفاصيل النشاط ومسارات البايع والأدمن، وحالة Service Worker و`/manifest.webmanifest` مع Response Headers/Request ID. تعذر على أداة الويب الوصول إلى نطاق المعاينة الخاصة؛ لا تُعطل Site Protection لحل ذلك.

---
## INSIGHTS-CATEGORY-RLS-COMPAT-01 — 2026-12-12
**الأولوية: P2 — الحالة: SOURCE FIX + UNIT REGRESSION TESTS; QUALITY GATES PASS; PRIVATE MAIN BRANCH DEPLOY CONFIRMED; RUNTIME QA AND DATABASE MIGRATION STILL OPEN.**

- الفجوة المكتشفة: getCategoryComparison في web/lib/data/insights.ts كان يقرأ النشاط المستهدف ثم الأنشطة المنافسة عبر عميل جلسة المستخدم نفسه. بعد تطبيق عقد businesses_public_select الذي يحصر القراءة العامة المباشرة في anon، يستطيع مالك النشاط/الأدمن قراءة نشاطه المستهدف عبر RLS لكن لن يستطيع البايع قراءة صفوف الأنشطة المنافسة؛ كانت المقارنة ستظهر صفر نشاطات ومتوسط فئة صفرًا في صفحة تقارير البايع وتوليد التقرير الذكي.
- نطاق التأثير الحالي: هذا تعارض مستقبلي مع Migration 20261211120000_restrict_direct_business_reads_to_public_anon.sql؛ الترحيل لا يزال Git-only ولم يُطبق على قاعدة EAH الأساسية. لذلك لم نسجل عطل تشغيل حي ناتجًا عن هذا التغيير.
- الإصلاح المصدرّي: صار التحقق من حق جلسة المستخدم في قراءة النشاط المطلوب يتم أولًا عبر عميل الجلسة/RLS. فقط بعد نجاح هذا التحقق، يقرأ عميل الخادم الحقول العامة اللازمة للمقارنة (id, rating_avg, rating_count) من الأنشطة المنشورة ويستبعد بادئات QA الثلاث. لم يعد هناك اعتماد على قراءة صفوف المنافسين بدور authenticated، ولم تُضف حقول مالك أو بيانات خاصة إلى الإسقاط.
- اختبار الانحدار: أضيف web/lib/data/insights.test.ts لاختبار نجاح التحقق قبل إنشاء Service Client، منع استخدامه عند رفض RLS، استبعاد عدم وجود أنشطة مقارنة مؤهلة، تصفية النشر وبادئات QA، حساب المتوسط، وسلوك الفشل المغلق. تم الاحتفاظ أيضًا باختبار hasPublishedMenu الموجود قبل التعديل.
- **تصحيح مسار Netlify أثناء التنفيذ:** commit الاختبارات `3706bb2c` حمل `[skip netlify]` بالخطأ رغم أنه عدّل ملف اختبار داخل `web/`. وطبقًا لتوثيق Netlify، الوسم على آخر commit يتخطى Deploy للمجموعة كلها؛ لذلك سيُدفع commit مصدر/اختبار جديد دون الوسم لبدء Deploy يشمل كل التغييرات المتخطاة. لم يتم تعديل `netlify.toml` أو إضعاف حماية Production/المعاينة.
- **CI النهائي على SHA التطبيق `8702044a9f22c718c85bd8375f1c7f70214cc384`:** Quality Gate `49028981604` وCodeQL `49028981525` وInvariants `49028981566` وContext Map `49028981625` كلها **PASS**. نجحت TypeScript وESLint وPrettier للملفات المعدلة وPrettier الشامل (informational) وStylelint وWebpack Build وQA fixture safety وUnit Tests وproduction npm audit وKnip وjscpd. RLS job تخطت Supabase CLI/Postgres/pgTAP/migrations/RLS Audit لغياب مشروع QA مستقل؛ **SKIPPED وليس PASS**.
- **Netlify:** commit `8702044` غير موسوم بـ`[skip netlify]` وأُرسل بعد commit الاختبارات الموسوم؛ توثيق Netlify يقول إن commit غير الموسوم التالي يبدأ Deploy يتضمن التغييرات التي تم تخطيها. لم نتمكن من قراءة لوحة Netlify أو تأكيد Deploy جديد بحالة Ready؛ المعاينة لا تزال خاصة، وآخر Ready موثق هو `6b1c8b2532dcd33497230163`. لا تعتبر Trigger متوقعًا إثبات نشر ناجح.
- **Vercel:** حالة GitHub الوحيدة الظاهرة على SHA `8702044` هي Failure من سياق Vercel بسبب حظر نشر على مستوى الحساب. هذا ليس فشلًا في Quality Gate أو دليلًا على فشل Netlify.
- حدود التحقق: لم يتم تشغيل Vitest محليًا هنا؛ اختبارات الوحدة نجحت في CI. لا اختبار RLS/pgTAP أو Runtime/Browser/Visual QA، ولا تعديل DB/Auth/Storage أو نشر Production.

---

## HOST-NETLIFY-NO-BASE-CHANGE-01 — 2026-12-12
**الأولوية: P3 — الحالة: ROOT CAUSE CONFIRMED; FIRST MAIN BRANCH DEPLOY READY; TEMPORARY OVERRIDE REMOVED.**

- **العَرَض:** أظهرت سجلات Netlify: `Failed during stage 'checking build content for changes': Canceled build due to no content change` ثم `No changes detected in base directory. Returning early from build.` ولم تبدأ مراحل Building أو Deploying في هذه المحاولات.
- **السبب الجذري المؤكد:** ملف `netlify.toml` يحدد `base = "web"`. الـCommit `7705cf64` الذي ظهر في سجل Netlify غيّر `docs/NEW_SESSION_BRIEF.md` فقط، ولم يغيّر أي ملف داخل `web/`. لذلك اكتشف Netlify عدم وجود محتوى جديد ضمن مجلد التطبيق وتخطى البناء عمدًا. لم يكن هذا خطأ TypeScript أو npm أو Next.js أو Netlify Next.js Runtime، ولم يكن فشلًا في تجميع التطبيق.
- **تصحيح التصنيف:** عبارة `Canceled` وحدها لا تكفي لتصنيف العملية كفشل بناء. عندما يوضح السبب `No content change` تكون العملية no-op متوقعة. البحث في Netlify عن SHA `f47a617a` لم يعرض Deploy مطابقًا؛ لا يجوز اختراع سجل نشر أو اعتبار عدم ظهوره دليلًا على نجاح بصري.
- **إثبات مسار البناء:** أضيف مؤقتًا `ignore = "false"` داخل `[context.branch-deploy]` فقط في commit `3fa073cc` لاختبار أول Branch Deploy خاص. أظهرت لوحة Netlify أن النشر أصبح **Ready**، Deploy ID `6b1c8b2532dcd33497230163`، واكتملت مراحل Initializing وBuilding وDeploying وCleanup وPost-processing. أظهر فحص Netlify عدم اكتشاف أسرار مكشوفة.
- **إزالة المعالجة المؤقتة:** حُذف `ignore = "false"` في commit `78477ad5`. الإعداد الحالي يعيد اكتشاف تغييرات المحتوى افتراضيًا؛ لم تتغير قواعد تخطي Production أو Deploy Preview، ولم يحدث نشر Production.
- **تكرار مؤكد — 2026-12-12:** السجل الذي أرسله المالك على `main` تكرر فيه نفس الإلغاء. مقارنة `78477ad5...215e9aa1` أثبتت أن التحديثات الأربعة بعد إعادة تفعيل change detection غيّرت سبعة ملفات توثيق فقط (`AGENTS.md` وملفات `docs/`) ولم تغيّر أي ملف داخل `web/`. لذلك لا توجد نسخة تطبيق جديدة يلزم نشرها، والإلغاء الحالي no-op متوقع.
- **قاعدة منع التكرار:** قبل Retry أو تعديل إعدادات البناء، افحص سبب الإلغاء والـCommit المعني وقارن الملفات المتغيرة بمجلد الأساس الفعلي (`web/`). لا تنشئ commit فارغًا أو تعدّل README/Docs لمجرد إجبار Netlify على البناء، ولا تحتفظ بـ`ignore = "false"` كإعداد دائم. عند الحاجة الحقيقية لاختبار إعداد استضافة أو Runtime لأول مرة، يكون أي تجاوز مؤقتًا داخل Branch Deploy فقط، موثقًا بوضوح، ويُزال بعد أول تحقق ناجح. لا تمس قواعد Production ولا تخفف حماية المعاينة.
- **منع المحاولات غير الضرورية مستقبلًا:** أي commit توثيقي فقط لا يغيّر `web/` أو مدخلات بناء Netlify يجب أن يحمل `[skip netlify]` في رسالة الـcommit. لا يُستخدم هذا الوسم مع أي تغيير في التطبيق أو الاعتمادات أو إعدادات البناء.
- **ما لم يُثبت:** حالة Ready تثبت اكتمال مسار Build/Deploy للمعاينة فقط. لا تثبت سلامة التصفح الفعلي أو تسجيل الدخول أو رفع الملفات أو manifest أو تجربة الهاتف. اختبارات RLS/pgTAP ما زالت متخطاة لعدم وجود قاعدة QA منفصلة؛ لا يوجد أي إذن لتطبيق migrations على قاعدة EAH الأساسية.
- **المراجع:** `netlify.toml`؛ commits `3fa073cc` و`78477ad5`؛ Deploy ID `6b1c8b2532dcd33497230163`؛ سجل التغيير في `docs/DEVLOG.md` ومعيار التوثيق في `AGENTS.md`.

---

## DB-CHILD-BRANCH-LOCATION-07 — 2026-12-11
**الأولوية: P2 — POLICY HARDENING STAGED; NO CURRENT CHILD ROWS; QA RUNTIME TEST BLOCKED.**

- Live policy catalog inspection found `business_branches.branches_public_read` and `business_locations.bl_read_public` relied on a published-parent check but did not explicitly use `private.is_public_non_qa_business`, unlike the active offer, media, contact, review and comment policies.
- Read-only row counts showed `business_branches = 0` and `business_locations = 0`, including zero QA-linked rows. An anonymous direct branch query failed closed with a parent-table permission error; no branch/location disclosure was established. Do not classify this as a confirmed live data leak.
- Added Git-only migration `web/supabase/migrations/20261211121000_scope_branch_and_location_reads_to_public_businesses.sql`. It scopes public reads to the shared non-QA parent helper, keeps branch reads active-only, narrows the branch owner/admin `ALL` policy from `PUBLIC` to `authenticated`, and preserves owner/admin private reads and writes.
- Added `web/supabase/tests/branch-location-qa-visibility.test.sql` (12 assertions) for anon/authenticated visibility, genuine public rows, synthetic prefixes, authenticated-only branch owner policy and owner/admin policy preservation.
- CI migration chain now includes `20261211095233_scope_public_child_resources_and_hide_site_design_drafts.sql` before migrations depending on its private helper, plus the new branch/location migration and test. The RLS job still skips all database execution because no dedicated non-production QA project is configured. Neither migration nor test has been applied/run.

---

## DB-BUSINESSES-DIRECT-SELECT-06 — 2026-12-11
**الأولوية: P1 — CONFIRMED LIVE ROW EXPOSURE; FIX STAGED; RUNTIME VERIFICATION BLOCKED BY ISOLATED QA.**

- Read-only transactional checks against the live primary database returned all **50** published `qa-test-*` businesses to both `anon` and an authenticated non-owner when selecting the granted `slug` column directly from `public.businesses`. Each check ended with `ROLLBACK`; no data changed.
- Table-level `SELECT` privilege checks return false for both browser roles, but limited column-level SELECT grants are present. The live permissive `businesses_public_select` policy still targets `anon, authenticated` and checks publication only; it does not exclude synthetic prefixes. This is why a table-level privilege check alone missed the exposure.
- The public `search_businesses` RPC does exclude synthetic prefixes, but that is not a substitute for direct PostgREST/RLS protection.
- Staged migration: `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql`. It replaces only `businesses_public_select` with an anon-only, published, three-prefix-excluding policy; owner/admin policies are retained and verified by a migration guard.
- Regression coverage: 7 assertions in `business-direct-read-role-boundary.test.sql`, plus 2 direct parent-read assertions in the 95-assertion `public-qa-fixture-boundary.test.sql`. CI on code SHA `f47a617a` passed Quality Gate `48861982533`, CodeQL `48861982620`, Invariants `48861982448` and Context Map `48861982637`; RLS/pgTAP steps were skipped because no isolated QA URL exists.
- The primary EAH database is forbidden as a QA target. No migration or write was performed; runtime remediation remains open until a dedicated non-production QA project passes the tests, and any later primary-database change is separately authorized.

---


## DB-LEGACY-SELF-SERVICE-RPC-04 — 2026-12-11
**الأولوية: P1 — الحالة: HARDENING MIGRATION AND REGRESSION COVERAGE STAGED; LIVE PRIMARY PROJECT UNCHANGED.**

- Live read-only function inspection found `public.start_chat(uuid,text)` accepts any published business but does not enforce the published non-QA helper. A hidden, published QA fixture could therefore be targeted by a caller who knows its UUID, despite being absent from public search.
- `public.request_promo_post(uuid,text,text)` verifies the caller is the owner and serializes requests, but the live definition does not require a published non-QA parent.
- `public.reply_to_review(uuid,text)` verifies owner identity but does not require an approved review or an empty reply field before updating. The reviewed `docs/migrations/2026-12-02-public-search-definer-hardening.sql` adds those boundaries and is included in the isolated-QA CI migration chain.
- Added `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` with an inline published/non-QA predicate for `start_chat`, matching all three synthetic slug prefixes without depending on the legacy public/private helper naming split. Added `start-chat-qa-boundary.test.sql` (2 behavioural assertions); the 95-assertion public boundary suite verifies the broader RPC contracts.
- The new migration and the older reviewed RPC hardening migration have not been applied to the primary EAH database. They must be validated on a dedicated non-production QA project first. Do not call the current live RPC contracts fully fixed.

---

## DB-PARTNER-INVITATION-RACE-05 — 2026-12-11
**الأولوية: P2 — الحالة: SOURCE MIGRATION STAGED; RUNTIME TEST BLOCKED BY ISOLATED QA.**

- Live `accept_partner_invitation(uuid)` checks `status = 'pending'` but reads without `FOR UPDATE` and updates without a conditional pending predicate, so a concurrent accept/reject can race. Live `reject_partner_invitation(uuid)` verifies the caller is the invitee but neither locks the row nor verifies pending status; the invitee can call it after acceptance and change the invitation back to rejected. The source migration adds `FOR UPDATE` and pending-only transitions to both.
- The staged migration `20261211115000_harden_start_chat_and_partner_invitation_transitions.sql` locks the invitation row, rechecks pending status after the lock, and uses a conditional update.
- Three static assertions were added to `security-definer-rpc-boundaries.test.sql`. CI now includes this test and migration, but the RLS job skipped DB execution because no isolated QA URL is configured.

---

## DB-FOREIGN-KEY-INDEXES-03 — 2026-12-11
**الأولوية: P2 — الحالة: MIGRATION AND TEST STAGED; LIVE ADVISOR FINDINGS REMAIN UNTIL ISOLATED QA.**

- Supabase Advisor identified missing supporting indexes for `business_subscriptions.approved_by`, `standing_events.admin_id` and `standing_events.user_id`. Read-only constraint/index catalog review confirmed the FK definitions and no obvious matching index.
- Added `web/supabase/migrations/20261211114000_index_reviewed_foreign_key_columns.sql` with additive B-tree indexes only; no existing index is dropped or changed.
- Added `web/supabase/tests/foreign-key-indexes.test.sql` with 3 assertions for valid, ready indexes.
- The migration and pgTAP file are Git-only and have not been applied or run. The live advisor warning remains open until the migration is validated on a dedicated non-production QA database and any later database application is separately approved.

---

## DB-SERVER-READ-PRIVILEGES-02 — 2026-12-11
**الأولوية: P1 — الحالة: FIXED IN SOURCE; MIGRATION STAGED; RUNTIME/PGTAP BLOCKED BY ISOLATED QA.**

- فحص كتالوج PostgreSQL للقراءة فقط أكد أن `public.badge_catalog` و`public.standing_events` عليهما RLS ولا توجد سياسات، ولا يملك anon أو authenticated أو service_role صلاحية SELECT. لم تُقرأ صفوف حساسة.
- `getBadgeCatalogWithStatus()` يستخدم Service Client بعد تحقق هوية المستدعي وأن الهدف هو الحساب نفسه أو أدمن؛ لكن صلاحية SELECT على `badge_catalog` غير موجودة، لذا فشل القراءة يتحول إلى خطأ عبر `requireSuccessfulQuery`.
- `getStandingEvents()` كان يستخدم عميل authenticated عاديًا على `standing_events` الذي لا يمنح هذا الدور SELECT. عُدل المصدر لاستخدام `createAdminServiceClient()` مع حارس الأدمن والتعامل fail-closed.
- أضيفت migration `20261211113000_grant_server_reads_for_badges_and_standing_events.sql` لإعطاء SELECT فقط إلى service_role على الجدولين، مع إبقاء anon/authenticated بلا SELECT ومنع منح DML. أضيف اختبار pgTAP `server-only-table-read-grants.test.sql` بخطة 14 assertion.
- Migration واختبار SQL موجودان في Git فقط ولم يُطبقا أو يُشغلا. لا توجد قاعدة QA مستقلة متصلة؛ لا يجوز اختبارهما على قاعدة EAH الأساسية. يلزم QA منفصل ثم موافقة منفصلة لأي تطبيق لاحق على قاعدة المنتج.
- CI على كود SHA `42797a79`: Quality Gate `48857336019` وCodeQL `48857336042` وInvariants `48857335982` وContext Map `48857335978` PASS؛ وظيفة RLS/pgTAP تخطّت Supabase CLI وPostgreSQL وpgTAP وmigrations والاختبارات بسبب عدم وجود QA منفصلة. لا تسجل مشكلة صلاحيات قاعدة البيانات كإصلاح runtime مكتمل.

---

## DOC-QA-SAFETY-POLICY-01 — 2026-12-11
**الأولوية: P1 — الحالة: FIXED IN DOCUMENTATION; ISOLATED QA DATABASE STILL BLOCKED.**

- كانت `AGENTS.md` و`docs/HANDOFF.md` تحتويان تعليمات قديمة قابلة للتنفيذ لمسار `same-project-prelaunch`، رغم أن كود الحارس ووثائق QA الأحدث ألغت هذا الاستثناء.
- تم توحيد تعليمات الأمان في `AGENTS.md` و`docs/HANDOFF.md` و`docs/SECURITY.md` و`docs/TEST_ENVIRONMENT.md`. النصوص القديمة بقيت كسجل تاريخي مع وسمها بوضوح بأنها ملغاة وغير قابلة للتنفيذ.
- الحظر الحالي يشمل Seeder وCleanup وPlaywright E2E وQA migrations وFixture Registry وpgTAP على قاعدة EAH الأساسية. الهدف الوحيد المسموح هو مشروع QA منفصل غير إنتاجي وموافق عليه.
- تحققت قراءة الملفات بعد التحديث. آخر CI للكود على SHA `c0d06fbb`: Quality Gate 730/730، CodeQL وInvariants وContext Map PASS. RLS/pgTAP في CI SKIPPED؛ لا يُسجل نجاحًا. لا يوجد مشروع QA منفصل مؤكد بعد.
- لا تغييرات على الكود أو قاعدة البيانات أو بياناتها أو الأسرار أو Netlify/Vercel؛ لم يُنفذ Deploy.

---

## PWA-MANIFEST-401-01 + PWA-UNSPLASH-CSP-02 — 2026-12-11
**الأولوية: P2 — الحالة: UNSPLASH CSP FIXED + CI VERIFIED; MANIFEST 401 OPEN — REQUIRES NETLIFY RESPONSE HEADERS.**

- Chrome سجّل `GET /manifest.webmanifest → 401` على معاينة `main--eah-app.netlify.app`. Route manifest في `web/app/manifest.ts`، والـMiddleware يحمي فقط بادئات `/account` و`/merchant` و`/admin` و`/notifications`؛ manifest ليس محميًا بمصادقة التطبيق.
- مصدر 401 لا يُحسم من Console وحده. Netlify يوثق أن SSO token ينتهي بعد ساعة ويقدم `Netlify-Site-Protection-Expires-In` لقياس الوقت المتبقي. يجب فحص Response Headers وRequest ID من Network داخل جلسة Netlify الفعلية.
- **إصلاح الصور:** أضيف `https://images.unsplash.com` إلى `connect-src` فقط. تم تحديث مخزن العامل إلى `eah-public-images-v3` مع حذف v2، وإضافة regression test لقبول روابط Unsplash العامة.
- **تحديث PWA:** `SwRegister` يستخدم `updateViaCache: 'none'` حتى يعيد المتصفح التحقق من ملف العامل بدل الاحتفاظ بنسخة قديمة.
- **Commits:** `6e72dab7`، `ad378a16`، `da67c199`، `c0d06fbb`.
- لا تضعف حماية Netlify، ولا تستثنِ manifest من Site Protection، ولا تفتح المعاينة للعامة لمجرد إزالة 401. لم يحدث Deploy يدوي أو Production deploy.
- **التحقق:** Quality Gate [48787439627] PASS على SHA `c0d06fbb`: 730/730 اختبارًا عبر 133 ملفًا، Webpack Build وTypeScript وESLint وPrettier للملفات المعدلة وStylelint وQA fixture safety وnpm audit للإنتاج (0 vulnerabilities) وKnip وjscpd PASS. CodeQL [48787439606] وInvariants [48787439675] وContext Map [48787439605] PASS. Prettier الشامل رصد 409 ملفات ضمن الدين التاريخي غير الحاجب، وESLint سجل 28 تحذيرًا دون أخطاء. RLS/pgTAP في CI **SKIPPED** لعدم وجود QA DB مستقلة، وليس PASS.
- **المتبقي:** تأكيد Branch Deploy تلقائيًا على Netlify، ثم التحقق من صور Unsplash وعدم وجود Workbox `no-response`، وفحص ترويسة حماية Netlify لتحديد سبب manifest 401.

---

## PUBLIC-DISCOVERY-RPC-07 — 2026-12-11
**الأولوية: P2 — الحالة: FIXED IN DEVELOPMENT DATABASE — pgTAP 12/12 PASS.**

- البحث العام كان يعيد كل نشاط منشور، بما فيها أنشطة الاختبار. تم استبعاد بادئات `qa-test-` و`demo-` و`eah-qa-test-` مع تثبيت `search_path`.
- دوال عد المتابعين أصبحت تعمل فقط على النشاط المنشور غير التجريبي. العد الجماعي يقبل أول 100 UUID حسب ترتيب الإدخال عبر `WITH ORDINALITY` من غير افتراض lower bound للمصفوفة، ويتجاهل القيم الفارغة ويزيل التكرارات.
- `has_feature` و`get_referral_settings` ليس لهما أي استدعاء في التطبيق، ويكشفان إعدادات مزايا الباقات وحوافز الإحالة؛ تم تقييد EXECUTE إلى service_role.
- دالة عرض الإعلان بقيت عامة مع تثبيت search_path، كما بقيت دوال فحص صلاحية الأدمن لتوافق سياسات RLS.
- pgTAP **12/12 PASS**. الأنشطة الـ50 الحالية كلها fixtures؛ لا يوجد نشاط حقيقي غير تجريبي منشور، لذلك البحث العام لا يعرض بيانات التجربة. لم تتغير بيانات الأنشطة أو الاشتراكات.

## PUBLIC-CHILD-PRIVACY-06 — 2026-12-11
**الأولوية: P1 — الحالة: FIXED IN DEVELOPMENT DATABASE — pgTAP 30/30 PASS.**

- أزيلت القراءة العامة لسجلات الإعجاب ومتابعة سلاسل التعليقات؛ المستخدم المسجل يرى سجلاته فقط.
- التعليقات المعتمدة والتقييمات وتصنيفات الطعام والمنيو وكتابات نشاط المستخدم أصبحت مرتبطة بنشاط منشور وغير تجريبي. القراءة العامة للمحتوى تتبع صلاحية النشاط الأب.
- جدول `site_designs` كان يحتوي سجل تصميم واحدًا ونسخة `draft_data`، وكان مكشوفًا للقراءة العامة. سُحبت صلاحيات anon وسياسة القراءة العامة وأُبقيت صلاحيات الأدمن خلف RLS.
- خادم التعليقات كان يفتقد صلاحية SELECT على `business_comments` و`comment_thread_follows` رغم استخدام Service Client لهما. مُنح SELECT فقط دون كتابة، واستمرت قراءة الإعجابات الشخصية من حساب المستخدم.
- أُغلقت إمكانية استدعاء دوال صيانة صور الوسائط من المتصفح، مع بقاء Trigger المزامنة قائمًا.
- اختبارات pgTAP **30/30**. لم تتغير البيانات: 50 نشاطًا و3 اشتراكات ببصمات مطابقة؛ سجل تصميم واحد بمسودة؛ صفر تعليقات/إعجابات/متابعات/تقييمات/منيو/تصنيفات/سجلات نشاط.
- Supabase Advisor: 8 anon SECURITY DEFINER، و65 authenticated SECURITY DEFINER، و0 mutable search_path، و0 RLS initplan، و139 multiple permissive policies. تسوية بقية التحذيرات مستمرة حسب الجدول والاستخدام، وليس بسحب جماعي للصلاحيات.

## AUDIT-PHONE-SEARCH-RLS-INITPLAN-05 — 2026-12-11
**الأولوية: P3 — الحالة: FIXED IN DEVELOPMENT DATABASE — pgTAP 4/4 PASS.**

- أربع سياسات SELECT في `audit_events` و`phone_search_log` كانت تستدعي `auth.uid()` مباشرة داخل predicate.
- تم تحويلها إلى `(SELECT auth.uid())` مع الحفاظ على نفس نطاق الوصول (الأدمن الأعلى يرى الكل، والمستخدم يرى سجلاته فقط).
- pgTAP **4/4** PASS. تحذير Supabase Advisor `auth_rls_initplan` انخفض من 4 إلى **0**.
- تحذير multiple permissive policies ما زال 148 ويُراجع بشكل منفصل.

## MERCHANT-ORDER-SETTINGS-PRIVACY-04 — 2026-12-11
**الأولوية: P1 — الحالة: FIXED IN DEVELOPMENT DATABASE — pgTAP 9/9 PASS.**

- كانت سياسة `mos_select_authenticated USING (true)` تسمح لأي حساب مسجل بقراءة إعدادات استقبال الطلبات لأي نشاط. الجدول كان فارغًا (0 صفوف)، لكن السياسة كانت ستكشف حالة التوقف ومدة التسليم وبعض مؤشرات إدارة الطلبات عند بدء الاستخدام الحقيقي.
- أزيلت السياسة بترحيل `20261211094514_scope_merchant_order_settings_rls_and_grants`.
- أصبحت القراءة والتحديث عبر RLS محصورين في مالك النشاط والأدمن؛ الحساب المسجل يستطيع تحديث أعمدة التوقف المؤقت ومدة التسليم فقط. لا توجد صلاحيات للزائر، والـService Role يحتفظ بصلاحيات CRUD اللازمة لمسارات الخادم دون TRUNCATE.
- pgTAP **9/9** PASS. RLS ما زال مفعّلًا، وعدد صفوف الجدول صفر قبل/بعد.
- Advisor multiple permissive policies انخفض من 149 إلى 148. باقي السياسات ما زالت بحاجة مراجعة فردية، ولم نسحبها جماعيًا.

## USER-BADGES-LEGACY-RPC-03 — 2026-12-11
**الأولوية: P2 — الحالة: FIXED IN DEVELOPMENT DATABASE — pgTAP 5/5 PASS.**

- كان `public.get_user_badges(uuid)` مكشوفًا كـSECURITY DEFINER RPC ويمكن طلب شارات أي UUID مباشرة. لم يوجد أي استدعاء له في التطبيق؛ مسار الشارات الحالي في `web/lib/data/badges.ts` يتحقق من `canReadBadgeTarget()` ثم يقرأ عبر Service Client من جهة الخادم.
- طبّقنا `20261211094310_lock_unused_user_badges_rpc`: fixed search_path وسحب EXECUTE من PUBLIC وanon وauthenticated وservice_role، مع إبقاء تعريف الدالة للتوافق/التدقيق.
- اختبارات pgTAP **5/5** ناجحة. انخفضت تحذيرات anon SECURITY DEFINER إلى 8، وauthenticated إلى 65. لم تتغير الأنشطة أو الاشتراكات.

## STANDING-RPC-PRIVACY-02 — 2026-12-11
**الأولوية: P1 — الحالة: FIXED IN DEVELOPMENT DATABASE — pgTAP 38/38 PASS.**

- كانت `public.can_interact(uuid)` تقبل UUID أي مستخدم وترجع حالة الالتزام وسبب التقييد وموعد انتهائه، مع EXECUTE للزائر والمستخدم المسجل. تم تقييدها بحيث المستخدم المسجل لا يفحص إلا حسابه، و`service_role` فقط يستطيع فحص حساب آخر بعد تحقق الخادم.
- طبّقنا `20261211093457_can_interact_caller_scope` ثم تصحيح اختبار الدور ثم `20261211093925_can_interact_validate_service_jwt_claims`؛ النسخة النهائية تتحقق من `auth.jwt()->>'role'` باستخدام JWT claims الفعلية.
- طبّقنا `20261211093517_tighten_standing_and_trigger_rpc_permissions`: صيانة انتهاء العقوبات وفحص Trigger أصبحت خدمة خادم فقط، ودالة إدارة الالتزام تتحقق من الأدمن والحساب المستهدف وحالة الإجراء وتستخدم row lock، ودوال الـTriggers لم تعد قابلة للاستدعاء المباشر من المتصفح.
- pgTAP: **9/9** لاختبار خصوصية `can_interact` (بما في ذلك own account / other account / valid service-role JWT) و**29/29** لاختبار صلاحيات الصيانة والدوال وبقاء الـTriggers متصلة.
- Supabase Advisor: تحذيرات anon SECURITY DEFINER انخفضت من 14 إلى 8، وتحذيرات mutable search_path من 5 إلى 0. لا تزال 65 وظيفة SECURITY DEFINER متاحة للمستخدم المسجل، ويجب تدقيقها حسب الاستخدام بدل سحب صلاحياتها دفعة واحدة.
- المتبقي: leaked-password protection disabled، و4 auth RLS init-plan warnings، و149 multiple permissive-policy warnings. لا نسجلها كإصلاحات مكتملة.
- لم تتغير بيانات الأنشطة أو الاشتراكات: 50 نشاطًا و3 اشتراكات، مع تطابق البصمة الكاملة قبل/بعد.
- CI المحدث بعد إضافة ملفات هذه الترحيلات والاختبارات لم يُنفّذ بعد. لا يوجد Deploy أو تعديل أقفال الاستضافة.

## BUSINESS-OWNER-LINK-AUTO-TRIAL-TRIGGER-01 — 2026-12-11
**الأولوية: P1 — الحالة: FIXED IN DEVELOPMENT DATABASE — DATABASE REGRESSION 3/3 PASS; SELLER END-TO-END LINKING PENDING.**

- كان Trigger `public.businesses_grant_trial` يشغّل الدالة `public.grant_trial_on_owner()` بصلاحية `SECURITY DEFINER` عند إنشاء النشاط أو تغيير `owner_profile_id`. الدالة كانت تنشئ اشتراك `trial` تلقائيًا، وتختار أول باقة نشطة، دون مسار موافقة صريح أو تحقق كافٍ من استحقاق التجربة.
- أُزيل الـTrigger والدالة بترحيل `20261211092523_business_owner_link_disable_legacy_auto_trial`، وأُضيف runtime marker مضبوط الأنواع في `public.app_settings` حتى لا تُفتح واجهات وإجراءات ربط المالك إلا بعد إزالة الأثر القديم.
- فُعّل pgTAP 1.3.3 في schema `extensions` بترحيل `20261211092634_enable_pgtap_for_development_database_tests`. اختبار `web/supabase/tests/business-owner-trial-trigger-removal.test.sql` نجح **3/3**: لا Trigger قديم، لا دالة قديمة، وقيمة marker صحيحة بالأنواع الدقيقة.
- اختبار إضافي داخل معاملة مؤقتة غيّر مالك نشاط مؤهل إلى ملف موجود، وتحقق من عدم إنشاء اشتراك، ثم نفذ `ROLLBACK`. لم يُحفظ ربط مالك تجريبي.
- بصمات قبل/بعد الترحيل متطابقة: 50 صفًا في `businesses` و3 في `business_subscriptions`. لم يتم حذف/تنظيف/تعديل أي نشاط أو اشتراك، ولم يتم إنشاء تجربة لأي نشاط.
- لا يوجد حتى الآن حساب بايع حقيقي في `user_roles`؛ الموجود الوحيد `super_admin`. لذلك اختبار مسار اختيار بايع حقيقي من لوحة الأدمن ما زال مطلوبًا، ولا يُسجل كاختبار واجهة ناجح.
- **Quality Gate [48754472713]: PASS** على commit الكود `9692e97cdd4084c5adcec0b9781b215241bfb692`: 125 ملف اختبار / 700 اختبار ناجح؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وproduction npm audit (0 vulnerabilities) وKnip وjscpd اجتازت. CodeQL [48754472742] وInvariants [48754472788] وContext Map [48754472830] نجحت. فحص Prettier لكامل المستودع ما زال يرصد تنسيقًا قديمًا غير حاجب، وjscpd سجّل 99 clone ضمن فحصه غير الحاجب.
- مسار RLS/pgTAP في CI ظل **SKIPPED** لأن workflow ما زال يشترط متغير اتصال QA منفصل؛ هذا لا يُسجل كنجاح. اختبار pgTAP المحدد نُفذ مباشرة على بيئة التطوير ونجح 3/3.
- المراجعة الحالية لا تغلق تنبيهات Supabase Advisor الأخرى أو اختبارات RLS/عزل البيانات الشاملة. حالة Vercel ما زالت فشلًا منفصلًا بسبب حظر الحساب؛ قفل إنتاج Netlify وDeploy Previews لم يتغير ولم يحدث نشر عام.

## إغلاق خطأ Stylelint وتنظيف حركة زر التثبيت — 2026-12-10

### STYLELINT-EMPTY-INSTALL-BLOCK-01
**الحالة: FIXED IN CODE — QUALITY GATE PASS.**

- بعد إزالة الحركة المستمرة من زر تثبيت التطبيق، بقي block فارغ `.installBtn {}` ثم قاعدة Reduced Motion منفصلة تشير إلى class لم يعد مستخدمًا.
- أزيلت class `styles.installBtn` من JSX، والـblock الفارغ، والقاعدة اليتيمة؛ بقيت classes `iconBtn` و`iconGold` المسؤولة عن مظهر وسلوك الزر.
- Stylelint الذي كان يفشل على CSS الفارغ نجح في التشغيل النهائي بعد التنظيف؛ لم نغيّر آلية تثبيت التطبيق.

### STATUS-MOTION-REDUCTION-01
**الحالة: FIXED IN CODE — QUALITY GATE PASS.**

- أزيلت الحركة المستمرة من status/loading/notification/support/search shared states. Skeletons لا تنبض أو تتحرك باستمرار؛ حالات التحميل ثابتة.
- بقيت انتقالات hover/press/entry قصيرة وهادئة، مع قواعد صريحة لتقليل الحركة. تم تهذيب hover scale والأزمنة المتبقية لتتطابق مع EAH timing.

### A11Y-PROGRAMMATIC-SCROLL-REDUCED-MOTION-01
**الحالة: FIXED IN CODE — QUALITY GATE PASS ON IMPLEMENTATION SHA; MANUAL DEVICE REVIEW PENDING.**

- كانت عدة مواضع تمرير برمجي تفرض `behavior: 'smooth'` مباشرة، فتتجاوز تفضيل تقليل الحركة في المتصفح رغم وجود قاعدة CSS عامة لـ`prefers-reduced-motion`.
- أضيف `getPreferredScrollBehavior()` في `web/lib/utils/motion.ts` لقراءة تفضيل النظام مركزيًا؛ يعيد `auto` عند طلب تقليل الحركة أو عند عدم توفر `matchMedia`/فشل قراءتها، ولا يعيد `smooth` إلا عند عدم طلب التقليل.
- تم توصيله بمواضع التمرير السبعة: RowCarousel (scrollBy/scrollTo)، SectionNav، ScrollToTop، BusinessActions، ChipScrollHandler، Merchant OrderRow، وAdmin New Business Wizard.
- `web/lib/utils/motion.test.ts` يغطي تفضيلات الحركة وحالات fallback، بالإضافة إلى contract check يضمن استخدام helper في المستهلكين السبعة وعدم رجوع فرض `smooth` المباشر.
- **Quality Gate [48746407233]: PASS — 685/685 اختبارًا عبر 124 ملفًا** على SHA `d7db7a1b677d5015b4e8e872fd8d45a4de0f8f13`. TypeScript وESLint وPrettier وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit للإنتاج وKnip وjscpd PASS.
- **CodeQL [48746407178] وInvariants [48746407241] وContext Map [48746407194]: PASS.**
- RLS/pgTAP: **SKIPPED** لغياب قاعدة QA مستقلة؛ لا يُسجل ذلك كنجاح لاختبارات قاعدة البيانات. لا DB writes أو تغييرات استضافة أو Deploy.
- يبقى التحقق اليدوي عبر المتصفح من reduce/no-preference ومقاسات 320/360/390px وtablet/desktop مطلوبًا.

### Final verification — 2026-12-10
- Quality Gate [48653378985]: **PASS — 674/674 اختبارًا عبر 122 ملفًا**؛ Webpack وTypeScript وESLint وPrettier وStylelint وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd PASS.
- CodeQL [48653378996] وInvariants [48653379146] وContext Map [48653379222]: **PASS**.
- ESLint: صفر errors و23 warnings غير حاجبة.
- RLS/pgTAP: **SKIPPED** لعدم وجود قاعدة QA مستقلة؛ ليست PASS.
- لا DB writes/migrations/seeds/cleanup أو Deploy/hosting changes.
- HEAD الكودي: `600c3286714bd27bec7937384e126f96a9338a36`.

---

## منظومة الحركة المتجاوبة ومراجعة الوصول — 2026-12-10

### RESPONSIVE-MOTION-SYSTEM-01
**الحالة: IMPLEMENTED IN CODE — QUALITY GATE PASS; MANUAL VISUAL REVIEW PENDING.**

- أضيف غلاف route عبر Next.js `template.tsx` لإعادة دخول أول عنصر في الصفحة عند انتقال App Router، بدل تحريك شجرة المستند/الـlayout كاملة.
- الحركة CSS-only باستخدام opacity/transform composited؛ مدة 280ms افتراضيًا و220ms على الهاتف. أضيف دخول الشريط السفلي ومؤثرات اختيارية للبطاقات والأزرار.
- احترام `prefers-reduced-motion` صريح: تعطيل route/dock/stagger/enter والانتقالات والتحويلات الخاصة بعناصر الحركة عند اختيار `reduce`.
- انتقالات الهيدر جرى تهذيبها لتغيير الخلفية والحدود والظل والشفافية، وليس موضع الحاوية.
- لا يوجد JavaScript observers/timers/listeners مخصصة للحركة. الـprimitives اختيارية ولم تُفرض على جميع مكونات المنصة دفعة واحدة.
- لم يتم فحص بصري عبر المتصفح بعد؛ يلزم فحص 320/360/390px وtablet/desktop، والتأكد من عدم وجود flicker أو CLS/تعارض مع sticky/fixed headers، مع تجربة إعداد reduce motion فعليًا.

### QA-PREVIEW-OFFER-ID-BOUNDARY-01
**الحالة: FIXED IN CODE — QUALITY GATE PASS; DATABASE/PRIVATE-HOST RUNTIME TEST PENDING.**

- أصبحت IDs العروض تُستخرج من قائمة الأنشطة التي أعادتها قراءة المعاينة الخاصة واجتازت بوابة التصريح، بعد مطابقة بادئة QA.
- استعلام عروض المعاينة يتطلب authorization flag وقائمة IDs غير فارغة، ويقيد `business_id IN (fixture IDs)` مع كون النشاط والعرض منشورين وضمن الجدولة؛ ثم يطبق فحص العلاقة مرة أخرى دفاعيًا. هذا القيد يسبق حد النتائج، فلا تُفقد عروض Fixtures عند وجود عروض حقيقية أحدث أو كثيرة.
- اختبار مساعد IDs يغطي uniqueness وdemo/qa/batch prefixes واستبعاد الأنشطة الحقيقية. اختبارات علاقة الـbusiness تغطي object/array.
- فشل استعلام الأنشطة أو المرشحين لا يتحول إلى عرض عام؛ يرجع catalogue فارغًا داخل مسار المعاينة فقط.
- **لم يتم تشغيل الـruntime على Netlify أو Supabase**؛ البوابة تعتمد أيضًا أن تكون Site Protection الخاصة فعالة وأن تطابق `NEXT_PUBLIC_SITE_URL` وHost المضبوطين. لا تغير Private access لتجربة هذا التعديل.

### Verification — 2026-12-10
- Quality Gate [48651798153]: **PASS — 674/674 اختبارًا عبر 122 ملفًا**؛ Webpack Build وTypeScript وESLint وPrettier وStylelint وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd PASS.
- CodeQL [48651798232] (#2688): **PASS**؛ اكتمل التحليل بعد تسجيل النسخة الأولى من هذا التوثيق، ونجحت بوابات CodeQL وInvariants وContext Map على HEAD `600c3286714bd27bec7937384e126f96a9338a36`.
- Invariants [48651798862] وContext Map [48651798248]: PASS.
- ESLint: صفر errors و23 warnings غير حاجبة.
- RLS/pgTAP: SKIPPED لعدم وجود قاعدة QA مستقلة؛ ليست PASS.
- لا DB writes/migrations/seeds/cleanup، ولا Deploy أو تغييرات استضافة.
- SHA الكودي: `c9d63f682b8ffcc408ecfb24b38845601a3a4a78`.

---

## تحديث الإعلان ومعاينة بيانات العرض القديمة — 2026-12-10

### MERCHANT-AD-REQUEST-TOGGLE-A11Y-01
**الحالة: FIXED IN CODE — QUALITY GATE PASS.**

- زر فتح نموذج طلب الإعلان كان يختفي عند الفتح، ويظل `aria-expanded=false` بينما النموذج ظاهر؛ وكانت `aria-controls` تشير إلى عنصر غير موجود عند الإغلاق.
- الزر أصبح ثابتًا مع نص وأيقونة يتبدلان بحسب الحالة. `aria-expanded` متزامن، و`aria-controls` موجود فقط عند تركيب النموذج. الإغلاق من الزر الرئيسي أو زر الإغلاق الداخلي يعيد الحالة الصحيحة.
- اختبارات تغطي الفتح، والإغلاق من المسارين، وتطابق وجود عنصر النموذج مع حالة ARIA.

### ADMIN-AD-CREATIVE-PREVIEW-DUPLICATE-01
**الحالة: FIXED IN CODE — QUALITY GATE PASS.**

- بطاقة مراجعة الأدمن كانت تعرض عنوان الإعلان في العنوان الخارجي وداخل معاينة التصميم مرة أخرى.
- أضيف `showTitle` للمعاينة المشتركة؛ يبقى عنوان البطاقة الدلالي في الأدمن مرة واحدة، وتبقى معاينة البايع تعرض العنوان كما سيبدو.
- وُحد وصف المعاينة إلى «تصوّر تقريبي». المعاينة غير تفاعلية ولا تجعل روابط المعلن قابلة للنقر، مع رفض عناوين URL غير الآمنة.

### QA-LEGACY-DEMO-FIXTURE-BOUNDARY-01
**الحالة: IMPLEMENTED IN CODE — EXACT PRIVATE-HOST GATE; LIVE/DATABASE VERIFICATION NOT PERFORMED.**

- أصبحت بادئة `demo-*` القديمة تصنّف كـQA fixture بجانب `qa-test-*` و`eah-qa-test-*`.
- أضيفت مرشحات إلى مصادر البحث والاقتراحات والـsitemap والبيانات العامة والإحصاءات وصفحات الحساب/الإدارة حتى لا تدخل Fixtures القديمة ضمن الاكتشاف العام أو أرقام المنصة.
- معاينة Fixtures تتطلب طلبًا صريحًا وHost يطابق `main--eah-app.netlify.app` مع `NEXT_PUBLIC_SITE_URL` مضبوطًا على الأصل نفسه، أو صلاحية الأدمن، أو opt-in تطوير محلي فقط. لا تتغير إعدادات Site Protection في هذا التعديل.
- بيانات النشاط التجريبي في المعاينة تُعرض للقراءة فقط مع تعطيل وسائل التواصل والطلبات.
- تم توحيد اختبار العلاقة المضمنة لعرض الـFixture حتى تشمل عروض `demo-*` القديمة أيضًا. لا توجد كتابات أو migrations على Supabase.
- **شرط تشغيلي:** يجب أن تظل معاينة Netlify خاصة ومقصورة على فرع `main`؛ كود Host gate ليس بديلًا عن حماية الاستضافة.

### Verification — 2026-12-10
- Quality Gate [48649799781]: **PASS — 672/672 اختبارًا عبر 121 ملفًا**؛ TypeScript وESLint وPrettier وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit الكامل/الإنتاج (صفر ثغرات) وKnip وjscpd PASS.
- CodeQL [48649799850] وInvariants [48649799756] وContext Map [48649799877]: **PASS**.
- ESLint: صفر errors و23 warnings غير حاجبة.
- RLS/pgTAP: **SKIPPED** لغياب قاعدة QA مستقلة؛ ليست PASS.
- لا DB writes أو migrations أو seed/cleanup، ولا Deploy أو تغييرات استضافة.
- HEAD: `11fc1ce166ed64e588166a0333c020967d096cb9`.

---

## متابعة قائمة التنقل وربط المالك وقياسات الإحصاءات — 2026-12-10

### MENU-DRAWER-FOCUS-TRAP-01
**الحالة: FIXED IN CODE — QUALITY GATE / CODEQL / INVARIANTS / CONTEXT MAP PASS.**

- كانت مصيدة التركيز لا تطابق ترتيب Tab الحقيقي؛ لم تشمل كل عناصر HTML القابلة للتركيز، وقد تحتسب روابط داخل مجموعات `details` مغلقة.
- أضيف `getMenuDrawerFocusableElements` لاستبعاد hidden/inert/aria-hidden وCSS المخفي والمعطل و`tabindex` السالب، مع الحفاظ على `summary` الأصلي القابل للفتح.
- اختبار regression يغطي Escape وإعادة التركيز وقفل/استعادة scroll وحدود Tab وShift+Tab والعناصر المخفية والمعطلة.

### ADMIN-OWNER-LINK-PAUSE-UX-01
**الحالة: FIXED IN APPLICATION CODE — LIVE DATABASE GATE REMAINS CLOSED.**

- واجهة إنشاء النشاط كانت تعرض اختيار حساب رغم أن `createBusiness` يرفض ربط المالك ما لم يكن runtime marker الآمن مفعّلًا لإزالة أثر الـlegacy trial trigger.
- صفحة الأدمن لا تجلب مرشحي الربط إلا بعد `requireAdmin` وجاهزية marker. عند توقف المسار تُعرض رسالة واضحة، ويظل إنشاء مسودة بلا مالك ممكنًا.
- أُضيف فصل صريح بين توقف runtime وتعذر تحميل قائمة المرشحين، مع retry. لا تُرسل IDs قديمة محفوظة في `useDraft`، ولا تُعرض على أنها مالك مرتبط في المراجعة.
- بوابة `isBusinessOwnerLinkRuntimeReady` بقيت محايدة للأدوار لأنها مشتركة بين إجراءات الأدمن والبايع؛ التفويض يتم في صفحة الأدمن وإجراءاته، وفي إجراء البايع كلٌ بحسب دوره.
- **لا تفعيل للـmarker ولا تطبيق Migration**؛ إزالة الـlegacy trigger وإثباتها يجب أن يحدثا في QA DB مستقلة أولًا.

### MERCHANT-APPLICATION-PAUSE-UX-01
**الحالة: FIXED IN APPLICATION CODE — RUNTIME AVAILABILITY STILL PENDING.**

- نموذج تقديم نشاط البايع لم يعد يظهر عندما مسار ربط المالك غير جاهز. تظهر رسالة توقف مؤقت وتمنع إدخال بيانات سينتهي الإجراء برفضها.
- لا تغيير في إجراء الحفظ أو الجلسات أو صلاحيات البايع أو قاعدة البيانات.

### INSIGHTS-MENU-METRIC-01
**الحالة: FIXED IN CODE — QUALITY GATE PASS.**

- تم فصل عدد الصور المنشورة عن عدد صور `media_type=menu` المنشورة؛ إضافة صورة نشاط عادية لا تعني أن المنيو موجود.
- حساب اكتمال النشاط لا يعاقب غير المطاعم لغياب المنيو، وتم توضيح أن المقارنة مع متوسط الأنشطة المنشورة من نفس النوع وليس «المنافسين».
- أزيلت نسب uplift غير المسندة، وصُحح وصف الطلبات إلى مؤكد/مسلّم بدل الادعاء أن جميعها اكتملت.
- اتجاهات الزيارات والطلبات تقارن إجمالي الفترتين، واتجاه التقييم يحتاج حدًا أدنى من العينات في الفترتين.

### VOICE-SEARCH-CANCEL-01
**الحالة: FIXED IN CODE — QUALITY GATE / CODEQL PASS.**

- إلغاء البحث الصوتي يتخلص من التسجيل بدل تمرير جزء غير مكتمل إلى Whisper، ويفصل callbacks ويوقف مسارات الصوت ويلغي طلب النسخ إن كان جاريًا.
- أضيفت اختبارات لتأكيد الإلغاء مقابل النسخ الطبيعي وإلغاء Web Speech Recognition دون قبول نتيجة متأخرة.

### Verification — 2026-12-10
- Quality Gate [48647989109]: **PASS — 664/664 اختبارًا عبر 120 ملفًا**؛ TypeScript وESLint وPrettier وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (صفر ثغرات كاملة وإنتاج) وKnip وjscpd نجحت.
- CodeQL [48647989080] وInvariants [48647989145] وContext Map [48647989042]: **PASS**.
- RLS/pgTAP: **SKIPPED** لغياب قاعدة QA مستقلة. لا تعتبرها PASS.
- لا DB writes أو migrations/seeds/cleanup، ولا نشر أو تغيير إعدادات الاستضافة. Vercel status خارجي blocked على مستوى الحساب.
- HEAD الكودي: `9d44507c8ca92a781819a959a9b49878c1c9ff07`.

---

## QA-PRIVATE-FIXTURE-PREVIEW-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE / CODEQL / INVARIANTS / CONTEXT MAP PASS; PRIVATE PREVIEW VISUAL VERIFY PENDING.**

- كانت معاينة Fixtures المنشورة في الصفحات العامة تتطلب دور `super_admin` داخل EAH، كما كانت روابط المعاينة مخفية من قائمة الزائر. هذا منع اختبار الواجهة كزائر/مشتري/بايع على بيئة المعاينة.
- أضيفت بوابة server-side تتحقق من طلب `qaPreview=1` ومن تطابق العنوان المضبوط حرفيًا `https://main--eah-app.netlify.app` مع ترويسة Host `main--eah-app.netlify.app`. يظل مسار `super_admin` قائمًا، وتظل علامة التطوير المحلي محصورة في `NODE_ENV=development`.
- تم جعل قارئ QA مركزيًا و`server-only`، ثم تمرير حالة إتاحة الروابط فقط كقيمة Boolean إلى القائمة. لا تكفي query string أو إظهار الروابط وحدهما لتجاوز البوابة في السيرفر.
- إسقاط قراءة تفاصيل QA يزيل `contacts` و`contactOptions` ويوقف flags الطلب وWhatsApp والطلب الإلكتروني. صفحات المعاينة لا تعرض التقييمات أو التعليقات أو إجراءات التفاعل.
- لا تغيير على RLS أو grants أو schema أو migrations أو خدمة الإعلانات العامة. إعلانات Fixtures المستهدفة تظل مستبعدة من العرض العام. بيانات `demo-*` القديمة أصبحت ضمن معاينة التطبيق الخاصة للقراءة فقط؛ هذا لا يثبت عزلها على مستوى PostgREST/RPC، ويتطلب QA DB مستقلة واختبارات pgTAP قبل إغلاق حد قاعدة البيانات.
- أضيفت اختبارات regression للبوابة والمضيف والتفاصيل الآمنة والقائمة. تم إصلاح أخطاء TypeScript/أنواع القوائم خلال CI، وإزالة تكرار heading من معاينة الإعلان لتحسين بنية العناوين وإصلاح اختبار القائمة.
- **Quality Gate [48644492022]:** PASS — 646/646 اختبارًا عبر 115 ملفًا. TypeScript وESLint وPrettier وStylelint وWebpack Build وQA fixture safety وnpm audit (0 ثغرات كاملة، وإنتاج ناجح) وKnip وjscpd نجحت. **CodeQL [48644491643] وInvariants [48644491858] وContext Map [48644491685]:** PASS.
- **قيد تحقق:** خطوات RLS/pgTAP الفعلية SKIPPED لعدم وجود قاعدة QA غير إنتاجية مستقلة؛ لا تعتبر RLS PASS. التحقق البصري من رابط المعاينة الخاصة لم يُنفذ بعد. يلزم التأكد أن حماية Netlify ما زالت Private وعلى فرع main فقط.
- **SHA:** `2d99c400b88aa29883a87c8153548edf5a1fda4c`. Vercel check الخارجي failure بسبب حظر الحساب، وليس فشل جودة الكود؛ لم يحدث deploy أو DB write.

- **متابعة واجهة المعاينة — 2026-12-10:** كانت اللافتة الرئيسية تعرض رابط إنشاء نشاط إداريًا لكل الزوار. أصبح رابط الإدارة مشروطًا بدور `super_admin` على الخادم؛ يرى غير الأدمن رابط الاكتشاف العام فقط. أضيف اختباران للحالتين.
- **آخر تحقق CI على تغيير اللافتة [48646045695]:** Quality Gate PASS — **648/648 اختبارًا عبر 115 ملفًا**. TypeScript وESLint (21 تحذيرًا، 0 أخطاء) وPrettier وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit للإنتاج وKnip وjscpd اجتازت. **CodeQL [48646045654] وInvariants [48646045813] وContext Map [48646045638]:** PASS.
- RLS/pgTAP الفعلية ظلت SKIPPED لغياب قاعدة QA منفصلة. التحقق البصري على Netlify الخاص لم يكتمل. لم يحدث deploy أو تغيير في خصوصية الاستضافة أو DB writes. SHA تعديل اللافتة: `58d6e87b86455eb309e50928aa693460a1687589`.

---

## MOBILE-DOCK-MENU-STATE-01 — 2026-12-10

**الحالة: FIXED IN APPLICATION CODE — QUALITY GATE / CODEQL / INVARIANTS / CONTEXT MAP PASS.**

- زر «المزيد» في الشريط السفلي كان يطلق حدث فتح القائمة لكن لا يعكس حالة الحوار الحقيقية في `aria-expanded`، كما كانت `aria-controls` تشير إلى عنصر لا يكون موجودًا عندما تكون القائمة مغلقة.
- تم نشر حالة فتح/إغلاق القائمة من `FloatingCapsule` إلى `MobileAppNavigation` عبر حدث `eah:menu-state`. أصبح `aria-expanded` متزامنًا، وأصبح `aria-controls` مشروطًا بوجود القائمة.
- أضيف اختبار regression يغطي الحالة المغلقة والمفتوحة والعودة للإغلاق.
- Quality Gate `48640379638` ✅ — 635/635 اختبارًا عبر 113 ملفًا؛ CodeQL `48640379525` ✅؛ Invariants `48640379999` ✅؛ Context Map `48640379515` ✅.
- لا تغيير على DB أو إعدادات الاستضافة. RLS/pgTAP تخطّى لغياب قاعدة QA مستقلة؛ لا يعتبر PASS.

---

## PWA-MANIFEST-401-01 — 2026-12-10

**الحالة: SOURCE AUTH GUARD NOT RESPONSIBLE; HOST RESPONSE HEADERS REQUIRED.**

- `web/app/manifest.ts` يولد مسار `/manifest.webmanifest`.
- `web/middleware.ts` يحمي فقط بادئات `/account` و`/merchant` و`/admin` و`/notifications`. مسار Manifest عام، لذلك لا يدخل فرع فرض تسجيل الدخول ولا يستدعي `supabase.auth.getUser()`.
- لا يوجد دليل من المصدر وحده يثبت الجهة التي أصدرت 401. حماية معاينة Netlify الخاصة احتمال قائم، لكنه غير مثبت دون Response Headers للطلب.
- لا تعطّل Private preview ولا تغيّر إعدادات Site Protection. المطلوب قراءة Status + Response Headers للطلب `manifest.webmanifest` لتحديد طبقة الرفض.

---

## LIVE-MERCHANT-ORDER-SETTINGS-READ-01 — 2026-12-09

**الأولوية: P1 — LIVE POLICY TOO BROAD; FIX STAGED IN GIT; NO LIVE ROWS.**

- السياسة الحية `mos_select_authenticated` تسمح لأي مستخدم مسجل بقراءة كل صفوف `merchant_order_settings` عبر `USING (true)`. الحقول تشمل عدّادات الطلبات الفائتة، وأوقات الإيقاف، وسبب التعليق، وإعدادات استقبال الطلبات.
- عدد الصفوف الحية وقت الفحص = 0؛ لذلك لا يوجد محتوى صفوف مكشوف حاليًا، لكن السياسة غير مقيدة وتصبح مؤثرة بمجرد إنشاء إعدادات أنشطة.
- لا يوجد مسار مشتري يحتاج قراءة الجدول مباشرة: التحقق العام وإرسال الطلب يستخدمان service client؛ صفحات البايع/الأدمن تقرأ عبر سياسة `mos_select_own` بعد التحقق من النشاط/الدور.
- الإصلاح المرحلي: حذف `mos_select_authenticated` فقط، مع الإبقاء على `mos_select_own`، من `docs/migrations/2026-12-02-public-child-qa-boundary.sql`. أضيف اختباران pgTAP للتحقق من غياب القراءة العامة وبقاء قراءة المالك/الأدمن؛ ملف suite أصبح 88 assertion.
- **لم تُطبق Migration على Supabase.** pgTAP غير مثبت ولا توجد QA DB مستقلة أو Backup متحقق منه؛ الحالة DB verification SKIPPED. لا تمنح GRANT جديدًا ولا تحذف السياسة الحية يدويًا.

المرجع: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

---

## Ads server-only access correction — 2026-12-09

**الحالة: FIXED IN APPLICATION CODE — QUALITY GATE / CODEQL / INVARIANTS / CONTEXT MAP PASS; LIVE RUNTIME QA PENDING.**

- قاعدة EAH لا تمنح `anon` أو `authenticated` أي SELECT/INSERT/UPDATE/DELETE على `public.ads`؛ لا توسّع الصلاحية.
- قوائم البايع والأدمن، طلب الإعلان وإلغاؤه، الموافقة/الرفض/الإيقاف/الاستئناف، مؤشرات الجلسة، إثراء قائمة المستخدمين والتصدير أصبحت تستخدم server client بعد فحص هوية الأدمن أو دور البايع وملكية النشاط. لا direct browser table access متبقي في مسارات التطبيق التي تمت مراجعتها.
- فشل تحميل سجل الإعلان أصبح مميزًا عن القائمة الفارغة؛ نموذج البايع لا يسمح بطلب جديد عند تعذر تحميل السجل، ولوحة الأدمن لا تعرض أصفارًا مضللة.
- استئناف إعلان متوقف يدعم تعديل المواعيد، ويرفض نهاية غير صالحة، ويستخدم compare-and-set على الحالة والمواعيد السابقة مع audit before/after.
- CI على `49b6507b`: Quality Gate 48389096118 ✅، CodeQL 48389095688 ✅، Invariants 48389095717 ✅، Context Map 48389096090 ✅؛ 589/589 Vitest عبر 102 ملفًا. RLS/pgTAP تخطّى DB setup/tests لغياب QA مستقلة؛ ليس PASS.
- لا DB write أو GRANT أو migration أو نشر. لا تزال دورة runtime للإعلانات غير مختبرة لأن الجداول الحية فارغة.

مرجع: `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`.

---

## Current security and release status — 2026-12-09

**Authoritative audit:** `docs/operations/LIVE_DATABASE_AUDIT_2026-12-09.md`. Older entries below preserve the evidence as recorded at the time; this current block overrides stale status text when later read-only verification supersedes it.

- **Fixed and live-verified:** ad insertion requires the `merchant` role with admin bypass; profile SELECT is self-only; order insertion requires the caller's non-null profile ID; nine private business columns are not selectable by browser roles; business activity SELECT is self-only. See EAH-003 through EAH-008 in `docs/DEVLOG.md`.
- **P1 — live public QA exposure:** `search_businesses` currently returns 50 historical QA activities through direct RPC. The database has 50 published QA activities and 10 published offers attached to them. Parent/child visibility policies and RPC hardening are prepared in Git but not live.
- **P1 — sensitive RPCs:** `can_interact(uuid)` still exposes cross-account standing data to browser-role calls; `expire_standings()` can be called by browser roles and mutates standing; `check_trigger_status(text,text)` exposes trigger metadata; `admin_manage_standing(...)` retains an anon EXECUTE ACL. Do not use blanket revocation.
- **Legacy ad campaign RPC:** `get_active_ad(...)` has no current application callsite, is schema-drifted and was still API-executable. The staged hardening migration now disables API-role execution and the pgTAP boundary suite tests it; the current suite contains 88 assertions.
- **Database verification gate:** pgTAP is not installed; no dedicated QA database or verified private backup exists. Never mark RLS/pgTAP as passed because CI skipped it.
- **Hosting:** no Production deployment. Vercel's external status is account-blocked; Netlify must remain private branch preview only.

---

## ADS-SLOT-SERVING-CAPACITY-01 — 2026-12-07

**الحالة: FIXED IN APPLICATION CODE — Quality Gate pending.**

- السبب: الاستعلام العام كان يجلب سجلًا واحدًا صراحةً رغم أن بعض المساحات تسمح بثلاثة إعلانات متزامنة، ومكوّن العرض كان يستخدم `ads[0]` ويتجاهل بقية النتائج.
- الإصلاح: حد الجلب الافتراضي يُشتق من `ad_slots.max_concurrent`، ويعرض المكوّن كل الإعلانات التي يعيدها الاستعلام. العرض متعدد الإعلانات شبكة على الشاشات الكبيرة ومسار تمرير أفقي على الهاتف. يمكن للمتصل طلب حد أقل من سعة المساحة، ولا يمكنه تجاوزها.
- لوحة الأدمن تعرض عدد الإعلانات بحالة نشطة مقابل الحد المسجل؛ الرقم إرشادي حسب الحالة فقط ولا يحسب تداخل الفترات أو يحجز المواعيد. واجهة الأدمن توضح هذا الحد صراحةً.
- الحدود: هذه ليست آلية حجز ذرية للسعة؛ اعتماد طلبين متزامنين لا يزال يحتاج قفلًا/معاملة قاعدة بيانات مستقلة واختبارات QA قبل اعتباره مانعًا كاملًا للازدحام.

---

## ADS-MODERATION-NOTIFICATIONS-01 — 2026-12-07

**الحالة: FIXED IN APPLICATION CODE — Quality Gate pending.**

- البايع لم يكن يتلقى إشعارًا عند اعتماد طلب الإعلان أو رفضه أو إيقافه أو استئنافه.
- بعد نجاح انتقال الحالة وسجل التدقيق، يحاول الخادم إرسال إشعار محفوظ داخل المنصة مع رابط لوحة الإعلانات. فشل الإشعار لا يعكس أو يلغي قرار المراجعة المحفوظ.
- لا يتم إنشاء إشعار عند فشل تغيير حالة الإعلان.

---

## AD-APPROVAL-SCHEDULE-OVERRIDE-01 — 2026-12-07

**الحالة: FIXED IN APPLICATION CODE — GitHub Quality Gate pending.**

- الخلل: إجراء موافقة الأدمن كان يضع بداية الإعلان على الوقت الحالي إذا لم يرسل النموذج تاريخًا بديلًا، ويمسح النهاية إلى `NULL`. هذا كان يستبدل المواعيد التي حفظها البايع عند إرسال الطلب.
- الإصلاح: الإجراء يقرأ بداية ونهاية الطلب المعلّق من قاعدة البيانات، ويحافظ عليهما ما لم يُرسل الأدمن قيمة بديلة صريحة. تُفسّر القيم المدخلة في النموذج كتوقيت القاهرة، ويُرفض تاريخ النهاية السابق أو غير اللاحق للبداية.
- أضيفت اختبارات وحدات لحفظ المواعيد الأصلية، وتغييرها من الأدمن، والقيم الافتراضية، والتواريخ غير الصالحة/المنتهية.
- الحدود: لم يتم إجراء أي تعديل على قاعدة البيانات أو Migration أو RLS. لا يُغلق هذا البند نهائيًا إلا بعد نجاح Quality Gate واختبار دورة الموافقة على بيئة QA معزولة.

---

## SUBSCRIPTION-PENDING-REQUEST-RACE-2026-12-06

**الحالة: APPLICATION HANDLING FIXED; DATABASE INDEX IS STAGED IN ATOMIC V3 MIGRATION; LIVE ENFORCEMENT PENDING.**

- فحص طلب الاشتراك المعلق وحده لا يمنع إدخال طلبين متزامنين.
- Migration الإصدار الذري v3 تحتوي بالفعل على `business_subscriptions_one_pending_idx`، لكن اعتمادها/وجودها في قاعدة EAH الحية لم يُثبت بعد. التطبيق الآن يميّز تعارض هذا القيد ويرجع رسالة مفهومة بدل خطأ عام.
- تمديد الاشتراك أصبح compare-and-set على `id + status + expires_at`، لمنع عمليتي تمديد متزامنتين من الكتابة فوق انتهاء بعضهما.
- يلزم فحص الفهرس على QA ثم تفعيل Runtime marker بعد مراجعة migration؛ لا تغيير على قاعدة EAH الحية.

---

## ADS-INSERT-MERCHANT-ROLE-RLS-2026-12-06

**الحالة: FIXED IN LIVE RLS — POLICY VERIFIED READ-ONLY ON 2026-12-09; pgTAP STILL PENDING.**

**التحقق الحي الأحدث في 2026-12-09:** استعلام `pg_policies` يؤكد أن `ads_insert` أصبح يشترط `user_roles.role = 'merchant'` مع استثناء صريح للأدمن. هذا يغلق الملاحظة القديمة الخاصة بنقص شرط الدور على مستوى السياسة. ما زال pgTAP غير منفذ لغياب قاعدة QA مستقلة؛ لا تخلط تحقق الكتالوج باختبار سلوك كل دور فعليًا.

- سياسة `ads_insert` القديمة كانت تشترط ملكية النشاط وحالة `pending`، لكنها لا تشترط دور `user_roles.role = merchant`. يمكن نظريًا تجاوز حارس Server Action عبر PostgREST إذا ظل حساب المالك يحمل دورًا آخر.
- أضيفت Migration تعيد بناء سياسة الإدراج مع شرط الدور، وتحافظ على استثناء `super_admin`، وأضيف assertion مستقل في pgTAP.
- لا تُطبق Migration قبل QA مع حساب customer يملك سجل نشاط، وحساب merchant مالك، والأدمن، ونجاح الاختبارات الفعلية. لم يحدث أي تعديل في Supabase الحية.

---

## BUSINESS-TYPE-REJECTION-CONSTRAINT-01

**الحالة: SOURCE MIGRATION MISMATCH — CORRECTIVE MIGRATION + pgTAP PREPARED; QA / LIVE CATALOGUE VERIFICATION PENDING.**

- الإشارة: تطبيق `rejectBusinessType()` يحفظ القيمة `rejected`، بينما ملف إنشاء القيد في `2026-10-19-custom-business-type.sql` يسمح فقط بـ`approved` و`pending`.
- الأثر المحتمل: إذا كان القيد المنشور مطابقًا لملف Migration القديم، فإن رفض النوع المخصص سيفشل عند قاعدة البيانات رغم أن إجراء الخادم يتعامل مع النتيجة كعملية عادية.
- المعالجة في Git: أُضيفت Migration لتوسيع القيد إلى الحالات الثلاث، واختبار pgTAP للتحقق من وجود القيد، تعريفه، وصحته وعدم وجود قيم غير مدعومة.
- الحدود: لا يمكن تأكيد أن القيد الحي يطابق ملف Migration دون فحص QA/كتالوج القاعدة. لم تُطبق Migration على Supabase. يلزم تشغيلها على QA مستقلة ونجاح pgTAP قبل تطبيق مصرح به.

---

## MERCHANT-ACTION-ROLE-OWNER-SPLIT-2026-12-06

**الحالة: FIXED IN APPLICATION CODE — QUALITY GATE, CODEQL, INVARIANTS AND CONTEXT MAP PASS; DATABASE RLS AND FULL JOURNEY E2E REMAIN OPEN.**

- السبب: عدد من إجراءات البايع وواجهات API كان يتحقق من جلسة المستخدم وملكية النشاط فقط، من دون اشتراط الدور المخزن `merchant`. هذا يخالف الفصل المعتمد بين الدور وملكية النشاط.
- الإصلاح: أُضيف `requireMerchantBusiness()` كحارس خادمي موحّد يتحقق من جلسة غير مجهولة، ودور `user_roles.role = merchant`، وملكية النشاط المطابقة تمامًا لـ `owner_profile_id`. فشل قراءة الجلسة أو الدور أو النشاط يغلق العملية.
- التغطية: تعديل النشاط، الطلبات وإعداداتها، العروض، الإعلانات، الفروع، الاشتراكات والتجربة، QR، التقارير، وتصدير الطلبات ورفع صور نشاط البايع. التقارير تحتفظ باستثناء الأدمن الصريح فقط.
- الاختبارات: 4 حالات لقرار الدور/الملكية، و7 سيناريوهات للحارس الخادمي نفسه. Quality Gate على `d63f107` اجتاز 93 ملف اختبار و534 اختبارًا، وTypeScript وESLint وPrettier للملفات المعدلة وStylelint وWebpack Build وQA fixture safety وproduction audit (0 vulnerabilities) وKnip وjscpd؛ كما نجح CodeQL وInvariants وContext Map.
- الحدود: اختبار RLS/pgTAP الفعلي في CI ما زال متخطّيًا لعدم وجود قاعدة QA معزولة. لم تُغيّر سياسات Supabase أو GRANTs أو بياناته. يلزم اختبار مباشر بدور المشتري والبايع والأدمن على QA واختبار الرحلات الكاملة قبل إغلاق عزل البيانات.

---


## LIVE-SUPABASE-DEFINER-EXPOSURE-2026-12-06

**الحالة: P1 — OPEN — LIVE DATABASE PERMISSIONS UNCHANGED; HARDENING MIGRATIONS ARE GIT-ONLY.**

Advisor snapshot (read-only): 14 SECURITY DEFINER functions callable by `anon`, 69 callable by `authenticated`, 5 mutable search_path functions, leaked-password protection disabled, 149 multiple-permissive-policy warnings and 4 RLS init-plan warnings. No critical-severity Advisor findings were returned in this check. These counts require function-by-function review; they do not justify blanket revocation.

Direct catalog inspection reconfirmed:

| RPC | Live finding | Remediation already in Git / remaining |
|---|---|---|
| `can_interact(uuid)` | SECURITY DEFINER; anon/authenticated EXECUTE; arbitrary UUID returns standing and, for restricted/suspended, reason and expiry. Confirmed cross-account disclosure | `2026-11-20-can-interact-scope-authenticated-user.sql` scopes to self or service_role with pgTAP coverage; not applied |
| `expire_standings()` | SECURITY DEFINER, mutable search_path; anon/authenticated EXECUTE; mutates expired profile standings and writes standing_events | `2026-12-02-public-search-definer-hardening.sql` pins search_path and grants execution only to service_role; unapplied. No active app/cron caller was found |
| `check_trigger_status(text,text)` | SECURITY DEFINER; anon/authenticated EXECUTE; returns trigger existence/enabled status for submitted names | Same migration restricts execution to service_role; unapplied |
| `get_user_badges(uuid)` | SECURITY DEFINER; anon/authenticated EXECUTE; returns badge history for arbitrary UUID | Same migration removes direct browser execution; unapplied; no active app RPC call site found |

The current Quality Gate on `64017f93af07ad4d7713f6aa6451a1dbb73ca85d` passed code/build/test/security-code checks; the RLS/pgTAP job skipped all actual DB steps due to the missing dedicated non-production DB. This is not a DB security pass.

**Required closure:** establish an approved QA DB, verified backup, apply the reviewed migration chain there, pass pgTAP as anon/authenticated/service_role, inspect remaining SECURITY DEFINER functions and Auth impact, then separately authorize any production migration. No SQL writes or permission changes occurred in this audit.

---

## Netlify public-read permission failures and empty public catalogue — 2026-12-06

| المعرّف | الحالة | الأثر / الدليل | الإجراء / ما تبقى |
|---|---|---|---|
| NETLIFY-PUBLIC-COMMENTS-ANON-READ-01 | FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS PASS; NETLIFY RUNTIME CHECK PENDING | سجلات Supabase أظهرت `401` مع `PostgREST 42501` لقراءة `business_comments` باستخدام publishable key. منح `anon SELECT` غير موجود عمدًا في القاعدة الحية، لكن `getComments` كان يعامل رفض القراءة كخطأ قاتل ضمن `Promise.all` لصفحة النشاط. وظهرت مشكلة مماثلة في `ad_slot_pricing`، حيث لا يملك `anon/authenticated SELECT`. | نُقلت قراءة التعليقات إلى الخادم باستخدام service-role بعد التحقق من نشاط منشور وغير QA، مع قصر الحالة على التعليقات المعتمدة وإسقاط هوية الكاتب عبر `toPublicReviewer`. أصبحت حالة الإعجاب اختيارية ولا تكسر العرض. نُقلت قراءة الأسعار النشطة إلى إسقاط خادمي محدود. لا تغيير على RLS أو GRANTs أو بيانات قاعدة EAH. اختبار `79b7b9a` اجتاز Quality Gate: 72 ملف اختبار و411 اختبارًا، ونجح CodeQL وInvariants وContext Map. لا يزال يلزم تأكيد Netlify أن هذا SHA هو النسخة المنشورة وتجربة صفحة نشاط منشور غير QA؛ جدول التعليقات نفسه فارغ حاليًا (0 صفوف)، لذلك لا توجد عينة تعليق حية للعرض. |
| PUBLIC-CATALOGUE-QA-ONLY-01 | OPEN — PRODUCT DATA / MANUAL CONTENT REQUIRED | القراءة الحية تُظهر 50 نشاطًا منشورًا؛ 50 منها QA و0 نشاط عام غير QA. كذلك توجد 10 عروض منشورة وجميعها مرتبطة بأنشطة QA. `getPublishedBusinesses` و`getBusinessDetail` ومسارات الاكتشاف تستبعد QA fixtures خارج وضع التطوير المحلي. | لا تغيّر فلتر QA ولا تكشف بيانات الاختبار. أضف/اعتمد نشاطًا عامًا حقيقيًا من خلال مسار الأدمن الطبيعي فقط، بعد اختبار سياسة البيانات ومراجعة النشر؛ لا Seed أو INSERT مباشر أو بيانات اصطناعية على قاعدة EAH خلال مهمة الاستضافة. |
| NETLIFY-AD-PRICING-EMPTY-01 | FIXED IN CODE — DATA EMPTY, NOT A PERMISSION ERROR ANYMORE | جدول `ad_slot_pricing` لا يحتوي صفوفًا حاليًا، كما أن `anon` و`authenticated` لا يملكان SELECT. طلب القراءة العام كان ينتج 401، مع أن غياب الأسعار كان يجب أن يُعرض كقائمة فارغة لا كاعتماد على صلاحيات عامة. | `getActiveAdSlotPricing` يستخدم إسقاطًا خادميًا محدودًا للأسعار النشطة فقط؛ لا يعرض حقول المراجعة الإدارية. لا توجد بيانات لعرضها حاليًا. لا تضف أسعارًا أو تغيّر GRANT/RLS دون مراجعة منفصلة وBackup وموافقة على العملية. |

> حالة هذا القسم أحدث من الملاحظة التاريخية "Netlify initial build failure" أدناه. نجاح GitHub CI لا يثبت نشر Netlify أو E2E من متصفح المستخدم. لا يوجد Netlify connector متاح في جلسة العمل الحالية، لذلك لم تتم قراءة Function/Edge logs أو مطابقة deployment SHA من لوحة Netlify.

---

## Netlify initial build failure — 2026-12-05

| المعرّف | الحالة | الأثر / الدليل | الإجراء / ما تبقى |
|---|---|---|---|
| NETLIFY-MAIN-BRANCH-PREVIEW-PENDING-01 | **CLOSED FOR BUILD/BRANCH-DEPLOY; RUNTIME QA STILL OPEN (2026-12-13)** | تم تأكيد private Branch Deploy من `main` في سجل المالك: Context `branch-deploy`, Build `6b1dbd9292c0f358d66a3b11`, Deploy `6b1dbd9292c0f358d66a3b13`; Next.js build نجح وظهر `Site is live`. إعداد `netlify.toml` يحدد أصل المعاينة ويمنع production وdeploy-preview contexts. | لا تكرر Build لمجرد تأكيده. المتبقي: تحقق بصري/متصفح، اختبار read-only لـSupabase وUpstash من Functions runtime، manifest وService Worker وAuth/CSP. SHA الفعلي لم يظهر في سجل المالك، وعداد 0/300 يعود لملاحظة 6 ديسمبر لا للحالة الحالية. RLS/pgTAP ما زالت SKIPPED دون QA DB مستقلة. |
| NETLIFY-QA-INITIAL-BUILD-TS-01 | **CLOSED — SOURCE FIX + QUALITY GATE + LATER BRANCH BUILD PASS; DB QA SKIPPED** | أول Build قديم من `main` في سياق `production` فشل TypeScript بسبب binding مفقود لنمو النشاط وعلاقة Supabase scalar/array. | تم إصلاح المصدر واجتاز Quality Gate على SHA لاحق، ثم سجل 13 ديسمبر يؤكد Branch Deploy ناجحًا. تبقى RLS/pgTAP SKIPPED دون QA DB مستقلة، كما تبقى browser/auth/role/runtime validation مفتوحة؛ لا تعتبر Build PASS نجاحًا لقاعدة البيانات. |

## ORDER-RLS-BUSINESS-ELIGIBILITY-01 — 22 December 2026

**Priority: P1 — LIVE PRODUCTION GAP; CORRECTIVE SOURCE MIGRATION AND SERVER ACTION ARE STAGED, NOT APPLIED TO ANY DATABASE.**

- **Live database boundary:** Production `public.order_requests` has RLS enabled. The PERMISSIVE `order_requests_customer_insert` policy for `authenticated` checks only `customer_profile_id IS NOT NULL AND customer_profile_id = auth.uid()`. The RESTRICTIVE registered-account policy checks a non-null authenticated, non-anonymous session. Neither policy verifies the target business's published/non-QA state, owner role, `accepts_online_orders`, `merchant_order_settings.orders_enabled`, offline/suspension windows, or other order-eligibility settings.
- **Direct write capability:** Production currently grants `authenticated` **table-level INSERT** on `public.order_requests` (`has_table_privilege(..., 'INSERT') = true`); the role can therefore attempt direct PostgREST inserts across the table's writable fields, including `business_id`, customer identity/details, items, payment method and attachments, without invoking the application Server Action. The read-only `information_schema` check did not show separate current per-column INSERT grants; this is a table-level grant, not 52 individual live column grants. INSERT triggers force client-created rows to `status='sent'` and clear server-managed confirmation/delivery/feedback fields; `prevent_self_order()` blocks ordering from the caller's own business. These controls limit state spoofing and self-orders but do not enforce business eligibility or the application rate limit.
- **Source remediation staged:** migration `web/supabase/migrations/20261222160000_restrict_order_requests_to_validated_server_writes.sql` revokes table-level INSERT from `PUBLIC`, `anon` and `authenticated`, and additionally revokes column-level INSERT on 52 explicitly named columns as defense-in-depth; the 52-column list is not a claim that Production currently has 52 separate column grants. The migration preserves the existing `service_role` capability. It adds `a_enforce_order_request_business_eligibility`, a SECURITY DEFINER BEFORE INSERT trigger with a fixed search_path that rechecks registered self identity, published/non-QA business, merchant owner role, online-order flag, operational settings and suspension/offline windows under row locks; it resets privileged lifecycle fields and derives deadlines from settings. `submitOrder` now writes through its server-only service client only after the existing session, fail-closed 5-per-15-minute rate limit, business/settings and attachment-proof checks. A repository search found no other current `order_requests` INSERT callsite. These changes close the source path, but the live Production grants/policies have not changed and the migration has not been run on QA.
- **Current data context:** a metadata-only aggregate query on 22 December found 50 published businesses, all 50 with `demo-*`, `qa-test-*` or `eah-qa-test-*` prefixes; none of the 50 had `accepts_online_orders=false`. This is not evidence any unauthorized order was created. No order rows/customer data were read, no Data API insert was attempted, and no application/DB write was made.
- **Not the old NULL-identity issue:** `ORDER-RLS-NULL-CUSTOMER-01` is closed. The live INSERT policy requires a non-null `customer_profile_id` equal to the current `auth.uid()`. This finding does not claim customer UUID impersonation or ability to set an accepted/delivered state.
- **Validation/approval path:** the paired catalog suite now contains 20 additional read-only assertions (107 planned total) covering browser INSERT revocation, service-role retention, trigger existence/SECURITY DEFINER/search_path/execute grants, all eligibility predicates, row locks and server-derived state. `verify-rls-test-coverage.mjs` requires those assertions, the 107 plan and the migration's presence in the manual QA sequence. Corrected-source Quality Gate [51066942523](https://github.com/NExB7R/EAH/actions/runs/51066942523) **SUCCESS**: 149/149 test files, 871/871 unit tests, TypeScript, ESLint, changed-file Prettier, Stylelint, Webpack, QA fixture/DB target guards, 27-file read-only SQL scan, coverage matrix, production npm audit (0 vulnerabilities), Knip and jscpd passed. CodeQL [51066942432](https://github.com/NExB7R/EAH/actions/runs/51066942432), Invariants [51066942402](https://github.com/NExB7R/EAH/actions/runs/51066942402), Context Map [51066942439](https://github.com/NExB7R/EAH/actions/runs/51066942439) and Full Git History Secret Scan [51066942417](https://github.com/NExB7R/EAH/actions/runs/51066942417) also passed. This is source/CI verification only. The QA project still has no EAH schema, verified backup/restore or canonical baseline; the database companion is NOT RUN and RLS/pgTAP remains SKIPPED / NOT RUN. Do not enable the manual DDL workflow or apply anything to Production. After the QA prerequisites and exact owner approval exist, validate the migration on isolated QA and prepare a separate Production diff/recovery plan.
- **Verification boundary:** evidence is from read-only live catalog/function/trigger inspection and source review. No direct PostgREST probe, authenticated RPC, insert, fixture, RLS/pgTAP or behavioral order journey ran. QA remains empty and RLS/pgTAP remains SKIPPED / NOT RUN.

**Status: OPEN IN PRODUCTION — P1 LAUNCH BLOCKER; SOURCE REMEDIATION STAGED, QA/PRODUCTION NOT APPLIED.**

---

## نزاهة إنشاء الطلب — 2026-12-05

| المعرّف | الحالة | الأثر / الدليل | الإجراء / ما تبقى |
|---|---|---|---|
| LIVE-PROFILES-AUTH-DIRECTORY-01 | **FIXED IN LIVE RLS — READ-ONLY CATALOG VERIFIED 2026-12-11** | الفحص الحي الحالي يظهر 3 سياسات فقط: `profiles_self_read` و`profiles_self_update` من نوع PERMISSIVE ومقيدتان بـ`auth.uid() = id`، و`registered_account_only_profiles_update` من نوع RESTRICTIVE يشترط مستخدمًا مسجلًا غير مجهول. `anon` لا يملك SELECT/UPDATE، و`authenticated` لا يملك table-level SELECT/UPDATE لكن لديه Column Grants محدودة؛ RLS تمنع قراءة صفوف الحسابات الأخرى. الهاتف و`phone_e164` غير قابلين للقراءة من authenticated. | تم تضييق القراءة إلى الذات عبر migration `2026-12-05-profiles-self-only-read.sql`؛ الفحص الحي أكد اختفاء `profiles_authenticated_read` وبقاء self-only. إسقاطات العرض العام للتعليقات/التقييمات تظل عبر Server-side projection وتحترم قواعد الاسم/الصورة. لا تُعد فتح raw profiles policy عامة؛ أعد تدقيق أي أعمدة أو إسقاطات جديدة قبل إضافتها. |
| LIVE-BUSINESSES-AUTHENTICATED-COLUMN-LEAK-01 | **P1 — CONFIRMED LIVE DATA EXPOSURE — CORRECTIVE MIGRATION + pgTAP STAGED, NOT APPLIED** | اختبار قراءة فقط داخل معاملات `ROLLBACK` بتاريخ 2026-12-11: استعلام مباشر على `public.businesses` ببادئة `qa-test-*` أعاد **50 نشاطًا** بدور `anon` و**50 نشاطًا** بدور `authenticated` غير مالك. `has_table_privilege(...,'SELECT')` يرجع false لكليهما، لكن Column-level SELECT grants على `slug` وغيرها تسمح بالاستعلام، وسياسة `businesses_public_select` الحالية PERMISSIVE تشمل `anon, authenticated` وتتحقق من `is_published` فقط بلا استثناء QA. لا يعني نجاح RPC البحث العام أن القراءة المباشرة محمية. | migration `web/supabase/migrations/20261211120000_restrict_direct_business_reads_to_public_anon.sql` تعيد بناء السياسة لتكون `TO anon` فقط مع استثناء `demo-*`, `qa-test-*`, `eah-qa-test-*`، وتحافظ على سياستي المالك والأدمن. أضيف `business-direct-read-role-boundary.test.sql` (7 assertions)، كما أضيف اختبار القراءة المباشرة في `public-qa-fixture-boundary.test.sql` (95 assertions). الترحيل والاختبارات Git-only؛ لم تُطبق على EAH الأساسية، ويلزم QA منفصل ثم موافقة مستقلة قبل أي تطبيق على قاعدة المنتج. |
| ORDER-RLS-NULL-CUSTOMER-01 | **CLOSED IN LIVE RLS — VERIFIED 2026-12-22; EAH-005 APPLIED 2026-12-09** | كانت سياسة `order_requests_customer_insert` تسمح تاريخيًا بـ`customer_profile_id IS NULL`، ما سمح بطلب يتيم وتجاوز `prevent_self_order()`. سجل `DEVLOG` يوثق تطبيق EAH-005 في 9 ديسمبر بعد نسخة احتياطية يدوية والتحقق من شرط عدم NULL ومطابقة `auth.uid()`. فحص كتالوج Production في 22 ديسمبر أكد حاليًا `customer_profile_id IS NOT NULL AND customer_profile_id = (SELECT auth.uid())` مع قيد الحساب المسجل غير المجهول. | أُغلق عيب الهوية الفارغة. لا تخلط إغلاقه مع فجوة أهلية النشاط الجديدة المسجلة في `ORDER-RLS-BUSINESS-ELIGIBILITY-01`: سياسة الإدخال الحالية لا تشترط نشاطًا عامًا/غير QA أو قبول الطلبات. لا يُعاد فتح هذا السجل إلا إذا تغير شرط الهوية الحي. |
| ORDER-APP-SUBMISSION-SOT-2026-12-06 | **FIXED IN SERVER ACTION — QUALITY GATE PASSED; DB/RLS BOUNDARY STILL OPEN** | كان `submitOrder` يفحص علم `accepts_orders` القديم ومنطقًا منفصلًا عن أهلية الطلب التي تعرضها الواجهة، كما كان يتجاهل خطأ قراءة إعدادات الطلب. | أصبح الخادم يستخدم `accepts_online_orders` و`isInAppOrderOperational` المشتركة، ويتحقق من النشر والمالك والإعدادات ونافذة التوقف قبل الإدخال؛ أخطاء القراءة وخدمة الخادم تفشل مغلقًا ويُعاد استخدام عميل الخدمة بعد التحقق. اجتاز Quality Gate `47676773615` على SHA `d4acc072c3756d5e63a3d77f3fb69b361f4a5fe4`. إصلاح هوية العميل الفارغة تم تطبيقه لاحقًا في EAH-005 يوم 9 ديسمبر وأصبح `ORDER-RLS-NULL-CUSTOMER-01` مغلقًا في RLS الحية؛ لكن فحوص Server Action ما زالت قابلة للتجاوز عبر INSERT مباشر من PostgREST، لأن سياسة/منح قاعدة البيانات لا تفرض أهلية النشاط وإعدادات الطلب أو rate limit. هذا هو العيب المستقل المفتوح `ORDER-RLS-BUSINESS-ELIGIBILITY-01`. لا pgTAP أو رحلة طلب حيّة على QA حتى الآن. |
| RATE-LIMIT-DEFAULT-FAIL-CLOSED-2026-12-06 | FIXED IN CODE — QUALITY GATE PASSED | كان `checkRateLimit()` يسمح افتراضيًا بالمرور عند فشل Redis إذا نسي مستدعٍ جديد تفعيل `failClosed`. | أصبح السلوك الافتراضي رفض الطلب عند تعطل Redis، ولا يُسمح بـfail-open إلا بخيار صريح `failClosed: false`. المواضع الحالية المفحوصة تستخدم fail-closed صراحةً؛ أضيفت 4 اختبارات للوضع الافتراضي والاستثناء. اجتاز Quality Gate `47676773615` على SHA `d4acc072c3756d5e63a3d77f3fb69b361f4a5fe4`. راجع أي مستدعٍ جديد قبل اعتماده. |
| AUTH-RECOVERY-TRANSPARENCY-2026-12-06 | UI FIXED — RECOVERY CAPABILITY STILL OPEN | صفحة الاسترجاع كانت تعرض نموذجًا يوحي بإرسال طلب رغم عدم وجود قناة OTP أو إجراء يغير كلمة السر. | أزيل النموذج والإجراء/المخطط غير الفعالان. `/auth/recover` يوضح عدم توفر الاسترجاع الذاتي، ويصرح أنه لم يتم إرسال OTP أو تغيير كلمة السر، ويربط بمركز المساعدة والدخول. لا تعتبر الميزة مكتملة؛ يلزم قرار قناة استرجاع ومزود ثم تنفيذ رحلة OTP/بريد مع non-enumerating responses وحدود إساءة الاستخدام واختبارات. |
| PUBLIC-CATALOGUE-READ-STATE-2026-12-06 | FIXED IN CODE — QUALITY GATE PASSED | كانت عدة صفحات اكتشاف تعالج فشل قراءة القائمة كأنه لا توجد نتائج، أو تخفي نتائج صالحة عندما يفشل عدّاد منفصل. | أضيفت `isCatalogueReadUnavailable` كقاعدة مشتركة، وتُستخدم في `/explore` والأنواع الفرعية و`/nearby` و`/offers` و`/featured` و`/new` و`/trends`. القائمة المحملة تظل ظاهرة إذا فشل العدّاد فقط؛ القائمة الفارغة مع عدّاد مفقود/متعارض تُعرض كتعذر تحميل. تغطي اختبارات الوحدة الحالات الست الأساسية، واجتازت Quality Gate `47678085207` على SHA `c4c9d76991d05eccb2aa2bbf5fad1b6094caa91a` (81 ملف اختبار / 442 اختبارًا). قبول الكتالوج الحقيقي ما زال يحتاج أنشطة عامة منشورة ومعاينة Netlify فعلية. |

## Basic lifetime + preserved legacy subscription rows — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| BASIC-LIFETIME-EXPIRY-01 | FIXED IN CODE + STAGED MIGRATION — DB APPLY/QA PENDING | وصف Basic كان «مجانًا للأبد» بينما إنشاء البايع واستعادة الاشتراك بعد الانتهاء يكتبان تاريخ انتهاء بعد 3650 يومًا. أصبح إنشاء Basic الجديد واستعادته يستخدمان `expires_at = NULL`; migration تحوّل السجلات النشطة المرتبطة صراحةً بخطة `basic` فقط إلى مفتوحة المدة. قراءة Supabase كشفت 3 سجلات active ذات `plan_id IS NULL`، ولم يظهر أي سجل active مرتبط بخطة basic أو paid؛ لم تُصنّف السجلات الثلاثة بالتخمين ولن تعدّلها migration. يلزم تطبيق migration بعد مصالحة التاريخ واختبارها على قاعدة QA، ثم مراجعة السجلات null-plan يدويًا من مصدر موثوق. |

# EAH — ERROR_REGISTER.md

## QA pre-seed visibility boundary coverage — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| QA-PUBLIC-CHILD-PREFLIGHT-COVERAGE | FIXED IN CODE — CI REQUIRED | حارس ما قبل البذر كان يفحص العروض والفروع والمواقع والوسائط وطرق التواصل فقط، بينما Migration حدود الموارد التابعة تعالج أيضًا الأنشطة والتفاعلات والمفضلة والمتابعات والتعليقات والتقييمات وفئات الطعام والقوائم والكوبونات والمكافآت. تم توسيع الفحص ليختبر 15 جدولًا، بما فيها استعلامات عامة على جداول هويات التفاعل التي يجب ألا تكون متاحة للزائر. أضيف شرط يمنع اجتياز الحارس إذا لم تُفحص أي طاولة مطلوبة. يلزم Quality Gate كامل على SHA الجديد، ثم تنفيذ pgTAP الـ85 assertion بعد تطبيق migrations يدويًا بعد Backup. لم يحدث أي DDL أو DML على Supabase. |

## استكمال هندسة اختبارات ما قبل الإطلاق — 2026-12-05

| المعرّف | الحالة | الأثر / الدليل | الإجراء / ما تبقى |
|---|---|---|---|
| SELLER-TRIAL-OWNER-ELIGIBILITY-01 | FIXED IN CODE — QUALITY GATE + pgTAP PENDING | كود البايع كان يمنع التجربة للنشاط الذي أنشأه الأدمن حتى بعد ربطه ببايع؛ ولوحة الأدمن كانت تعرض زرًا لنشاط غير منشور أو بلا مالك. مدة الأدمن كانت تقبل قيمة مستقلة عن الباقة. | تم توحيد الأهلية: نشاط منشور + مالك مرتبط بدور `merchant` + تجربة غير مستخدمة + باقة أساسية فقط ولا طلب معلق. مصدر النشاط لا يغيّر الأهلية. لوحة الأدمن والخادم يقرآن `trial_days` من `featured_monthly`؛ والـRPC تفرض أن المدة المرسلة تطابق المدة المحفوظة وتتحقق من النشر والمالك ودوره داخل المعاملة. أضيفت 4 assertions pgTAP واختبار Vitest للأهلية. Migration لم تطبق على Supabase؛ يلزم Quality Gate وpgTAP في QA معزولة ثم تطبيق مصرح به بعد Backup. |
| SUBSCRIPTION-OWNER-LINK-AUTO-TRIAL-01 | P1 — LIVE TRIGGER CONFIRMED 2026-12-11; APP FAIL-CLOSED; DB CHANGE PENDING ISOLATED QA + OWNER APPROVAL | إعادة الفحص الحي للقراءة فقط يوم 2026-12-11 أكد أن `businesses_grant_trial` ما زال مفعّلًا (`O`) على `public.businesses` ويستدعي `grant_trial_on_owner()` كدالة `SECURITY DEFINER` مع `search_path=public`. علامة `business_owner_link_runtime` غير موجودة. وُجدت 50 أنشطة بلا مالك حاليًا، وثلاثة اشتراكات في حالات تشغيلية وكلها `plan_id IS NULL`، بينها تجربة واحدة مرتبطة بنشاط بلا مالك. | يبقى الحارس مغلقًا في إنشاء نشاط الأدمن مع مالك وربط/تغيير الملكية وتقديم نشاط البايع؛ إنشاء مسودة أدمن بلا مالك يظل متاحًا. لا Backfill أو حذف أو تحويل لسجلات الاشتراك الثلاثة. أضيف pgTAP structural test مستقلًا، لكنه لم يُشغّل لغياب QA. سعر فرع Supabase المعزول المعروض هو USD 0.01344/ساعة، ولم يُنشأ دون موافقة صريحة على التكلفة. لا تطبيق Migration ولا تغييرات على قاعدة EAH الحية. |
| DEPENDENCY-AUDIT-DEV-01 | RESOLVED IN MAIN — FULL TREE AUDIT CLEAN — CI VERIFIED | كان full-tree `npm audit` يسجل 11 advisory (1 Critical و1 High و9 Moderate) في حزم التطوير المتعدية، منها `cross-spawn` و`ws` و`vite` و`typescript-eslint`. | نفّذ `npm audit fix --ignore-scripts` دون `--force`، وحُفظ تحديث `web/package-lock.json` في commit `f3d8cb849c38e744a95bde3af797eb6f74b9940e`. اجتاز Workflow `47561193792` التدقيق الكامل عند `--audit-level=low` (أي لا Critical/High/Moderate/Low)، و`npm ci`، TypeScript، ESLint، Prettier، Stylelint، Build، 53 QA fixture tests، Vitest، production audit، Knip، jscpd، وتثبيت Gitleaks وتشغيل hook المشروع قبل commit. تم حذف workflow المؤقت بعد انتهاء المهمة. لم يتغير `package.json`؛ التحديث lockfile transitive فقط. |
| STORAGE-ORDER-VOICE-LEGACY-01 | P2 — OPEN — LEGACY POLICY | الفحص الحي بتاريخ 2026-12-05: bucket `order-voice` خاص وبداخله 0 objects، لكن سياسة `voice_upload_authenticated` تسمح لأي مستخدم authenticated بالإدراج دون ربط `storage.foldername(name)` بـ`auth.uid()`. المسار النشط للطلبات يستخدم Cloudinary ولا يوجد Storage upload caller نشط في الكود؛ لذا هذا مسار تخزين قديم/خامل حاليًا، لكنه يظل قابلًا لإساءة استخدام REST إذا بقيت السياسة متاحة. | لا تغيير على DB في هذا التدقيق. احذف/ضيّق سياسة الرفع عبر migration بعد التأكد من عدم وجود عميل قديم يعتمد عليها؛ اربط المسار بحساب الرافع واختبر أن حسابًا آخر لا يقرأ/يحذف ولا يرفع في مسار الغير. نظّف الأجسام اليتيمة فقط بعد backup ومراجعة. |
| PHONE-SEARCH-REPUTATION-POLICY-01 | P1 — OWNER PRODUCT APPROVAL + MIGRATION + pgTAP PENDING | RPC الهاتف القديمة في قاعدة EAH ما زالت متاحة لـ`authenticated` وتعيد درجات/مؤشرات شخصية؛ سياسة السمعة تمنع كشف درجات الفرد من بحث الهاتف. | أضيف كود Server Action وZod allowlist وMigration مقترحة تقصر التنفيذ على `service_role` وتزيل الدرجات والمعرفات والعدادات الشخصية. هذا تغيير عقد API ويظل غير نشط على القاعدة. فشل TypeScript في Quality Gate `47563393728` بسبب اسم دالة cleanup؛ صُحح في Git ويحتاج إعادة CI. معنى `trust_only` (النشاط العام فقط) يحتاج اعتماد المالك. لا تطبق Migration ولا تنشر الكود قبل الموافقة واختبارات pgTAP. تم تحديث Migration لتوليد مفتاح HMAC عشوائي داخل `private.phone_search_hmac_keys` وسحب القراءة منه من `anon/authenticated/service_role`؛ وارتفع اختبار pgTAP إلى 12 assertion. لا تزال الحماية غير فعالة على EAH حتى تطبيق Migration بعد Backup وتشغيل الاختبار. |
| ORDER-ATTACHMENT-TRUST-01 | FIXED IN CODE — QUALITY GATE + CODEQL PASS; E2E PENDING | مسار الرفع كان يعتمد على MIME المرسل من المتصفح ويستخدم Upload Preset غير موقّع، ولا يتحقق فعليًا من مدة الصوت. Server Action كان يقبل روابط HTTPS اعتباطية داخل المرفقات. | تم تحويل رفع الصور/الصوت إلى توقيع الخادم، وفحص بصمات الصور/الصوت، والتحقق من مدة الصوت بقياس Cloudinary بحد 60 ثانية، وإرفاق HMAC قصير العمر مرتبط بحساب الرافع والرابط والحجم والنوع، والتحقق منه قبل حفظ الطلب. نجحت بوابة CI كاملة؛ المتبقي اختبار E2E فعلي لرفع صورة وصوت، ثم إنشاء طلب والتحقق من صلاحية الوصول بين حساب المشتري والبايع. CI run `47559213387` passed all Quality Gate steps; CodeQL `47559213394`, Invariants `47559213405`, and Context Map `47559213399` also passed on code commit `c54e9f059bc16af80f18cac1b19df4050a32bdc5`. Real upload/submit/view E2E remains pending. |
| QA-PRIMARY-DB-TARGET-GUARD-01 | FIXED IN CODE — QUALITY GATE PASS (48750184488); DB VERIFICATION OPEN | حارس Seeder وCleanup وE2E يرفض الآن Project Ref الأساسي لـEAH دون أي استثناء، حتى مع allow-list أو متغيرات الموافقة/Backup القديمة. أزيلت متغيرات same-project من callsites والأنواع. | لا توجد QA DB مستقلة مؤكدة حتى الآن؛ لذلك Seed/Cleanup/migrations/pgTAP تظل متوقفة. لم تتم أي كتابة أو DDL على Supabase. |
| DEMO-PREFIX-RLS-BOUNDARY-01 | SQL + pgTAP UPDATED; QUALITY GATE PASS (48750184488); DATABASE VERIFICATION PENDING | كانت migrations العامة وSECURITY DEFINER تستبعد `qa-test-*` و`eah-qa-test-*` لكنها لا تستبعد `demo-*` رغم أن التطبيق يعاملها كبيانات تجريبية. أضيفت البادئة الثالثة إلى سياسة النشاط وسبعة حراس RPC، وأضيف Sentinel كامل إلى pgTAP. | لا يعني ذلك أن EAH محمية؛ migrations لم تُطبق. يلزم مشروع QA منفصل وBackup خاص به، ثم pgTAP/مراجعة RLS قبل أي اعتماد. |
| PGTAP-ASSERTION-PLAN-01 | FIXED IN TEST SOURCE — STATIC CI PASS (48750184488); RUNTIME pgTAP SKIPPED | ملف `public-qa-fixture-boundary.test.sql` كان يعلن plan(95) بينما يحتوي 93 assertion فعلية. أصبح plan(93)، وأضيف اختبار Node ثابت يتحقق من تطابق plan مع عدد assertions ومن تساوي فلاتر البادئات الثلاث. | لم يُشغّل pgTAP على قاعدة بيانات. لا تخلط بين فحص المصدر أو CI وبين نجاح RLS في Runtime. |
| QA-PRELAUNCH-BACKUP | CODE IMPLEMENTED — NOT RUN | أداة `npm run qa:backup:prelaunch` تنشئ roles/schema/data وmanifest. ملفات Auth وStorage المُدارة مستبعدة من Supabase CLI dump؛ هذه نسخة حماية لبيانات التطبيق وليست PITR أو استعادة كاملة. | تشغيل الأداة محليًا باستخدام `SUPABASE_DB_URL`، ومراجعة الملفات الخاصة والبصمات. لا تشارك Connection String أو المفاتيح. |
| QA-ORDER-COUNTER-SIDE-EFFECT | CODE + QA SAFETY TESTS PASSED IN QUALITY GATE 47559213387 | Trigger `assign_order_code_v2` يستدعي `get_next_order_seq` ويزيد `public.order_counters` لكل طلب جديد. تم تعديل Seeder لقراءة لقطة العدادات قبل الطلب وتسجيل الشهر والرقم المخصص واللقطة السابقة. التنظيف لا يخفض العداد ولا يحذف صفه مطلقًا؛ يترك زيادة QA رقمًا مستهلكًا عمدًا لأن طلبًا قد يصل بعد التنظيف مباشرة ويجب ألا يعيد استخدامه. | اجتازت QA fixture safety tests في Quality Gate `47559213387`. لم يُنشأ طلب اختبار في قاعدة البيانات. |
| QA-NO-PUBLIC-ANNOUNCEMENT-OR-ADMIN-INBOX | CODE + PLAN TESTS — QUALITY GATE PASSED | جميع سجلات إعلانات QA أصبحت `is_active=false`، وتم حذف إشعار الأدمن من خطة Seeder. تظل الإشعارات لحسابات المشتري والبايع التجريبية فقط لتجنب تلويث صندوق الأدمن الحقيقي أو عرض بانر عام. | اجتازت اختبارات الخطة ضمن Quality Gate `47559213387`. لم تُكتب سجلات إعلانات أو إشعارات إلى قاعدة البيانات. |
| QA-EXISTING-ADMIN-IDENTITY | CODE IMPLEMENTED — ADMIN ACCOUNT READ-ONLY | Seeder ينشئ ثلاثة حسابات اختبار فقط: مشتري وبايعين. يقرأ `EAH_E2E_ADMIN_PHONE` محليًا ويتحقق من مطابقة الهوية الوحيدة للأدمن مع `user_roles` وProfile وAuth وRPC؛ لا ينشئه أو يغيّر دوره أو كلمة مروره أو ملفه. | دخول Playwright للأدمن يعتمد على متغيري البيئة المحليين `EAH_E2E_ADMIN_PHONE` و`EAH_E2E_ADMIN_PASSWORD`. لا تحفظهما في Git أو ملف Fixture. |
| QA-REGISTRY-NOT-INSTALLED | PENDING MANUAL STEP — NO DB WRITES | جدولا `eah_qa_fixture_batches` و`eah_qa_fixture_records` غير موجودين في القراءة الأولى. تم تحديث SQL للسماح بتسجيل `order_counters` أيضًا. | بعد Backup فقط، نفذ `docs/qa/fixture-registry.sql` على EAH الصحيح، ثم تحقق من RLS وservice_role grants والجدولين. |
| QA-CI-RLS-NOT-EXECUTED | SKIPPED — NOT A PASS | وظيفة RLS في تشغيل 47559213387 أنهت حارس منع الإنتاج فقط، وتخطت pgTAP وmigrations وRLS regression وRLS audit رغم نجاح بقية Quality Gate. | بعد Backup، طبّق أربع migrations بالترتيب وشغّل `can-interact-scope.test.sql` (9 assertions) و`public-qa-fixture-boundary.test.sql` (85 assertions) يدويًا. لا تدّعِ نجاح RLS قبل ذلك. |
| QA-CAN-INTERACT-CROSS-ACCOUNT-STANDING | OPEN — LIVE DB STILL EXPOSED UNTIL MIGRATION | القراءة الحية أثبتت أن `public.can_interact(uuid)` كانت تسمح بفحص standing/reason/expiry لأي UUID. Migration `2026-11-20-can-interact-scope-authenticated-user.sql` واختبار `can-interact-scope.test.sql` (9 assertions) موجودان في Git. | بعد Backup، طبّق migration، شغّل الاختبار لإثبات رفض anon، وقصر authenticated على `auth.uid()`، وإبقاء service_role للخادم فقط. لم تُطبق migration على EAH بعد. |
| QA-LIVE-SUPABASE-ADVISORS | OPEN — REVIEW BEFORE LAUNCH | فحص Supabase Advisor الحي في 2026-12-05: 14 دالة SECURITY DEFINER callable by anon و69 by authenticated، و5 mutable search_path و149 multiple-permissive-policy findings و4 auth RLS initplan findings، مع Leaked Password Protection معطلة. ليست كل صلاحية EXECUTE استغلالًا مثبتًا؛ يجب مراجعة body/callsites والهدف. | طبّق migrations المحددة بعد Backup وشغّل 94 pgTAP assertions، ثم أعد Advisors. راجع بقية RPC grants والسياسات، وفعّل Leaked Password Protection من Auth settings بعد مراجعة أثره على UX. |


## تصحيح فحوص صحة النظام والإصلاحات الإدارية — 2026-12-05

| المعرّف | الحالة | الأثر / الدليل | الإجراء / ما تبقى |
|---|---|---|---|
| ADMIN-HEALTH-FALSE-GREEN-2026-12-05 | FIXED IN CODE — QUALITY GATE PASSED; BROWSER QA PENDING | فحص صحة النظام كان يحوّل بعض أخطاء Supabase الراجعة ضمن `error` إلى «سليم»، خصوصًا فحص triggers والفروع والطلبات والإحصائيات. كما كانت أداة إنشاء الفروع تتعامل مع فشل قراءة الأنشطة/الفروع كأنها قوائم فارغة، وقد تشمل سجلات `qa-test-*` التاريخية. كما كان زر الإصلاح يظهر حتى عندما يتعذر التحقق من وجود مشكلة قابلة للإصلاح. | إظهار حالات «تعذر التحقق» بدل نجاح زائف، واستبعاد demo/QA من تشخيص وإصلاح الفروع، وإيقاف الإصلاح عند فشل القراءة أو تجاوز 500 نشاط. لا يظهر زر الإصلاح إلا بعد ثبوت وجود حالة قابلة للإصلاح، ويعيد الخادم الفحص قبل أي تعديل. أضيفت اختبارات لنطاق الأنشطة وأهلية الإجراء، واجتازت Quality Gate `47559213387` على SHA `c54e9f059bc16af80f18cac1b19df4050a32bdc5`. المتبقي مراجعة متصفح؛ لا تُنفذ أي إصلاح حقيقي أو كتابة DB ضمن هذه الدفعة. |


## موضع رابط السمعة والتوثيق في التنقل — 2026-12-05

| المعرّف | الحالة | الأثر / الدليل | الإجراء / ما تبقى |
|---|---|---|---|
| PUBLIC-TRUST-NAV-PLACEMENT-2026-12-05 | FIXED IN CODE — QUALITY GATE PASSED; VISUAL QA PENDING | كان رابط `/trust` يظهر داخل “اكتشف المزيد” بدل قسم مستقل، كما كان وصفه يخلط بين سياسة الثقة العامة ومؤشرات نشاط البايع وتوثيق الحساب الشخصي. | وضع `/trust` في قسم مستقل بعنوان «الثقة والشفافية» في القائمة والفوتر. الصفحة العامة تشرح توثيق النشاط والتقييمات والطلبات المكتملة دون درجة سمعة موحدة؛ `/merchant/trust` يعرض مؤشرات نشاط البايع؛ و`/account/verify` يعرض حالة الهاتف والبريد الحالية فقط ولا يوحي بوجود إجراء تحقق ذاتي غير متاح. اجتازت بوابة الجودة `47674807073` على SHA `e6f7f04d9826e75259f463a29e6d0a43854f0aa2` (75 ملف اختبار و419 اختبارًا)، كما نجح CodeQL وInvariants وContext Map على SHA نفسه. القبول البصري عبر متصفح ما زال معلقًا حتى توفر Netlify Branch Deploy خاصًا.


## تصحيح سجل الموردين بعد توجيه المالك — 2026-12-05

> **هذه هي حالة الكود الحالية.** الخطة الفلسطينية توثيق للمراجعة والاستبدال المستقبلي فقط، وليست إذنًا بحذف تكامل قائم أو تعطيله. لا تنفذ أي انتقال أو إلغاء مفتاح أو تعديل CSP/قاعدة بيانات دون قرار صريح من المالك وخطة cutover واختبارات وتراجع.

| المعرّف | الحالة الحالية | الأثر / التوضيح | الإجراء |
|---|---|---|---|
| GOOGLE-AI-ROUTING-REMOVAL | **SUPERSEDED — KEEP CURRENT INTEGRATIONS** | Gemini وOpenRouter أُعيدا إلى موجه AI بجوار Groq وCerebras. لا توجد إزالة أو تعطيل مطلوب. | احتفظ بالمزودات الأربعة. اختبر فقط المسار الذي توجد له إعدادات بيئة متاحة. أي استبدال مستقبلي يحتاج موافقة المالك واختبارات الأدوات والـfallback والخصوصية قبل cutover. |
| OPENROUTER-KEY-LEFT-IN-VERCEL | **SUPERSEDED — DO NOT DELETE OR REVOKE** | جرد project-level بتاريخ 2026-12-05 وجد `OPENROUTER_API_KEY` في Production وPreview وDevelopment. لم تُقرأ قيم الأسرار. | لا تحذف المفتاح ولا تُلغِه بناءً على ملاحظة تاريخية. يبقى حتى يصدر قرار انتقال محدد من المالك. |
| AI-PROVIDER-ENV-INVENTORY | **REVIEW — PROJECT-LEVEL ONLY** | لم يظهر `OPENROUTER_MODEL` أو مفاتيح Gemini/Groq/Cerebras المباشرة في جرد متغيرات المشروع؛ متغيرات الفريق المشتركة والملفات المحلية وGitHub Secrets لم تُفحص. | لا تستنتج أن المزود غير موجود في كل البيئات. لا تكشف القيم السرية؛ راجع الأسماء فقط عند الحاجة لتجربة مسار مزود. |
| GOOGLE-MAPS-URL-REMOVAL | **SUPERSEDED — MAP URL RETAINED** | حقل `businesses.map_url` الاختياري عاد إلى نموذج الأدمن والحفظ والقراءة والعرض العام. روابط OSM المبنية من الإحداثيات تعمل كمكمل. | احتفظ بالروابط والعمود والقيم الحالية. أي انتقال مستقبلي إلى OSM فقط يكون تدريجيًا بعد جرد الروابط والاختبار والموافقة؛ لا migration حذف ضمن هذه الخطة. |
| GOOGLE-AUTHENTICATOR-REMOVAL | **NOT APPLICABLE — TOTP RETAINED** | Google Authenticator تطبيق متوافق مع TOTP؛ شرح التطبيق لا يستخدم Google API أو SDK. | لا حاجة لإزالة TOTP أو تغيير المصادقة. لا تخلط اسم التطبيق بمزود مصادقة خارجي. |
| OPENROUTER-CSP-ALLOWLIST | **SERVER-SIDE ONLY — NO BROWSER ALLOWLIST REQUIRED** | طلبات OpenRouter تنفذ على الخادم؛ لا يحتاج المتصفح إلى الاتصال بـ`openrouter.ai`. | حافظ على حدود CSP الحالية الآمنة؛ لا تضف مضيف API إلى CSP لمجرد أن المزود مدعوم في الخادم. هذا لا يعني تعطيل OpenRouter. |
| CHROME-PUSH-USES-FCM | **CURRENT BEHAVIOR RETAINED — FUTURE DECISION ONLY** | Web Push يقبل endpoint الذي يقدمه المتصفح، بما فيه Chrome/FCM؛ لا يوجد حظر FCM في الكود. | لا تغيّر السلوك حاليًا. أي قرار مستقبلي يخص Chrome Push يحتاج موافقة وخطة تحفظ إشعارات الحساب داخل المنصة واختبارات المتصفحات الأخرى. |
| CLOUDINARY-EXIT | **OPEN — FUTURE MIGRATION REVIEW** | صور النشاط والحسابات والروابط القديمة تعتمد على Cloudinary؛ الإزالة المباشرة تكسر المحتوى. | جرد/نسخ/تحقق/تحويل الروابط ثم اختبار الرفع والعرض والحذف والنسخ الاحتياطي قبل اعتماد أي انتقال. استمر في التكامل الحالي حتى يكتمل cutover وتُختبر خطة الرجوع. |
| GITHUB-MICROSOFT-EXIT | **OPEN — FUTURE SUPPLIER REVIEW** | المستودع وCI مرتبطان بـGitHub. | أي انتقال إلى Codeberg/Forgejo مشروط برخصة يحددها المالك واختبار CI والنسخ الاحتياطي والتراجع؛ لا تنقل المستودع الآن. |
| VERCEL-EXIT-REVIEW | **OPEN — HOSTING REVIEW** | Vercel هو مسار النشر الحالي، وحالة الحساب المرصودة هي `Account is blocked`. هذا لا يثبت أن الكود نُشر. | لا تحذف مشروع Vercel ولا تغير الاستضافة الآن. جهّز بديلًا واختبر تشغيل Next.js مستقلًا، ولا تنفذ نشرًا حتى تُحل حالة الحساب أو يعتمد المالك البديل. |
| OPENSTREETMAP-TILE-SERVICE-REVIEW | **OPEN — PROVIDER REVIEW** | OSMF nonprofit وبيانات الخرائط المفتوحة، لكن خوادم البلاطات العامة donation-funded وbest-effort بلا SLA، كما تحتاج CDN إلى مراجعة. | راجع attribution والتخزين المؤقت وحجم الطلبات ومصدر البلاطات؛ قارن مزودًا موثوقًا أو استضافة ذاتية قبل التوسع. |
| FULL-DEPENDENCY-AUDIT-11 | **OPEN — 2 HIGH REMAIN IN FULL TREE** | Latest Quality Gate on `b388c586` reports two High findings in the complete dependency tree, while production-only `npm audit --omit=dev --audit-level=high` passes with 0 vulnerabilities. The dry-run remediation plan proposes 0 added / 0 removed / 0 changed packages. | Review exact transitive advisory paths and parent packages, then propose a compatible targeted update and rerun the full suite. Do not use `npm audit fix --force`; no dependency files were changed by the mobile UX work. |


---

## تحديث مراجعة 2026-12-04 — أخطاء استعلامات تفاصيل المستخدم في لوحة الأدمن

- **ADMIN-USER-DETAIL-QUERY-FAILURE | FIXED — VERIFIED ON CODE SHA `5fc24276cd678e291792a50bc347589758f63236`**: أخطاء قراءة الملف الشخصي لم تعد تُعامل كأن المستخدم غير موجود، وأخطاء الدور والتدقيق والأنشطة والتقييمات لم تعد تتحول إلى قيم افتراضية أو قوائم فارغة. أصبحت الاستعلامات تفشل برسائل عامة آمنة عبر شاشة خطأ الإدارة. أضيفت 3 اختبارات لوظيفة `requireSuccessfulQuery`.
- Quality Gate [47356693486](https://github.com/NExB7R/EAH/actions/runs/47356693486)، CodeQL [47356693895](https://github.com/NExB7R/EAH/actions/runs/47356693895)، Invariants [47356693815](https://github.com/NExB7R/EAH/actions/runs/47356693815)، وContext Map [47356694328](https://github.com/NExB7R/EAH/actions/runs/47356694328) نجحت على SHA نفسه.
- **QA-DATABASE-NOT-AVAILABLE | STILL BLOCKED — INFRA**: pgTAP وRLS وmigrations متخطية لغياب قاعدة QA منفصلة؛ لا تعد ذلك نجاحًا لاختبارات قاعدة البيانات.
- **LOCAL-VISUAL-QA / ADMIN-BUSINESS-E2E / BUYER-MERCHANT-E2E | STILL OPEN**: لا توجد لقطات متصفح أو رحلات أدوار موثقة على قاعدة وحسابات QA.
- لا يوجد Deploy أو تعديل على Supabase أو بياناته أو migrations أو Storage أو secrets.

---

## تحديث مراجعة 2026-12-04 — موثوقية سجل الإجراءات في لوحة الالتزام

- **ADMIN-STANDING-HISTORY-QUERY-FAILURE | FIXED — VERIFIED ON CODE SHA `40e91ae40142c61f290a11eb549869c861470195`**: كان فشل قراءة `standing_events` يتحول إلى قائمة فارغة وتظهر رسالة «لا توجد إجراءات سابقة». أصبح هناك حقل توفر صريح، وتعرض الواجهة حالة تعذر التحميل عند الفشل. أضيفت 4 اختبارات للحالة الفاشلة، والنتيجة الفارغة، وربط اسم المسؤول، والبديل المحايد.
- Quality Gate [47355922925](https://github.com/NExB7R/EAH/actions/runs/47355922925)، CodeQL [47355922945](https://github.com/NExB7R/EAH/actions/runs/47355922945)، Invariants [47355923381](https://github.com/NExB7R/EAH/actions/runs/47355923381)، وContext Map [47355923115](https://github.com/NExB7R/EAH/actions/runs/47355923115) نجحت على SHA نفسه.
- **QA-DATABASE-NOT-AVAILABLE | STILL BLOCKED — INFRA**: وظيفة RLS تخطت pgTAP وRLS وmigrations لغياب قاعدة QA منفصلة؛ لا تعد ذلك نجاحًا لاختبارات قاعدة البيانات.
- **LOCAL-VISUAL-QA / ADMIN-BUSINESS-E2E / BUYER-MERCHANT-E2E | STILL OPEN**: لا توجد لقطات متصفح أو رحلات أدوار موثقة على قاعدة وحسابات QA.
- لا يوجد Deploy أو تعديل على Supabase أو بياناته أو migrations أو Storage أو secrets.

---

## تحديث مراجعة 2026-12-04 — موثوقية إحصائيات المخالفات

- **ADMIN-VIOLATION-STATS-QUERY-FAILURE | FIXED — VERIFIED ON CODE SHA `bda19c2dacccec7e6fa9b65dbaeb0ca9bae34449`**: كان `getViolationStats` يتجاهل `error` ويحوّل فشل القراءة/غياب البيانات إلى أصفار؛ أصبحت حالة القراءة متاحة/غير متاحة صريحة، ولا تعرض لوحة الأدمن أرقامًا مضللة عند الفشل. أضيفت 4 اختبارات للنتيجة الفارغة والفشل والأوزان والعتبات.
- Quality Gate [47354953175](https://github.com/NExB7R/EAH/actions/runs/47354953175)، CodeQL [47354953148](https://github.com/NExB7R/EAH/actions/runs/47354953148)، Invariants [47354953246](https://github.com/NExB7R/EAH/actions/runs/47354953246)، وContext Map [47354953327](https://github.com/NExB7R/EAH/actions/runs/47354953327) نجحت على SHA نفسه.
- **QA-DATABASE-NOT-AVAILABLE | STILL BLOCKED — INFRA**: وظيفة RLS تخطت pgTAP وRLS وmigrations لغياب قاعدة QA منفصلة؛ لا تعد ذلك نجاحًا لاختبارات قاعدة البيانات.
- **LOCAL-VISUAL-QA / ADMIN-BUSINESS-E2E / BUYER-MERCHANT-E2E | STILL OPEN**: لا توجد لقطات متصفح أو رحلات أدوار موثقة على قاعدة وحسابات QA.
- لا يوجد Deploy أو تعديل على Supabase أو بياناته أو migrations أو Storage أو secrets.

---

## تحديث مراجعة 2026-12-04 — وكيل التطوير المحلي وجودة EAH AI

- **CODEX-LOCAL-SETUP | PREPARED — LOCAL ACTIVATION PENDING**: أضيف إعداد Codex محلي بملف صلاحيات `eah-safe-workspace`، يمنع قراءة ملفات البيئة والمفاتيح وملفات الاعتماد الشائعة، ويوقف الشبكة ويصفّي متغيرات الخدمات الموروثة. أضيفت ثلاث مهارات للميزات والأمان والإصدار ودليل التشغيل. لم يُثبت CLI أو يُختبر على جهاز المالك بعد؛ لا تدّعِ أن الاتصال المحلي أصبح جاهزًا قبل التحقق من `/status` و`/permissions`.
- **AI-TOOL-ARGUMENTS | FIXED — VERIFIED ON CODE SHA**: أضيفت مخططات Zod صارمة لأدوات النموذج السبع وحدود لطول النص/الحجم ورفض المفاتيح الزائدة والأدوات غير المعروفة. أداة إحصائيات المستخدم لا تحول فشل الاستعلام إلى أرقام صفرية.
- **AI-PROMPT-GUARD-REGEX | FIXED — VERIFIED ON CODE SHA `73d19fa`**: فشل تشغيل سابق بسبب تهريب مزدوج لمسافات Regex؛ تم إصلاح النمط وإضافة اختبار tab/عربي. Vitest نجح في Quality Gate النهائي على SHA `73d19fa465cb5bc9211826c2964bb76870f29dba` — المرجع الكامل بالأسفل.
- **PLAN-ENTITLEMENT-NULL | FIXED — VERIFIED ON CODE SHA**: تم جعل غياب Snapshot الاشتراك يعيد false في `hasActivePaidPlanFeature` مع regression test.
- **INSIGHT-RETENTION-TERM-MAPPING | FIXED — VERIFIED ON CODE SHA**: تم الحفاظ على سياسة التقارير التاريخية حسب مدة الباقة بدل ربطها بوجود `full_stats` فقط. قراءة إنتاجية للكتالوج كانت للقراءة فقط، ولم يوجد أي سجل في `business_insights` وقت الفحص.
- **CI-QUALITY-2026-12-04 | VERIFIED PASS ON SHA `73d19fa465cb5bc9211826c2964bb76870f29dba`**: Quality Gate [47347683535](https://github.com/NExB7R/EAH/actions/runs/47347683535)، CodeQL [47347683372](https://github.com/NExB7R/EAH/actions/runs/47347683372)، Invariants [47347683493](https://github.com/NExB7R/EAH/actions/runs/47347683493)، وContext Map [47347683488](https://github.com/NExB7R/EAH/actions/runs/47347683488) نجحت. SHA الكامل: `73d19fa465cb5bc9211826c2964bb76870f29dba`.
- **QA-DATABASE-NOT-AVAILABLE | STILL BLOCKED — INFRA**: وظيفة RLS تحققت من عدم استعمال الإنتاج ثم تخطت إعداد Supabase CLI وmigrations وpgTAP وRLS audit لعدم وجود `SUPABASE_DB_URL` لقاعدة اختبار منفصلة. لا تعتبر الاختبارات ناجحة.
- **LOCAL-VISUAL-QA / ADMIN-BUSINESS-E2E / BUYER-MERCHANT-E2E | STILL OPEN**: لا توجد لقطات متصفح معتمدة أو رحلات تفاعلية موثقة على قاعدة وحسابات QA.
- لم يتم Deploy أو تغيير إعدادات Vercel أو تعديل قاعدة Supabase الإنتاجية أو بياناتها أو migrations أو secrets.

---

## تحديث مراجعة 2026-12-04 — موثوقية نموذج إضافة النشاط وإمكانية الوصول

- **ADMIN-WIZARD-DRAFT-LIFECYCLE | FIXED — VERIFIED ON CODE SHA `032f2ca`**: كان hook المسودات يقرأ `localStorage` خلال أول client render ويكتب القيم الابتدائية تلقائيًا، كما كان reset يعيد حفظ نموذج فارغ. أصبحت الاستعادة بعد hydration، والحفظ بعد تعديل صريح فقط، والمسح يلغي مؤقت الحفظ الجاري. أضيفت 4 اختبارات Vitest. Quality Gate [47276266029](https://github.com/NExB7R/EAH/actions/runs/47276266029) نجح بالكامل، وCodeQL [47276265931](https://github.com/NExB7R/EAH/actions/runs/47276265931) وInvariants [47276265891](https://github.com/NExB7R/EAH/actions/runs/47276265891) وContext Map [47276265871](https://github.com/NExB7R/EAH/actions/runs/47276265871) نجحت.
- **ADMIN-WIZARD-A11Y | IMPROVED — VERIFIED ON SAME SHA**: أُضيفت أسماء وصول لأدوات أرقام التواصل، وأصبحت مفاتيح الحالة وطلبات أونلاين قابلة للتركيز بلوحة المفاتيح مع مؤشر focus ظاهر. فحوص TypeScript وESLint وStylelint وWebpack Build نجحت.
- **QA-DATABASE-NOT-AVAILABLE | STILL BLOCKED**: وظيفة RLS تحققت من عدم استعمال الإنتاج ثم تخطت migrations وpgTAP واختبارات RLS لغياب قاعدة QA معزولة. هذا ليس نجاحًا لاختبارات قاعدة البيانات.
- **ADMIN-BUSINESS-E2E | STILL OPEN**: لا تزال دورة إنشاء النشاط التفاعلية (بلا مالك/مع مالك/رفع صور/نشر/بحث/صفحة عامة) بحاجة إلى اختبار على قاعدة QA وحسابات اختبار منفصلة. لا تُجرّب على بيانات الإنتاج.
- لم يتم Deploy أو تغيير إعدادات Vercel، ولم يتم تعديل قاعدة Supabase الإنتاجية أو بياناتها أو migrations أو secrets.

 

## تحديث مراجعة 2026-12-04 — دفعة توحيد تجربة الاستخدام

- **UI-CONSISTENCY-PASS-2026-12-04 | VERIFIED ON CODE SHA `f55d8e1`**: تم توحيد عدد من الأسطح عالية الاستخدام (الهوم، بطاقات الأنشطة، صفحة النشاط، لوحات الأدمن والبايع والمشتري، الملف الشخصي والتنقل). فحوص JSX/CSS لم تظهر classes مستخدمة بلا تعريف في الشاشات الخمس التي فُحصت. Quality Gate [47272364355](https://github.com/NExB7R/EAH/actions/runs/47272364355)، CodeQL [47272364272](https://github.com/NExB7R/EAH/actions/runs/47272364272)، Invariants [47272364312](https://github.com/NExB7R/EAH/actions/runs/47272364312)، وContext Map [47272364496](https://github.com/NExB7R/EAH/actions/runs/47272364496) كلها نجحت على SHA الكودي نفسه.
- **QA-DATABASE-NOT-AVAILABLE | STILL BLOCKED**: وظيفة `rls-tests` تخطت pgTAP وRLS وmigrations لعدم وجود قاعدة QA مستقلة. نجاح وظيفة الحارس يعني أن الإنتاج لم يُستخدم، ولا يعني نجاح اختبارات DB.
- **LOCAL-VISUAL-QA | STILL OPEN**: لا توجد لقطات متصفح معتمدة عند 320/390/تابلت/ديسكتوب، ولم يُقَس LCP/INP/CLS بعد تغييرات هذه الدفعة.
- **ADMIN-BUSINESS-E2E / BUYER-MERCHANT-E2E | STILL OPEN**: لا يوجد اختبار تفاعلي على حسابات وقاعدة QA لعُمر النشاط أو رحلات الأدوار.
- **VERCEL-PREVIEW-BLOCKED | STILL NEEDS RECHECK**: لم يتم Deploy ولم تتغير إعدادات Vercel. لا تعتمد Preview/Production قبل التحقق من حالة الحساب وموافقة الإصدار.
- لم يتم لمس Supabase الإنتاجي أو بياناته أو migrations أو secrets.


## مراجعة الحالة — 2026-12-04

> هذه أحدث حالة تم التحقق منها على GitHub. لا تغلق بندًا لمجرد وجود الكود؛ اربط الإغلاق بـSHA ونتيجة الاختبار والبيئة الفعلية.

| ID | الأولوية / الحالة | الدليل الحالي | المطلوب للإغلاق |
|---|---|---|---|
| CI-QUALITY-2026-12-04 | P0 — VERIFIED PASS ON CODE SHA | Quality Gate [47254266760](https://github.com/NExB7R/EAH/actions/runs/47254266760) نجح على SHA `878ed58f1ec6b4083eb93c1209e8ceeb67f50187`: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest وnpm audit للإنتاج وKnip وjscpd. CodeQL [47254266758](https://github.com/NExB7R/EAH/actions/runs/47254266758)، Invariants [47254266655](https://github.com/NExB7R/EAH/actions/runs/47254266655)، وContext Map [47254266728](https://github.com/NExB7R/EAH/actions/runs/47254266728) ناجحة على SHA نفسه. | النتيجة تخص SHA الكودي المذكور. أُعيد توليد Context Map بعده، والتحديثات اللاحقة على سجلات progress/errors توثيقية فقط. وظيفة RLS تخطت اختبارات DB لعدم وجود QA معزولة. |
| QA-DATABASE-NOT-AVAILABLE | P0 — BLOCKED — INFRA | وظيفة `rls-tests` في Quality Gate تحققت من عدم استخدام قاعدة الإنتاج ثم سجّلت تخطي Supabase CLI وmigrations وpgTAP وRLS لغياب قاعدة QA مستقلة. | جهّز قاعدة غير إنتاجية معتمدة، ثم شغّل migrations وpgTAP وRLS تحت anon وauthenticated وservice_role. لا تستخدم قاعدة EAH المتصلة. |
| SUPABASE-ADVISOR-2026-12-03 | P0 — OPEN — DB HARDENING NOT VERIFIED | فحص Advisor المسجل رصد مخاطر SECURITY DEFINER وmutable `search_path` وسياسات RLS وحماية كلمات المرور المسربة. ملفات hardening موجودة في Git فقط ولا يوجد إثبات تطبيق/اختبار معزول. | راجع كل دالة وgrant ونطاق caller/target، ثم اختبر migrations وpgTAP assertions على QA منفصلة. |
| ADMIN-BUSINESS-E2E | P0 — OPEN — UNIT POLICY TESTED, INTERACTIVE E2E PENDING | أضيف helper `buildAdminBusinessInsert` و7 اختبارات تثبت المالك الاختياري، المسودة الإلزامية، والتصنيفات وحالة الطلبات. هذه اختبارات unit لعقد الحفظ ولا تتصل بقاعدة أو رفع صور. | اختبر ownerless وowner-linked: create → optional owner → image upload → draft → publish → search → public detail على QA معزولة. |
| BUYER-MERCHANT-E2E | P0 — OPEN — NOT EXECUTED | لا يوجد إثبات حديث لرحلات جلسات وصلاحيات الزائر والمشتري والبايع المالك وغير المالك والحساب المقيد على QA. | اختبر الرحلات والتواصل والتقييم والتعليق والطلب على QA مع منع تسريب الهاتف والبيانات الخاصة. |
| VERCEL-PREVIEW-BLOCKED | P0 — BLOCKED — EXTERNAL ACCOUNT | آخر حالة موثقة: `Account is blocked`. لا يوجد Preview أو Production deploy معتمد. | أعد فحص حالة الحساب بعد التاريخ المقيد في التوثيق. لا نشر ولا تغيير إعدادات قبل السماح وموافقة المالك. |
| ADMIN-PUBLISH-READINESS-POLICY | P1 — OPEN — OWNER DECISION | `CompletenessPanel` يحسب 15 معيارًا إرشاديًا. مسارات النشر الحالية ليست موحدة في بوابة تحقق: `approveBusiness` و`republishBusiness` و`bulkApproveBusinesses` تنشر مباشرة، و`updateBusiness`/حفظ إعدادات النشاط يمكنه تغيير `is_published`. | يحدد المالك الحد الأدنى المانع للنشر وما يبقى تحسينًا لاحقًا. بعد الاعتماد، طبّق شرطًا server-side موحدًا على الموافقة الفردية والجماعية وإعادة النشر وحفظ الإعدادات، مع اختبارات انحدار. |
| LOCAL-VISUAL-QA | P1 — OPEN — NOT VERIFIED | لا توجد لقطات حديثة معتمدة للمقاسات المطلوبة بعد التغييرات الأخيرة. فحص GitHub وحده لا يعوض متصفحًا محليًا أو Preview. | راجع الرئيسية والاستكشاف والكارد والتفاصيل ولوحات الأدوار عند 320/390/تابلت/ديسكتوب، وسجل النتائج. |
| FORMAT-BASELINE-190 | P1 — OPEN — LEGACY FORMATTING DEBT | آخر رقم مسجل للفحص الشامل 190 ملفًا تاريخيًا غير منسق؛ فحص الملفات المتغيرة حاجب ونجح على SHA الحالي. فحص baseline الشامل معلوماتي. | خفّض الرصيد تدريجيًا في مجموعات صغيرة قابلة للمراجعة. لا تشغّل تنسيقًا شاملًا غير مراجع. |
| CODE-DUPLICATION-102 | P2 — TRACKED — WITHIN THRESHOLD | jscpd في آخر بوابة ناجحة قبل هذه الدفعة رصد 102 clone بنسبة 2.49% مقابل حد 5%؛ والبوابة الحالية نجحت أيضًا. | عالج التكرار عند وجود خطر divergence أو bug، ولا تخفض threshold أو تعمل refactor جماعي. |
| HOME-HOW-TO-ORPHAN | P2 — VERIFIED REMOVED | Knip كشف مكوّنًا غير مستخدم؛ حُذف `how-to-use-eah.tsx` وCSS التابع له في commits سابقة، والبوابة الحالية بما فيها Knip ناجحة. | لا إجراء مطلوب. لا تعِد المكوّن إلى الهيرو دون توجيه المالك. |
| DOCS-ENTRYPOINT-ALIGNMENT | P2 — UPDATED — CORE LINKS VERIFIED | تم تحديث `ARCHITECTURE.md`، وتحويل `STRUCTURE.md` و`PROJECT_MAP.md` و`FILE_ORDER.md` إلى مراجع قديمة تشير للمصادر الحالية، وتحديث README وweb README وPRODUCT_SPEC. فُحصت الروابط المحلية في 9 وثائق أساسية دون روابط مكسورة. | راجع الوثائق التاريخية المتبقية فقط عند لمس مجالها؛ لا تحذف التاريخ ولا تنشئ مرجعًا موازيًا. |

### نقاط تنظيمية حديثة
- جرد المستودع: 1,045 ملفًا؛ `web/app` 406، `web/components` 179، `web/lib` 177، و132 SQL إجمالًا.
- المرشحون لتقسيم تدريجي عند العمل عليها: `web/app/admin/businesses/actions.ts`، `edit-actions.ts`، `web/lib/data/admin.ts`، `businesses.ts`، `business-detail.ts` و`web/components/menu-drawer.tsx`. لم تُنقل أو تُقسم في هذه الدفعة؛ يلزم تتبع callers والصلاحيات والكاش والاختبارات قبل أي refactor.
- تم إزالة import غير مستخدم سابقًا، ثم استخراج `buildAdminBusinessInsert` إلى helper مستقل مع 7 اختبارات، واجتاز SHA `878ed58` بوابة الجودة وCodeQL وInvariants وContext Map.
- `docs/PRODUCT_SPEC.md` صحح وصف الإنشاء: المالك اختياري والهاتف الشخصي ليس شرطًا، والإنشاء draft ثم النشر بخطوة أدمن مستقلة.

### رأس Git الحالي ومزامنة المطور
- آخر SHA كودي تم التحقق من فحوصه: `878ed58f1ec6b4083eb93c1209e8ceeb67f50187`. أعقبه تحديث Context Map ثم تحديثات توثيقية لسجلات الحالة.
- آخر طرفية من المالك أظهرت `main` بعد fast-forward إلى `2bfcc2a`؛ الجهاز متأخر عن رأس GitHub الحالي ويحتاج fast-forward جديدًا.
- لا تستخدم `reset` أو `force-push`، ولا تعِد ضبط أي فرع محلي.

### تنبيه ثابت بشأن بيانات QA
- فحص قراءة فقط بتاريخ 2026-12-02 سجل 50 نشاطًا منشورًا ببادئة `qa-test-*` و10 عروض مرتبطة بها في قاعدة EAH الأساسية.
- هذه السجلات يجب أن تظل محفوظة ومخفية عن العرض العام. لا تشغّل `docs/seeds/cleanup.sql` أو أي seed/cleanup/migration أو اختبار كتابة على القاعدة المتصلة.

### آخر SHA ومزامنة المطور
- آخر SHA كودي اجتاز Quality Gate هو `4b1253b89464056931f86d0ddb052a89ccb42890`.
- آخر رأس `main` في هذه المراجعة هو `d16ea66ea7e15a09bfff30aebb8eb8d6aab698ab`، وهو تحديث آلي لخريطة السياق بعد حذف المكوّن.
- الطرفية التي أرسلها المالك أظهرت fast-forward إلى `d600b9fe`، أي قبل دفعة التنظيم والتنظيف. افحص `git status --short` قبل سحب آخر تحديث؛ لا تستخدم reset أو force-push.


---

## الحالة الحالية — مراجعة 2026-12-03

| SUPABASE-ADVISOR-2026-12-03 | OPEN — DB HARDENING IN GIT, NOT APPLIED | Supabase Advisor: 14 anon SECURITY DEFINER warnings، و69 authenticated SECURITY DEFINER warnings، و5 mutable search_path، وAuth leaked-password protection disabled؛ Performance: 149 multiple-permissive-policy findings و4 auth RLS initplan findings. فحص body أكد أن `can_interact(uuid)` تكشف standing/reason/expiry لأي UUID، و`expire_standings()` تغيّر standing، و`check_trigger_status(text,text)` تكشف trigger metadata. | المigrations الحالية في Git تقيد هذه الدوال وتثبت search_path، لكن لم تُطبق أو تُختبر. لا تُطبقها على الإنتاج من هذه الجلسة؛ يلزم QA مستقلة وتشغيل 85 pgTAP assertions، وفرز الدوال العامة المقصودة من غير المقصودة. فعّل Leaked Password Protection بعد مراجعة أثره على التسجيل وتغيير كلمة المرور. |


> هذا القسم هو سجل المخاطر المفتوحة الحالي. السجل التاريخي بعده لا يثبت الحالة الحالية دون إعادة تحقق على SHA جديد.

| ID | الحالة | الدليل الحالي | الإجراء المطلوب |
|---|---|---|---|
| CI-QUALITY-LATEST-2026-11-21 | VERIFIED PASS — QUALITY JOB RUN 44845473525 | على SHA `0f2630b1e106320b4e7ce758f23e6a6ab89ce1f1` انتهى Quality job بالنجاح: TypeScript وESLint وPrettier للملفات المتغيرة وStylelint وWebpack Build وVitest وnpm audit للإنتاج عند high وKnip وjscpd. Vitest: 37 ملفات و234 اختبارًا ناجحًا. | النتيجة لا تُسند تلقائيًا إلى SHA أحدث؛ يجب فحص آخر commit قبل اعتماد كل تعديل. |
| CI-LATEST-MAIN-91CD-2026-11-21 | PENDING — NO QUALITY RUN VISIBLE | آخر SHA على main هو `91cd994c2bcb2289f56f75b1ba8d752950f0acb4`. GitHub أعاد صفر check runs وصفر workflow runs على SHA نفسه؛ أربع Check Suites خارجية (Supabase/Claude/Vercel/Sentry) كانت queued، وليست Quality Gate. | لا تعتمد بطاقة النشاط المعدلة في هذا SHA حتى يظهر Quality Gate ويكتمل. إذا استمر غياب التشغيل، افحص Actions permissions/trigger من إعدادات المستودع؛ لا تتجاوز الاختبارات. |
| FORMAT-BASELINE-171-2026-11-21 | OPEN — LEGACY FORMATTING DEBT | Prettier الشامل في run `44845253748` على SHA `20531b2` أبلغ عن 171 ملفًا غير منسق، والعداد المصحح التقط 171. Prettier للملفات المتغيرة ظل حاجبًا ونجح على الملفات المتغيرة في تشغيلات الجودة. | خفّض الدين تدريجيًا بملف واحد لكل patch. لا تصف الفحص الشامل بأنه ناجح ولا تعطّل فحص الملفات الجديدة. |
| QA-DATABASE-NOT-AVAILABLE-2026-11-21 | BLOCKED — NO ISOLATED PROJECT | فحص Supabase read-only لقائمة المشاريع أعاد مشروعًا واحدًا فقط باسم EAH (الإنتاج). في run `44845473525` توقفت وظيفة `rls-tests` عند guard لغياب `SUPABASE_DB_URL`؛ Supabase CLI/pgTAP/migrations/RLS audit كلها skipped. | اعتماد QA منفصلة والتحقق من Project Ref/URL ثم Secret CI مستقل. لا تستخدم الإنتاج ولا تتجاوز الحارس. |
| UI-ROLE-LABELS-2026-11-21 | OPEN — PARTIALLY ALIGNED | تم توحيد نصوص about/FAQ/terms/footer/trust-bar/CSV/order settings/business filters/business row. ما زالت بقايا في users list/user detail، رسائل إدارة الملكية، reviews/actions، order modal، notifications، help/roadmap/menu drawer/presentation وAPI admin export. | استكمل الملف بعد الملف مع سياق كل رسالة. ثبّت مفاتيح `customer/merchant/super_admin` ولا تنفذ استبدالًا عربيًا شاملًا. |
| ADMIN-BUSINESS-E2E-2026-11-21 | OPEN — NOT EXECUTED | لا توجد قاعدة QA مستقلة أو حسابات اختبار مصرح بها. لا يوجد E2E حديث لدورة create → optional owner → images → draft/publish → search → public detail. | اختبر هذه الحالات على QA فقط بعد اعتمادها، مع فحص الموبايل وrollback. لا تُنشئ أنشطة تجريبية على الإنتاج. |
| VERCEL-ACCOUNT-BLOCKED-2026-11-21 | BLOCKED — EXTERNAL ACCOUNT | Vercel على commits الحديثة يعرض `Account is blocked`. | لا تنشر ولا تغيّر إعدادات Vercel قبل 2026-12-15 وإعادة فحص الحساب. |
| QA-HISTORICAL-CREDENTIALS-2026-11-21 | OPEN — HISTORY NOT PURGED | المستودع Public؛ أزيلت بيانات اعتماد اختبار ثابتة من النسخ الحالية لكن Git history لم يُمحَ. | لا تستخدم credentials تاريخية. على المالك تحديد الحسابات المتأثرة وتدوير/تعطيل بياناتها بعد مراجعة الأثر. لا force-push/rewrite دون خطة وقرار مستقلين. |

### نطاق التحقق في هذه المراجعة

- Quality job run `44845473525` على `0f2630b` نجح؛ الـworkflow الإجمالي فشل بسبب RLS guard فقط. هذا ليس فشل RLS test.
- آخر SHA الحالي `91cd994` لم يكن لديه أي Quality Gate أو check runs ظاهرة وقت تحديث السجل؛ لا تعتبره tested.
- Prettier baseline الحالي المثبت 171 ملفًا؛ فحص الملفات المتغيرة منفصل وblocking.
- npm audit على التشغيلات السابقة كان `--omit=dev --audit-level=high`؛ لا يثبت خلو تبعيات التطوير أو advisories الأقل.
- Supabase project inventory تم قراءته فقط؛ لم يتم الاتصال بقاعدة البيانات أو تنفيذ SQL، ولم تحصل أي كتابة أو migration أو seed أو cleanup.
- لا Deployment ولا أي تعديل على Vercel.

---

## الحالة الحالية — فحص 2026-11-05

> أُضيفت هذه الحالة فوق السجل التاريخي. لا تغيّر حالات البنود التاريخية إلا بعد إعادة الاختبار.

| ID | الحالة | الملاحظة المثبتة | الإجراء المطلوب / دليل الإغلاق |
|---|---|---|---|
| DISCOVERY-PUBLISHED-POOL-500-2026-11-05 | IMPLEMENTED — UNIT TESTS ADDED; EXECUTION PENDING | Home and Explore shared a fixed 100-row published pool; search also capped results at 200. Explore fetched the same published set twice for results and filter counts. | Home keeps the 100 default; Explore requests a bounded 500-item pool, reuses it for counts/results, DB query still requires is_published=true, and a second strict boolean filter excludes drafts before normalization. smartSearch supports up to 500 results. Unit tests added; Vitest/Playwright not run. E2E requires the dedicated non-production Supabase project and guarded QA accounts. No production data or schema changes. Vercel status for latest main commit failed due build-rate-limit; do not claim deployment. |
| MERCHANT-STATS-CAIRO-DAY-2026-11-05 | DEPLOYED — VERCEL BUILD/TS PASS; VITEST PENDING | إحصائيات اليوم كانت تستخدم منتصف الليل حسب timezone خادم Vercel، لا توقيت النشاط في القاهرة؛ لذلك قد تُنسب مشاهدات/طلبات قرب منتصف الليل إلى اليوم الخطأ. | getCairoDayStart يحوّل بداية التاريخ المحلي إلى UTC باستخدام Africa/Cairo وIANA DST، ويستخدمه getMerchantStats لكل من المشاهدات والطلبات. أضيفت اختبارات للصيف والشتاء والمدخل غير الصالح. Vercel Production deployment dpl_Emk61syQkV6kqHEiX3diEmSyabw8 على 808d9c9 READY؛ Compile وTypeScript و54 صفحة نجحت. Vitest لم يعمل لأن Runner لم يبدأ. |
| ADMIN-PUBLIC-BUSINESS-LINK-2026-11-05 | DEPLOYED — VERCEL BUILD/TS PASS; VITEST/E2E PENDING | رابط slug في Hero كان يفتح /businesses/[slug] حتى للنشاط غير المنشور، رغم أن المسار العام يعيد 404 للمسودات. | helper واحد getPublishedBusinessHref يعيد رابطًا فقط للنشاط المنشور، ويستخدمه Hero والمعاينة وقائمة الإجراءات. slug غير المنشور يبقى نصًا غير قابل للنقر، وتبقى المعاينة الداخلية متاحة للأدمن. أضيفت اختبارات للحالات المنشورة وغير المنشورة والـslug الفارغ. Vercel READY على 808d9c9؛ GitHub Actions فشلت قبل Runner (runner_id=0, steps=[]). يلزم Vitest وفحص متصفح أدمن. |
| ADMIN-BUSINESS-HERO-LOGO-2026-11-05 | DEPLOYED — VERCEL BUILD/TS PASS; VISUAL QA PENDING | Hero إدارة النشاط كان يعرض الحرف الأول دائمًا رغم أن بيانات النشاط تحمل سجل شعار أو logo_url. | تمت إضافة logo_url إلى AdminBusiness واستخدام business_media.logo أولًا ثم businesses.logo_url، مع مكوّن DetailLogo والـfallback عند فشل الصورة. Vercel READY على 808d9c9 مع Compile/TypeScript و54 صفحة؛ يلزم فحص بصري لنشاط له شعار media وآخر يعتمد على logo_url فقط. |
| BUSINESS-DETAIL-LOGO-FALLBACK-2026-11-05 | IMPLEMENTED — BUILD/E2E PENDING | صفحة التفاصيل لم تكن تختار `logo_url` ولم تستخدمه كبديل عند غياب سجل الشعار في `business_media`؛ قد يظهر الحرف الافتراضي رغم وجود شعار صالح. | أضيف `logo_url` إلى استعلام التفاصيل مع version bump لـ`business-detail-v6`، وأصبح `BusinessHero` يستخدم `business.logo_url` بعد `logo.storage_path`. يلزم Build وفحص نشاط يملك `logo_url` فقط. |
| BUSINESS-OFFERS-TAB-EMPTY-2026-11-05 | IMPLEMENTED — BUILD/E2E PENDING | تبويب «العروض» كان ظاهرًا ويعرض العدد لكنه لا يملك أي panel؛ اختيار التبويب يترك المحتوى فارغًا. | أضيف panel للعروض المنشورة مع الصورة المصغرة/الأصلية، الوصف، السعر، تاريخ انتهاء صالح، وحالة فارغة، باستخدام CSS الموجود. يلزم Build وE2E مع نشاط له عروض وآخر بلا عروض. |
| PUBLIC-CONTACT-PAYLOAD-LEAK-2026-11-05 | DEPLOYED — BUILD/TS PASS; SECURITY E2E PENDING | `getBusinessDetail` used service-role reads to serialize raw phone/WhatsApp plus complaints/manager/shift numbers into `detail.contacts`; `BusinessTabs` rendered them directly as `tel:`/`wa.me`. This bypassed the intended authenticated reveal flow even though direct anonymous PostgREST reads were blocked. | Public contact query now selects only Facebook/Instagram/website; `filterPublicContactMethods` applies a whitelist with regression tests; BusinessTabs no longer renders phone-like contact values. Branch payloads remain projected without phone/WhatsApp, and `buildContactOptions` returns labels/IDs only. Direct contact reveal uses `/api/track-contact` with authentication and `reveal_contact`; the separate order flow returns a WhatsApp link only after a registered user successfully creates an order. No public payload includes raw phone values; no DB changes. Vercel Production READY على `e12f18c`; Compile وTypeScript و54 صفحة نجحت. يلزم E2E/فحص HTML وFlight payload بدون أرقام، والتأكد من نجاح reveal للمستخدم المسجل. |
| QA-DOCS-AND-FIXTURE-REVIEW-2026-11-05 | DOCS CORRECTED — LIVE DATA UNVERIFIED | QA README كان يعلن أن مشكلة Runner حُلّت وأن آخر نشر هو `bf4377d`، كما أن موعد مراجعة fixtures وصل دون دليل على فحص قاعدة الإنتاج أو تنظيفها. | تم تحديث الوثيقة لتفصل بين E2E التاريخي 49/49 وحالة Runner الأحدث المفتوحة، وتوثّق نشر `e12f18c` READY بعد نجاح Compile وTypeScript وتوليد 54 صفحة، وتمنع افتراض تنظيف QA أو تنفيذه دون مراجعة وموافقة. يلزم فحص DB غير إنتاجي/إنتاجي للقراءة فقط قبل أي قرار بيانات؛ لا حذف في هذا الإصلاح. |
| FEATURED-CAROUSEL-TOUCH-PAUSE-2026-11-05 | DEPLOYED — BUILD/TS PASS; E2E PENDING | FeaturedBento كان يوقف التدوير التلقائي عند hover والتركيز فقط، دون لمس الشاشة، بخلاف RowCarousel؛ ما قد يبدّل البطاقة أثناء تفاعل الهاتف. | أضيف touchstart لإيقاف التدوير وtouchend/touchcancel لاستئنافه فقط عند خروج التركيز من السلايدر. Vercel Production READY على `e12f18c` مع نجاح Compile وTypeScript و54 صفحة؛ يلزم Playwright على جهاز لمس/محاكاة هاتف للتأكد من ثبات البطاقة أثناء الضغط وعدم تعليق التدوير بعد الإلغاء. |
| BUSINESS-STICKY-CTA-SPACE-2026-11-05 | DEPLOYED — VERCEL BUILD/TS PASS; VITEST/E2E PENDING | صفحة تفاصيل النشاط كانت تحجز 112px أسفل الصفحة على سطح المكتب، وكذلك عند عدم وجود شريط إجراء ثابت على الهاتف؛ وكان شرط المساحة منفصلًا عن شرط عرض FixedCta. | تم ربط قرار العرض والمساحة بدالة واحدة `shouldRenderFixedBusinessCta` مستخدمة في الصفحة والمكوّن، مع اختبارات لأربع حالات. الإصلاح الأساسي موجود في نشر `f6b55b2` READY؛ التوحيد والاختبارات مضمنة في نشر `e12f18c` READY، وCompile/TypeScript نجحا؛ Vitest وE2E ما زالا بانتظار Runner. يلزم فحص بصري للهاتف والكمبيوتر بعد النشر. |
| ADMIN-MENU-COVERAGE-2026-11-05 | IMPLEMENTED — BUILD/NAVIGATION QA PENDING | MenuDrawer للأدمن كان يعرض رابطين فقط، مع وجود 18 وجهة داخل الشريط الجانبي. كما أن روابط moderation/notifications ذات query tabs لم تكن تتمايز في active state. | تمت مطابقة روابط الأدمن الرئيسية مع الشريط الجانبي، وأصبح تحديد الرابط النشط يطابق query params لتبويبات reports/fraud/announcements. يلزم تحقق النشر والتنقل عبر متصفح أدمن مسجل. |
| ROLE-MENU-LINK-COMPLETENESS-2026-11-05 | IMPLEMENTED — BUILD AND NAVIGATION QA PENDING | القائمة العامة كانت تفتقد روابط `/account/edit`, `/account/security`, `/account/verify`, `/account/loyalty`, `/account/badges`, `/account/referral` و`/merchant/orders/settings` رغم ظهورها في اللوحات الداخلية أو إجراءات البايع. | تمت إضافة المسارات إلى قائمة الحساب/نشاط البايع، مع منع تكرار روابط الإشعارات للبايع والإبقاء على مشاركة المنصة. يلزم E2E تنقل لكل دور بعد عودة Runner. |
| SELLER-MENU-OWNERSHIP-CONSISTENCY-2026-11-05 | IMPLEMENTED — BUILD PENDING | قائمة التطبيق العامة كانت تعرض كل مسارات البايع لمجرد `role=merchant` حتى لو لم يكن للحساب نشاط، بينما قائمة لوحة البايع نفسها تعرض روابط البداية فقط. | أضيف `hasBusiness` إلى جلسة المستخدم، وتعرض القائمة روابط التشغيل فقط عند اجتماع دور `merchant` وملكية نشاط؛ المشتري/البايع دون نشاط يرى مسار التسجيل، والأدمن لا يتأثر. لا تُستخدم الملكية لترقية الدور تلقائيًا. يلزم نشر وفحص القائمتين على الحسابات الثلاثة بعد عودة Runner. |
| REPORT-DIALOG-A11Y-2026-11-05 | IMPLEMENTED — E2E PENDING | نافذة الإبلاغ لم تكن تدير فشل الإرسال الاستثنائي أو تركيز لوحة المفاتيح، مع أنها تعلن `aria-modal`. | أضيف catch للاتصال، focus trap لـTab، إغلاق Escape، استعادة التركيز، وتسميات نافذة/رسائل وصول. الإرسال ما زال محميًا على الخادم، وسياسة قاعدة الإنتاج تفرض الحساب المسجل وملكية البلاغ وفهرس منع التكرار. يلزم اختبار متصفح فعلي؛ Runner متوقف قبل التنفيذ. |
| LIVE-COMMENTS-RLS-2026-11-05 | FIXES PREPARED IN MAIN — PRODUCTION DB MIGRATION PENDING | القراءة الحية أثبتت أن سياسة `comments_self_update` تسمح لصاحب التعليق بتغيير الحقول الإدارية والملكية والربط، وأن `comments_self_delete` تسمح بالحذف الفعلي؛ كما أن trigger `set_comment_depth` لا يتحقق من النشاط المنشور أو تطابق النشاط مع التعليق الأصلي. | ضُيّقت إجراءات الخادم لتتحقق من الصف المتأثر وتفشل عند أخطاء Supabase، وأصبح وقت تعديل النص 15 دقيقة على الخادم وقاعدة البيانات. Migration `2026-10-30-comment-parent-integrity.sql` تضيف guards للإنشاء والتعديل، وتقيّد الصور إلى 3 HTTPS، وتمنع hard delete. لم تُطبّق على الإنتاج؛ اختبار pgTAP مضاف إلى الـQuality Gate المعزول، لكن لا يوجد تنفيذ فعلي بسبب runner/قاعدة الاختبار. |
| ADMIN-MOBILE-FOCUS-TRAP-2026-11-05 | DEPLOYED — UNIT TEST NOT RUN | درج الأدمن على الهاتف كان يعلن `aria-modal=true` ويقفل تمرير الجسم لكنه لا يحبس Tab داخل الحوار. | أضيف focus trap كامل، Escape close، واستعادة التركيز، ثم استُخرجت دالة pure-node بست اختبارات Vitest. `e41be8e` Vercel READY وProduction SHA matches. الاختبارات لم تُنفذ لأن Runner `id=0`; أغلق بعد تشغيل Vitest/E2E فعليًا. |
| ROLE-LABEL-AR-2026-11-05 | DEPLOYED — VERCEL READY | واجهات متعددة كانت تستخدم «تاجر/عميل» بدل تسميات المنتج «بايع/مشتري»، بما في ذلك الطلبات والبحث والإدارة والباقات والإعلان وصفحات تعريفية. | تم توحيد النصوص الظاهرة للمستخدم في `67875e6`؛ بقيت المفاتيح الداخلية كما هي. Vercel READY وProduction SHA matches. مراجعة المصطلحات تمت على الملفات المعنية مباشرة، ولا يغلق التعريب الكامل قبل مسح كل النصوص الديناميكية والمراجعة البصرية. |
| CI-RUNNER-ASSIGNMENT-2026-11-05 | OPEN — PRE-RUNNER FAILURE REPRODUCED ON 2b32699 | E2E run for prior deployment and push workflows on `2b32699` (`41952769184`, `41952769185`, `41952769220`, `41952769236`) ended before Runner assignment: `runner_id=0`, empty runner name, `steps=[]`. Vercel deployment for same SHA is READY with matching production alias. | راجع من حساب مالك المستودع: Settings → Billing & licensing → Usage (Actions compute/storage)، spending budget/payment method، وActions permissions. quota/payment/hosted-runner provisioning احتمالات غير مؤكدة من API المتاح. أغلق بعد Runner assignment حقيقي ثم نجاح Playwright/Quality/pgTAP. |
| ADMIN-WIZARD-ORDER-CHANNEL-2026-11-05 | DEPLOYED — E2E PENDING | معالج إضافة النشاط كان يعرض استقبال واتساب فقط، دون توضيح أن الطلبات داخل EAH قناة مستقلة تُفعّل بعد الربط. | أضيف توضيح مرئي في خطوة الخيارات، وحالة صريحة في شاشة المراجعة تفصل طلبات EAH عن واتساب؛ آخر نسخة `e5ff7ce` Vercel READY وSHA مطابق للإنتاج. E2E للنسخة الجديدة لم يبدأ بسبب `runner_id=0`. |
| RLS-HELPER-GRANT-2026-11-05 | FIXED IN PREPARED SQL — ISOLATED DB TEST PENDING | الترحيل المجمع كان يسحب EXECUTE من `anon` لدالتي `auth_is_admin()` و`is_admin()`، بينما سياسات RLS المستهدفة إلى `PUBLIC` تستدعيهما، واختبار pgTAP يتطلب بقاء التنفيذ مع إرجاع false عند غياب UID. | تم تعديل `docs/migrations/2026-10-29-prelaunch-access-control.sql` ليمنح EXECUTE الضيق إلى `anon`, `authenticated`, و`service_role` دون PUBLIC، وإضافة اختبارين fail-closed ورفع الخطة إلى 55. Commit `82cd061` و`59f4b05`. لا تطبق الترحيل قبل اختباره في قاعدة غير إنتاجية. |
| SUPABASE-QA-BRANCH-COST-2026-11-05 | WAITING — USER COST APPROVAL | لا توجد Development Branch في مشروع Supabase؛ اختبارات RLS/pgTAP ودورة إنشاء النشاط الحقيقية تحتاج قاعدة معزولة. عرض التكلفة الحالي لإنشاء Branch هو `0.01344 USD/hour`. | لم ننشئ فرعًا ولم نغيّر الإنتاج. يلزم موافقة صريحة على التكلفة قبل `create_branch`; بعد الموافقة تُشغّل migrations وpgTAP وحسابات QA على الفرع فقط. |
| ONLINE-FILTER-CONTRACT-2026-11-04 | DEPLOYED — UNIT + E2E PASS | فلتر `online` كان يقرأ قناة واتساب بدل علامة استقبال الطلبات داخل المنصة. | في `39f260f` أصبحت الرئيسية والاستكشاف يستخدمان `accepts_orders`، بينما واتساب يظل قناة مستقلة؛ أضيف regression test يفصل الحالتين. Vercel READY، Quality Gate unit tests passed، E2E production 50/50. |
| E2E-PRODUCTION-SHA-2026-11-04 | CLOSED — 50/50 PASS | اختبار الإنتاج سابقًا كان يتأثر بـSSO أو عنوان stale أو GitHub output newline. | يستخدم Workflow الآن الدومين العام مع `/api/deployment-info` لمقارنة SHA، ولا يرسل OIDC bypass إلى Production. E2E على `39f260f` نجح 50/50 في 53.8 ثانية؛ artifact `e2e-report-41896276780`. المعاينات تبقى محمية. |
| BUSINESS-CREATE-REAL-CYCLE-2026-11-04 | CODE REVIEW PASS — AUTHENTICATED E2E PENDING | كود إنشاء النشاط يُظهر تحقق الهاتف والجهات والمالك الاختياري والنشر المستقل، لكن لا يوجد دليل تشغيل حقيقي على حساب أدمن وقاعدة اختبار معزولة مع رفع صور وظهور عام. | لا تعتبره مغلقًا حتى توفير بيئة اختبار مستقلة وحسابات QA مصرح بها، ثم اختبار إنشاء بلا مالك وإنشاء بمالك، ربط المشتري وتحويله لبايع، رفع الصور، النشر، ظهور الكرت وصفحة النشاط والبحث. لا تستخدم بيانات الإنتاج للتجربة. |
| WEATHER-SVG-2026-11-04 | DEPLOYED — BUILD READY | أيقونة الطقس في الهيدر كانت تعرض emoji بما يخالف نظام SVG المعتمد. | أضيفت أيقونات SVG لحالات الطقس، وأُصدر مفتاح كاش v2. Vercel deployment e8a8528 READY؛ تحقق بصريًا من الحالات المختلفة لاحقًا. |
| CATEGORY-GRID-2026-11-04 | DEPLOYED — BUILD READY | شبكة التصنيفات الأربعة كانت تستخدم 3 أعمدة على الموبايل و5 على الشاشات الأكبر، ما يترك صفًا/عمودًا غير متوازن. | أصبحت عمودين على الموبايل وأربعة أعمدة على التابلت/الديسكتوب. Vercel deployment f32e989 READY. تحقق بصريًا على 320–496px. |
| HEADER-COMPACT-2026-11-04 | DEPLOYED — REAL-DEVICE QA PENDING | شريط الأدوات العلوي قد يضغط مساحة الشعار والأزرار عند عروض 381–420px بسبب مساحة شارة الطقس. | أخفيت درجة الحرارة مع الاحتفاظ بأيقونة SVG في النطاق 381–420px؛ تبقى أزرار اللمس 48px. تحت 380px يظل الطقس مخفيًا. Vercel deployment 12bab8d READY. يلزم اختبار فعلي على 390/400/420px. |
| E2E-OIDC-2026-11-04 | OIDC ISSUANCE PASS — PLAYWRIGHT RESULT PENDING | روابط Vercel محمية بـSSO؛ تشغيل المتصفح يحتاج توثيقًا آمنًا بدل إيقاف الحماية أو استخدام bypass دائم. | أضيف GitHub OIDC token قصير العمر إلى Workflow، واستخدام الترويسة على نطاق النشر المستهدف فقط، مع اختبار إذن الموقع. خطوة إصدار التوكن نجحت؛ آخر تشغيل Playwright لم يصدر تقريرًا نهائيًا. إذا أعاد الموقع 401/403، أضف GitHub Actions كـTrusted Source في إعدادات Vercel اعتمادًا على claims من سجل التشغيل، دون تعطيل SSO. |
| E2E-CONCURRENCY-2026-11-04 | FIXED — NEW RUNS PENDING | كل نشر على main كان قد يلغي E2E السابق لأن مجموعة التزامن تعتمد الفرع فقط. | أُضيف deployment SHA إلى group في .github/workflows/e2e.yml في 1d8af05. Invariants نجح؛ تأكد من إكمال تشغيلات E2E المستقلة. |
| HOME-RESPONSIVE-2026-11-04 | DEPLOYED — REAL-DEVICE QA PENDING | عولجت أسباب واضحة في تخطيط الموبايل: أعمدة فارغة في المميزين، أسهم كاروسيل تغطي البطاقات، اختلاف الحواف والمسافات بين الأقسام، وضيق معلومات الكارت. | تم نشر CSS على main مع نجاح Vercel للـbuild. راجع فعليًا عروض 320/360/390/430/496px والتابلت والديسكتوب؛ لا يُغلق بصريًا من دون صور/اختبار متصفح فعلي. |
| NEARBY-GEO-2026-11-04 | IMPLEMENTED — UNIT TESTS AND BUILD PASS; E2E PENDING | قسم «قريب منك» كان يختار منطقة شبين القناطر ثابتة ولا يستخدم إحداثيات الزائر رغم وجود GeoProvider وأداة حساب المسافة. | أصبح يطلب الموقع بنقرة صريحة، يرشح الإحداثيات داخل 5 كم ويرتبها بالمسافة، ويعود إلى أنشطة شبين القناطر عند عدم توفر الموقع. أضيفت اختبارات لوظيفة التصفية. الصفحة الرئيسية ما زالت تعتمد candidate pool الحالي (100 نشاط)، وصفحة الدليل تجلب حتى 500 نشاط؛ لا تدّعِ تغطية غير محدودة عند نمو البيانات. يلزم E2E للإذن والموقع ونتائج فارغة/بديلة. |
| E2E-DEPLOYMENT-STATUS-2026-11-04 | CONDITION UPDATED — TRIGGER VERIFICATION PENDING | E2E run للـdeployment الناجح على commit 4df179d تم تخطيه قبل بدء أي خطوة؛ شرط workflow كان يقارن deployment.ref باسم الفرع. | تغير الشرط في commit 2eb672c إلى مطابقة deployment.sha مع github.sha وفحص github.ref_name (main/v2). لم يصل حدث نشر ناجح جديد بعد التعديل لأن Vercel تخطى بناء housekeeping CI؛ تأكد من تشغيل الـworkflow بعد أول نشر تطبيق لاحق. |
| QUALITY-GATE-DEBT-2026-11-04 | OPEN — PRETTIER / AUDIT / KNIP | Quality Gate على 4df179d: Prettier يرصد 131 ملفًا، npm audit يرصد 8 ثغرات إنتاج (2 moderate و5 high و1 critical)، وKnip يرصد 3 حزم خطوط غير مستخدمة. TypeScript وESLint وStylelint وWebpack build وVitest وjscpd نجحت. | ملفات الدفعة الحالية ليست ضمن Prettier findings. حدّث الاعتماديات بخطة متوافقة مع Serwist واختبرها؛ لا تستخدم npm audit fix --force عشوائيًا لأنه يطلب ترقية كاسرة لـ@serwist/next. راجع حزم الخطوط قبل إزالتها. |
| RLS-CI-ISOLATED-DB-2026-11-04 | BLOCKED — TEST DB SECRET MISSING | وظيفة RLS وصلت إلى Runner لكنها توقفت عند شرط SUPABASE_DB_URL لقاعدة اختبار غير إنتاجية. | اربط secret بقاعدة/مشروع اختبار مخصص بعد مراجعة التكلفة والوصول. لا تستخدم قاعدة الإنتاج كبديل ولا تطبق migrations قبل نجاح الاختبارات المعزولة. |
| ADMIN-CONTACT-LIMIT-01 | FIXED — CI PENDING | محرر جهات الاتصال كان يسمح بإضافة 10 أرقام هاتف و10 واتساب رغم أن إجراء الحفظ يقبل 15 رقمًا إجمالًا فقط؛ قد يجهّز الأدمن بيانات تُرفض عند الحفظ. | أزرار الإضافة توقف عند 10 لكل نوع أو 15 إجمالًا، مع توضيح الحد في الواجهة. راجع CI واختبر الحفظ عند 15 رقمًا. |
| ADMIN-EGYPT-PHONE-VALIDATION-01 | IMPLEMENTED — UNIT TESTS ADDED; CI PENDING | مسار إنشاء النشاط كان يقبل أرقامًا بصيغ وأطوال أوسع من شاشة التعديل؛ ما قد يسمح بحفظ رقم لا يقبله التعديل لاحقًا. | توحيد validator خادمي/عميل في phone-validation.ts: 11 رقمًا محليًا يبدأ بـ010/011/012/015. أضيفت اختبارات قبول ورفض. تحقق من CI وتجربة الإدخال بلوحة الأدمن. |
| HOME-FEATURED-FAIR-CYCLE-01 | IMPLEMENTED — UNIT TESTS ADDED; E2E PENDING | شريط «المميزون» كان يعيد عناصر من أول الدورة في الصفحة الأخيرة غير المكتملة قبل مرور الجميع، وزر السابق كان يلفّ من أول صفحة إلى آخرها. القائمة كانت مستمدة من أول 100 نشاط عام وبها سقف 200 في الجلب المستقل. | فصل مصدر المميزين عن القائمة العامة، جلب كل الأنشطة النشطة بصفحات 200 دون سقف ثابت، ومنع الالتفاف قبل اكتمال الدورة، وتثبيت حالة الجلسة بمفتاح v2. أضيفت اختبارات لحالة 10 أنشطة/4 كروت ومنع تخطي العناصر. تحقق بصريًا من تبديل حجم الشاشة واختبر دورة كاملة. |
| PROMOTION-EXPIRY-CAIRO-01 | IMPLEMENTED — UNIT TESTS ADDED; CI PENDING | تواريخ انتهاء التمييز/المشروع الجديد محفوظة timestamptz؛ حقل التاريخ كان يمكن أن يحوّل اليوم المختار إلى منتصف الليل UTC، والقوائم العامة كانت قد تعرض ترقية منتهية بسبب الكاش. | التحويل أصبح إلى 23:59:59.999 بتوقيت Africa/Cairo باستخدام helper مشترك ومختبر للتوقيت الصيفي والشتوي. الاستعلامات والـnormalizers تستبعد الانتهاء، وكاش القوائم ذات الصلة صار 60 ثانية. تحقق من CI وسيناريو انتهاء فعلي قبل إغلاق البند. |
| HOME-TREND-SOURCE-01 | FIXED — VERIFIED ON SHA `8be131542ff9fc116acd3288485334b45305628d` | قسم الترند في الرئيسية كان يعيد ترتيب أول 100 نشاط عام (مرتبين أساسًا بالتقييم/السمعة) بدل استخدام مجموعة مرشحين مبنية على مؤشرات الترند العامة. | الرئيسية تستخدم getTrendingBusinesses(80) ثم fairOrder مع تنويع الأنواع؛ صفحة /trends تستعمل محرك الترند نفسه على نطاق أوسع. تحقق من النتائج والتنوع مع بيانات إنتاج حقيقية دون تعديلها. |
| ADMIN-BUSINESS-CREATE-MEDIA-01 | STATIC REVIEW COMPLETE — INTERACTIVE E2E PENDING | دورة إنشاء النشاط يجب أن تسمح بالنشر دون مالك، مع رقم تواصل للنشاط وصور مرتبطة بجدول الوسائط وظهورها على الصفحة العامة. | راجعت createBusiness والـwizard ومسار الرفع. اختيار المالك اختياري، النشر مستقل عنه، ورقم الهاتف المطلوب للنشاط لا لحساب البايع. migration مزامنة business_media إلى حقول الشعار/الغلاف مطبقة بالفعل على الإنتاج والـtrigger حاضر. لم أنشئ نشاطًا أو أرفع صورة في الإنتاج؛ يلزم E2E بحساب أدمن وبيانات اختبار مصرح بها. |
| SUPABASE-SEC-ADVISOR-2026-11-03 | REVIEW REQUIRED — NO BLIND GRANT CHANGES | فحص Supabase رصد 3 دوال ذات search_path قابل للتغيير، و33 دالة SECURITY DEFINER متاحة لـanon، و103 متاحة لـauthenticated، وتحذير حماية كلمات المرور المسربة. عينات الدوال الإدارية تفحص الدور داخليًا، وبعض RPCs العامة مخصصة للقراءة/الإحصاء. | تدقيق كل دالة على حدة: body وgrants وRLS والـcaller المتوقع؛ إصلاح search_path وAuth settings عبر migration واختبار staging. ممنوع revoke جماعي أو تعديل الإنتاج دون اختبار. |
| FUNCTION-SEARCH-PATH-01 | APPLIED TO CURRENT PRELAUNCH BASE — LIVE CATALOG VERIFIED; PG TAP OPEN | كانت الدوال `get_trust_tier`, `set_new_until`, `prevent_merchant_toggle_orders_enabled` تستخدم search_path أوسع من اللازم. | طُبّق `function_search_path_hardening` بالنسخة `20261106040503`. التحقق بعد التطبيق أثبت أن الدوال الثلاث تضبط `search_path=pg_catalog`، وأن Trigger الحارس ما زال مثبتًا واحدًا ويستدعي `public.auth_is_admin()` صراحةً. pgTAP غير متاح لأن `plan(integer)` غير موجود. |
| AUTH-LEAKED-PASSWORD-01 | OPEN — DASHBOARD SETTING | Supabase advisor يذكر أن حماية كلمات المرور المسربة عبر HaveIBeenPwned غير مفعلة. | فعّلها من إعدادات Auth في مشروع Supabase بعد مراجعة أثرها على التسجيل؛ لا يمكن تغيير إعداد Auth عبر الأدوات المتاحة هنا. اختبر signup/login بعد التفعيل. |
| SUPABASE-AUTH-RPC-OWNER-REWARD-2026-11-03 | APPLIED TO CURRENT PRELAUNCH BASE — LIVE DEFINITIONS/GRANTS VERIFIED; PG TAP OPEN | كانت `request_promo_post` لا تتحقق من ملكية النشاط، وكانت `redeem_reward` تفحص المخزون والرصيد دون أقفال متزامنة أو رفض صريح للجلسة المجهولة. كما كان `business_insights` مفعّلًا عليه RLS بلا سياسات. | طُبّق `prelaunch_access_control` على قاعدة EAH الحالية بالنسخة `20261106040142`. أُضيفت 4 سياسات owner/admin لـbusiness_insights، وقُصرت `reveal_contact` على `service_role`، وتم تحصين promo/reward مع owner check وHTTPS و`FOR UPDATE` ورفض anonymous. حُفظت صلاحية authenticated للدالتين promo/reward، وحُفظت صلاحيات helper اللازمة لتقييم RLS. فحص post-apply أكد السياسات والصلاحيات و16 trigger وsearch_path. pgTAP غير متاح لأن `plan(integer)` غير موجود؛ لا تُسجل اختبارات SQL الآلية كناجحة. |
| SUPABASE-PERF-ADVISOR-2026-11-03 | REVIEW REQUIRED — MEASURE BEFORE CHANGE | رُصدت 78 سياسة RLS تحتاج تحسين initplan، و139 حالة سياسات permissive متعددة، و14 FK بلا فهرس تغطية، و75 فهرسًا غير مستخدم في نافذة القياس، وفهرس مكرر واحد في trust_badges. | راجع semantics لكل policy وEXPLAIN/usage windows قبل الدمج أو الحذف؛ أضف فهارس FK المطلوبة فقط بعد قياس أثرها على الكتابة والتخزين، ثم اختبر على staging. |
| HOME-CATEGORY-TAXONOMY-2026-11-03 | DEPLOYED — BUILD AND HTTP SMOKE VERIFIED; VISUAL QA PENDING | تم تثبيت أربعة أنواع رئيسية فقط؛ الماركت ضمن misc عبر custom_business_type. قسم التصنيفات منفصل عن Hero والفلاتر، وadmin/merchant validators متوافقة مع قيد DB. نشر 2626845 وصل إلى READY، والرئيسية وصفحات explore أعادت HTTP 200 مع روابط الأنواع الأربعة. | يلزم اختبار بصري/تفاعلي حقيقي على الهاتف وسطح المكتب، والتحقق من ترتيب العشوائية/المميز والترند في بيانات حقيقية. لا تُضف supermarket كنوع DB أو تصنيف رئيسي. |
| BUILD-NEARBY-ENTITLEMENTS-2026-11-03 | FIXED — VERCEL BUILD VERIFIED | أخطاء TypeScript في دوال حفظ المنطقة، null area، ووحدة plan-entitlements أُصلحت، وأضيف اختبار للوحدة. | اجتاز الالتزام 596c1ea TypeScript والبناء وتوليد 54 صفحة. يلزم تشغيل Vitest وQuality Gate/E2E لإغلاق الاختبار الوظيفي. |
| LIVE-MERCHANT-ONE-BUSINESS-01 | DB INDEX APPLIED — LIVE UNIQUE INDEX VERIFIED; AUTOMATED TESTS OPEN | الإنشاء والربط اليدوي يسبقان الحفظ بفحص ملكية الحساب، وأصبح قيد قاعدة البيانات الفريد الجزئي `businesses_one_owner_per_account_idx` يفرض عدم ربط الحساب بأكثر من نشاط حتى مع الطلبات المتزامنة. قبل التطبيق كانت الأنشطة الثمانية بلا مالك، ولا توجد مجموعات مالك مكررة. | طُبّق migration `20261106035702` على قاعدة EAH الحالية بعد توجيه المستخدم بالعمل على القاعدة الأساسية قبل الإطلاق. تحقق catalog من `indisunique=true`, `indisvalid=true`, `indisready=true` والشرط `owner_profile_id IS NOT NULL`. اختبار pgTAP تعذر لأن `plan(integer)` غير موجود؛ و5 اختبارات Vitest لم تُشغّل بعد بسبب فشل GitHub Runner قبل بدء الخطوات. |
| LIVE-ROLE-CONTRACT-2026-11-01 | IMPLEMENTED — VERIFICATION OPEN | التعليمات الحالية تعتمد ثلاثة أدوار فقط (الأدمن والبايع والمشتري)، والزائر حالة وصول فقط، وتلزم بعربية كاملة في الواجهات مع اتجاه RTL، وتفصل الدور عن حالات الحساب والنشاط والاشتراك والملكية. | تم تحديث `ROLES_MATRIX.md` و`PRODUCT_SPEC.md` و`PROJECT_OPERATING_GUIDE.md` وملفات التسليم الأساسية، وتعديل منطق الدور المركزي وبعض الشاشات والإشعارات والتصدير. لا تغيّر مفاتيح قاعدة البيانات عشوائيًا. لا يغلق البند قبل نجاح البناء والاختبارات ومسح المحتوى الديناميكي والمراجعة البصرية. |
| LIVE-READ-01 | DEPLOYED — VERIFY | القراءة العامة للأنشطة كانت تضم join على `merchant_order_settings`، وهو جدول خاص لا ينبغي منح العامة صلاحية قراءته. | اعتماد `businesses.accepts_orders` فقط في استعلامات العرض العامة؛ أغلق بعد نجاح نشر Vercel واختفاء أخطاء الصلاحيات من سجل التشغيل. |
| LIVE-ADS-01 | DEPLOYED — VERIFY | جلب الإعلانات العامة من `ads` مباشرة كان يصطدم بصلاحيات الجدول. | القراءة عبر service client داخل الخادم فقط، مع الحقول العامة المحددة وفحص أن النشاط المرتبط منشور؛ لا يُسمح بإرجاع مفاتيح أو بيانات داخلية. |
| SEC-ADS-LEGACY-01 | RLS PATCH APPLIED — ISOLATED E2E PENDING | فحص 2026-10-29 أثبت أن المالك كان يستطيع محاولة تغيير حالة الإعلان، والإدراج لم يربط business_id بملكيته، والقراءة العامة لم تتحقق من starts_at. Migration legacy_ads_rls_hardening_20261029 طُبّق على Supabase؛ التحقق الحي أكد أن تحديث الإعلان للأدمن الأعلى فقط، وإدراج البايع يتطلب نشاطًا مملوكًا وحالة pending، وحذف البايع لحالات pending/rejected لنشاطه فقط، والقراءة العامة تتحقق من نافذة البداية والنهاية. | عدد الإعلانات ظل صفرًا. تمت إضافة pgTAP assertions وربطها بـQuality Gate لكنها لم تُنفذ بعد لأن GitHub Jobs تفشل قبل تخصيص Runner (runner_id=0، لا خطوات). لا توجد staging؛ فرع Supabase يكلف USD 0.01344/ساعة ولم تتم الموافقة على إنشاء واحد. ما زال مطلوبًا اختبار E2E معزول والانتقال من ads القديم إلى ad_campaigns/ad_creatives قبل إزالة الجدول. |
| SEC-BUSINESS-OWNER-ID-01 | ANON MITIGATED — AUTHENTICATED FOLLOW-UP OPEN | القراءة المجهولة من `businesses` كانت تسمح باستخراج `owner_profile_id` وحقول إشراف/مطالبة غير ظاهرة في الواجهة عبر PostgREST. | الكود الذي يحتاج معرّف المالك يستخدم عميل الخادم مع فلترة `is_published=true`؛ وتحوّل عداد الأنشطة إلى `select('id')`. تم تطبيق `2026-10-29-business-public-select-hardening.sql` على الإنتاج بعد اختبار `BEGIN/ROLLBACK` بدور anon، ثم تحقق دائم: `anon_table_select=false`, `anon_can_read_owner_id=false`, `anon_can_read_rejected_by=false`, `anon_can_read_business_name=true`, `anon_can_read_rating_count=true`. **ما زالت صلاحية authenticated على الجدول واسعة**، لذلك يجب مراجعة/تحويل كل مسارات المالك قبل إزالة SELECT الجدولي عن authenticated. |
| SEC-CONTACT-DIRECT-01 | APPLIED — VERIFY | فحص RLS أثبت أن القراءة العامة كانت تسمح بجلب الهاتف/واتساب من `business_branches` وبقية الأنواع من `business_contact_methods` مباشرة من PostgREST. | نُشر كود الخادم أولًا على Vercel `READY` في commit `f937da4`، ثم طُبق ترحيل `2026-10-29-contact-privacy-hardening.sql` على Supabase الإنتاجية بعد اختبار نفس الأوامر داخل `BEGIN/ROLLBACK`. تحقق دائمًا: `anon_table_select=false`, `anon_can_read_branch_name=true`, `anon_can_read_branch_phone=false`, `auth_can_read_branch_whatsapp=false`. إغلاق نهائي بعد اختبار زر كشف الرقم بواجهة حقيقية، وطلب من نشاط له رقم، وتأكد كل واجهات الفروع تعمل بعد تغيير الصلاحيات. |
| LIVE-CONTACT-01 | DEPLOYED — SERVER/HTML VERIFIED; AUTH E2E PENDING | أرقام الهاتف وواتساب لا ينبغي تضمينها في بيانات الصفحة العامة أو JSON-LD، ولا يجوز كشف وسيلة تواصل غير معلنة. | بيانات HTML العامة لا تعرض الأرقام؛ endpoint يطلب مصادقة وتحديد معدل، ووسيلة fallback العامة تشترط `is_public=true`. يلزم اختبار كشف الرقم بحساب مسجل وغير مسجل والتأكد من جميع مسارات الفروع. |
| LIVE-NAV-ACTIVE-01 | IMPLEMENTED — BUILD/INTERACTION VERIFY PENDING | القائمة العامة المشتركة لم تكن تميّز رابط المسار الحالي ولم تضف `aria-current`؛ أصبح تحديد المسار الأكثر تخصيصًا محسوبًا من روابط الأدوار العامة والحساب والبايع والأدمن، وتُضاف `aria-current="page"` إلى روابط القائمة ويظهر تمييز بصري آمن عبر CSS. | تم فحص 38 رابطًا مباشرًا في القائمة مقابل شجرة ملفات `main` ووجدت ملفات صفحات لجميعها. ما زال يلزم نجاح بناء Vercel واختبار drawer تفاعليًا على الموبايل وسطح المكتب والتأكد من عدم وجود أكثر من عنصر نشط في المسارات المتداخلة. لا تغلق البند قبل هذه النتائج. |
| LIVE-MENU-FOCUS-01 | DEPLOYED — BUILD PASSED; KEYBOARD E2E PENDING | drawer العام كان يسمح بفتح نافذة حوار دون إدارة تركيز لوحة المفاتيح أو اسم واضح. | أضيف اسم واضح، focus on open، حصر Tab/Shift+Tab، Escape، وإرجاع التركيز، وإعلان `aria-haspopup/expanded`. commit `eed016e` اجتاز Vercel build/TypeScript؛ اختبار لوحة المفاتيح وقارئ الشاشة على الموبايل والديسكتوب لم ينفذ بعد. |
| LIVE-COMMENT-PARENT-INTEGRITY-01 | CONFIRMED — PATCH IN MAIN, DB MIGRATION PENDING | قاعدة الإنتاج تسمح لـ`business_comments` بإدراج صف يربط `parent_id` بتعليق تابع لنشاط مختلف: قيد FK يتحقق من وجود التعليق فقط، وسياسة `comments_self_insert` تتحقق من `auth.uid() = user_id` وحارس الحساب المسجل فقط، والـtrigger القديم `set_comment_depth()` يقرأ العمق دون مقارنة `business_id` أو حالة النشاط/التعليق. هذا قد يُظهر الرد كتعليق جذر في نشاط آخر ويفسد إشعارات متابعة النقاش. | أُضيف تحقق خادمي في إنشاء التعليق والمزامنة غير المتصلة يفرض نشاطًا منشورًا وparent معتمدًا من نفس النشاط. أُعدّت migration بديلة للـtrigger وpgTAP structural checks في `docs/migrations/2026-10-30-comment-parent-integrity.sql` و`web/supabase/tests/comment-parent-integrity.test.sql`. يلزم تطبيقها واختبارها على staging ثم مراجعة البيانات قبل production؛ لم تُطبق على قاعدة الإنتاج. |
| SEC-MERCHANT-UPLOAD-ANON-01 | DEPLOYED — BUILD PASSED; AUTH E2E PENDING | مسار `/api/merchant/upload-business-image` كان يتحقق من وجود جلسة مستخدم فقط قبل فحص ملكية النشاط، بينما بقية مسارات البايع الحساسة تشترط حسابًا مسجلًا صراحةً. | أصبح endpoint يرفض `user.is_anonymous` قبل rate limit والتحقق من الملكية والرفع. commit `eed016e` وصل Vercel READY؛ نجح التجميع (10.8s) وTypeScript (3.3s) وتوليد 54/54 صفحة. يلزم اختبار endpoint بجلسة anonymous وبايع مالك صحيح؛ فحص HTML لا يثبت auth. |
| SEC-MERCHANT-REGISTERED-01 | HARDENED IN CODE — LATEST VERCEL BUILD PENDING; AUTH E2E PENDING | مسارات البايع كانت تقبل وجود جلسة فقط دون رفض صريح لـ`user.is_anonymous`؛ ودالة جهات الاتصال الخاصة لم تكن تثبت ملكية النشاط المطلوب قبل قراءة الأرقام. بعض المسارات تستخدم service-role بعد فحص الملكية، وتصدير الطلبات يقرأ بيانات اتصال المشترين. | أضيف رفض الحساب المجهول في إجراءات الإعلانات والفروع وتعديل النشاط وتصدير الطلبات ومساعد الإحصاءات وأرشيف التقارير. `getMerchantOrders/getMyBranches` ترفضان anonymous قبل service-role enrichment، و`getMyContacts` تتحقق من أن النشاط مملوك للحساب المسجل قبل قراءة الأرقام. يلزم build أحدث واختبار مصادقة بثلاث حالات: anonymous، بايع مالك، وبايع غير مالك؛ لم تُختبر الجلسات بعد. |
| CI-RLS-MIGRATION-LOOP-01 | WORKFLOW FIX COMMITTED — EXECUTION BLOCKED BY RUNNER | حلقة migrations في `.github/workflows/quality.yml` كانت تفتقد continuation بعد `2026-10-29-legacy-ads-rls-hardening.sql`، ما يجعل مسار shell يخرج من قائمة `for` قبل ملفات registered-interaction ويؤدي إلى فشل مسار التنفيذ. | تم إصلاح continuation وإضافة `2026-10-30-comment-parent-integrity.sql` وقاعدة `comment-parent-integrity.test.sql` لمسار الاختبار المعزول. بعد التعديل، Quality Gate على commit `7148ef7` فشل قبل تنفيذ أي خطوة: `runner_id=0`, `steps=[]`, ولا توجد logs. لا يُعد اختبار DB ناجحًا حتى يعمل على قاعدة غير إنتاجية مخصصة. |
| ADMIN-OWNER-ASSIGNMENT-01 | STATIC REVIEW COMPLETE — OWNER E2E/CONSENT DECISION PENDING | مسار إنشاء الأدمن قد يخلط بين رقم المالك الشخصي ورقم النشاط، أو يمنع الإنشاء بسبب عدم ربط مستخدم. عند اختيار حساب مشتري يُحوَّل دوره إلى بايع. | الكود يسمح بالمالك الاختياري والنشر المستقل، ويطلب رقمًا أساسيًا للنشاط نفسه لا رقم المالك. ترقية المشتري تحدث بعد حفظ النشاط وجهات الاتصال؛ عند فشل الترقية يحاول الكود حذف جهات الاتصال والنشاط، وعند فشل rollback يكتب سجل Audit واضحًا ويحذر من إعادة المحاولة قبل التحقق. يلزم اختبار نجاح/فشل الترقية وفشل rollback على بيئة اختبار، وقرار منتج حول علم/موافقة المشتري قبل ترقية دوره. لقطة الإنتاج الحالية لا تحتوي حسابات customer/merchant للاختيار. |
| MERCHANT-INSIGHT-PERIOD-01 | DEPLOYED — VERCEL BUILD PASSED; VITEST PENDING | إجراء إنشاء تقرير البايع كان يحد نطاق مؤشرات النشاط إلى `safeDays` (بحد أقصى 90 يومًا)، لكنه يحسب مؤشرات الطلبات باستخدام قيمة `days` الأصلية غير المنقحة. | أضيف helper موحد `getInsightDateRange` يطبع الفترة إلى حد 1–90 يومًا ويولد start/end مرة واحدة، ويستخدمه استعلام مؤشرات الطلبات. أضيف رفض صريح للحساب المجهول قبل تشغيل التحليل. Vercel deployment `dpl_6iELUgF7TeZbFAroPGZsxiQRq7fr` لـcommit `7148ef7` وصل READY: التجميع 9.7s، TypeScript 3.8s، و54/54 صفحة. اختبارات Vitest لم تبدأ بسبب GitHub Runner. |
| LIVE-ROLE-SHELL-01 | CONFIRMED REQUIREMENT GAP — DESIGN/IMPLEMENTATION PENDING | متطلب المالك هو اتساق نظام الهيدر والفوتر والقائمة في المنصة كلها، مع محتوى يتغير حسب الأدمن والبايع والمشتري والزائر. التنفيذ الحالي يستعمل أغلفة مختلفة: `FloatingCapsule` والفوتر العام لا يظهران في `/admin` و`/merchant`؛ الأدمن يعتمد `AdminTopbar` و`AdminMobileNav`، والبايع والمشتري يعتمدان sidebars مختلفة تتحول أفقيًا على الموبايل. | صمّم غلافًا ونظام قوائم مشتركين دون تكرار البحث/إشعارات الإدارة أو إفساد مساحة العمل. عيّن عناصر الهيدر والفوتر والقائمة لكل حالة وصول، واحتفظ بقدرات كل workspace. نفّذ بعد مراجعة مواصفات المالك، ثم اختبر بصريًا على الموبايل والديسكتوب لكل حالة. |
| LIVE-PLATFORM-CONTACT-PLACEHOLDER-01 | DEPLOYED — PUBLIC ROUTE CHECKED; PARTIAL-CONFIG UX PENDING | متطلب المالك أن تظهر قنوات التواصل الرسمية بصريًا لكنها لا تعمل قبل اعتماد البيانات. كانت القائمة تخفي المجموعة بالكامل عند تعطيل الإعدادات، والفوتر يعرض تنبيهًا نصيًا فقط. | الأربع قنوات أصبحت ظاهرة في drawer والفوتر؛ الرابط لا ينشأ إلا عند وجود بيانات صحيحة، وإلا تظهر كعنصر `aria-disabled` مع «قريبًا». فُحص preview على `/` و`/explore` و`/businesses/tapooosh`: جميعها `200`، وأربع placeholders في كل صفحة، ولا توجد mailto فارغة. يلزم اختبار إعداد قناة واحدة والقنوات الجزئية. |
| LIVE-QA-PUBLIC-01 | INTENTIONAL TEMPORARY DATA — CLEANUP DUE 2026-11-05 | فحص الإنتاج للـ `/explore` وقاعدة Supabase في 2026-10-30 أثبت وجود 7 أنشطة منشورة ذات slugs تبدأ بـ `eah-qa-test-`، وعرضين منشورين، وفرعين، و4 وسائل اتصال اختبارية. إجمالي الأعمال المنشورة 8 (7 QA و1 غير QA). الأنشطة السبعة تظهر عمدًا في شبكة الاستكشاف ضمن خطة QA موثقة في `docs/qa/README.md`، وكلها بلا مالك وتحمل تحذير «لا تتعامل». | أبقِ بيانات QA فقط حتى اكتمال الاختبارات وقبل 2026-11-05، ثم ألغِ نشر/احذف سجلات `eah-qa-test-%` والعروض والفروع ووسائل الاتصال والوسائط التابعة فقط، واحذف حسابات QA إذا ثبت إنشاؤها. تحقق من عدم تغيير النشاط الحقيقي `tapooosh`. لا تستخدم شرط `owner_profile_id IS NULL` للتصفية لأن الملكية اختيارية بقرار المنتج، ولا تنفذ تنظيفًا أو تعديلًا في الإنتاج دون مراجعة وموافقة. |
| LIVE-CONTACT-MULTI-01 | IMPLEMENTED — VERCEL/CI VERIFICATION PENDING | نموذج البايع يقرأ أول رقم هاتف وأول واتساب فقط، وإجراء الحفظ يحدّث أول صف ويحذف الصفوف الإضافية من النوع نفسه؛ ومسار تعديل الأدمن يعيد بناء phone/whatsapp كقيمتين مفردتين. هذا قد يفقد الأرقام الإضافية عند التعديل. التحقق الحي في 2026-10-30 أثبت وجود قيد `UNIQUE(value)` عالمي على جدول `business_contact_methods` (وليس `UNIQUE(business_id, value)`)، مع صفّين phone وصفّين whatsapp مرتبطين بنشاط واحد في العينة التي فُحصت، ولا توجد مجموعات قيم مكررة. | أضيفت قوائم أرقام متعددة في واجهتي التعديل، مع تحقق من التكرار والحدود وترتيب الرقم الأساسي، واستمرار توافق الحقول القديمة. يسترجع الحفظ إعدادات label/is_public/sort_order للأرقام الموجودة ويحاول استعادة الأرقام السابقة عند فشل الإدخال. لم يتغير schema أو بيانات الإنتاج؛ يلزم اجتياز بناء Vercel واختبارات TypeScript/Vitest/E2E قبل إغلاق البند. |
| LIVE-WA-AVAILABILITY-01 | DEPLOYED — UNIT TEST ADDED; VITEST PENDING | كان العلم الخام `accepts_whatsapp_orders` قد يعرض شارة واتساب حتى مع غياب رقم صالح في فرع نشط أو وسيلة عامة معلنة. | helper خادمي موحد يتحقق من العلم والوجهة الصالحة ويُطبّق على الصفحة العامة والكروت والاقتراحات ومساعد المنصة وإعدادات الأدمن/البايع؛ endpoint لا يرجع وسيلة عامة غير معلنة. اختُبرت صفحات الإنتاج بـ HTTP 200 دون كشف الأرقام. أُضيفت unit tests، لكن لم تُشغّل بسبب GitHub Runner. |
| LIVE-HOURS-01 | DEPLOYED — VERIFY | الحساب باستخدام توقيت الخادم قد يعطي حالة فتح غير صحيحة في مصر، خاصة عبر منتصف الليل. | مصدر مشترك باستخدام `Africa/Cairo`، يدعم ساعات اليوم السابق والتجاوز اليدوي وحالة النشاط الذي لم يحدد جدولًا بعد؛ أغلِق بعد اختبارات Vitest وE2E. |
| LIVE-CARD-01 | DEPLOYED — VERIFY | الكارد القديم يكدس المعلومات فوق الصورة، يختصر الاسم أكثر من اللازم، ويستخدم CTA قد يوحي بطلب لا يحدث. | اعتماد تخطيط أوضح: غلاف، اسم من سطرين، نوع/منطقة، حالة فتح، تقييم صادق، قناة طلب فعالة، فروع/عروض عند وجودها، ورابط تفاصيل واحد. |
| LIVE-ROLE-LABEL-02 | PARTIALLY UPDATED — GLOBAL COPY/VISUAL QA OPEN | كانت دفعة من شاشات الإدارة والأنشطة والرسائل والتصدير تستخدم المسميات القديمة. | تم توحيد مجموعة واسعة من الشاشات وصفحات التعريف إلى الأدمن/البايع/المشتري مع الحفاظ على المفاتيح التقنية. لا يُدّعى اكتمال المسح الشامل؛ تبقى نصوص وواجهات قديمة في بعض الصفحات والملفات التاريخية، ويلزم بحث شامل وفحص بصري بعد اكتمال دفعة الواجهة. |
| LIVE-ROLE-LABEL-01 | UPDATED — VERIFY | وثائق وأجزاء من الواجهة ظلت تستخدم مسميات أقدم بعد اعتماد المالك النهائي. | المراجع الأساسية وتعليمات الجلسة الحالية تعتمد الأدمن/البايع/المشتري، مع بقاء `super_admin` و`merchant` و`customer` كما هي. لا تزال بعض الوثائق التاريخية وصفحات الرؤية تحتفظ بالمصطلحات القديمة لأغراض السجل؛ لا تعتبرها تعليمات حالية. يلزم إكمال مسح النصوص النشطة والاختبار البصري قبل الإغلاق. |
| LIVE-OWNER-CANDIDATES-01 | DEPLOYED — VERIFY | سجل إنتاج Vercel كشف فشل استعلام قائمة مالكي النشاط لأن `user_roles` لا يملك علاقة PostgREST مضمنة مع `profiles`؛ نتيجة ذلك كانت قائمة المالكين قد تظهر فارغة في `/admin/businesses/new`. | استبدلنا الربط المضمّن باستعلامين منفصلين في commit `f03de1c`، ونُشر البناء بنجاح على `main`. الإغلاق النهائي يتطلب اختبارًا بجلسة أدمن والتحقق من ظهور حسابات المشتري والبايع وربط المالك اختياريًا. |
| LIVE-WA-CREATION-01 | DEPLOYED — INTERACTIVE VERIFY PENDING | معالج إنشاء نشاط الأدمن كان يمكن أن يفعّل واتساب من قيمة نصية غير صالحة أو يوضح حالة لا تطابق ما يحفظه الخادم. | شاشة الإنشاء والمراجعة تستخدم تحقق رقم واتساب صالح؛ الخادم لا يفعّل القناة إلا عند وجود رقم واتساب قابل للاستخدام. اختبر رقمًا صالحًا وخانة فارغة ومدخلًا غير صالح بجلسة أدمن. |
| LIVE-OWNER-ORDER-RESET-01 | IMPLEMENTED — VERIFY | ربط بايع جديد أو فك الربط كان يترك `businesses.accepts_orders` و`merchant_order_settings.orders_enabled` مفعّلين. وبما أن النشاط يصبح مملوكًا لحساب مختلف، قد يظهر زر الطلب مباشرةً للمالك الجديد اعتمادًا على إعدادات سابقة. | عند تغيير المالك أو فكه، تُغلق الرايتان قبل حفظ الربط؛ إذا تعذّر إغلاقهما لا يتغير المالك، وإذا أُغلق العلم العام وفشل حفظ الإعدادات يظل التغيير متوقفًا مع سجل تدقيق ورسالة واضحة. النشاط يظل منشورًا ومرئيًا. اختبر تغيير المالك وفكه في قاعدة اختبار. |
| LIVE-ORDERS-STATE-SYNC-01 | IMPLEMENTED — VERIFY | `businesses.accepts_orders` هو علم ظهور زر الطلب والتحقق الخادمي، بينما `merchant_order_settings.orders_enabled` هو علم الإعدادات الفعلي. لم يكن تفعيل/إيقاف الأدمن أو البايع يحدث العلمين معًا؛ كما أن trigger قاعدة البيانات يمنع جلسة البايع العادية من تعديل `orders_enabled`. | أصبحت مسارات الأدمن والبايع تحقّق الصلاحية/الملكية أولًا ثم تستخدم عميل الخادم لتزامن العلمين، وتفشل مغلقة عند فشل التحديث الثاني مع تسجيل التدقيق. استيراد `revalidateTag` أُضيف لإصلاح خطأ TypeScript الذي أسقط نشر commit `105ae61`. اختبر التفعيل والإيقاف بحساب بايع في بيئة اختبار معزولة؛ لا تغييرات في بيانات الإنتاج. |
| LIVE-ORDER-ADMIN-RLS-01 | IMPLEMENTED — VERIFY | إجراءات تفعيل/إيقاف استلام الطلبات كانت تستخدم جلسة الأدمن العادية في قراءة النشاط وإعدادات الطلبات والطلبات والتقارير؛ مع تعارض سياسة RLS قد ينجح حارس التطبيق ثم يفشل الحفظ/القراءة. كما أن إشعارًا فاشلًا بعد الحفظ كان يمكن أن يظهر كفشل للعملية. | أصبحت الإجراءات تتحقق من `requireAdmin()` ثم تستخدم عميلًا خادميًا مضبوطًا على `businessId`؛ فشل الإشعار يُسجل ولا يحوّل الحفظ الناجح إلى فشل، ويُبطل كاش البحث وصفحة النشاط. ربط/فك المالك كذلك يبطل كاش النشاط العام. اختبر بدور أدمن عادي وببيانات اختبار معزولة؛ لم تُعدّل قاعدة الإنتاج. |
| LIVE-ORDER-CONTACT-GATE-01 | IMPLEMENTED — VERIFY | ممكن تفعيل استقبال الطلبات بينما لا يوجد رقم هاتف/واتساب للفرع أو لجهات اتصال النشاط؛ عندها زر الطلب يظهر لكن `submitOrder` لا يقدر يرسل الطلب. | إجراءات الأدمن والبايع تتحقق الآن من وجود رقم نشاط محفوظ في فرع نشط أو في `business_contact_methods` قبل التفعيل؛ رسالة الخطأ توضح أن المطلوب رقم النشاط، وليس رقم المالك الشخصي. اختبر نشاطًا لديه رقم وآخر بلا رقم في بيئة اختبار. |
| LIVE-ORDER-ETA-01 | IMPLEMENTED — VERIFY | إجراء الأدمن `enableOrders` كان يستقبل مدة التسليم ويعرضها في الإشعار لكنه لا يحفظ `delivery_eta_minutes` في `merchant_order_settings`؛ لذلك كان `submitOrder` يرفض الطلب إذا بقيت المدة فارغة. | أُضيف حفظ مدة التسليم في upsert. كذلك أصبح `submitOrder` يفضّل أرقام الفرع النشط ثم يرجع إلى رقم واتساب/الهاتف المحفوظ في `business_contact_methods` إذا لم يوجد فرع. تحقق باختبار نشاط مربوط ببايع وإعدادات صحيحة، ونشاط بلا فرع مستقل؛ لا تُنشأ طلبات تجريبية في الإنتاج. |
| LIVE-OWNERLESS-ORDERS-01 | FIXED IN CURRENT BASE — POST-MIGRATION COUNTS ZERO; PG TAP OPEN | كان هناك نشاط واحد بلا مالك يحمل `accepts_orders=true` وإعداد مقابل واحد `orders_enabled=true`. طبقة القراءة والخادم كانا يمنعان الطلب فعليًا، لكن الأعلام المخزنة لم تكن متسقة مع شرط وجود بايع مرتبط. | طُبّق migration `20261106035929` على قاعدة EAH الحالية: أُطفئ `businesses.accepts_orders` للنشاط غير المملوك، وأُطفئ `merchant_order_settings.orders_enabled` للإعداد المطابق. تحقق ما بعد التطبيق: صفر في العدّادين، مع بقاء الأنشطة الثمانية منشورة وعدم تغيير الملكية. اختبار pgTAP ما زال غير منفذ لأن `plan(integer)` غير متاحة؛ لا يُسجل كاختبار ناجح. |
| SCREEN-CARD-01 | DEPLOYED — VERIFY | مكوّن الصورة كان يفضّل `logo_url` على `cover_image_url`، فظهر اللوجو وحده في كارد الهوم رغم وجود غلاف للنشاط المعروض. | الغلاف أصبح الصورة الأساسية واللوجو علامة صغيرة، مع fallback عند تعذر تحميل الغلاف. تأكد بصريًا من النتيجة على الموبايل والكمبيوتر، ومن سلوك الصورة البديلة عند فشل الرابط. |
| SCREEN-HOME-SINGLE-01 | DEPLOYED — VERIFY | الكارد الوحيد في قسم «قريب منك» كان أضيق من مساحة القسم وترك فراغًا كبيرًا. | أصبح عرضه `min(100%, 560px)` وعلى الموبايل يستخدم المساحة المتاحة. تحقق من المقاسات 360/390/420/768/1024px. |
| SCREEN-DESCRIPTION-01 | DEPLOYED — VERIFY | الوصف الحي للنشاط `tapooosh` قيمته `: )`؛ الفلتر القديم لم يستبعد القوس فظهر قسم «عن النشاط» بمحتوى غير مفيد. | الفلتر يستبعد Unicode punctuation/symbols/whitespace فقط، فيستخدم `hook` كبديل. تأكد من عرض العبارة التعريفية وعدم عرض كتلة عند عدم وجود أي محتوى حقيقي. |
| SCREEN-TIER-01 | DEPLOYED — VERIFY | أسماء مستويات المصداقية في صفحة التفاصيل لم تطابق قيم قاعدة البيانات الحالية، ومنها `fel`. | تمت مواءمة أسماء المستويات وألوانها مع `bade2/mashey/fel/harif/ostora`. تحقق من ظهور «زي الفل» على النشاط المعروض. |
| SCREEN-HOURS-01 | DEPLOYED — VERIFY | ساعات `09:00–04:00` تعبر منتصف الليل لكن العرض لم يوضح أن الإغلاق في اليوم التالي. | يضيف العرض «لليوم التالي» عند كون وقت الإغلاق أصغر من الفتح؛ لا يغير البيانات المخزنة. تحقق من وضوحها في RTL ومن حالات الدوام العادي واليوم المغلق. |
| LIVE-WA-SELLER-01 | DEPLOYED — SELLER E2E PENDING | إنشاء نشاط البايع كان يفعّل `accepts_whatsapp_orders` لمجرد وجود رقم هاتف عادي؛ إعدادات البايع لم تكن موحدة مع قنوات الفروع. | في `b16cea5` يعتمد الإنشاء على رقم واتساب صالح فقط، وتسمح إعدادات البايع بقناة واتساب عامة أو رقم صالح في فرع نشط؛ إذا فشل تحقق الفرع لا يُحفظ التفعيل. يلزم اختبار الإنشاء والحفظ بكلا الحالتين بجلسة بايع. |
| LIVE-ROLE-NAV-01 | DEPLOYED — MOBILE QA PENDING | قائمة الموبايل لم تكن تعرض كل روابط مساحة البايع، ولم يكن الوصول المباشر لإضافة نشاط الأدمن واضحًا. | قائمة البايع تطابق القائمة الجانبية وأُضيف «إضافة نشاط» للأدمن في القائمتين؛ عنصر «كل الأنشطة» لا يصبح نشطًا بالتوازي مع صفحة الإنشاء. منشور في deployment `dpl_CX1wnQgLgf5iBPMtucVBun6t433W`؛ يلزم اختبار تفاعلي على شاشة صغيرة لكل دور. |
| LIVE-ROLE-COPY-01 | DEPLOYED — GLOBAL SEARCH AND VISUAL QA PENDING | تم توحيد مسميات البايع/المشتري في دفعة من 32 ملف واجهة وخدمات تشمل الإدارة، الإنشاء والمالك، النصوص العامة، الإشعارات، الطلبات والتقييمات. | تمت مراجعة الدفعة عبر قراءة الملفات وتحديث النصوص فقط، مع الحفاظ على مفاتيح الأدوار التقنية. ما زال يلزم مسح شامل لكل النصوص المتبقية، ثم اختبار ظهور القوائم والعناوين حسب كل دور على الهاتف والديسكتوب. |

| BUS-MEDIA-SYNC-01 | MIGRATION AND PG TAP TEST WIRED — EXECUTION BLOCKED BY TEST DB SECRET | مزامنة `business_media` مع `businesses.logo_url/cover_image_url` مطبقة في الإنتاج، واختبار rollback موجود. كان الاختبار خارج قائمة Quality Gate. | تمت إضافة migration `2026-10-29-business-media-image-sync.sql` واختبار `business-media-sync.test.sql` إلى مسار RLS المعزول. لا يوجد تنفيذ مثبت بعد؛ وظيفة RLS تتوقف لأن `SUPABASE_DB_URL` غير مضبوط. يلزم تشغيل الاختبار على قاعدة غير إنتاجية ثم اختبار الرفع والحذف عبر واجهة الأدمن والبايع. |
| SEC-APP-SETTINGS-01 | APPLIED — PUBLIC FLOW CHECKED; ADMIN SAVE E2E PENDING | `service_role` لم يكن يملك صلاحيات كافية لقراءة إعدادات التواصل، ما تسبب في أخطاء `permission denied`. | تم تسجيل مصدر إعدادات الموقع المركزي وتطبيق `grant_service_role_app_settings_20261029` ثم `restrict_app_settings_service_role_no_delete_20261029`. الحالة النهائية مؤكدة: `SELECT/INSERT/UPDATE=true`, `DELETE=false`, `anon SELECT=false`. أُضيف صف الإعدادات بقيم فارغة و`public_contacts_enabled=false`. صفحة `/contact` و`/explore` رجعتا HTTP 200 على النشر السابق، ولم يظهر خطأ Runtime في نافذة المراقبة. يلزم فحص حفظ الإعدادات من جلسة الأدمن بعد نجاح آخر نشر. |
| QA-SEED-PRODUCTION-GUARD-2026-11-03 | IMPLEMENTED — EXECUTION PENDING | QA seeder السابق كان يتطلب opt-in فقط ولا يمنع تشغيله على مشروع الإنتاج، كما أن ملف كلمات المرور المحلي لم يكن مستثنى من `web/.gitignore`. | أُضيف رفض صريح لمعرف مشروع الإنتاج، واشتراط `EAH_QA_ALLOWED_PROJECT_REF` مطابقًا، وحساب أدمن QA داخل مشروع الاختبار، وإنشاء نشاط fixture غير منشور عند غيابه. أُضيف `.qa-test-credentials.local.json` إلى `.gitignore`. لم يُشغّل السكربت؛ يلزم قاعدة اختبار منفصلة. |
| CATEGORY-LEGACY-SUPERMARKET-LABEL-2026-11-03 | FIXED IN MAIN — BUILD PENDING | بقيت خرائط عرض قديمة لـ`supermarket` في business type labels وAI/admin previews رغم قيد DB الذي يسمح بأربعة أنواع فقط. | حُذفت خرائط supermarket من ستة ملفات؛ البحث عن supermarket يبقى فقط في synonym matching (للبحث عن الماركت داخل misc) وفي ملفات migration/history. يلزم فحص بناء ونشر main للتأكد. |
| ADMIN-PUBLISH-DEFAULT-01 | FIXED — BUILD VERIFICATION PENDING | نموذج إنشاء النشاط اليدوي كان يرسل checkbox `is_published` غير محدد عند عدم النشر، لكن `createBusiness` كان يعامل غياب الحقل على أنه نشر مباشر. | أصبح الخادم يحفظ `is_published` فقط عندما تكون قيمة checkbox `on`. معالج NewBusinessWizard يرسل `on` صراحة؛ يلزم اختبار إنشاء draft ومنشور في قاعدة اختبار. |
| ADMIN-UPLOAD-SECURITY-REVIEW-2026-11-03 | REVIEWED — FUNCTIONAL FLOW TEST PENDING | تمت مراجعة مسارات رفع صور الأدمن والبايع ومساعد Cloudinary. | `requireAdmin` أو session + owner check قبل service client، rate limiting fail-closed، 5MB، raster MIME مع فحص magic bytes، وremote image HTTPS/DNS public validation مع pinned IPs/redirect limits. يلزم اختبار تكاملي للرفع والفشل/rollback وعدم ترك سجلات أو أصول orphan. |
| VERCEL-DEPLOY-QUOTA-2026-11-03 | BLOCKED — PROVIDER RATE LIMIT | Vercel returned 402 `api-deployments-free-per-day` with retryAfter 86400 when requesting a preview deployment for main commit `31f9bbe`. Latest production deployment remains `bf4377d` (READY). | Wait for the provider limit to reset or ask the owner to review the Vercel plan/limits. Do not change billing or plan automatically. After reset, deploy current main to preview and verify the exact commit before promoting. |
| CI-AUDIT-DEPENDENCIES-2026-11-03 | OPEN — HIGH/CRITICAL PRODUCTION ADVISORIES | npm audit على commit `a2fb00d` كشف 8 ثغرات إنتاج: 1 critical و5 high و2 moderate. الإصدارات المتأثرة تشمل next 16.3.8، sharp 0.35.4، zod 4.6.5، glob 13.0.6/minimatch. | أُعدّ workflow يدوي لتحديث غير كاسر: حذف حزم الخطوط غير المستخدمة، override `zod=4.6.6` (patch متوافق مع كل نطاقات zod الموجودة)، ثم `npm audit fix --omit=dev` بلا `--force`. يرفض PR إذا بقي high/critical؛ لم يُشغّل بعد. راجع moderate glob/minimatch مع Serwist لاحقًا دون downgrade major. |
| CI-DEPENDENCY-REMEDIATION-WORKFLOW-2026-11-03 | PREPARED — MANUAL RUN PENDING | ثغرات الإنتاج في npm audit تتطلب تحديث lockfile على بيئة Node/npm فعلية؛ لا تتوفر نسخة مستودع محلية لتشغيل npm audit fix مباشرة. | أُضيف `.github/workflows/dependency-remediation.yml`؛ يستخدم `npm audit fix --omit=dev` بلا force، يشغل typecheck/lint/stylelint/build/Vitest، ويرفض PR عند بقاء high/critical، وينشئ PR فقط للمراجعة. شغّله يدويًا من Actions بعد مراجعة الـworkflow. |
| CONTEXT-MAP-PUSH-RACE-2026-11-03 | RESOLVED — MAP RECONCILED | مولّد CONTEXT_MAP نجح في التوليد لكنه فشل في push بسبب تحديثات متزامنة على main (non-fast-forward). | حُذفت مراجع الملفات الأربعة المحذوفة يدويًا من `docs/CONTEXT_MAP.md` في commit `6457256`. لا يوجد تغيير بيانات؛ دع التشغيل القادم يعيد التحقق من المزامنة. |
| CI-KNIP-UNUSED-2026-11-03 | FILES RESOLVED — 3 UNUSED FONT DEPENDENCIES REMAIN | Knip في `cb2ba19` لم يعد يرصد ملفات غير مستخدمة بعد حذف الأربعة؛ بقيت فقط `@fontsource-variable/cairo`, `@fontsource/great-vibes`, `@fontsource/tajawal`. | حُذفت الملفات الأربعة في commit `4bb4704`. workflow `dependency-remediation.yml` يزيل حزم الخطوط الثلاث؛ التطبيق يستخدم WOFF2 محلية عبر `next/font/local`. يلزم تشغيل workflow وKnip بعد PR. |
| CI-PRETTIER-DEBT-2026-11-03 | OPEN — VERIFIED FAILURE | Quality Gate النهائي على commit `a2fb00d` فشل لأن `PRETTIER_OUTCOME=failure`؛ سجل الفحص السابق أظهر 119 ملفًا. | نفّذ Prettier على فرع مستقل أو شغّل `npx prettier --write` على الملفات المحددة، ثم أعد Prettier/ESLint/Stylelint/TypeScript/build/Vitest. لا تعتبر step conclusion `success` دليلًا؛ الخطوة تستخدم `continue-on-error` والمرجع هو `outcome`. |
| CI-DIAGNOSTICS-2026-11-03 | FIXED — ALL DIAGNOSTICS EXECUTED | كان npm audit يوقف Knip وjscpd عند أول فشل. | أُضيفت `continue-on-error` إلى audit/Knip/jscpd وPrettier، وخطوة نهائية تجمع `outcome` وتفشل الـgate عند أي finding. تشغيل `a2fb00d` أثبت أن Knip وjscpd وصلا للتنفيذ قبل final gate. |
| E2E-BUSINESS-LIFECYCLE-2026-11-03 | OPEN — AUTHENTICATED FLOW MISSING | 49 اختبار E2E نجحت، لكن التغطية الحالية لا تنفذ إنشاء نشاط أدمن كاملًا أو اختيار مالك اختياريًا أو رفع الصور أو النشر والتحقق من الظهور. اختبار business-order يغطي البحث وصفحة النشاط المنشور فقط. | أضف fixtures لحساب أدمن وبايع في قاعدة اختبار، واختبر الإنشاء دون مالك ومع مالك، الصور، الموافقة/النشر، البحث وصفحة النشاط، ثم التنظيف rollback/seed cleanup. لا تنفذ على بيانات الإنتاج. |
| E2E-ROLE-MOBILE-2026-11-03 | OPEN — ROLE DASHBOARD COVERAGE | responsive-public-pages يغطي `/contact` و`/explore` فقط عند 320/360/375/390/414/430px. لا يوجد دليل على اختبار قوائم الأدمن والبايع والمشتري والزائر على الهاتف. | أضف اختبارات مصفوفة للأدوار ومسارات `/admin` و`/merchant` و`/account` والضيف، وافحص overflow والتنقل وفتح/إغلاق القائمة والأزرار عند عروض 320–430px. |
| E2E-STALE-PRODUCTION-TARGET-2026-11-03 | FIXED IN WORKFLOW — EVENT VERIFICATION PENDING | E2E كان يعمل على push إلى main ويستخدم `https://eah-sq.vercel.app` دائمًا، ما قد يختبر deployment أقدم من commit الحالي إذا تأخر نشر Vercel. | أزيل push trigger الثابت؛ أصبح workflow ينتظر `deployment_status=success` لفرع main/v2 ويستخدم `environment_url`/`target_url` لنفس deployment. PR preview وmanual preview ما زالا متاحين. يلزم التحقق بعد أول deployment status ناجح. |
| E2E-REPORT-ARTIFACT-2026-11-03 | OPEN — REPORT PATH MISMATCH | اختبارات E2E نجحت 49/49، لكن Upload report لم يجد `web/test-results/` أو `web/playwright-report/` ولم يرفع artifact. | راجع `playwright.config` reporter/outputDir ومسارات artifact بالنسبة إلى working-directory؛ وحّد المسارات وأثبت وجود artifact في التشغيل التالي. |
| CI-RUNNER-01 | RESOLVED — RUNNER ALLOCATION VERIFIED | Issue #22 كان يوثق وظائف تفشل قبل التخصيص. في commit `2626845` حصلت وظائف Quality Gate وRLS وE2E وCodeQL وInvariants على Runner IDs غير صفرية وبدأت خطوات فعلية. | أُغلق Issue #22 بعد توثيق الدليل. لا تخلط هذا مع نجاح Quality Gate: الوظائف الآن تبدأ، لكن Quality Gate يفشل بسبب npm audit/Prettier وRLS لغياب `SUPABASE_DB_URL`. |
| CI-BRANCH-PROTECTION-01 | OPEN — MAIN UNPROTECTED | GitHub Branches API يعرض `main` مع `protected=false`. قراءة branch-protection التفصيلية غير متاحة من تكامل GitHub الحالي، وقراءة repository rulesets تُرجع أن الميزة تحتاج GitHub Pro أو جعل المستودع عامًا. | لا تغيّر خصوصية المستودع. بعد استعادة Runner، فعّل حماية `main` من إعدادات GitHub المتاحة للحساب: منع force-push والحذف، واشتراط المراجعة والبوابات المطلوبة المتاحة. لا تجعل checks غير العاملة شروطاً مطلوبة قبل إصلاح Runner، ولا تعتبر هذا البند مغلقاً قبل قراءة الإعدادات بعد ضبطها. |
| SEC-SUPER-ADMIN-ONLY-01 | APPLIED — DATABASE VERIFIED; AUTH E2E PENDING | دور `admin` القديم كان يمرر صلاحيات إدارية، ودالة `public.auth_is_admin()` كانت تقبل الدورين، والمشغّل لم يمنع إنشاء أدمن جديد. | حُصرت حراسة التطبيق في `super_admin`، وتغيّر تعريف الدور المركزي والنوع الداخلي، وأزيل خيار منح `admin` من التغيير الفردي والجماعي. طُبق `enforce_single_super_admin_platform_owner_20261029` مع فهرس فريد `user_roles_single_super_admin_idx`. تحقق مباشر: `super_admin_count=1`, `legacy_admin_count=0`؛ واختبار `BEGIN/ROLLBACK` يرفض إدخال `admin`، وإضافة super_admin ثانٍ، وتخفيض آخر super_admin. يلزم اختبار دخول الحساب الفعلي بعد النشر. |
| SEC-ADMIN-EDIT-ACTIONS-01 | IMPLEMENTED — VERIFY | تبويبات تعديل النشاط كانت تستخدم جلسة المستخدم مباشرة لكتابة `businesses` والفروع والعروض؛ سياسة RLS الحالية لا تطابق صلاحيات `requireAdmin()` لبعض أدوار الأدمن. | حُوّلت إجراءات الحفظ في الأساسيات والنوع المخصص وجهات الاتصال والموقع والساعات والإعدادات والفروع والتنبيهات وحالة الفتح والعروض إلى عميل خادمي بعد نجاح `requireAdmin()`، وأصبحت سجلات التدقيق تمر عبر نفس العميل. لا تغيير في سياسات أو بيانات الإنتاج. يلزم اختبار هذه الإجراءات بحساب أدمن عادي ثم حساب مشتري/بايع للتأكد من الرفض. |
| SEC-ADMIN-RLS-01 | PARTIALLY MITIGATED — MIGRATION NOT APPLIED | سياسة `businesses_admin_all` نفسها لا تزال أضيق من `requireAdmin()` وتسمح أساسًا لـ `super_admin`. مسارات إدارة الأنشطة الأساسية الآن تستخدم عميل الخدمة داخل إجراءات خادمية فقط وبعد نجاح `requireAdmin()`، مع تسجيل التدقيق؛ بقيت سياسات RLS نفسها دون تغيير ولا تزال تحتاج اختبارًا على قاعدة غير إنتاجية. | عُدّلت إجراءات الموافقة والرفض والأرشفة وإعادة النشر والحذف والإنشاء والتعديل وربط/فك المالك لتقرأ/تكتب عبر عميل خدمة server-only بعد تحقق دور الأدمن، بدل فشل الجلسة العادية بسبب RLS. لا يُستخدم هذا العميل في المتصفح ولا قبل الحارس. أبقِ migration الموثّق غير مطبق إلى أن تختبر دور admin على قاعدة غير إنتاجية ثم قرر توحيد السياسة رسميًا. |
| INSIGHT-RLS-01 | OPEN — MIGRATION NOT APPLIED | `business_insights` مفعّل عليه RLS بلا أي policies؛ القراءة الحية في 2026-10-30 أكدت `policy_count=0` و`row_count=0`، بينما مسارات التحليلات تحفظ وتقرأ التقارير عبر جلسة المستخدم؛ التقارير الذكية قد تفشل في الحفظ/الأرشيف/التفاصيل. | أُضيفت أربع سياسات owner/admin مع إغلاق وصول anon داخل `docs/migrations/2026-10-29-prelaunch-access-control.sql`. تم التحقق من إنشاء السياسات في معاملة ثم اختفائها بعد `ROLLBACK`. لا تُغلق الحالة إلا باختبار البايع والأدمن على قاعدة غير إنتاجية ثم تطبيق migration رسميًا. |
| ADMIN-RLS-QUEUE-01 | OPEN — MIGRATION NOT APPLIED | عدة لوحات للأدمن اجتازت `requireAdmin()` لكنها تصطدم بسياسات RLS تستخدم `private.is_admin()` (super_admin فقط): مراجعة التقييمات، البلاغات، إدارة الإعلانات والاشتراكات، قراءة التحليلات، وكتابة/قراءة سجل التدقيق. | أُضيف `docs/migrations/2026-10-29-admin-dashboard-rls-alignment.sql` لاستبدال الصلاحيات للعمليات المؤكدة التي تستخدم جلسة المستخدم بـ `public.auth_is_admin()`. يبقى سجل التدقيق قابلًا للتعديل/الحذف للأدمن الأعلى فقط. اختُبرت سلسلة الترحيلات داخل معاملة `ROLLBACK` بنجاح؛ لا توجد نتائج دائمة في قاعدة الإنتاج. يلزم test account بدور admin على staging لتأكيد كل صفحة ثم تطبيق migration رسميًا. |
| SEC-RPC-01 | PARTIALLY HARDENED — 9 ANON / 61 AUTH WARNINGS REMAIN | تمت مراجعة وتصنيف الدوال العامة والحساسة، وتقييد RPCs غير المستخدمة أو التي كانت تتجاوز التحقق، مع إبقاء public-safe helpers. | migrations 20261106040142–20261106042538 طبقت access-control وowner guard وanonymous guards وresource bounds؛ advisor: 9 anon SECURITY DEFINER (public-safe) و61 authenticated تحتاج مراجعة فردية. بقي Auth leaked-password warning واحد و5 جداول server-only RLS بلا policies مباشرة grants؛ لا pgTAP لأن `plan(integer)` غير موجود. |
| SEC-ADMIN-OWNER-RPC-01 | APPLIED TO CURRENT PRELAUNCH BASE — DIRECT USER EXECUTE REVOKED | الدالتان القديمتان `public.admin_set_business_owner` و`private.admin_set_business_owner` كانتا متاحتين لجلسات `authenticated`، بينما الواجهة الحالية تربط المالك عبر `linkBusinessToUser` Server Action الذي يتحقق من الدور والملكية ويوقف الطلبات ويكتب Audit. | طُبّق `admin_owner_rpc_server_only` بالنسخة `20261106040435`. تحقق live: anon/authenticated=false على الدالتين، service_role=true على الدالتين. لا توجد callsites للتطبيق تستدعي RPC القديمة. اختبار pgTAP موجود لكنه لم يعمل لأن `plan(integer)` غير موجود. |
| DB-FK-INDEX-01 | FIXED — 14/14 INDEXES APPLIED | Supabase Advisor رصد 14 مفاتيح أجنبية بلا فهرس تغطية؛ فحص الكتالوج أثبت عدم وجود فهرس يبدأ بكل عمود FK. | طُبّقت `foreign_key_indexes_and_trust_badges_dedupe` بالنسخة `20261106042744`: 14 فهرسًا جديدًا، وكلها valid/ready؛ فحص ما بعد التطبيق: 0 FK متبقية من القائمة بلا تغطية. |
| ANALYTICS-TIME-01 | FIXED IN CODE — TEST PENDING | حساب أوقات الذروة وأيام التحليلات كان يضيف ساعتين ثابتتين إلى UTC ويستخدم يوم UTC، فيخطئ مع التوقيت الصيفي المصري أو مرور منتصف الليل. | أضيف `web/lib/utils/timezone.ts` واختبار `timezone.test.ts`، وأصبحت تجميعات المشاهدات والطلبات تستخدم `Africa/Cairo` ووقت مصر المحلي. أُضيفت حالات DST/standard-time/invalid-date؛ يلزم نجاح Vitest وCI قبل الإغلاق. |
| CI-INFRA-02 | BLOCKED — NON-PRODUCTION DATABASE SECRET | Runner يعمل، لكن وظيفة `rls-tests` توقفت في خطوة التحقق لأن `SUPABASE_DB_URL` فارغ. | أنشئ قاعدة اختبار منفصلة عن المشروع `npmpiivmdksdirrumbmt`، طبّق عليها migrations بعد مراجعتها، ثم أضف connection string كـGitHub Actions secret دون طباعته في logs. لا تستخدم اتصال الإنتاج. |

| BUILD-TS-01 | RESOLVED — BUILD | فشل فحص TypeScript في commit `597fd092` بسبب عدم توافق النوع `supermarket` مع قيد قاعدة البيانات، واستخدام `Branch.phone` بعد إخراج هاتف الفرع من بيانات العرض العامة. عولج الأمر في commit `22b67c72`، ووصل بناء Vercel إلى `READY` واجتاز TypeScript. تبقى الاختبارات الوظيفية ورحلات المستخدم بحاجة إلى تحقق مستقل. |
| CI-INFRA-01 | BLOCKED — INFRA | أحدث وظائف GitHub Actions على `main` تنتهي قبل تخصيص أي runner (`runner_id=0`, `steps=0`)؛ أُعيد تشغيل Quality Gate مرة، وبقي الفشل نفسه قبل أي خطوة. | راجع توفر hosted runners/حدود الحساب وإعدادات Actions؛ لا تعتبر الفشل نتيجة اختبار كود، ولا تعلن نجاح الاختبارات حتى تظهر خطوات فعلية. |
| DB-MIGRATION-01 | HISTORICAL — VERIFY SEPARATELY | هذا البند التاريخي يتعلق بترحيل REP-05 الخاص بحماية الطلبات والتقييمات، وليس ترحيلات RLS الجديدة بتاريخ 2026-10-29. | ترحيلات 2026-10-29 الموجودة حاليًا تحت `docs/migrations` لم تُطبّق دائمًا على الإنتاج؛ جرى اختبار SQL داخل معاملة `ROLLBACK` فقط. اختبرها على staging مستقل وراجع backup/rollback قبل أي تطبيق إنتاجي. |

| REP-01 | IMPLEMENTED — VERIFY | نقاط المشاركة القديمة كانت تظهر للجمهور باسم المصداقية وتؤثر في ترتيب الأنشطة؛ الدرجة الافتراضية 50 لم تكن دليل سمعة. | إزالة الدرجة/المستوى من كارد وصفحة النشاط، وفصلها عن فرز البحث. تحقق باختبارات أن تغيير trust_score وحده لا يغير الترتيب. |
| REP-02 | IMPLEMENTED — VERIFY | البحث برقم الهاتف كان يعرض درجة المستخدم ومستوى نقاطه. | حذف هذه الحقول من API والواجهة؛ تحقق باختبار استجابة API وعدم وجود حقول النقاط في payload العام. |
| REP-03 | IMPLEMENTED — VERIFY | لم يكن لدى البايع سياق محايد لموثوقية المشتري داخل طلبه. | عرض ارتباط الحساب وتوثيق الهاتف وعدد الطلبات المكتملة فقط في الطلب المملوك للبايع، دون درجة أو عقوبة تلقائية. اختبر ضيفًا وحسابًا جديدًا وحسابًا لديه سجل. |
| REP-04 | OPEN — POLICY | لا يوجد عمود موثوق يحدد الطرف المسؤول عن كل إلغاء/رفض، ولا مسار كامل مثبت لاعتماد نتيجة البلاغ والاعتراض. | لا تطبق أي خصم أو درجة مخاطر للمشتري قبل تسجيل الطرف المسؤول وقرار أدمن موثق واختبارات مع اعتراض. |

| REP-05 | IMPLEMENTED — VERIFY | RLS كانت تسمح بتعديل حقول الإشراف ذاتيًا، وكانت الطلبات الجديدة تقبل حالة `delivered` من العميل. | Trigger الحماية مطبق على قاعدة البيانات؛ اختبار rollback أثبت أن الطلب المزوّر يعود إلى `sent` والتقييم دون طلب مكتمل يُرفض. يلزم اختبار مسار تقييم كامل بعد طلب حقيقي، وفحص محاولة تغيير حالة المراجعة بحساب غير أدمن. |

| REP-06 | IMPLEMENTED — VERIFY | كان بالإمكان إرسال تقييم بحالة `approved` مباشرة بدل المرور بمراجعة الأدمن. | trigger الإدخال يفرض `pending` لغير الأدمن ويزيل بيانات الإشراف/الرد القادمة من العميل؛ اختبر إدخالًا مباشرًا بقيمة `approved` داخل rollback. |
| REP-07 | IMPLEMENTED — VERIFY | حارس حماية التقييم كان يمنع البايع من حفظ الرد، ولا توجد سياسة UPDATE خاصة برد البايع. | يسمح RLS بالرد لنشاط البايع فقط، ويمنع trigger تعديل الإشراف/المحتوى، ويقبل ردًا واحدًا على تقييم معتمد. اختبر المالك وغير المالك وردًا مكررًا. |
| ORDER-IDENTITY-01 | IMPLEMENTED — VERIFY | سياسة تحديث الطلب كانت بلا `WITH CHECK`؛ كان ممكنًا نقل الطلب بعد التحديث أو تبديل المشتري. | السياسة الآن تتحقق من ملكية النشاط قبل وبعد التعديل، وtrigger يثبت `business_id/customer_profile_id` ويفرض انتقالات الحالة. اختبر نقل الطلب ومحاولة تسليم مباشرة من `sent`. |
| REVIEW-DIM-01 | RESOLVED — VERIFY | fallback الأبعاد كان يسقط إلى مجموعة grocery لأي نشاط بلا subcategory واضحة. | `misc` صار يستخدم أبعاد misc الافتراضية؛ أضيفت اختبارات لوظائف الأبعاد قبل الاعتماد. |

| ORDER-MESSAGE-LOCK-01 | IMPLEMENTED — VERIFY | Trigger قفل رسالة واتساب كان يشير إلى العمود المحذوف `whatsapp_url`، ما كان يجعل أي UPDATE للطلب يفشل. | استبدال المرجع بـ `whatsapp_message` وتثبيت الرسالة وتوقيتها بعد القفل؛ اختبر انتقال الطلبات وتعديل الرسالة بعد القفل داخل rollback. |

| ORDER-STATUS-CONSTRAINT-01 | FIXED — VERIFY | قيد `order_requests_status_check` كان يرفض الحالتين `preparing` و`on_way` المستخدمتين في لوحة البايع، فيتوقف سير الطلب بعد القبول. | توحيد قيد قاعدة البيانات مع الـ state machine في الكود وإعادة اختبار انتقالات الحالات من sent إلى delivered. |
| REPORT-PENDING-01 | FIXED — VERIFY | بلاغ غير محقق كان يرفع wanted_level بمجرد الإدخال، ثم يعاد حسابه من عدد البلاغات المعلقة؛ كده اتهام غير مثبت يتحول إلى إشارة خطر. | فصل مستوى الحسابات المتعددة عن مستوى البلاغات، وعدم تغيير مستوى البلاغ حتى يقرر الأدمن `resolved` مع سبب مكتوب. اختبار pending/reviewing/dismissed = لا تغيير، وresolved فقط يحتسب. |
| REPORT-DUPLICATE-01 | FIXED — VERIFY | التطبيق كان يمنع تكرار البلاغ المعلق فقط؛ يمكن إعادة البلاغ نفسه بعد حله/رفضه لرفع المؤشر. | فحص البلاغ السابق في الخادم وفهرس unique على reporter/entity؛ اختبر إدخالين متزامنين وبلاغًا مكررًا بعد الإغلاق. |
| MULTI-ACCOUNT-EVENT-01 | FIXED — VERIFY | كشف الحسابات المتعددة كان يكتب entity_type=`user` في trust_events بينما القيد يقبل `customer` و`business` فقط. | تحديث الدالة إلى `customer` وفصل multi_account_level عن إشارات البلاغات؛ اختبر التسجيل المتكرر داخل بيئة اختبار. |
| REPORT-DECISION-01 | IMPLEMENTED — VERIFY | إغلاق البلاغات لم يكن يتطلب سببًا موثقًا، ولم يتم تسجيل `reviewed_by/reviewed_at` في إجراء الأدمن. | يشترط سببًا عند `resolved/dismissed` ويسجل القرار والمشرف والوقت؛ يلزم اختبار واجهة الأدمن وحالات التزامن. |

| BUILD-JSX-01 | RESOLVED — BUILD | تعديل عرض مؤشرات الحسابات المتعددة في شاشة مكافحة التلاعب نسي إغلاق شرط JSX؛ أوقف تجميع Webpack. | أُغلق شرط JSX في commit `8c591399`; إعادة نشر `9985bba` وصلت إلى `READY` واجتازت TypeScript. |
| ORD-EXP-01 | IMPLEMENTED — VERIFY | مسار `expireStaleOrders` يضع الحالة `expired`، بينما قيد `order_requests_status_check` كان يمنعها؛ لذلك كانت الطلبات المنتهية لا تُحفظ كمنتهية. | أضيفت `expired` إلى القيد في قاعدة البيانات وملف الترحيل، ونجح اختبار rollback بتحديث طلب مؤقت إليها. |
| RATE-SOURCE-01 | IMPLEMENTED — VERIFY | Trigger تقييم الطلب كان يكتب `businesses.rating_avg/rating_count` من `order_requests.feedback_rating`، بينما Trigger آخر يحسبهما من `business_reviews`؛ كان آخر مسار يكتب يطغى على الآخر. | أصبح المتوسط العام مصدره الوحيد التقييمات العامة المعتمدة؛ تقييم الطلب محفوظ بشكل منفصل لتحسين التشغيل. اختبار rollback أثبت أن إرسال feedback لا يغير متوسط النجوم العامة. |
| RPC-POINTS-01 | IMPLEMENTED — VERIFY | وظيفة `award_review_points(uuid)` كانت متاحة للمستخدم المسجل رغم عدم وجود استدعاء لها في كود التطبيق، ويمكن تكرار نداء المكافأة لنفس التقييم. | سُحبت صلاحية التنفيذ من `PUBLIC/anon/authenticated`، مع إبقاء تحديث النقاط ضمن المسارات الداخلية الموثوقة. |
| OFFLINE-REVIEW-01 | IMPLEMENTED — VERIFY | مسار مزامنة offline كان يحاول إدخال تقييم دون التحقق الواضح من طلب مكتمل، فتتكرر المحاولات عند رفض قاعدة البيانات. | أضيف تحقق قبل الإدخال، وإرجاع رفض نهائي للعنصر غير المؤهل حتى يُحذف من طابور المزامنة بدل إعادة محاولته خمس مرات. |

| RATE-SOURCE-02 | IMPLEMENTED — VERIFY | دالة تجميع التقييمات كانت تحسب كل مراجعة معتمدة دون شرط صريح على `is_verified_transaction`؛ الاعتماد وحده لا يكفي إذا وجدت بيانات قديمة أو أُدخلت يدويًا. | تم تعديل `refresh_business_counts` والـ backfill ليحتسبا المراجعات المعتمدة والموثقة بالطلب فقط؛ أضيف اختبار pgTAP يتأكد من وجود الشرط في الدالة. |
| OFFLINE-REVIEW-02 | IMPLEMENTED — VERIFY | رسالة رفض التقييم غير المؤهل كانت تظهر فقط في محاولة يدوية؛ المزامنة التلقائية قد تحذف العنصر دون تنبيه. | حدث الطابور لإرسال event عند حذف تقييم غير مؤهل، ويستمع شريط offline للتنبيه ويتيح إغلاقه. تحقق بصريًا من رسالة التنبيه في الموبايل والكمبيوتر. |

| REVIEW-DIMENSIONS-01 | IMPLEMENTED — VERIFY | إدخال مباشر إلى Supabase كان يستطيع إرسال مفاتيح أبعاد غير معروفة أو درجات خارج 1–5 أو تعليق خارج نطاق الواجهة؛ الاعتماد على Zod في المتصفح/الخادم لا يحمي كل مسارات الإدخال. | دالة قاعدة البيانات تتحقق من الأبعاد المسموح بها، ودرجات الأعداد الصحيحة 1–5، ووجود بعد واحد على الأقل، وتعليق 10–500 حرف، إضافة إلى طلب مكتمل. اختبارات rollback رفضت الأبعاد/الدرجات/التعليق غير الصالح وأقبلت تقييمًا صحيحًا. |

### قاعدة التحقق
`FIXED — VERIFY` تعني أن الكود تغيّر، وليست إثباتًا أن المشكلة انتهت على النشر. لا تنتقل إلى `VERIFIED` إلا مع رابط Build/Preview ونتيجة اختبار قابلة لإعادة التنفيذ.

---


> سجل الأخطاء الحي. آخر تحديث للسجل: 2026-10-27 (يُحدّث يدوياً بعد التحقق الفعلي).
> **اقرأه بعد `AI_PLAYBOOK.md`.** أي خطأ جديد = ID جديد فوراً.

**الحالة:** ✅ متصلّح ومتحقق منه · 🟡 جزئي · 🔴 مفتوح · ⏳ ينتظر قرار المالك

---

## 1. قاعدة البيانات

| ID    | الحالة | المشكلة                                                                                                                                                                                                                            | الإصلاح                                                                                | التحقق                                                                                                       |
| ----- | ------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------ |
| DB-01 | ✅     | GRANTs مفقودة (Supabase 2026). متصلّح: order_requests, business_comments, comment_likes, comment_thread_follows. **ناقص:** business_follows, business_subscriptions, business_activities, customer_locations, coupons, promo_posts | migrations/2026-10-20-restore-table-grants.sql (لم يُكتب)                              | استعلام role_table_grants                                                                                    |
| DB-02 | ✅     | award_points/award_trust_points/award_trust_badge/apply_trust_decay كانت مفتوحة                                                                                                                                                    | 3c8fc16 (REVOKE + GRANT service_role)                                                  | has_function_privilege = false                                                                               |
| DB-03 | ✅     | check_rate_limit, track_ad_event, count_accounts_from_ip مفتوحة للزوار؛ generate_* للمسجلين                                                                                                                                        | revoke internal functions                                                              | has_function_privilege                                                                                       |
| DB-04 | ✅     | دوال SECURITY DEFINER كانت متاحة لـ anon رغم حراس auth.uid؛ multi_account_ips كان مقفولًا بالفعل                                                                                                                                   | migrations 96e8c2d + be1f199 + 2026-10-20-revoke-anon-sensitive-rpcs.sql               | طُبقت migration `20261020203655`; تحقق مباشر: anon=false وauthenticated/service_role=true على الدوال الثماني |
| DB-05 | ✅     | صلاحيات referral/profile RPCs كانت تشمل anon افتراضياً، رغم فلاتر SQL                                                                                                                                                              | migrations 2026-10-20-db04-05-security.sql + 2026-10-20-revoke-anon-sensitive-rpcs.sql | طُبقت migration `20261020203655`; تحقق مباشر من grants لثلاث دوال referral/profile                           |
| DB-06 | ⏳     | business_branches.phone/whatsapp قابلة للقراءة من anon                                                                                                                                                                             | قرار: عامة أو إخفاء                                                                    | استعلام pg_policies                                                                                          |
| DB-07 | 🟡     | business_contact_methods: owner_select تسمح لأي مسجل بالقراءة                                                                                                                                                                      | قصّرها على المالك + reveal_contact                                                     | pg_policies                                                                                                  |
| DB-08 | ✅     | contact_reveals + audit_logs self insert                                                                                                                                                                                           | 3c8fc16 (حُذفت)                                                                        | pg_policies                                                                                                  |
| DB-09 | ✅     | دالتان بدون search_path                                                                                                                                                                                                            | تصلّحت                                                                                 | pg_proc.proconfig                                                                                            |
| DB-10 | 🔴     | business-media storage policy مكسورة (foldername)                                                                                                                                                                                  | policy جديدة بـ objects.name                                                           | رفع صورة كتاجر                                                                                               |
| DB-11 | 🔴     | order-voice: رفع لأي مسار، تاجر ما بيسمعش                                                                                                                                                                                          | قيّد المسار + قراءة للمالك                                                             | اختبار الدورين                                                                                               |
| DB-12 | 🔴     | bucket order-images غير موجود                                                                                                                                                                                                      | أنشئه أو شيل المسار                                                                    | storage.buckets                                                                                              |
| DB-13 | 🔴     | أداء: 12 policy بدون (select auth.uid())، 10 FK بدون index                                                                                                                                                                         | تقرير الأداء                                                                           | get_advisors                                                                                                 |
| DB-14 | 🔴     | migrations: 45 مسجّلة، وDB اتغيرت بعدها وخارج سجل migrations المعتاد                                                                                                                                                               | `supabase db pull` ثم مصالحة التاريخ بدون تعديل migrations مطبّقة                      | `supabase migration list` + مقارنة schema                                                                    |
| DB-15 | 🔴     | apply_trust_decay بدون حارس أسبوعي                                                                                                                                                                                                 | last_decay_at                                                                          | اختبار SQL                                                                                                   |
| DB-16 | OPEN — POINTS MODEL RECONCILIATION | `admin_adjust_points` يخلط `profiles.trust_score` مع رصيد `points_log`; ودوال `claim_referral`/`award_trust_points`/`record_daily_visit` تعدّل trust_score دون كتابة points_log. | توحيد تعريف رصيد المشاركة وتدفق كل مصدر قبل تغيير أي أرصدة؛ لا يُنفذ backfill تخميني. | live: profile_count=1, points_log_rows=0, trust_score default=50؛ لا توجد حسابات بايع/مشتري للاختبار |
| DB-17 | ✅     | RPC `set_business_commission` القديمة تناقض مبدأ صفر عمولة، ولم يكن لها callsite في التطبيق | ترحيل `20261106041647` سحب EXECUTE من PUBLIC/anon/authenticated وأبقى service_role فقط؛ الجدول نفسه لم يُحذف | تحقق حي: function privileges؛ جدول `business_commissions` موجود وفارغ |
| DB-18 | 🟡     | تفريق بين super_admin وadmin في policies + is_admin()                                                                                                                                                                              | وحّد                                                                                   | اختبار بحساب admin                                                                                           |
| DB-19 | ⏳     | Leaked Password Protection مقفول                                                                                                                                                                                                   | Pro                                                                                    | Dashboard                                                                                                    |
| DB-20 | ✅     | `find_by_phone` و`is_phone_registered` كانتا قابلتين للاستدعاء مباشرة من anon/authenticated، ما يسهل تعداد الأرقام                                                                                                                 | migration `20261020203959`; routes moved to service client after server-side checks    | تحقق حي: anon=false، authenticated=false، service_role=true للدالتين                                         |

## 2. الدخول والحسابات

| ID    | الحالة | المشكلة                                                             | الإصلاح                       |
| ----- | ------ | ------------------------------------------------------------------- | ----------------------------- |
| AU-01 | 🔴     | Turnstile في Server Action فقط. /auth/v1/signup مفتوح بالـ anon key | فعّل CAPTCHA في Supabase Auth |
| AU-02 | 🔴     | phone_e164/signup_ip_hash من user_metadata                          | احسبها في السيرفر/trigger     |
| AU-03 | ✅     | @auth.eah.app → @auth.eah.invalid                                   | 2a0b135                       |
| AU-04 | 🔴     | حد IP فقط، 3 محاولات، بلا CAPTCHA، recoverAction وهمي               | OTP + حد لكل رقم              |
| AU-05 | 🔴     | limiters fail-open (AI chat كمان)                                   | fail-closed + تنبيه           |
| AU-06 | 🔴     | 11 مفتاح مكشوف + Turnstile Secret + Desktop/X.txt                   | rotate + Bitwarden + gitleaks |

## 3. الـ API والـ Server Actions

| ID    | الحالة | المشكلة                                                                                                                              | الإصلاح                                                                                                                                                                                                                                               |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| AP-01 | ✅     | 4 cron routes تفتح لو CRON_SECRET ناقص                                                                                               | 2a0b135 (verifyCron fail-closed)                                                                                                                                                                                                                      |
| AP-02 | ✅     | /api/track-action: IP خام + rate limit مفقود                                                                                         | 2a0b135 (hashIp + rate limit)                                                                                                                                                                                                                         |
| AP-03 | ✅     | /api/log-error و csp-report بلا حد                                                                                                   | 2a0b135 (rate limit)                                                                                                                                                                                                                                  |
| AP-04 | 🟡     | /api/find-by-phone: البحث قابل للتعداد، وAPI كان يعيد user_id وبيانات RPC كاملة                                                      | strictLimiter fail-closed + Turnstile server verification + response allowlist بلا user_id + service-only RPC                                                                                                                                         | كود الخادم ضمن commit `da965d4` اجتاز Vercel؛ المنطق والـ grants اتفحصوا، لكن اختبار CAPTCHA/429 على production ما زال مطلوبًا                                                                                                                                                                                    |
| AP-05 | FIXED IN CODE — NOTIFICATION FAILURE NON-FATAL; DELIVERY E2E PENDING | طلب الاشتراك يُحفظ أولًا، لذلك فشل إنشاء Service Client أو قراءة قائمة الأدمن أو إرسال إشعار واحد لا يجوز أن يجعل البايع يعتقد أن الطلب لم يُسجّل. | عُزل الإشعار في `notifyAdminsOfSubscriptionRequest`؛ القراءة/الإنشاء مغلّفان بفشل غير قاتل، والتسليم يستخدم `Promise.allSettled`. أضيفت 5 اختبارات مستقلة لنجاح الإرسال، عدم وجود أدمن، فشل القراءة، فشل Service Client، وفشل إشعار منفرد. يلزم اختبار إشعار فعلي على QA؛ لا تغييرات DB. |
| AP-06 | 🔴     | .maybeSingle() على owner_profile_id في 12 موضع                                                                                       | .order + .limit(1)                                                                                                                                                                                                                                    |
| AP-07 | ✅     | حالة الطلب بدون state machine                                                                                                        | 2a0b135 (VALID_TRANSITIONS)                                                                                                                                                                                                                           |
| AP-08 | 🟡     | rate limit مفقود في 6 مسارات كتابة                                                                                                   | إضافة                                                                                                                                                                                                                                                 |
| AP-09 | 🔴     | getBusinessDetail يقرا phone/whatsapp بـ anon                                                                                        | DB-06 قرار ثم عدّل                                                                                                                                                                                                                                    |
| AP-10 | 🟡     | proxy.ts auth.getUser() على كل request                                                                                               | قصّره للمحمية                                                                                                                                                                                                                                         |
| AP-11 | 🟡     | logAudit بيبلع الأخطاء                                                                                                               | سجّل في system_errors                                                                                                                                                                                                                                 |
| AP-12 | 🟡     | تذكير التقييم بعد ساعتين (فعلياً 3 مرات)                                                                                             | اضبط الوعد                                                                                                                                                                                                                                            |
| AP-13 | 🟡     | رفع صور التاجر كان يكتب في `businesses.logo_url` غير الموجود ويتجاهل أخطاء الحفظ                                                     | استخدام `business_media`، تحديث `cover_image_url` مع التحقق، تحميل الشعار من `business_media`، rate limit fail-closed                                                                                                                                 | كود التاجر ضمن commit `da965d4` ذي Vercel success؛ اختبار upload/refresh على production ما زال مطلوبًا                                                                                                                                                                                                            |
| AP-14 | 🟡     | حذف صورة الإدارة يمسح المعاينة حتى لو فشل API، وغلاف النشاط قد يظل في `cover_image_url` بعد حذف سجل الوسائط                          | DELETE يتحقق من كتابة DB ويزامن الغلاف؛ UI يحتفظ بالصورة ويعرض الخطأ عند فشل الطلب                                                                                                                                                                    | Vercel build/TypeScript نجح على main commit `450400a` (يتضمن مسار الإدارة المعدّل)؛ اختبار DELETE على deployment والتحقق من تزامن `cover_image_url` عند النجاح والفشل ما زال مطلوبًا                                                                                                                              |
| AP-15 | 🟡     | حقل لصق رابط الصورة كان يحفظ رابطًا خارجيًا قد تمنعه CSP، مع مخاطر روابط داخلية/تحويلات/ملفات ضخمة                                   | الخادم يقبل HTTPS فقط، يتحقق من DNS العام ويثبّت عنوان الاتصال، يعيد التحقق من كل redirect، يحد الحجم إلى 5MB ويتحقق من بصمة JPEG/PNG/WebP/AVIF ثم يرفع الملف إلى Cloudinary ويحفظ رابط Cloudinary. أُضيف rate limit fail-closed لمسارات الرفع والحذف | Vercel build/TypeScript نجح على main commit `450400a`. اختبار رفع حقيقي ما زال مطلوبًا: صورة صالحة، رابط غير HTTPS، host داخلي/خاص، redirect غير آمن، محتوى غير صورة، تجاوز 5MB، ثم refresh والتحقق أن المحفوظ `res.cloudinary.com`                                                                               |
| AP-16 | SUPERSEDED — CURRENT BEHAVIOR VERIFIED IN CODE | السجل التاريخي ذكر أن إنشاء النشاط دون مالك يتحول لمسودة غير منشورة، لكن مسار الإنشاء الحالي يعامل الربط والنشر كقرارين منفصلين: النشاط يُنشأ ويُنشر بلا مالك، ويشترط رقم تواصل للنشاط نفسه فقط؛ عند تعيين مالك يتأكد الخادم من دور حسابه قبل الربط. | لا تُعدّل قواعد المنتج لإرجاع السلوك القديم. نقاط التحقق الحالية مذكورة في `LIVE-OWNER-CANDIDATES-01`, `LIVE-OWNERLESS-ORDERS-01` و`LIVE-ORDER-ETA-01`. الاختبار المتكامل بحساب أدمن عادي وبايع حقيقي ما زال مطلوبًا لأن قاعدة الإنتاج الحالية لا تحتوي حساب مشتري/بايع ولا تسمح GitHub Actions بتخصيص Runner. |

## 4. الـ CI والاختبارات

| ID    | الحالة | المشكلة                                                                                                                                                 | الإصلاح                                                                                                                                                      |
| ----- | ------ | ------------------------------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| CI-01 | 🔴     | e2e.yml على v2 فقط                                                                                                                                      | انقله main + Preview + DB اختبار                                                                                                                             |
| CI-02 | 🔴     | business-order.spec يعدّي فاضي                                                                                                                          | seed + تدفق كامل                                                                                                                                             |
| CI-03 | 🔴     | rls-tests تتخطى بصمت                                                                                                                                    | فاشلة عند الغياب + DB اختبار                                                                                                                                 |
| CI-04 | 🔴     | 6 اختبارات فقط                                                                                                                                          | اختبار لكل action                                                                                                                                            |
| CI-05 | ✅     | استثناء ملفات البيئة كان يقتصر على `.env.local` فقط | تم توسيع `.gitignore` لاستثناء `.env` و`.env.*` وملفات البيئة المحلية، مع السماح بقوالب `.env.example` و`.env.*.example`. شجرة Git الحالية تحتوي `web/.env.example` فقط. هذا يمنع تسريباً مستقبلياً ولا يزيل أسراراً من تاريخ Git ولا يغني عن تدويرها. |
| CI-06 | 🟡     | package.json بدون engines                                                                                                                               | إضافة                                                                                                                                                        |
| CI-07 | 🔴     | مفيش verify-invariants في CI                                                                                                                            | كتابة السكربت أولاً                                                                                                                                          |
| CI-08 | ⏳     | Vercel Hobby + Supabase Free                                                                                                                            | Pro قبل الإطلاق                                                                                                                                              |
| CI-09 | 🔴     | GitHub Actions jobs تفشل خلال 2-3 ثوانٍ قبل بدء أي خطوة؛ بيانات الوظيفة لا تعرض `steps` أو `logs_url`، ويتكرر ذلك على commits قديمة وحديثة بما فيها E2E | افحص إعدادات Actions وصلاحيات/توفر الـ runners من GitHub UI؛ أعد تشغيل workflow بعد إصلاح السبب. لا تعتبر E2E/quality/RLS ناجحة حتى تظهر خطوات ونتائج حقيقية | Reproduced: runs on `da965d4`, `15138a0`, `d541ea2`, and `57fd91b`; rerun E2E on run `39498076017` failed the same way; logs unavailable |

## 5. المبادئ والوثائق (قرارات مطلوبة)

| ID     | التناقض                                   | القرار                   |
| ------ | ----------------------------------------- | ------------------------ |
| DOC-01 | Verified != مدفوع مقابل توثيق بـ100 ج/سنة | ⏳                       |
| DOC-02 | الموبايل ما يظهرش مقابل DB-06/07          | ⏳                       |
| DOC-03 | بدون تتبع مقابل page_view_events          | ⏳                       |
| DOC-04 | صفر عمولة مقابل set_business_commission   | ✅ — RPC معطلة؛ الجدول الفارغ محفوظ دون حذف |
| DOC-05 | ARCHITECTURE cron ساعة؛ فعلياً 3 مرات/يوم | ✅ مُصلح (B-7)           |
| DOC-06 | SECURITY.md قديم                          | 🟡                       |
| DOC-07 | 4 ترتيبات قراءة                           | ✅ (AI_PLAYBOOK + BRAIN) |
| DOC-08 | Turnstile Test vs Production              | ⏳                       |
| DOC-09 | 9 روابط مكسورة                            | 🔴                       |

## 6. ديون فنية (invariants-baseline)

| الفحص                             | العدد الحالي | المطلوب                                             |
| --------------------------------- | ------------ | --------------------------------------------------- |
| B1 owner_profile_id + maybeSingle | 0            | ✅ مُصلح (fix-b1.mjs v2)                            |
| B2 select('*')                    | 1            | admin-business — 32+ columns (documented exception) |
| B3 <img> خام                      | 10           | WmImage — admin previews + share modal مقبولة       |
| B4 animation: infinite            | 16           | SACRED يمنعها                                       |
| B5 ألوان محظورة                   | 47           | متغيرات الهوية                                      |
| B6 backdrop-filter                | 34           | SACRED يمنعها على كروت فقط (modals مسموحة)          |
| B7 الدومين يدوي                   | 8            | NEXT_PUBLIC_SITE_URL                                |
| B8 eslint-disable                 | 21           | سبب أو إزالة — +1 global-error (false positive)     |
| B9 إيموجي                         | 146          | SVG                                                 |

> **CI gate:** `.github/workflows/invariants.yml` — يفشل على أي زيادة فوق baseline أو أي X1-X4. راجع `scripts/verify-invariants.mjs` للتحديث.

## 7. ما تم إنجازه مؤخراً (للتوثيق)

**جلسة 2026-10-17/19/20 (Admin Overhaul + Security):**

- 22 commit: Admin panel (Quick/Bulk/Drag/CSV/⌘K) + Real-time + User Detail + Merchant Panel
- Security: cron guard + state machine + rate limits + GRANTs (order_requests et al) + revoke RPCs
- Wizard: 4-step new business (basics/location/options/review)
- Custom business types + pending approval (`/admin/business-types`)
- Contacts repeater (multiple phone numbers with labels)
- BRAIN.md + AI_PLAYBOOK + ERROR_REGISTER

## 8. ما هو سليم (حافظ عليه)

صفر console.log/any/@ts-ignore في الكود الجديد · كل Server Actions بها requireAdmin + Zod · لا أسرار في الكود · CSP بـ nonce · JSON-LD مأمّن · أدوات AI للقراءة فقط · 76 جدول بـ RLS · أعمدة profiles محمية · bucket size/type limits · Dependabot أسبوعي

---

## 9. واجهة المستخدم (UI Issues)

| ID    | الحالة | المشكلة                                                                        | الإصلاح                                        |
| ----- | ------ | ------------------------------------------------------------------------------ | ---------------------------------------------- |
| UI-01 | 🔴     | Business detail page: form sidebar مضغوط (260px)، card فاضي، horizontal scroll | YouTube Studio pattern: تفاصيل منفصلة عن تعديل |
| UI-02 | 🔴     | Wizard مضغوط في sidebar بدل full-width                                         | نقل الـ wizard لصفحة كاملة 800px               |

| UI-03 | 🟡 | كارت واحد في الترند/قريب منك على اليمين + 900px فاضي | يُوسّط لو عدد الكروت ≤ 3 أو يتحول grid | بصر |
| UI-04 | 🟡 | كارت 280px صغير — صورة تأكل 60%، بيانات مضغوطة | 320px desktop / 280px tablet / 260px mobile + 16:10 صورة | بصر |
| UI-05 | 🔴 | "قريب منك" مفيش مسافة على الكارت — بيهدم الغرض | DistanceBadge إجباري (يحتاج تفعيل الموقع) | وظيفي |
| UI-06 | 🟡 | "ارشحلك" فاضي لما مفيش recs — صندوق كبير بزر "اكتشف" | يختفي لما `recommended.length === 0` | منطق |
| UI-07 | 🟡 | نفس النشاط في 3 أقسام (ترند/قريب/ارشحلك) | exclude IDs المكررة بين الأقسام في `HomeSections` | منطق |
| UI-08 | 🟡 | مفيش تمييز بصري بين الأقسام — نفس الكارت في كل مكان | badge مختلف لكل قسم: ترند (#1) / قريب (المسافة) / جديد (جديد) | بصر |
| UI-09 | 🟡 | Carousel auto-scroll 10s لما فيه كارت واحد بس | تعطيل auto-scroll لو `children.length <= 3` | منطق |
| UI-10 | 🟢 | مفيش معلومات عن tier/عرض/واتساب على كارت الترند | إظهار tier + offers + whatsapp على الكارت | بصر |

## 10. أسرار مكشوفة (SEC)

| ID     | الحالة | المشكلة                                                                                         | الإصلاح                                   |
| ------ | ------ | ----------------------------------------------------------------------------------------------- | ----------------------------------------- |
| SEC-01 | 🔴     | 11 مفتاح اتكشفوا في محادثة AI (Supabase, Cloudinary, Upstash, Turnstile, AI, VAPID, CRON, salt) | rotate كل واحد من Dashboard + Vercel      |
| SEC-02 | ✅     | VAPID keys في `.env.example` (git history)                                                      | commit 9bed439 (sanitized) — rotate VAPID |

## 11. Tech Debt — Pre-Launch Blockers

| ID             | Status | Issue                                   | Priority    | Time |
| -------------- | ------ | --------------------------------------- | ----------- | ---- |
| GOD-01         | RED    | business-form.tsx = 1179 lines          | Pre-Launch  | 2h   |
| GOD-02         | YEL    | new-business-wizard.tsx = 260 lines     | Post-Launch | 30m  |
| SPRAWL-01      | RED    | 20+ admin pages, 3 monitoring           | Pre-Launch  | 1h   |
| SPRAWL-02      | YEL    | 3 moderation pages                      | Post-Launch | 1h   |
| EMPTY-01       | RED    | 9 empty tables (0 rows)                 | Pre-Launch  | 30m  |
| CONFLICT-01    | RED    | business_commissions vs zero-commission | Pre-Launch  | 15m  |
| CONSISTENCY-01 | RED    | SACRED says 5 types, actual 4           | Pre-Launch  | 5m   |
| CONSISTENCY-02 | YEL    | PROGRESS.md duplicate rows              | Post-Launch | 30m  |
| CONSISTENCY-03 | YEL    | ARCHITECTURE.md cron hourly vs 3/day    | Post-Launch | 5m   |
| CI-01          | RED    | e2e.yml on v2 only, not main            | Pre-Launch  | 2h   |
| CI-02          | RED    | business-order.spec passes empty        | Pre-Launch  | 1h   |
| DESIGN-01      | YEL    | Design System not applied               | Post-Launch | 3h   |

## 12. Pre-Launch Checklist (8h work)

### Security (35 min)

- [ ] SEC-01: rotate 11 keys (DEFERRED — owner call)
- [ ] gitleaks clean (blocked by SEC-02b: ***REMOVED*** in a322552)

### Code Quality (6h)

- [ ] GOD-01: split business-form.tsx
- [ ] SPRAWL-01: merge monitoring pages
- [x] Admin sidebar restructured to 6 sections
- [x] Merchant dashboard 2026 — Hero + alerts + KPI + quick actions (2026-10-23)
- [x] Admin business detail Hero + underline tabs (2026-10-23)
- [x] Reports hub live (generate/section-toggle/print/delete/filter)
- [x] Admin dashboard rebuilt (StatCard + Panel + alerts)
- [x] CI-01: E2E on push:main + pull_request (2026-10-23)
- [x] CI-02: PR → Vercel preview URL (auto via wait-for-vercel-preview)
- [x] Merchant newOrders count fix (sent/seen not pending) — 2026-10-23
- [x] Orders v2 — trigger rating sync (2026-10-23)
- [x] Orders v2 — full DB + Admin + Merchant + Customer + Auto (2026-10-23)
- [x] Business rating trigger (2026-10-23)
- [x] Admin bell + merchant notifications (2026-10-23)
- [x] Dashboards order flow sections (2026-10-23)
- [x] Reports order metrics integration (2026-10-23)
- [x] Merchant pages audit — 0 issues (2026-10-23)
- [x] Merchant layout newOrders fix (sent/seen) (2026-10-23)
- [x] Auto-deliver/expire service client (2026-10-23)
- [x] Expiry: no drift counters + suspension + notifications (2026-10-23)
- [x] Feedback: gate + audit + rating trigger (2026-10-23)
- [x] Orders System v2 (2026-10-23) — DB + admin/merchant/customer flow + auto-deliver + feedback
- [x] CI-07: invariants verifier in CI (ab55bce)

### Data (45 min)

- [ ] EMPTY-01: delete 9 empty tables
- [ ] CONFLICT-01: delete business_commissions

### Docs (10 min)

- [ ] CONSISTENCY-01: SACRED to 4 types
- [ ] NEXT_SESSION.md updated
- [x] BRAIN.md §16 + ERROR_REGISTER §6 synced (b43e770)

### Post-Launch Week 1

- [x] UI-01: business detail tabs + 3 layouts unified (d8af94be)
- [x] UI-02: wizard fullscreen overlay (567496d)
- [ ] CONSISTENCY-02/03: docs sync
- [ ] DESIGN-01: unified design system

### Post-Launch Month 1

- [ ] DB-04/05, AP-05
- [ ] SPRAWL-02: merge moderation
- [ ] GOD-02: split wizard

## 13. God Components Inventory

| File                      | Lines | Limit | Status                |
| ------------------------- | ----- | ----- | --------------------- |
| business-form.tsx         | 19    | 300   | ✅ (split → 14 files) |
| business-form-state.ts    | 257   | 300   | ✅                    |
| business-form-handlers.ts | 219   | 300   | ✅                    |
| new-business-wizard.tsx   | 260   | 300   | YEL                   |
| edit-form.tsx             | 313   | 300   | YEL                   |
| lib/data/merchant.ts      | 288   | n/a   | OK                    |

Rule: component > 300 lines must split before adding features.

## 14. Empty Tables Inventory

| Table                | Decision             |
| -------------------- | -------------------- |
| site_designs         | DELETE               |
| business_commissions | KEEP TEMPORARILY — EMPTY; obsolete RPC disabled; drop only after migration-history reconciliation |
| live_page_sessions   | REVIEW               |
| ads                  | DELETE (superseded)  |
| ad_campaigns         | KEEP                 |
| ad_creatives         | KEEP                 |
| ad_events            | KEEP                 |
| ad_stats_daily       | KEEP                 |
| rate_limits          | DELETE (Upstash)     |

Action: delete 5 tables.

## 15. Before Any Feature Work

Read in order:

1. NEXT_SESSION.md
2. BRAIN.md
3. AI_PLAYBOOK.md
4. ERROR_REGISTER.md (this file)

If any Pre-Launch blocker is open, fix it before adding features.


## E-021: CSS Modules purity

Build break fix. See scripts/check-css-modules-purity.mjs.

| TREND-RESPONSE-RATE-01 | GUARDED IN CODE — SOURCE/UNIT CONTRACT OPEN | `businesses.response_rate` يُستهلك في `trendScore` لكنه لا يملك مسار تحديث في التطبيق؛ عموده في الإنتاج `numeric(5,2)`, default `0`, وجميع 8 سجلات `0.00`. الوحدة غير موثقة؛ القيم غير الصالحة أو الخارجة عن 0..1 كانت قادرة سابقًا على تضخيم الوزن 5%. | في `2b32699` كل إشارات الترند أصبحت bounded `[0,1]`، و`response_rate` خارج النطاق/مفقود يعامل محايدًا `0.5`. أضيفت اختبارات. لا تعتبره مقياس استجابة فعليًا حتى يُعرّف البسط/المقام ونافذة القياس ومسار كتابة موثوق. |


## تحقق ميداني 2026-11-06 — Runner وVercel وقاعدة الإنتاج

### GitHub Actions — CI-09 ما زال مفتوحًا

- الفرع: `main`، وSHA الذي فُحص: `a2be141da751eb767a29e489003a7799dacf685d`.
- Quality Gate run `42109786145` وInvariants run `42109786082` وCodeQL run `42109785793` وContext Map run `42109785777` انتهت بالفشل خلال نحو ثانيتين.
- الوظائف المسجلة لم تعرض خطوات، واسم Runner فارغ. إعادة تشغيل وظيفة Invariants وحدها أنشأت المحاولة الثانية، لكنها انتهت أيضًا بـ`runner_id=0` و`runner_name=""` و`steps=[]`.
- تنزيل سجلات الوظائف أعاد 404؛ لذلك لا يوجد دليل على بدء أي أمر داخل Runner. لا تصنّف TypeScript/Vitest/Playwright/RLS كفاشلة من هذه التشغيلات، ولا تصنّفها ناجحة.
- السبب المثبت: الفشل قبل تخصيص Runner. السبب الإداري الدقيق في GitHub (حدود/توفر/إعدادات Runner) ما زال غير محسوم من بيانات API المتاحة.

### Vercel — فصل فشل البناء عن حد الاستخدام

- آخر Production Deployment ظاهر بحالة `READY` هو `dpl_CCg8BpzH7vTGuFKrqh2wYQDZZmbX` على commit `b9bd8c0f295fcd2fcb3eef77185b03a43587ff69`.
- لم يظهر Deployment للـSHA الأحدث `a2be141`، وحالة Vercel check عليه تشير إلى `build-rate-limit`.
- Deployment أقدم على `489e16b` انتهى بـ`lint_or_type_error` في خطوة البناء. لا تخلط هذا الخطأ البرمجي السابق مع فشل Runner الحالي أو حد الاستخدام الحالي.

### Supabase Production — نتائج قراءة فقط، لا توجد كتابة

- المشروع الوحيد المتصل هو `EAH`، وحالته `ACTIVE_HEALTHY`. لا يوجد مشروع Supabase منفصل للاختبار، وعدد حسابات الأدوار في الإنتاج وقت الفحص: حساب `super_admin` واحد فقط.
- قاعدة الإنتاج بها 8 أنشطة، كلها منشورة، بلا مسودات، وجميعها بلا مالك مرتبط. لا يوجد نشاط مرتبط بحساب بايع/مشتري، ولذلك لا يمكن إجراء دورة ربط مالك حقيقية دون حساب اختبار/بيئة معزولة.
- يوجد مؤشر غير فريد على `owner_profile_id` فقط؛ الفهرس الفريد الجزئي `businesses_one_owner_per_account_idx` غير موجود. الفحص المسبق في Server Action يمنع الحالة العادية، لكنه لا يغلق سباق عمليتي ربط متزامنتين.
- صفوف الوسائط: شعار واحد وغلاف واحد، وTrigger `business_media_sync_business_images` مفعّل. جهات الاتصال المخزنة: رقما `phone` ورقما `whatsapp`. هذه أعداد إجمالية فقط؛ لم تُقرأ قيم الاتصال ولم تُعدّل.
- نشاط واحد بلا مالك يحمل `accepts_orders=true` مخزنًا. مسار العرض الحالي يغلق التوافر فعليًا لأن `getInAppOrderAvailableBusinessIds` يشترط مالكًا مرتبطًا وإعدادات تشغيلية ووجهة واتساب صالحة؛ ترحيل تطبيع القيم القديمة ما زال غير مطبق.

### اختلافات DB/المهاجرات التي تحتاج اختبارًا معزولًا وموافقة قبل الإنتاج

| البند | الحالة الحية | المتوقع في الكود/الترحيل |
|---|---|---|
| `business_insights` | RLS مفعّل بلا أي Policy؛ `authenticated` لديه GRANT للعمليات الأربع لكن RLS يمنع الوصول الفعلي، و`anon` لا يملك SELECT | أربع Policies للمالك/الأدمن في `2026-10-29-prelaunch-access-control.sql` |
| `reveal_contact` | SECURITY DEFINER قابل للتنفيذ من `anon` و`authenticated`؛ الدالة تسجل عداد الكشف وتعيد duplicate/total فقط، ولا تعيد رقم الهاتف | Service-role فقط؛ الاستدعاء العام قد يزوّر/يضخّم عدادات الكشف |
| `request_promo_post` | SECURITY DEFINER متاح لـ`authenticated`؛ التعريف الحي لا يتحقق من ملكية النشاط ولا يقيّد الرابط إلى HTTPS | تعريف محصّن يرفض anonymous، ويتحقق من الملكية والرابط ويقفل صف النشاط |
| `redeem_reward` | SECURITY DEFINER متاح لـ`authenticated`؛ لا يرفض JWT anonymous صراحةً ولا يستخدم `FOR UPDATE` للمخزون/رصيد الحساب | تعريف محصّن يرفض anonymous ويقفل صف المكافأة وصف الحساب قبل التحقق والخصم |
| `admin_set_business_owner` | النسختان `public` و`private` متاحتان لـ`authenticated`؛ النسخة الداخلية تفحص الأدمن، لكنها مسار قديم لا يفرض كامل قيود الربط الجديدة | `2026-11-02-admin-owner-rpc-server-only.sql` يقصر التنفيذ على `service_role` |
| `contact_reveals` | تم استبدال Policy `admin_read_contact_reveals` | الحالة الحية: Policy واحدة `super_admin_read_contact_reveals` على authenticated؛ `anon` بلا SELECT، و2 سجل تدقيق محفوظان بلا تعديل |
| Search path | الدوال `get_trust_tier` و`set_new_until` و`prevent_merchant_toggle_orders_enabled` بلا إعداد صريح حاليًا | ترحيل `2026-11-03-function-search-path-hardening.sql` |
| مالك واحد لكل نشاط | لا يوجد فهرس فريد جزئي على `owner_profile_id` | `2026-11-01-business-owner-single-activity.sql` |

- سجل المهاجرات الحي ينتهي عند `20261029225228`، بينما المهاجرات الموضحة أعلاه أحدث وغير موجودة في سجل التطبيق الحي. طابقت ذلك مع السياسات والصلاحيات والفهارس الفعلية، وليس مع التاريخ وحده.
- Advisor أظهر 6 جداول RLS بلا Policies. خمسة منها بلا GRANT مباشر لـ`anon` أو `authenticated`؛ أما `business_insights` فلديه GRANT للمستخدم المسجل لكن بلا Policy، ما يغلق الوصول افتراضيًا. لا تُنشئ Policies جماعية ولا تمنح صلاحيات لمجرد إسكات التحذير.
- لا تُطبّق أيًا من هذه التغييرات على الإنتاج من هذه الجلسة. المطلوب أولًا بيئة Supabase غير إنتاجية، تشغيل Quality/RLS/pgTAP عليها، مراجعة صلاحيات كل RPC، ثم خطة ترحيل/تراجع وموافقة صريحة.


### تحديث 2026-11-06 — اعتماد القاعدة الحالية كبيئة ما قبل الإطلاق

- أوضح المستخدم أن كل الأنشطة الحالية بيانات تجريبية وأن المنصة لم تُطرح للجمهور، وطلب العمل على القاعدة الأساسية الحالية دون إنشاء فرع/مشروع Supabase تجريبي. لا يُنشأ فرع أو مشروع منفصل.
- تم تطبيق القيد الفريد الجزئي `businesses_one_owner_per_account_idx` على مشروع EAH الحالي، وسُجل باسم `businesses_one_owner_per_account_idx` بالنسخة `20261106035702`.
- قبل التطبيق: 8 أنشطة، 0 مالك مرتبط، 0 مجموعات مكررة. بعد التطبيق: تحقق مباشر من أن الفهرس فريد وصالح وجاهز، ويطبق فقط على القيم غير الفارغة في `owner_profile_id`. لم تُعدّل أي سجلات نشاط أو حساب.
- محاولة تشغيل اختبار pgTAP الموجود أعادت أن الدالة `plan(integer)` غير موجودة؛ لا نسجل pgTAP على أنه ناجح. تحققنا بدلًا من ذلك من خصائص الفهرس مباشرة عبر كتالوج PostgreSQL. اختبارات Vitest الخمسة موجودة لكنها لم تُشغّل بعد.
- بقية فروق الصلاحيات وRLS وRPC لا تُطبق جماعيًا؛ تستمر مراجعتها بندًا بندًا قبل أي تغيير مؤثر. لا تزال دورة الربط التفاعلية غير مثبتة لأن قاعدة EAH لا تحتوي حاليًا على حسابات customer/merchant.


### تحديث 2026-11-06 — تطبيع طلبات الأنشطة بلا مالك

- قبل التطبيق كان هناك نشاط واحد بلا مالك يحمل `businesses.accepts_orders=true` وإعداد واحد مطابق في `merchant_order_settings` يحمل `orders_enabled=true`.
- طُبّقت migration `20261106035929` باسم `disable_ownerless_in_app_orders` على قاعدة EAH الحالية. بعد التطبيق أصبح العدّادان صفرًا.
- فحص ما بعد التطبيق أكد أن إجمالي الأنشطة ما زال 8، والمنشور منها 8، والأنشطة المرتبطة بمالك ما زالت صفرًا. لم تُحذف أنشطة أو حسابات ولم تتغير جهات الاتصال؛ التغيير اقتصر على علمي تفعيل الطلبات للنشاط غير المملوك.
- اختبار pgTAP ما زال مفتوحًا لأن امتداد pgTAP غير مثبت (`plan(integer)` غير موجود). تحققنا من النتائج مباشرة عبر SQL قبل/بعد التطبيق.


### تحديث 2026-11-06 — تطبيق طبقة Pre-launch access control على القاعدة الحالية

- أكد المستخدم أن المنصة لم تُطرح بعد وأن الأنشطة الحالية بيانات تجريبية، وطلب العمل على قاعدة EAH الأساسية دون فرع أو مشروع منفصل.
- أُجريت محاكاة كاملة للترحيل `2026-10-29-prelaunch-access-control.sql` داخل `BEGIN/ROLLBACK` قبل التطبيق؛ نجحت المحاكاة وأظهرت 4 سياسات `business_insights`، ومنع `anon/authenticated` من تنفيذ `reveal_contact` مع إبقائه لـ`service_role`، ووجود owner check في promo وrow locks في reward.
- تم تطبيق الترحيل على قاعدة EAH الحالية بالنسخة `20261106040142`. التحقق الدائم: 4 سياسات owner/admin على `business_insights`; `reveal_contact` متاح لـservice_role فقط؛ `request_promo_post` و`redeem_reward` متاحتان لـauthenticated وservice_role وغير متاحتين لـanon؛ helper functions الخاصة بالأدمن تبقى قابلة للتقييم من anon؛ و16 trigger ما زالت مثبتة.
- تم ضبط `search_path=pg_catalog, public` للدوال `get_trust_tier`, `set_new_until`, `prevent_merchant_toggle_orders_enabled`.
- لا توجد تغييرات على حسابات أو أنشطة أو أرقام اتصال في هذا الترحيل. اختبار pgTAP لم يعمل لأن `plan(integer)` غير موجود؛ التحقق المباشر من catalog/privileges هو الذي تم، ويظل Vitest/CI/E2E مفتوحًا.


### تحديث 2026-11-06 — قفل RPC القديم وتضييق search_path

- تم تطبيق `admin_owner_rpc_server_only` بالنسخة `20261106040435`. بعد الفحص: التنفيذ على الدالتين `public.admin_set_business_owner(uuid, uuid)` و`private.admin_set_business_owner(uuid, uuid)` ممنوع لـanon وauthenticated، ومسموح لـservice_role فقط. واجهة الأدمن الحالية تستخدم Server Action ولا تحتوي على callsite للدالة القديمة.
- تمت محاكاة `function_search_path_hardening` داخل `ROLLBACK` قبل التطبيق. التحقق أثبت أن `get_trust_tier`, `set_new_until`, و`prevent_merchant_toggle_orders_enabled` يمكن تشغيلها بـ`search_path=pg_catalog`؛ دالة Trigger مؤهلة لاستدعاء `public.auth_is_admin()` بشكل كامل، والـTrigger ما زال مثبتًا.
- تم تأكيد تطبيق `function_search_path_hardening` بالنسخة `20261106040503`؛ `search_path=pg_catalog` للدوال الثلاث وTrigger الحارس لا يزال مثبتًا.
- pgTAP ما زال غير قابل للتشغيل بسبب غياب `plan(integer)`؛ يلزم تثبيت/تفعيل pgTAP أو اعتماد مسار اختبار SQL بديل قبل إغلاق الاختبارات الآلية.


### تحديث 2026-11-06 — قصر سجل كشف الاتصال على الأدمن الأعلى

- بحث callsites في المستودع لم يجد أي شاشة أو action تقرأ `contact_reveals` مباشرة؛ التدفق العام يستعمل `/api/track-contact` وRPC منفصل للتسجيل فقط.
- بعد محاكاة الترحيل داخل `ROLLBACK` تم تطبيق `contact_reveals_super_admin_only` بالنسخة `20261106040753`.
- الفحص الحي أكد وجود Policy واحدة `super_admin_read_contact_reveals` لـauthenticated، مع عدم وجود SELECT مباشر لـanon. جدول التدقيق يحتوي سجلين محفوظين ولم تُعدّل أو تُحذف سجلاته.
- قاعدة السياسة تعتمد على `user_roles.role='super_admin'`، وهو دور الأدمن الفعلي في التطبيق الحالي؛ لا تمنح القيمة القديمة `admin` وصولًا إلى سجلات الكشف.


### تحديث 2026-11-06 — تقييد RPCs الداخلية والصيانة والـTriggers

- طُبّق `internal_rpc_grants_hardening` على قاعدة EAH الحالية بالنسخة `20261106041256` بعد مراجعة callsites واعتماد محاكاة داخل `ROLLBACK`.
- الدوال العشر المقيدة: `assign_order_code_v2`, `auto_flag_review`, `auto_referral_code`, `grant_trial_on_owner`, `notify_partner_invitation`, `check_and_award_badges`, `cleanup_old_locations`, `cleanup_rate_limits`, `get_next_order_seq`, `get_setting`.
- الفحص بعد التطبيق أكد لكل واحدة: `anon=false`, `authenticated=false`, `service_role=true`. بقيت الـ5 triggers مثبتة (كل منها trigger واحد). دالة `save_customer_location` ما زالت SECURITY DEFINER ومالكها يملك تنفيذ `cleanup_old_locations` داخليًا.
- لا توجد callsites مباشرة للدوال الداخلية في واجهة المتصفح؛ الدوال المساعدة التي تستدعيها داخل دوال SECURITY DEFINER أو الـTriggers تستمر بالعمل بصلاحيات مالك الدالة. لم تُعدّل بيانات نشاط أو مستخدم.
- بعد الترحيل انخفض تنبيه Supabase `authenticated_security_definer_function_executable` من 78 إلى 68. بقيت الدوال الأخرى قيد مراجعة منفصلة، ولا يجوز سحب صلاحياتها جماعيًا.
- اختبارات pgTAP غير منفذة لغياب `plan(integer)`؛ تم dry-run وفحص catalog/privileges والـtrigger counts مباشرة.


### تحديث 2026-11-06 — إيقاف RPC العمولة القديمة

- مرجع المنتج في `docs/BRAIN.md` ينص على صفر عمولة على البايع. لم يوجد callsite داخل التطبيق لـ`set_business_commission`، بينما بقيت EXECUTE متاحة لـauthenticated.
- تصحيح من فحص المخطط الحي: جدول `business_commissions` موجود فعلًا رغم ما تقوله ملاحظات تاريخية عن إسقاطه؛ يحتوي 0 صفوف، ولم نحذفه.
- طُبّق `disable_commission_rpc` بالنسخة `20261106041647`: anon/authenticated=false، service_role=true. لا تغيير في صفوف/أعمدة الجدول.
- بند العمولة مغلق على مستوى RPC والتطبيق؛ يظل قرار إسقاط الجدول منفصلًا ومؤجلًا حتى مصالحة migrations/schema history.


### تحديث 2026-11-06 — نقاط المشاركة: عدم إجراء backfill قبل توحيد المصدر

- السياسة `REPUTATION_POLICY.md` تصنف `trust_score/trust_tier` كنظام مشاركة تاريخي غير علني، بينما `get_user_points` وواجهة الحساب تقرآن آخر `points_log.balance_after`.
- `profiles.trust_score` له default=50. القاعدة الحالية بها profile واحد فقط ولا توجد صفوف `points_log`؛ لذلك الرصيد الظاهر في المسارات التي تقرأ points_log يبدأ من 0، ولا يصح تحويل trust_score الافتراضي إلى نقاط فعلية تلقائيًا.
- `admin_adjust_points` يقرأ trust_score ثم يكتب `points_log`; و`claim_referral`, `award_trust_points`, `record_daily_visit` تكتب trust_score دون كتابة points_log. يلزم قرار مصدر موحد/ترحيل مرحلي واختبارات قبل التعديل.
- لم نغيّر أي رصيد أو ملف مستخدم أو سجل نقاط. البند DB-16 بقي مفتوحًا عن قصد.


### تحديث 2026-11-06 — إغلاق استعلامات الملكية/الشراكة عبر RPC

- دالة `is_business_owner(business_id,user_id)` كانت قابلة للتنفيذ من authenticated وتقبل أي `user_id`، ما يتيح اختبار علاقة ملكية UUIDs أخرى. أصبحت ترجع false للمستخدم العادي عند طلب UUID غير `auth.uid()`، مع السماح للأدمن الأعلى/الخادم الموثوق بالفحص الإداري.
- `invite_partner` كانت تحتاج فحصًا داخليًا لكون المستهدف مالكًا بالفعل؛ عُدلت لتنفذ ذلك الاستعلام داخل SECURITY DEFINER نفسه بدل استعمال helper عام كـoracle.
- `is_active_partner` لا توجد لها سياسات RLS أو callsites متصفح؛ سُحبت EXECUTE من PUBLIC/anon/authenticated وأبقيت لـservice_role ولـfunction owner حتى يظل استخدامها المتداخل داخل `invite_partner` سليمًا.
- طُبّق `owner_helper_identity_guard` بالنسخة `20261106042050`. Dry-run rollback أكد: non-admin lookup لشخص آخر=false، admin self lookup=true، function owner يحتفظ بصلاحية is_active_partner؛ post-apply أكد ACLs ووجود guard في المصدر.


### تحديث 2026-11-06 — RPCs التفاعل القديمة والجلسات المجهولة

- مراجعة تعريفات/callsites كشفت `submit_pending_change` بلا فحص صلاحية/ملكية على الكيان، و`redeem_coupon` بلا تحقق من صلاحية الكوبون أو ملكية الطلب، و`log_unique_visit` تمنح نقاطًا بمجرد RPC دون إثبات حدث الكشف/الطلب. لم تظهر لهذه الدوال callsites في التطبيق.
- سُحبت EXECUTE من PUBLIC/anon/authenticated عن `submit_pending_change`, `redeem_coupon`, `log_unique_visit`, `record_daily_visit`, `admin_adjust_points`، وأُبقيت لـservice_role فقط. `admin_adjust_points` مقفولة أيضًا لحين توحيد trust_score وpoints_log.
- أضيف رفض `auth.jwt()->>'is_anonymous'` إلى `award_daily_login`, `claim_referral`, `start_chat`; وأصبح `start_chat` لا يقبل إلا نشاطًا منشورًا.
- طُبّق `registered_interaction_rpc_hardening` بالنسخة `20261106042324`. اختبار rollback أكد رسائل `registered_account_required` للدوال الثلاث، وفحص ACL بعد التطبيق أكد أن الخمس دوال server-only. counts بعد الاختبار بقيت: chats=0, referrals=0, points_log=0.
- لم نغير أي نشاط أو حساب أو نقاط فعلية. ميزات coupon redemption / pending change / unique-visit awards تبقى server-only إلى أن تُبنى لها مسارات متحقق منها.


### تحديث 2026-11-06 — حدود البحث وفهارس المفاتيح الأجنبية

- `public.search_businesses` أصبحت تقص نص البحث إلى 120 حرفًا، وتفرض limit من 1 إلى 100 وoffset من 0 إلى 5000، مع المحافظة على `is_published=true` ومجموعة الحقول العامة فقط. طُبّق الترحيل `public_search_resource_guard` بالنسخة `20261106042538`.
- إضافة 14 فهرسًا لأعمدة FK بعد مقارنة كل قيد بالفهرس الموجود. طُبّق `foreign_key_indexes_and_trust_badges_dedupe` بالنسخة `20261106042744`؛ التحقق الحي: 14 فهرس valid/ready و0 من مفاتيح القائمة بلا تغطية.
- تم إسقاط الفهرس الزائد `trust_badges_entity_idx` بعد إثبات التطابق الكامل مع `idx_trust_badges_entity` وعدم وجود constraint يعتمد عليه؛ الفهرس الأساسي بقي موجودًا. لم تتغير أية سجلات.
- Supabase Advisor بعد التطبيق: `unindexed_foreign_keys=0`, `duplicate_index=0`. ارتفع عداد unused indexes إلى 88 لأن الفهارس الجديدة لم تُستخدم بعد في workload ما قبل الإطلاق؛ لا يُستنتج أنها غير لازمة من هذا العداد وحده.


### تحديث 2026-11-06 — تحسين RLS والتحقق من منع التفاعل المجهول

- migration `rls_auth_initplan_optimization` طُبّقت بالنسخة `20261106043104`، ولفّت استدعاءات `auth.uid()/auth.jwt()/auth.role()` المباشرة في 78 policy إلى scalar subqueries دون تغيير شروط USING/WITH CHECK أو أسماء/أدوار السياسات.
- تحقق post-apply: 232 سياسة public بقيت موجودة؛ صفر policy تحتوي استدعاءات auth مباشرة بعد إزالة wrappers من الفحص. Supabase Advisor `auth_rls_initplan` اختفى من قائمة التحذيرات.
- فحص الـ60 سياسة `registered_account_only_*`: كلها `RESTRICTIVE` وليست permissive. 57 منها تعمل كقيد على سياسات أساسية permissive، وثلاث عمليات (حذف coupons وحذف/تحديث promo_posts) لا تملك permissive allow policy منفصلة، فتظل غير متاحة عبر RLS؛ لا يوجد مسار OR يتجاوز شرط التسجيل.
- اختبار transactional فعلي: anonymous JWT مع role=authenticated فشل في إدخال business_comment، وفشل في comment_like على تعليق مؤقت؛ registered super_admin استطاع إدخال تعليق تجريبي. كل الحالات داخل ROLLBACK، وفحص لاحق أكد `temporary_comments=0`, `temporary_comment_likes=0`.
- الأنشطة بقيت 8/8 منشورة. لم تتغير أي بيانات دائمة للمستخدمين أو التعليقات أو التفاعلات.

## 2026-11-06 — خطأ استبدال المسميات (Plural Mismatch)
- **المشكلة:** استخدام أداة `sed` لاستبدال كلمة "مشتري" بـ "عميل" و "بايع" بـ "تاجر"، أدى إلى تدمير صيغ الجمع. (مشترين -> عميلن، البياعين -> التاجرين).
- **الإجراء:** تم استخدام `sed` مرة أخرى لتصحيح الجموع (عملاء، التجار) في كل الملفات.
- **الدرس المستفاد:** اللغة العربية لا تصلح للاستبدال النصي العشوائي (`sed`) بسبب قواعد الجمع والاشتقاق. أي تغيير في النصوص العربية يجب أن يتم بمراجعة يدوية أو استخدام ملفات ترجمة (i18n dictionaries) وليس بأوامر نصية عمياء.

## 2026-11-06 — مسح ملفات المكونات الأساسية بالخطأ (Python Script & rm -rf)
- **المشكلة:** استخدام سكريبت Python لتعديل ملفات React أدى إلى مسح الـ return، واستخدام `rm -rf` مسح مكونات أساسية (`stat-card`, `panel`) كانت موجودة من الأصل.
- **الإجراء:** تم استرجاع الملفات من commit سليم `870e0de` وتطبيق التصميم عبر CSS فقط.
- **الدرس المستفاد (قاعدة إجبارية):** يُمنع منعًا باتًا استخدام سكريبتات التعديل النصي (Python/Sed) على ملفات React/JSX. أي تعديل في الواجهة يتم بكتابة الكود يدويًا أو باستخدام `str_replace` دقيق. كما يُمنع استخدام `rm -rf` على مجلدات الكود.

## 2026-11-06 — فشل ربط مكون Cockpit بسبب sed
- **المشكلة:** استخدام sed لإدخال مكون React (`<StandingCockpit>`) فشل لأن sed لا يدعم النصوص متعددة الأسطر أو الرموز الخاصة (`<`, `>`).
- **الإجراء:** تم إصلاح الصفحة يدويًا (باستخدام cat) وربط المكون بشكل صحيح.
- **الدرس المستفاد (قاعدة إجبارية):** يُمنع منعًا باتًا استخدام `sed` لتعديل ملفات `.tsx` أو `.jsx`. التعديل الوحيد المسموح به هو عبر `cat > file.tsx << 'EOF'` (كتابة الملف بالكامل) أو `python` لعمل `str_replace` بسيط جداً.

## 2026-11-08 — notify_merchant_on_review: أعمدة غير موجودة (type, link)
- **المشكلة:** Trigger `trg_notify_merchant_on_review` كان بيحاول يحط في أعمدة `type` و`link`، لكن جدول `notifications` بيستخدم `notification_type` و`deep_link`. أي INSERT في `business_reviews` لنشاط عنده owner كان بيفشل تمامًا، والنظام كان بيرجع error للمستخدم.
- **التأثير:** منع التقييمات لأي نشاط مربوط بتاجر. لو حصل في الإنتاج، أي عميل كان هيشوف خطأ.
- **الإصلاح:** Migration `2026-11-08-fix-notify-merchant-on-review.sql` (CREATE OR REPLACE FUNCTION).
- **الدرس (قاعدة إجبارية):** أي trigger بيكتب في جدول لازم يتحقق من أعمدة الجدول الحقيقية. قبل أي migration بيضيف/يعدل trigger:
  1. Run `\d public.<table>` أو استعلام `information_schema.columns`.
  2. تأكد إن كل عمود في INSERT موجود.
  3. جرّب في `BEGIN; ... ROLLBACK;` أولاً.

## 2026-11-09 — phone/whatsapp كانوا ممكن يتخزنوا بـ is_public = true
- **المشكلة:** جدول `business_contact_methods` كان يسمح بـ `method_type = 'phone' OR 'whatsapp'` مع `is_public = true`.
- **التأثير:** 4 أرقام test على QA business ظهرت كـ LEAK في verify-launch.sql.
- **الإصلاح:** Migration `2026-11-09-enforce-contact-privacy.sql` (CHECK + trigger).
- **الدرس:** أي حقل حساس (phone, whatsapp, email) لازم يكون عليه CHECK constraint، مش بس فلترة في الكود.

## 2026-11-09 — استخدام reviewed_at بدل moderated_at
- **المشكلة:** `approve-customer1-reviews.sql` استخدم عمود `reviewed_at` اللي مش موجود في `business_reviews`. العمود الفعلي هو `moderated_at` + `moderated_by`.
- **السبب:** migration `2026-10-06-review-moderation-fields.sql` أضاف `moderated_at`، لكن `reviewed_at` من migration قديمة (2026-09-30) اتمسح أو مش موجود في الجدول الحالي.
- **الدرس:** أي seed يكتب في جدول لازم يشوف `information_schema.columns` أولاً، مش يفترض أسماء أعمدة.


| LIVE-QA-DATA-BOUNDARY-01 | APP PREVIEW FILTERS IN MAIN — DB/RPC HARDENING NOT VERIFIED | فحص القراءة فقط في 2026-12-02 أثبت وجود 50 نشاطًا منشورًا تحمل `qa-test-*` و10 عروض منشورة مرتبطة بها على مشروع Supabase الإنتاجي الوحيد. كما توجد بادئة مرئية تاريخية `demo-*`. | استُكملت حواجز التطبيق لبادئات `demo-*` و`qa-test-*` و`eah-qa-test-*` عبر الاكتشاف والتفاصيل والعروض وSitemap والإحصائيات وAI والتواصل والطلبات والتفاعلات والأوفلاين. أصبحت سجلات demo القديمة قابلة للمعاينة للقراءة فقط على مضيف Netlify الخاص بعد بوابة الخادم؛ لا تُعرض للعامة ولا تُفعّل قنواتها. أُضيف استبعاد `demo-*` إلى مقارنة النوع في رؤى البايع. **هذا لا يعالج حد قاعدة البيانات:** migrations 2026-12 الخاصة بحدود RLS/RPC ما زالت في Git فقط، ولا توجد نتيجة pgTAP/RLS على QA مستقلة. سجل التدقيق السابق لـ`search_businesses` لا يزال مانع إغلاق؛ لا تحذف أو تعدّل بيانات EAH ولا تطبق Migration على القاعدة الحية.|
| LIVE-DEFINER-EXECUTE-01 | PARTIALLY MITIGATED IN CODE — DATABASE PERMISSIONS UNCHANGED | فحص الإنتاج للقراءة فقط أظهر أن `expire_standings()` و`check_trigger_status(text,text)` وبعض trigger functions كانت تملك EXECUTE أوسع من المطلوب. وأظهر أيضًا أن `can_interact(uuid)` SECURITY DEFINER تقبل أي UUID وتكشف standing/reason/expiry لأي حساب، مع صلاحية EXECUTE موروثة لـPUBLIC/anon/authenticated. | Migration `2026-11-20-can-interact-scope-authenticated-user.sql` موجودة في سلسلة CI وتقصر الفحص على الحساب المستدعي أو service_role، لكنها لم تُطبق على EAH؛ لذلك يبقى تسريب standing قائمًا على القاعدة الحالية. Migration `2026-12-02-public-search-definer-hardening.sql` تقيد expire_standings إلى service_role، وتضيق check_trigger_status، وتثبت المسارات وتزيل EXECUTE المباشر من trigger functions، وتعيد تعريف admin_manage_standing، وتضيف حد النشاط العام لدوال start_chat وrequest_promo_post وreply_to_review وعدادات المتابعة وفحص الميزات. جميع هذه التغييرات في Git فقط وغير runtime-verified. |

| LIVE-CAN-INTERACT-PRIVATE-DATA-01 | OPEN — PRODUCTION RPC STILL EXPOSES OTHER ACCOUNTS | فحص مباشر للقراءة فقط على مشروع EAH بتاريخ 2026-12-02 أكد أن `public.can_interact(uuid)` SECURITY DEFINER وتسمح لـPUBLIC/anon/authenticated بالتنفيذ على UUID اعتباطي، ثم تُرجع حالة الالتزام وسببها وتاريخ الانتهاء من `profiles`. هذا يكشف بيانات خاصة للحسابات المقيدة عند معرفة/تخمين UUID. | Migration `2026-11-20-can-interact-scope-authenticated-user.sql` موجودة في سلسلة CI: تمنع anon، وتقصر authenticated على `auth.uid()`، وتسمح لـservice_role فقط بالفحص عبر مسار خادم مصرح به. اختبار `can-interact-scope.test.sql` موجود. لم تُطبق migration على EAH ولم يُنفذ pgTAP؛ يجب اعتبار المشكلة قائمة حتى تطبيق مُصرّح به واختبار الصلاحيات بعده. |
| LIVE-USER-BADGES-RPC-01 | P1 — OPEN — HARDENING IN GIT, NOT APPLIED | قراءة Supabase الحية بتاريخ 2026-12-05 أثبتت أن `public.get_user_badges(uuid)` هي `SECURITY DEFINER` وقابلة للتنفيذ من `anon` و`authenticated`، وتعيد شارات أي مستخدم بحسب UUID مع وقت اكتسابها. ذلك يتجاوز حارس `getBadgeCatalogWithStatus` الذي يقصر قراءة شارات المشتري على صاحب الحساب أو الأدمن؛ ولم يظهر callsite للـRPC داخل التطبيق. | أُضيف إلى `2026-12-02-public-search-definer-hardening.sql` تثبيت `search_path` وسحب EXECUTE من `PUBLIC/anon/authenticated/service_role`، وأضيف assertion pgTAP إلى `public-qa-fixture-boundary.test.sql` للتحقق من عدم قابلية التنفيذ. لم تُطبق migration ولم يُشغّل الاختبار على قاعدة معزولة؛ تبقى النتيجة مفتوحة حتى إثبات ACL بعد التطبيق المصرح به. |

| LIVE-STANDING-ADMIN-GUARD-01 | APP GUARD ADDED; DATABASE MIGRATION UNAPPLIED | Server Action إدارة الالتزام كان يستدعي RPC بدون `requireAdmin()`، كما كان يعتمد على شاشة الإدارة لمنع استهداف الذات أو حساب أدمن آخر. | `manageStandingAction` على main يستخدم الآن `requireAdmin()` وZod، ويتحقق من الهدف والدور، ويمنع الذات والأدمن، ويفحص `rpcResult.ok` قبل إرجاع النجاح. Migration 2026-12 تعيد تعريف `admin_manage_standing()` لتطبق الحماية نفسها داخل DB حتى عند استدعاء RPC مباشرة. لم تُطبق migration ولم يُختبر تنفيذها في PostgreSQL بعد. |

| LIVE-INTERACTION-STANDING-01 | APP GUARDS ADDED — RLS/DB TEST PENDING | بعض التفاعلات (إعجاب/متابعة/تفاعلات أوفلاين) لم تكن تستدعي فحص حالة الالتزام مثل إنشاء التعليق والتقييم والرد. | أضيف checkCanInteract قبل إضافة التفاعل في Server Actions وoffline flush؛ يسمح بإزالة التفاعل القديم للحساب المقيد، ويفشل مغلقًا عند تعذر التحقق. لم تُختبر هذه المسارات بصريًا أو E2E على QA معزولة. |

| LIVE-PUBLIC-RPC-QA-PARENT-01 | HARDENING COMMITTED — NOT APPLIED | مراجعة دوال SECURITY DEFINER في قاعدة EAH أظهرت أن `start_chat(uuid,text)` كان يشترط `is_published=true` فقط، وأن `request_promo_post(uuid,text,text)` و`reply_to_review(uuid,text)` لا تفرضان حد النشاط المنشور غير QA بالكامل. كما أن `get_business_follower_count`, `get_follower_counts`, `has_feature` كانت تقبل معرّف نشاط دون التحقق من كونه عامًا. | Migration 2026-12 تعيد تعريف هذه الدوال لتشترط `is_published` وتستبعد `qa-test-*` و`eah-qa-test-*`، وتحافظ على شروط المستخدم المسجل/المالك/التقييم المعتمد. تُسحب EXECUTE من PUBLIC وanon للدوال الذاتية الثلاث وتُمنح لـauthenticated فقط. اختبارات pgTAP تتحقق من الفلاتر وsearch_path وACLs؛ العدد الإجمالي 85 assertion. أُضيفت migration `2026-11-06-registered-interaction-rpc-hardening.sql` إلى سلسلة CI كمتطلب مسبق. لم تُطبق migration أو تُشغّل اختبارات SQL؛ لا توجد قاعدة QA. |


| HOME-HERO-CATEGORIES-JOURNEYS-2026-12-04 | FIXED IN MAIN — AUTOMATED/VISUAL VERIFICATION PENDING | الهيرو كان مزدحمًا ببطاقات خطوات أسفل البحث، وشارة المنطقة أسفل الهوك، والتصنيفات شبكة بعناوين وروابط زائدة. كما كانت بطاقات «إنت مين في EAH؟» تعرض مسارًا أفقيًا يترك بطاقة واحدة ظاهرة على الهاتف، وكان Marquee مخفيًا حتى وجود 8 أنشطة. | عولجت واجهة الهيرو والتصنيفات في `31097a51767d2434e2f04857da13d47d06b985c1`، وعولجت بطاقات الرحلات والـMarquee ومساحات الإعلانات في `08556be8b37a1900d658a9e3e02a828fb19636a2`. لم يتم التحقق من لقطات 320/390/1280 أو CI على هذين الـSHA بعد. لا تُعدّل بيانات Supabase؛ سجلات QA تبقى محفوظة ويجب أن تظل مستبعدة من القراءة العامة. |


| QA-FIXTURE-LIFECYCLE-01 | IN PROGRESS — BASE PACK ONLY; LIVE QA BLOCKED — INFRA | كانت أداة الحسابات التجريبية القديمة تكتب بيانات دون ربط كل صف بدفعة قابلة للتنظيف، ولم توجد آلية موحدة للمعاينة والحذف وإثبات ما تم حذفه. | أضيف Registry وسجل عناصر، وحارس يرفض مشروع EAH الإنتاجي، وSeeder أولي يسجل الحسابات والأنشطة والإعدادات، وCleanup يعاين افتراضيًا ويحذف العناصر المسجلة بترتيب عكسي مع حفظ أثر التنظيف. اختبارات السياسة المحلية مضافة إلى Quality Gate. لم تُشغّل أي كتابة أو حذف؛ لا توجد قاعدة QA مستقلة معتمدة. الحزمة الحالية لا تغطي كل ميزات المنصة بعد؛ المرجع docs/qa/FIXTURE_COVERAGE.md. لا تستخدم الأداة على سجلات qa-test-* التاريخية في الإنتاج. |

| QA-FIXTURE-OWNERSHIP-BRANCH-PACK-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | كانت الحزمة الأولى لا تحتوي إلا على بايع واحد ونشاطه، فلا تسمح باختبار بايع غير مالك أو نشاط أدمن منشور بلا مالك أو تنوع حالات الفروع والطلبات. | أضيفت حزمة بأربع هويات من ثلاثة أدوار، أربعة أنشطة، فرع أساسي لكل نشاط وفرع ثانٍ نشط وآخر غير نشط، وإعدادات طلبات مفعلة ومعطلة. كل السجلات تسجل في Registry قبل استكمال التسلسل، ويُحسب عدادها من الواقع. رقم WhatsApp التجريبي من نطاق 202-555-01xx الخيالي ولا يُرسل إليه شيء آليًا. لم تُشغّل البيانات لغياب قاعدة QA معتمدة. |

| QA-FIXTURE-CONTENT-THREAD-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | حزمة الاختبار السابقة لم تملأ حالات العروض ولا النقاش والتعليقات؛ وكان من غير الممكن تجهيز صفحة النشاط بحالات عرض/محتوى متنوعة ضمن دفعة واحدة قابلة للتنظيف. | أضيفت عروض سارية ومسودة ومنتهية، وتعليق رئيسي ورد من البايع، ومتتبعا نقاش وإعجاب من حساب آخر. كل سجل يسجل في Registry ويرتبط بترتيب حذف عكسي. لم تُنشأ البيانات بعد لغياب QA مستقلة. إنشاء العرض من UI واستحقاق offers_gallery والإشعارات والكتابة عبر RLS تبقى تجارب منفصلة؛ لا اشتراك مدفوع مزيف ولا تقييم دون طلب delivered. |

| QA-FIXTURE-LOCAL-MEDIA-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | حزمة QA لم توفر بيانات بصرية محلية للشعار والغلاف والمعرض والقائمة، وكان إنشاء روابط خارجية سيجعل المراجعة تعتمد على مزود صور. | أضيفت سجلات business_media لمسارات SVG محلية موجودة في web/public/qa، تشمل logo/cover/gallery/menu لنشاط البايع وشعارًا للنشاط الثاني. الأصول ثابتة في Git ولا تُحذف مع batch؛ التنظيف يزيل روابط DB فقط. لم يُشغل seed ولم تُختبر وسائط قاعدة البيانات لغياب QA مستقلة. |

| QA-FIXTURE-PUBLIC-CONTACTS-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | بيانات الاختبار لم تكن تحتوي قنوات التواصل العامة التي تظهر بجوار تفاصيل النشاط، ما يترك حالات أيقونات وروابط التواصل غير ممثلة. | أضيفت website/facebook/instagram بقيم اختبارية على example.invalid ومفتاح صف لكل سجل في Registry. لم تُستخدم حسابات أو روابط حقيقية، ولم تُدرج أرقام هاتف/واتساب عامة. يتبقى اختبار reveal_contact للرقم الخاص عبر جلسة QA مسجلة. |

| QA-FIXTURE-ORDER-TRIGGER-SIDEEFFECTS-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | إدراج order_requests ينشئ customer_order_stats آليًا، كما يحتاج مسار الطلب سجل order_reactions؛ عدم تسجيل هذين الصفين كان سيترك بقايا بعد حذف طلب التجربة. | أضيف طلب واحد sent من المشتري إلى نشاط البايع المالك، وسجل created في order_reactions، وسجل customer_order_stats الذي ينشئه trigger. كل صف يُسجل في Registry بمفتاح محدد؛ الحذف العكسي يزيل التفاعل والإحصاء ثم الطلب. لا توجد حالة delivered أو تقييم أو إرسال خارجي. لم تُشغّل البيانات لغياب QA مستقلة. |

| QA-FIXTURE-IN-APP-NOTIFICATIONS-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | بيانات QA لم تمثل مركز الإشعارات أو حالة القراءة للأدوار الثلاثة؛ وكان استخدام helper الإشعارات سيحاول Push خارجيًا بحسب الاشتراكات. | أضيفت أربعة صفوف notifications للأدمن والمشتري والبايع، بحالات read_at فارغة/محددة. تُكتب مباشرة في DB ولا تستدعي Push أو بريدًا أو أي قناة خارجية، وكل صف مسجل في Registry. لم تُشغّل لغياب QA مستقلة. |

| QA-FIXTURE-HOME-ANNOUNCEMENTS-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | مراجعة البانر العام/حالات النشر لم تكن ممثلة في دفعات QA السابقة. | أضيفت ثلاثة سجلات announcements (نشط/غير نشط/مجدول) بروابط داخلية، مع created_by للأدمن التجريبي وتسجيل id في Registry. لا إعلانات مدفوعة أو دفع أو إرسال خارجي. لم تُشغّل لغياب QA معزولة. |

| QA-FIXTURE-FAVORITES-FOLLOWS-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | دفعة QA لم تكن تمثل صفحات المفضلة والمتابعة رغم وجود إجراءات التفاعل والحسابات. | أضيفت ثلاثة business_activities (favorite/follow) موزعة على المشتري وبايع آخر، وسجل لكل صف في Registry. Trigger يعيد حساب impact_score/impact_level للحساب التجريبي عند الإضافة والحذف؛ لا تُمنح نقاط/شارات من Seeder. أضيف إشعار follow_new داخلي بلا Push. لم يُشغّل على QA بعد. |

| QA-FIXTURE-OPTIONAL-TRIAL-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | لم تكن حزمة QA تمثل دورة التجربة المجانية، لكن إنشاء اشتراك أو باقة مدفوعة وهمية يخالف قواعد الباقات والـRPC الآمن. | أضيفت تجربة اختيارية 30 يومًا عبر start_business_trial فقط عند وجود featured_monthly نشطة مدفوعة وتحتوي offers_gallery. يسجل Seeder subscription وaudit_logs الناتجين في Registry، ويتخطى الحالة بأمان عند غياب الخطة/RPC. لا دفع أو باقة جديدة؛ لم يُشغّل على QA لغياب البيئة. |
| QA-FIXTURE-NOTIFICATION-COUNT-01 | FIXED IN CODE — CI VERIFY PENDING | أضيف إشعار follow_new إلى الخطة لكن اختبار notifications كان لا يزال يتوقع أربعة صفوف فقط. | تم تحديث اختبار الخطة ليتحقق من الإشعار الخامس للمتابعة ويطابق ترتيب/هوية/نوع الإشعارات الخمسة. |

| QA-FIXTURE-LOCATION-PRIVATE-CONTACT-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | لم تكن دفعة البيانات تشمل موقعًا على الخريطة أو قناة هاتف/واتساب خاصة، فلم تكن تغطي nearby وكشف التواصل مع حظر البيانات العامة. | أضيفت business_locations بنقطة مركزية عامة لا تمثل نشاطًا حقيقيًا، وقنوات phone/whatsapp الخاصة is_public=false، ورقم فرع خيالي لكشف التواصل عبر endpoint المصادق عليه. جميع السجلات DB مسجلة في Registry، وأرقام الاختبار 202-555-01xx. لا توجد بيانات حية ولم يُختبر reveal_contact على QA بعد. |

| QA-FIXTURE-BASE-AND-TRIAL-SUBSCRIPTIONS-01 | CODE ADDED — CI VERIFY PENDING; LIVE QA BLOCKED — INFRA | لم تكن بيانات QA تمثل الباقة الأساسية المجانية ولا الانتقال إلى التجربة، مما يترك لوحات اشتراك البايع فارغة. | أضيف basic مجاني نشط لكل من نشاطي البايعين بشرط وجود plan نشطة بسعر صفر ومدة صالحة. ثم يحاول RPC الحالي نقل مالك النشاط الأول من basic إلى featured_monthly trial لمدة 30 يومًا مع audit. إذا غابت الشروط يتم التخطي مع سبب؛ لا اشتراكات مدفوعة مزيفة ولا مدفوعات. لم يُشغّل على QA حتى الآن. |


---

## تحديث 2026-12-05 — تسجيل خطأ صفحة النشاط وهوية حسابات QA

| المعرّف | الحالة | الأثر / الدليل | الإجراء / ما تبقى |
|---|---|---|---|
| BUSINESS-DETAIL-ERROR-TRACE | **UNIT TEST + QUALITY GATE PASS — LIVE LOG PENDING** | Error Boundary لتفاصيل النشاط لم يكن يرسل الخطأ إلى سجل الأخطاء؛ الصورة أظهرت digest `2582365380`. أضيف `reportError` مع الرسالة والـstack والـdigest بمستوى high، واختبار يغطي الرسالة والـdigest وfallback وإعادة المحاولة. | انتظر نتيجة Quality Gate/Vitest على SHA الكود، ثم أعد إظهار الحالة على QA وافحص السجل للعثور على السبب الأصلي. تسجيل الخطأ لا يعني أن مشكلة التحميل نفسها أُصلحت. |
| QA-FIXTURE-LOGIN-IDENTITY | **UNIT TEST + QUALITY GATE PASS — LIVE LOGIN PENDING** | Seeder كان ينشئ حسابات ببريد `example.com` عشوائي، بينما صفحة EAH تدخل برقم الهاتف وتحوله إلى `+20...@auth.eah.invalid`؛ لذلك حسابات QA لا تصلح للدخول من الواجهة. | تم توحيد هوية Seeder مع صيغة الدخول، واختيار رقم محلي عشوائي وفحصه عبر `is_phone_registered` service-role، وحفظ الهاتف وكلمة السر داخل ملف batch محلي `0600`. أكمل Quality Gate ثم تحقق من تسجيل الدخول على قاعدة QA منفصلة. |
| QA-ROLE-E2E-COVERAGE | **TESTS ADDED — NOT EXECUTED** | أضيف قارئ آمن لملف batch في Playwright، وتسجيل دخول آلي للأدمن والمشتري والبايعين، واختبار حدود الوصول وملكية نشاط كل بايع، وربط اختبار البحث بالـfixtures. | التشغيل ينتظر وجود QA منفصلة وbatch مولدة. لا تشغّل Playwright أو Seeder على مشروع الإنتاج. |
| HOME-SECTION-DUPLICATION | **REGRESSION GUARD ADDED — VISUAL VERIFICATION OPEN** | لقطة الهاتف الطويلة أظهرت تكرار أقسام وشارات أخطاء، لكن كود الهوم يستدعي الأقسام مرة واحدة؛ تداخل/تركيب لقطة طويلة يظل احتمالًا ولا يوجد دليل كافٍ على تكرار داخل DOM. | أضيف Playwright guard لعدم تكرار ستة عناوين أقسام ولوجود Footer واحد، بعد انتظار القسم المتدفق. أعد الالتقاط بلقطات Browser عادية عند 320/390/تابلت/ديسكتوب قبل أي تعديل تصميمي. |
| QA-DATABASE-NOT-AVAILABLE | **STILL BLOCKED — INFRA** | لا يوجد Project Supabase QA منفصل معتمد. في Quality Gate على SHA `cb0e8d37af28fe1d79ec0a66b51415970881be56`، وظيفة الحارس نجحت، بينما Setup Supabase CLI وpgTAP وmigrations وRLS regression وRLS Audit كلها `skipped`. | اعتماد QA Project Ref ومفتاح خدمة مستقلين، ثم تشغيل migrations/pgTAP/RLS على تلك القاعدة فقط، وتسجيل النتائج. لا تعتبر job success نجاحًا لقاعدة البيانات. |
| QA-LIVE-SEED-AND-CLEANUP | **BLOCKED — NO ISOLATED PROJECT** | Fixtures تتضمن الآن حسابات/أنشطة/فروع/طلبات/عروض/تعليقات/إشعارات/إعلانات/تفاعلات واشتراكات اختيارية، لكن لم تُنشأ حيًا ولم يُختبر الحذف الجماعي على قاعدة QA. | بعد اعتماد QA فقط: dry-run للبذر والتنظيف، إنشاء batch، تحقق من Registry بعد كل كتابة، تشغيل الرحلات، ثم معاينة وحذف batch كامل وإثبات صفوف Auth والجداول وStorage. |

**حالة الالتزام عند آخر توثيق:** كود رحلات QA الأخير `cb0e8d37af28fe1d79ec0a66b51415970881be56` اجتاز Quality Gate بالكامل [47545156571](https://github.com/NExB7R/EAH/actions/runs/47545156571): TypeScript وESLint وPrettier (الملفات المتغيرة وbaseline) وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit للإنتاج وKnip وjscpd. نجحت أيضًا CodeQL [47545156493](https://github.com/NExB7R/EAH/actions/runs/47545156493) وInvariants [47545156542](https://github.com/NExB7R/EAH/actions/runs/47545156542) وContext Map [47545156512](https://github.com/NExB7R/EAH/actions/runs/47545156512). RLS/pgTAP/migrations/RLS Audit ما زالت `skipped` لغياب QA DB مستقلة. أحدث commit بعده توثيقي فقط. لم يحدث Seed/Cleanup أو Deploy أو تعديل قاعدة إنتاج.


**تأكيد CI:** Quality Gate على SHA `cb0e8d37af28fe1d79ec0a66b51415970881be56` نجحت بالكامل، بما فيها Vitest واختبارات أمان الـfixtures والبناء. هذا يثبت جودة الكود فقط؛ لا يثبت تنفيذ رحلات Playwright أو اختبار Supabase/RLS على QA.


---

## 2026-12-05 — ADMIN OPERATIONS CONTROL CENTER

| المعرّف | الحالة | الأثر / التوضيح | الإجراء والحواجز |
|---|---|---|---|
| ADMIN-OPS-ASSISTANT-2026-12-05 | **IMPLEMENTED — QUALITY GATE + CODEQL PASS; DEPLOYMENT BLOCKED** | أصبح للأدمن مساعد تشخيص داخل `/admin` وتحليل للحوادث المحددة من سجل الصحة. | المساعد قراءة فقط؛ لا أدوات تنفيذ أو SQL أو حذف أو نشر. الحادثة تُقرأ بعد `requireAdmin` وبحقول محدودة، مع حجب شائع للبريد والهاتف والرموز السرية والروابط وعناوين الشبكة قبل إرسال الرسالة. لا يُرسل user_id أو stack أو metadata. لا يُعد الحجب ضمانًا مطلقًا لاكتشاف كل الأسرار غير النمطية. |
| ADMIN-ALERTS-AND-REPAIRS-2026-12-05 | **IMPLEMENTED — UNIT TESTS + QUALITY GATE PASS** | الأخطاء الموثوقة عالية/حرجة تُنبه الأدمن داخل التطبيق، وإصلاحات الصحة القديمة أصبحت تتطلب تأكيدًا. | تنبيهات generic مع dedupe؛ بلاغات العميل لا يمكنها رفع severity فوق medium. API الإصلاحات محمية بأدمن وCSRF وحدود ومدد محاولات fail-closed. لا توجد إصلاحات AI تلقائية. |
| ADMIN-HEALTH-CRON-2026-12-05 | **CODE + QUALITY GATE PASS — NOT DEPLOYED** | أضيف فحص صحة يومي `/api/cron/admin-health` وإشعارات داخلية للحالات غير السليمة، مع منع التكرار لمدة 24 ساعة. | يعتمد على `verifyCron` و`CRON_SECRET` ويقرأ فقط؛ لا يعدل بيانات ولا يرسل Push. لا يصبح نشطًا قبل نشر Vercel ناجح والتأكد من وجود السر دون قراءة قيمته. |
| ADMIN-LAUNCH-CHECKS-TRUTHFUL-2026-12-05 | **IMPLEMENTED — TESTS + QUALITY GATE PASS** | أزيلت توقعات demo/test الثابتة ومنع اعتبار استعلامات service_role دليلًا على RLS. | فحوص الرصد التي لا يمكن إثباتها داخل التطبيق تظهر كـغير متحقق. لا يُغلق فحص RLS قبل pgTAP على قاعدة QA مستقلة. |
| QA-DATABASE-NOT-AVAILABLE | **STILL BLOCKED — INFRA** | وظيفة RLS في CI نجحت كحارس فقط؛ خطوات pgTAP والمigrations وRLS Audit كلها skipped لعدم وجود قاعدة QA مستقلة معتمدة. | اعتمد مشروع Supabase غير إنتاجي ومفاتيح مستقلة، ثم شغّل اختبارات الصلاحيات عليه. لا تستخدم قاعدة EAH الأساسية أو الإنتاجية. |
| VERCEL-DEPLOYMENT-BLOCKED-2026-12-05 | **DEFERRED BY OWNER — RECHECK AFTER 2026-12-15** | لم يوجد Deployment للـSHA `9beefcfaa2c8c9e6852a57d68b69c9f427f20b3e`. أحدث Production Deployment الذي رُصد سابقًا كان READY على `62e152d3a1d834416a4a307a279a9403298fb18f` بتاريخ `2026-11-14T22:02:13Z`. أوضح المالك أن التوقف مرتبط بانتهاء التجربة/الحد المجاني وأن العودة متوقعة 15 ديسمبر 2026. | لا تغيّر الفوترة أو الخطة أو الأسرار ولا تحاول الالتفاف. أعد فحص Vercel بعد 2026-12-15، ثم انشر SHA الحالي وتحقق من Ready وCron قبل اعتبار الميزات نشطة. |

**حالة التحقق:** SHA الكود `9beefcfaa2c8c9e6852a57d68b69c9f427f20b3e` اجتاز Quality Gate [47548108229](https://github.com/NExB7R/EAH/actions/runs/47548108229)، CodeQL [47548108176](https://github.com/NExB7R/EAH/actions/runs/47548108176)، Invariants [47548108180](https://github.com/NExB7R/EAH/actions/runs/47548108180)، وContext Map [47548108215](https://github.com/NExB7R/EAH/actions/runs/47548108215). لم تُنفذ اختبارات Supabase/RLS على QA، ولم يحدث Deploy أو تعديل بيانات أو schema أو RLS أو أسرار.


### تحديث 2026-12-05 — محتوى التنبيهات التشغيلية

- commit `e9cb196fbef6b16e04964a99f98c613598e11f80` يجعل التنبيه الدوري يوضح معنى الفحص والخطوة الآمنة المناسبة لكل مجال معروف، ويجعل إشعار الخطأ العالي/الحرج يشير إلى تحليل الحادثة بالذكاء الاصطناعي. الإرشادات ثابتة وآمنة، ولا تقتبس نص الخطأ الخام.
- نجحت Quality Gate [47548933624](https://github.com/NExB7R/EAH/actions/runs/47548933624)، CodeQL [47548933674](https://github.com/NExB7R/EAH/actions/runs/47548933674)، Invariants [47548933762](https://github.com/NExB7R/EAH/actions/runs/47548933762)، وContext Map [47548933670](https://github.com/NExB7R/EAH/actions/runs/47548933670). RLS pgTAP والمigrations وRLS Audit كانت `skipped` لغياب QA مستقلة، لا ناجحة.
- إعداد Cron موجود ويستخدم CRON_SECRET الإنتاجي الذي تم التحقق من وجوده دون كشف قيمته؛ لكنه لم يصبح نشطًا لأن Vercel لم ينشئ نشرًا للـSHA الجديد. أحدث Production Deployment ظاهر بقي على SHA `62e152d3a1d834416a4a307a279a9403298fb18f` بتاريخ `2026-11-14T22:02:13Z`.


## تحديث قرار المالك — 2026-12-05

| المعرّف | الحالة | التفسير والحواجز |
|---|---|---|
| QA-SAME-PROJECT-PRELAUNCH | **OWNER APPROVED — GUARDED; NO LIVE SEED YET** | لا حاجة لقاعدة مستقلة قبل الإطلاق. يستخدم مشروع EAH الحالي فقط مع backup guard وconfirmation وRegistry. القراءة الأخيرة: 50 نشاطًا تاريخيًا qa-test-، 10 عروض، 3 اشتراكات، 24 سجل ثقة، دور أدمن واحد؛ Registry غير مركب. لا تُلمس السجلات القديمة. |
| QA-EXISTING-ADMIN-IDENTITY | **CODE IMPLEMENTED — QA SAFETY TESTS PASSED** | Seeder يطلب `EAH_E2E_ADMIN_PHONE` محليًا، ويتحقق من وجود `super_admin` واحد فقط، ثم يطابق الهاتف مع `profiles.phone/phone_e164` وبريد Auth ونتيجة `is_phone_registered` ومعرّف الحساب بين role/profile/Auth. لا يقرأ كلمة مرور الأدمن ولا يغيّر الحساب. Playwright يستخدم `EAH_E2E_ADMIN_PHONE` و`EAH_E2E_ADMIN_PASSWORD` من متغيرات محلية مستقلة. |
| QA-LOCAL-BACKUP-SECRETS | **GITIGNORE HARDENED** | ملفات qa-test-credentials-*.local.json ومجلد web/.eah-prelaunch-backups مستثناة من Git. |
| VERCEL-TRIAL-RESUME-2026-12-15 | **DEFERRED BY OWNER** | المالك أكد العودة المتوقعة 15 ديسمبر 2026 بعد انتهاء التجربة/الحد المجاني. لا تغييرات في الخطة أو الفوترة أو محاولات التفاف؛ إعادة فحص بعد التاريخ. |

لم يتم تركيب Registry أو تشغيل Seed/Cleanup أو تطبيق migrations أو كتابة أي بيانات إلى Supabase في هذه المراجعة.


## QA-RLS-PUBLIC-BOUNDARY-NOT-APPLIED — 2026-12-05

**الحالة: OPEN — يمنع Seed الأنشطة المنشورة والعروض حتى تطبيق migrations والتحقق.**

- القراءة الحالية لسياسات RLS وتعريف الدوال: `businesses_public_select` تسمح بقراءة الأنشطة المنشورة دون استثناء بادئتي QA، و`public.search_businesses` الحية أيضًا ترجع الأعمال المنشورة دون استثناء `qa-test-*` أو `eah-qa-test-*`. الـ50 نشاطًا الموجودون حاليًا كلهم منشورون وبادئة `qa-test-*`؛ فلاتر Next.js لا تمنع استدعاء RPC مباشرة.
- ثلاث migrations في Git تعالج parent/child public boundary وSECURITY DEFINER search RPC. أُصلح `reply_to_review` داخل Migration الأخيرة لاستخدام `notification_type/deep_link` وقيمة `review_reply`، مع assertions pgTAP على الأعمدة الحالية. لم تطبق على قاعدة Supabase بعد.
- تم تصحيح pgTAP ليختبر البادئتين `qa-test-*` و`eah-qa-test-*` في REST وRPC البحث، ومنع authenticated direct table access إلى `businesses` مع إبقاء discovery العام عبر `search_businesses`. أُصلح dollar quoting في استعلامات الاختبار الثلاثة دون تغيير خطة الاختبار (85 assertion).
- أضيف Seeder preflight يستخدم publishable/anon key للقراءة فقط ويتحقق من `is_public_non_qa_business` وanon REST وRPC البحث والعروض المنشورة والموارد العامة التابعة قبل Registry أو أي كتابة.
- الإجراء: Backup خاص حديث، مراجعة Project Ref، تطبيق المigrations الثلاث بالترتيب، تشغيل pgTAP (85 assertions) بنجاح، ثم تثبيت Registry، ثم دفعة صغيرة. عند فشل الاختبار لا تُنفذ Seed/Cleanup.

لم يحدث أي تغيير في RLS أو بيانات Supabase في هذه المراجعة.

## Hosting controls — 2026-12-05

| المعرّف | الحالة | الأثر / التوضيح | الإجراء والحواجز |
|---|---|---|---|
| HOSTING-NETLIFY-TEMP-2026-12-05 | **SITE CONNECTED; PRIVATE MAIN BRANCH BUILD/DEPLOY CONFIRMED; RUNTIME QA OPEN** | تم إنشاء `eah-app` وربطه بـGitHub. سجل 13 ديسمبر يؤكد Context `branch-deploy` لفرع `main`، Build `6b1dbd9292c0f358d66a3b11`، Deploy `6b1dbd9292c0f358d66a3b13` وNext.js build PASS. | لا يلزم Build آخر للتأكيد. المتبقي: Function runtime variables، متصفح/Auth/CSP/manifest/Service Worker/رفع الملفات، وQA DB مستقلة؛ لا Production أو نشر عام. سجل Netlify نفسه لا يحتوي SHA صريحًا، وعداد Credits الحالي غير معروف. |
| VERCEL-GIT-DEPLOYMENTS-OWNER-LOCK-2026-12-05 | **CONFIGURED — API CHECK NO NEW DEPLOYMENT** | `web/vercel.json` يحتوي `git.deploymentEnabled=false` لتعطيل deployments الناتجة عن Git commits على كل الفروع، و`github.enabled=false` كحاجز إضافي موثق لتعطيل GitHub Deploy Hooks. إعدادات Cron السبعة لم تتغير. | لا تحذف الحاجز ولا تعِد تفعيل auto-deploy. أي Vercel deployment يدوي يتطلب طلبًا صريحًا من المالك. فحص قائمة النشر بعد القفل لم يعرض Deployments جديدة ضمن نافذة الفحص. أحدث Vercel status check ما زال يعرض account-level deployment-blocked (وليس نتيجة build). واجهة Vercel لقراءة webhooks أعادت 403، لذلك لم يمكن جرد أي Hooks موجودة؛ تم تفعيل حاجز `github.enabled=false` الموثق لتعطيل GitHub Deploy Hooks، مع إبقاء هذا الجرد غير متحقق. |
| HOSTING-PRODUCTION-OWNER-APPROVAL-ONLY | **OWNER POLICY ACTIVE** | لا نشر عام أو Production على أي مزود حتى طلب المالك ذلك صراحة؛ تاريخ 16 ديسمبر نقطة مراجعة فقط. | لا DNS ولا custom domain ولا aliases ولا promotion. عند طلب النشر فقط تُراجع release guard وبيئة الإنتاج والتكلفة ثم يُنفذ النشر المصرح به. |
| NETLIFY-CREDITS-AND-DUE-DILIGENCE | **MONITOR / REVIEW OPEN** | الخطة المجانية ذات حد 300 credits شهريًا؛ الـbranch deploy لا يستهلك deploy credits لكنه يستهلك compute/bandwidth/web requests. مراجعة المورد/المعالجين الفرعيين لم تكتمل. | إبقاء الموقع Private، عدم تشغيل بيانات عميل حقيقية، مراقبة الرصيد، لا upgrade/credit purchase/autorecharge. إغلاق تدقيق DPA/subprocessors/regions قبل أي استخدام إنتاجي أو تمرير بيانات شخصية. |


## رسالة تفعيل التجربة عند غياب ترحيل قاعدة البيانات — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| SELLER-TRIAL-RPC-MISSING-FEEDBACK | FIXED IN CODE — CI REQUIRED | قاعدة EAH لم تستقبل بعد ترحيل `2026-12-04-atomic-subscription-approval.sql`; لذلك قد يعيد RPC `start_business_trial` خطأ PostgREST `PGRST202` أو PostgreSQL `42883`. أصبح إجراء البايع يميز غياب RPC عن تعارض الاشتراكات والأعطال المؤقتة، ويخبره صراحة أن التجربة لم تبدأ وأن الباقة الحالية لم تتغير. أضيفت اختبارات لوظيفة تصنيف الخطأ. لم تُطبق أي Migration أو كتابة على Supabase؛ اعتماد الترحيل واختباره ما زال شرطًا قبل تفعيل التجربة فعليًا. |

## بوابة أمان التجربة والـRPC القديم — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| SELLER-TRIAL-LEGACY-RPC-GATE | FIXED IN CODE — VERSION 3 REQUIRED — MIGRATION NOT APPLIED | قاعدة EAH الحية ما زالت تملك RPC قديمة بـ`SECURITY DEFINER` و`search_path=public` ولا يوجد صف `app_settings.subscription_trial_runtime`. تم الآن توحيد ضوابط الكود والـMigration: النشاط منشور، المالك مرتبط بدور `merchant`، التجربة لم تُستخدم، لا تستبدل باقة مدفوعة، ومدة RPC تطابق `subscription_plans.trial_days`. إجراء الأدمن يقرأ المالك والدور ومدة الخطة من الخادم؛ واجهة الأدمن تعرض نفس المدة والمزايا؛ Seeder يقرأ مدة الخطة ولا يثبت 30 يومًا. كل الواجهات وQA تشترط `atomic_rpc_version=3`. فحص قراءة فقط أكد غياب marker الحي وعدم وجود تجارب نشطة؛ لا DDL/DML أو migration أو seed نفذ على Supabase. |


## بوابة اعتماد تجربة الأدمن — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| ADMIN-TRIAL-ATOMIC-APPROVAL-GATE | FIXED IN CODE — CI REQUIRED | كانت شاشة اعتماد طلب الاشتراك تسمح بتحويل طلب باقة مدفوعة إلى تجربة افتراضيًا، وقد يصل ذلك إلى fallback غير ذري. أُزيل خيار التجربة من اعتماد الطلبات؛ الاعتماد العام يفعّل اشتراكًا مدفوعًا فقط. منح التجربة يتم حصريًا عبر `adminStartTrial` أو مسار البايع، وكلاهما يتطلب علامة الجاهزية الذرية، بينما RPC الاعتماد المدفوع يرفض `p_is_trial=true`. أُضيف pgTAP assertion للحارس. لم يتغير Supabase ولم يُطبق الترحيل. |


## منع Seeder من استدعاء RPC التجربة القديمة — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| QA-TRIAL-SEED-ATOMIC-MARKER | FIXED IN CODE — CI REQUIRED | أداة QA كانت تعتبر وجود RPC القديمة كافيًا لتجربة fixture، رغم أن الدالة القديمة قد تبقى موجودة بعد انتهاء صلاحية مسارها الآمن. أصبح Seeder يفحص marker atomic version 3 من app_settings قبل استدعائها، ويتخطى fixture التجربة إن غابت حتى لو كانت الدالة القديمة موجودة. أضيف اختبار helper وتحديث Runbook. لا كتابة على قاعدة Supabase. |


## إيقاف fallback غير الذري لانتهاء الاشتراكات — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| CRON-TRIAL-EXPIRY-LEGACY-FALLBACK | FIXED IN CODE — CI REQUIRED — ATOMIC MIGRATION NOT APPLIED | مسار انتهاء التجارب كان يغيّر حالة Trial إلى expired ثم ينشئ Basic بعمليات منفصلة؛ فشل INSERT بعد UPDATE يترك النشاط بلا باقة فعالة، وقد تتعارض الكتابات المتزامنة مع قيد الاشتراك النشط الوحيد. أُزيل fallback نهائيًا: قبل marker الذري يرجع Cron `blocked_until_atomic_runtime` دون أي تغيير، وبعد marker يستدعي RPC الذرية فقط، وأي خطأ فيها يفشل الـCron دون UPDATE/INSERT احتياطي. لم يحدث تعديل Supabase أو نشر. |


## منع الروابط الرمزية في مسار Backup قبل QA — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| QA-BACKUP-PARENT-SYMLINK | FIXED IN CODE — CI REQUIRED | كان Backup يثبت صلاحيات مجلد التاريخ والملفات لكنه لا يتحقق من المجلد الأب قبل إنشاء الملفات؛ وجود `.eah-prelaunch-backups` كـsymlink قد يوجّه النسخة إلى مسار آخر، كما قد يبقى parent موجودًا بصلاحيات أوسع. الآن يُفحص parent بـ`lstat` قبل أي dump، وتُرفض الروابط الرمزية وتُقفل صلاحياته إلى `0700`، كما يتحقق Seeder من parent الحقيقي والخاص عند قبول Manifest. أضيفت اختبارات symlink وchmod. لم يتم إنشاء Backup حي أو تشغيل Seed أو تعديل قاعدة البيانات. |


## قصر بدء التجربة على Basic فقط — 2026-12-05

| المعرّف | الحالة | الدليل والإجراء |
|---|---|---|
| SELLER-TRIAL-BASIC-ONLY | FIXED IN CODE — PG TAP REQUIRED | واجهة الأهلية وRPC كانت تقبلان أي اشتراك نشط بسعر صفر، رغم أن قاعدة العمل هي بدء التجربة من Basic فقط. أصبح التحقق يشترط `plan.code = 'basic'` مع السعر صفرًا في helper الواجهة والـRPC الذرية؛ الخطط المجانية الأخرى و`plan_id` المفقود تُرفض دون استبدالها. اختبارات Vitest وpgTAP تغطي ذلك. تم تصحيح Runbook ليستخدم marker الإصدار `3`. لم تُطبق Migration على Supabase. |

## QA-LOCAL-PRELAUNCH-BACKUP-CLI-BLOCKED — 2026-12-06

**الحالة: OPEN — يمنع أي DDL/DML أو Seed/Cleanup على قاعدة EAH الحالية.**

- فشل اتصال الجهاز المحلي بخادم Session Pooler: DNS يعمل لكن TCP على المنفذ 5432 انتهى بمهلة.
- Docker غير مثبت، وتشغيل Supabase CLI v2 المؤقت انتهى بـ `Illegal instruction`.
- مشروع Supabase على Free ولا توجد نسخ احتياطية آلية يومية؛ لم يتم إنشاء dump أو manifest محلي.
- اتصال Supabase MCP المتاح سمح بفحوص SQL للقراءة فقط، لكنه لا يوفر artifact كاملًا قابلًا للتنزيل ليحل محل `roles.sql` و`schema.sql` و`data.sql`.
- **الإجراء:** استعادة مسار Backup محلي موثوق (إصلاح اتصال Session Pooler وتوفير Docker/CLI متوافق، أو مسار تصدير مدعوم مكافئ) ثم التحقق من manifest وSHA-256. لا تُطبّق migrations أو Registry ولا تشغّل Seeder/Cleanup قبل اجتياز هذا الحاجز.
- لا تغيّر حالة هذا السجل إلى Resolved لمجرد نجاح استعلامات Supabase MCP أو ظهور المشروع بحالة Healthy؛ هذه النتائج لا تثبت وجود نسخة احتياطية.

### Update — remote encrypted backup route prepared (2026-12-06)

The owner approved preparation of a GitHub-hosted, manual-only encrypted backup. Workflow and runbook are committed on `main`; the blocker remains **OPEN** until the owner creates the `eah-prelaunch-backup` environment, restricts it to `main`, adds `SUPABASE_DB_URL` and `EAH_BACKUP_AGE_RECIPIENT` environment secrets, manually runs the workflow, downloads the ciphertext, verifies its checksum, decrypts it with the owner-held private age identity, and verifies the manifest. No run or backup artifact is claimed yet.

## مرونة صفحات الاكتشاف والتحميل — 2026-12-06

| المعرّف | الحالة | الدليل / الأثر | الإصلاح / المتبقي |
|---|---|---|---|
| `DISCOVERY-EMPTY-VS-FAILED-01` | FIXED IN CODE — CI GREEN; NETLIFY RUNTIME PENDING | كانت صفحات الاكتشاف وبعض أقسام الهوم تحول فشل القراءة إلى `[]`، فيظهر للمستخدم كأن الدليل خالٍ فعلًا. | عدّاد مستقل بنفس شروط النشر وفلتر QA، helper `isCatalogueReadUnavailable`، وحالة خطأ عربية منفصلة عن حالة الفراغ. إذا كانت القائمة نفسها سليمة وفشل العدّاد المساعد، تُحفظ النتائج بدل إخفائها. أضيفت اختبارات helper وواجهة. يلزم تحقق Netlify/متصفح بعد إصلاح Branch Deploy. |
| `OFFER-FUTURE-START-DATE-01` | FIXED IN CODE — SCHEDULE TESTS + CI GREEN; RUNTIME PENDING | كانت القراءة العامة تستبعد العرض المنتهي لكنها لا تمنع عرضًا مجدولًا يبدأ مستقبلًا. | أُضيف `starts_at IS NULL OR starts_at <= now` مع `ends_at IS NULL OR ends_at > now` في تعبير PostgREST OR واحد موحد للقائمة والعداد. اختبارات الحدود: البداية شاملة، والنهاية غير شاملة، والحدود الفارغة مفتوحة. يلزم التحقق من بيانات العرض الفعلية بعد توفر نشاط عام غير QA. |
| `OPTIONAL-CHROME-READ-FAILURE-01` | FIXED IN CODE — ESLINT / BUILD GREEN | جلسة الهيدر، الإعلانات، الإحصائيات والـmarquee عناصر اختيارية؛ تعثّر مصدر واحد كان قد يوقف جزءًا من واجهة الموقع. | أصبح فشل الجلسة يعود لحالة زائر في الهيدر، وفشل الإعلانات والإحصائيات والـmarquee يخفي العنصر الاختياري فقط. JSX خارج `try/catch` وفق قاعدة ESLint. يلزم اختبار بصري فعلي على المتصفح وعند غياب متغيرات Runtime. |
| `AUTH-RECOVERY-NOT-IMPLEMENTED-01` | UX MADE HONEST — FEATURE STILL OPEN | صفحة استعادة الحساب كانت توحي بإرسال طلب بينما الإجراء الخلفي لا يرسل OTP ولا يغيّر كلمة السر. | أُزيل الإجراء والنموذج غير الفعال، وتوضح الصفحة أن الاسترجاع الذاتي غير متاح وتوجه لمركز المساعدة. لا يوجد استرجاع آلي حتى اختيار مزود OTP/بريد وتكوين الأسرار واختبار رحلة التحقق وإعادة التعيين. |
| `NETLIFY-MAIN-PRODUCTION-CONTEXT-01` | OPEN — DASHBOARD ACTION REQUIRED | سجل Netlify المقدم يعرض `main` في سياق `production`؛ أمر ignore المحمي عاد بـ`0` فتم تخطي البناء قبل `npm run build`. | لا تضعف أمر الحماية. من لوحة Netlify اضبط Production branch على `netlify-prod-lock` وBranch Deploys على `main` فقط، مع إبقاء PR previews مغلقة والخصوصية Private. يجب أن يظهر سجل جديد بسياق `branch-deploy` ويكتمل build؛ لا Publish. التفاصيل في `docs/operations/NETLIFY_BUILD_SKIP_INCIDENT_2026-12-06.md`. |

### Quality evidence — 2026-12-06

- GitHub Quality Gate `47678085207` passed on `c4c9d76991d05eccb2aa2bbf5fad1b6094caa91a`: 81 Vitest files / 442 tests, 58 QA fixture-policy tests, Webpack build, TypeScript, ESLint, Stylelint, changed-file Prettier, Knip, jscpd, and production npm audit with 0 vulnerabilities.
- CodeQL `47678085192`, Invariants `47678085174` and Context Map `47678085160` passed on the same SHA.
- RLS/pgTAP database checks were explicitly skipped because no dedicated non-production `SUPABASE_DB_URL` is configured. Do not treat the workflow job's success as a database test pass.
- Netlify preview and visual browser acceptance remain unverified. The GitHub build is source CI only.
## `SEC-2FA-LOGIN-ENFORCEMENT-01` — 2026-12-06

| الحالة | الدليل | الإجراء الحالي | شرط الإغلاق |
|---|---|---|---|
| **MITIGATED BY DISABLING ENROLLMENT — LOGIN MFA NOT IMPLEMENTED** | كود TOTP كان يسمح بحفظ `enabled_at` لكن `loginAction` لا ينفذ تحدي TOTP قبل إتمام الدخول؛ بذلك لم تكن 2FA مفروضة رغم وصفها القديم. قراءة Supabase فقط أكدت أن `public.user_2fa` يحتوي 0 سجلات. | تم إيقاف `setupTwoFactor` و`verifyTwoFactor` في الخادم نفسه، وليس في الواجهة فقط. تعرض الواجهة رسالة عدم الإتاحة، ويظل مسار إزالة الإعداد القديم متاحًا فقط برمز صحيح ومستخدم الجلسة. أضيف تشفير AES-256-GCM بمفتاح `EAH_2FA_ENCRYPTION_KEY` مستقل، لكنه لا يفعّل الميزة. | دمج MFA challenge/verify مع `loginAction` وكل مسارات استرجاع/تجديد الجلسة، فرض العامل الثاني قبل إنشاء جلسة دخول مكتملة، حماية الجلسات القائمة، إضافة اختبارات E2E وnegative authorization، ثم إعادة فتح الإعداد بعد تحقق CI وRuntime. لا تُعد الميزة مكتملة قبل ذلك. |

- متغير التشفير `EAH_2FA_ENCRYPTION_KEY` ليس مطلوبًا للمنصة في وضعها الحالي لأن إعداد 2FA الجديد مغلق. عند تنفيذ تكامل MFA لاحقًا، أضفه كسر خادمي فقط (32-byte hex) بعد مراجعة وتوثيق خطة تدوير/نسخ احتياطي آمن للمفتاح؛ لا تضعه في Git أو متغيرات `NEXT_PUBLIC_`.

---

## AD-CAMPAIGN-SERVING-RPC-SCHEMA-DRIFT-2026-12-07

**الحالة: OPEN — LEGACY CAMPAIGN RPC IS NOT PART OF THE ACTIVE ADS PATH.**

- الفحص الحي للقراءة فقط أظهر أن `public.get_active_ad(text,text,uuid,uuid)` دالة `SECURITY DEFINER` قابلة للاستدعاء بواسطة `anon`، لكنها تشير إلى `ad_slots.slot_key` و`ad_slots.cooldown_seconds`، بينما مخطط `public.ad_slots` الحي يستخدم `code` و`max_concurrent` ولا يحتوي العمودين المذكورين.
- لم يُعثر على استدعاء لهذه الدالة داخل واجهة التطبيق الحالية؛ المسار العام الفعلي ما زال `getActiveAdsForSlot()` فوق جدول `ads` القديم.
- لا تعتمد على RPC الحملات أو تعرضه كمسار عرض صالح قبل إصلاح الانجراف بين الدالة والمخطط، ومراجعة صلاحية الاستدعاء العام، وربط تسجيل أحداث موثوق واختبارات deduplication.
- لم تُعدّل صلاحيات الدالة أو قاعدة البيانات الحية. يلزم Migration مراجعة واختبارات QA قبل أي تغيير في grants أو تفعيل المسار الجديد.


---

## AUTH-LOGOUT-UNCONFIRMED-2026-12-08

**الأولوية: P1 — الحالة: FIXED — VERIFY (CI GREEN; RUNTIME PREVIEW BLOCKED).**

- كان `MenuDrawer` يتجاهل `response.ok` ومحتوى رد الخادم، ثم ينقل المستخدم للرئيسية كما لو أن الجلسة انتهت. كما كان يمتص استثناءات الشبكة دون رسالة.
- أصبح `POST /auth/logout` يتحقق من نتيجة `supabase.auth.signOut()`. طلبات الواجهة التي تطلب JSON تحصل على `{ ok: true }` فقط بعد نجاح الخروج، أو `503 { ok: false }` عند فشله. النماذج التقليدية تذهب للرئيسية بعد النجاح فقط، وإلى إعدادات البايع برسالة خطأ عند الفشل.
- الواجهة تمنع تكرار الطلب أثناء التنفيذ، وتعرض `role=alert` وتبقي الحالة كما هي عند الفشل؛ لا يحدث `router.replace/refresh` إلا بعد التأكيد. أضيفت رسالة للفشل في نموذج إعدادات البايع.
- اختبارات regression مضافة في `web/app/auth/logout/route.test.ts` و`web/components/menu-drawer.logout.test.tsx`.
- SHA: `03eb6135f6c9dbcdf9b68652954dec8ddf97e088`. Quality Gate [47933493474] نجحت (102 ملفًا / 587 اختبارًا)، وCodeQL [47933493270] وInvariants [47933493109] وContext Map [47933493341] نجحت.
- التحقق الحي يتطلب معاينة خاصة بعد حل حظر Vercel؛ لا توجد نتيجة Runtime/visual حتى الآن. لم تتغير قاعدة البيانات أو أي إعدادات نشر.


---

## A11Y-AI-WIDGET-FOCUS-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- عند فتح مساعد EAH كان زر الإطلاق يحتفظ بالتركيز في اللحظة التي يطبق فيها `aria-hidden=true`، ثم يحاول الكود نقل التركيز بعد مهلة قصيرة. أظهر Chrome تحذيرًا بأن عنصرًا مركزًا أصبح داخل عنصر مخفي عن تقنيات المساعدة.
- نُقل التركيز مباشرة إلى حقل المحادثة ضمن أثر إدارة Dialog، وأزيل `aria-hidden` من زر الإطلاق مع إضافة `aria-haspopup` و`aria-expanded` و`aria-controls`. الإغلاق يعيد التركيز إلى الزر السابق.
- أضيف `web/components/ai-widget.test.tsx` لاختبار الدخول إلى Dialog والعودة للزر، وتم تحديث `web/e2e/ai-widget.spec.ts` لأن محدداته كانت تشير إلى نصوص/أسماء قديمة.
- SHA التطبيق: `403b77bae2a44d1ea2cc9724206fed5565308ebe`. Quality Gate [48423949149] نجح (104 ملفات / 599 اختبارًا)، وCodeQL [48423949159] وInvariants [48423949305] وContext Map [48423949153] نجحت.
- اختبار Playwright ولقطة متصفح/هاتف لم يُنفذا في هذه الدفعة؛ يلزم Preview خاص متاح أو بيئة E2E معزولة لإغلاق التحقق البصري.

## PWA-MANIFEST-401-01 — 2026-12-10

**الأولوية: P2 — الحالة: OPEN — HOSTING ACCESS LAYER UNCONFIRMED.**

- Chrome أبلغ عن `GET /manifest.webmanifest → 401` على معاينة Netlify الخاصة.
- Route manifest موجود في `web/app/manifest.ts` وأيقونا `/icon-192.png` و`/icon-512.png` موجودتان في المستودع. Middleware لا يضيف شرط مصادقة إلى المسار العام، ولذلك لا يوجد دليل على أن 401 ناتج من حارس دخول EAH.
- حماية Netlify الخاصة قد تتطلب جلسة Netlify صالحة؛ وتوثق Netlify أن رمز SSO ينتهي بعد ساعة ويعيد 401، مع ترويسة `Netlify-Site-Protection-Expires-In`. لا يوجد حتى الآن دليل من ترويسات الطلب على أن هذا هو السبب الفعلي في حالة المعاينة الحالية.
- **لا تُحوّل المعاينة إلى Public ولا تعطل حماية Netlify.** أغلق السجل بعد إعادة المصادقة ثم فحص الطلب المباشر وتوثيق Response Headers/Request ID، أو بعد إثبات سبب آخر وإصلاحه.

## BROWSER-PRELOAD-UNUSED-01 — 2026-12-10

**الأولوية: P3 — الحالة: OPEN — NON-BLOCKING OBSERVATION.**

- Chrome يعرض تحذيرات بأن بعض الموارد المسبقة التحميل لم تُستخدم سريعًا. سجل المتصفح المتاح لا يعرض أسماء/URLs الملفات؛ لا يمكن تحديد المورد بدقة.
- `web/app/_fonts.ts` يعلن preload لخطّي Tajawal وCairo، وTajawal يتضمن ثلاثة أوزان ثابتة. هذا موضع فحص محتمل وليس إثباتًا بأن هذه الملفات هي مصدر كل التحذيرات.
- لا تُلغَ preloads قبل تحديد كل URL وسبب طلبه من Network waterfall ومقارنته بالوزن المستخدم في CSS. أولوية الإغلاق أقل من تصحيح manifest ونتائج الهاتف.


---

## ADS-PUBLIC-URL-TRUST-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كان مكوّن الإعلان العام يمرر `link_url` و`image_url` المخزنين إلى عناصر العرض مباشرة. تحقق نموذج طلب الإعلان من الروابط الجديدة، لكن ذلك لا يعيد التحقق من السجلات القديمة أو المستوردة قبل عرضها.
- أصبح `AdSlot` يستخدم `normalizePublicContactUrl` قبل إنشاء رابط خارجي أو تحميل صورة؛ لا تُقبل إلا عناوين HTTP/HTTPS مطلقة دون بيانات اعتماد أو بروتوكولات تنفيذية.
- عند رفض رابط الوجهة، يُستخدم رابط النشاط العام المرتبط إن وجد؛ وإلا يبقى الإعلان غير تفاعلي. عند رفض الصورة تُعرض المعاينة البديلة.
- أضيفت اختبارات في `web/components/ad-slot.test.tsx` تغطي الرابط الخارجي الآمن ووسم sponsored، ورفض `javascript:` و`data:`، والرجوع لصفحة النشاط، وإخفاء الصورة غير الآمنة.
- SHA: `d8132534acdd3f9f997d87fc4597460ec6c021ca`. Quality Gate [48476352288] نجح (105 ملفات / 603 اختبارات)، وCodeQL [48476352239] وInvariants [48476352140] وContext Map [48476352247] نجحت.
- ما زال التحقق المرئي على Netlify الخاص غير متاح من هذه الجلسة؛ لم تتغير إعدادات الحماية أو أي بيانات/سياسات Supabase.


---

## MERCHANT-ADS-ACTION-REJECTION-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كان نموذج طلب الإعلان لا يلتقط الاستثناءات غير المتوقعة من `requestAd`. عند انقطاع الشبكة/تعثر النقل قد يبقى المستخدم دون رسالة واضحة عن أن نتيجة الطلب غير مؤكدة.
- أصبح النموذج يلتقط الاستثناء، ويبقي الحقول مفتوحة، ولا يعرض نجاحًا أو ينفذ refresh. الرسالة تطلب من البايع مراجعة قائمة إعلاناته قبل تكرار الطلب لأن نتيجة الخادم قد تكون غير مؤكدة.
- كان إلغاء الإعلان يخفي البطاقة optimistically، لكنه لا يستعيدها إذا رمى Server Action استثناءً. أصبح الإلغاء يستعيد البطاقة ويعرض رسالة خطأ عند أي فشل غير متوقع، كما يستعيدها عند نتيجة رفض صريحة.
- أضيفت اختبارات في `web/app/merchant/ads/request-form.test.tsx` و`web/app/merchant/ads/ads-list.test.tsx` لفشل الإرسال، النجاح المؤكد فقط، وفشل الإلغاء مع استعادة العنصر.
- SHA: `c07da1b2ff5ddc712193383deec8778c4151babf`. Quality Gate [48476799635] نجح (107 ملفات / 606 اختبارات)، وCodeQL [48476799514] وInvariants [48476799681] وContext Map [48476799554] نجحت.
- لا تزال اختبارات RLS/pgTAP وPlaywright runtime غير منفذة لعدم وجود قاعدة QA منفصلة وإعداد E2E معزول؛ معاينة Netlify المرئية لم تُختبر في هذه الجلسة. لم تتغير قاعدة البيانات أو إعدادات الاستضافة أو بياناتها.

## ADS-MANAGEMENT-URL-AND-ACTION-RELIABILITY-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كانت روابط الصور والوجهات في بطاقات إعلانات البايع والأدمن تُمرر إلى عناصر الرابط مباشرة، بخلاف حد العرض العام الذي يعيد التحقق من HTTP/HTTPS. هذا قد يفعّل قيمة قديمة أو مستوردة لم تمر على التحقق الحالي.
- أصبحت اللوحتان تستخدمان `normalizePublicContactUrl` قبل إنشاء أي رابط خارجي؛ القيم المرفوضة تظهر كملاحظة غير تفاعلية ولا تُفتح.
- كانت إجراءات AdsManager تلتقط الرفض الصريح فقط، ولا تتعامل مع استثناء Server Action/الشبكة؛ أصبح التنفيذ العام والرفض يعرضان رسالة بأن النتيجة غير مؤكدة، دون ادعاء نجاح أو إغلاق نموذج الرفض.
- أضيفت اختبارات للروابط المخزنة غير الآمنة، وفشل pause، وفشل reject مع بقاء نموذج الرفض ظاهرًا. اختبارات merchant AdsList تغطي الرابطين غير الآمنين كذلك.
- **SHA:** `fbfe43ea98da602bd22536ae91b3b5b16efef85a`. **Quality Gate [48539413784]:** 108 ملف اختبار / 610 اختبارات ناجحة؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وProduction/full-tree npm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48539413579] وInvariants [48539413865] وContext Map [48539413621]:** نجحت.
- فحص Prettier لكامل المستودع ما زال يسجل formatting debt قديمًا لكنه informational؛ فحص الملفات المعدّلة ناجح. jscpd سجل 94 clone مع نجاح الخطوة، فلا يعني ذلك خلو المستودع من التكرار.
- تخطت خطوات RLS/pgTAP الفعلية لعدم وجود قاعدة QA مستقلة، ولم يُنفذ Playwright أو تحقق المعاينة الخاصة. لا توجد كتابة على Supabase، ولا تغييرات في إعدادات Netlify/Vercel، ولا نشر؛ لا تُحوّل المعاينة إلى Public.

## ADS-SLOT-INVENTORY-READ-FAILURE-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كانت قراءتا مخزون المساحات في `web/lib/data/ads.ts` و`web/lib/data/subscriptions.ts` تعيدان `[]` عند فشل استعلام `ad_slots`؛ كان ذلك يجعل الواجهات تخلط بين «لا توجد مساحات نشطة» وبين «تعذر قراءة المخزون».
- أُضيف `web/lib/ads/slot-inventory.ts` لتوحيد النتيجة إلى نجاح مع قائمة (قد تكون فارغة) أو فشل واضح. أضيفت اختبارات للحالة الفارغة الناجحة، وفشل القراءة، وتحويل البيانات.
- جرى تكييف الصفحات العامة وصفحة البداية ولوحتي البايع والأدمن. عند الفشل تظهر رسالة مناسبة، ويتوقف نموذج الطلب ومحرر الأسعار، وتُخفى مواضع الصفحة الرئيسية الاختيارية بدل إظهار مخزون غير مؤكد.
- **SHA:** `fe507c75191692849ed4c920d8199c1f4517e69e`. **Quality Gate [48540682474]:** 109 ملفات / 613 اختبارًا ناجحًا؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48540682400] وInvariants [48540682450] وContext Map [48540682510]:** نجحت.
- Prettier لكامل المستودع ما زال يرصد formatting debt قديمًا غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 94 clone مع نجاح الخطوة.
- تخطت RLS/pgTAP الفعلية لعدم وجود قاعدة QA مستقلة، ولم ينفذ Playwright أو التحقق البصري على المعاينة الخاصة. لا توجد تغييرات DB أو hosting أو deployment.

## MERCHANT-AD-PRICING-DISCLOSURE-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كانت صفحة `/advertise` تعرض سعر 7 أيام وأسعار المدد النشطة 14/30/90، بينما نموذج البايع يعرض سعر الأسبوع داخل قائمة الاختيار فقط ولا يعرض بقية أسعار المساحة المختارة.
- أصبح نموذج الطلب يعرض ملخصًا مرتبطًا بالمساحة المختارة، ولا يعرض إلا السعر الأسبوعي المحفوظ وأسعار المدد النشطة المحملة من المصدر الخادمي. تم توضيح أن الطلب ليس حجزًا أو اعتمادًا للسعر، وأن الإدارة تؤكد القيمة النهائية والتوافر قبل الدفع والتفعيل.
- تم تحصين قراءة أسعار المدد الإضافية من استثناءات الشبكة؛ فشل قراءة هذا الجزء الاختياري لا يمنع نموذج الطلب من العمل ولا ينتج سعرًا افتراضيًا.
- اختبار جديد يغطي ظهور الأسعار المرتبطة بالمساحة المختارة والتنبيه الخاص بعدم تثبيت الحجز أو المبلغ.
- **SHA:** `761019a1abcc9595c684734dac4ade55f05e877b`. **Quality Gate [48541727814]:** 109 ملفات / 614 اختبارًا ناجحًا؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48541728029] وInvariants [48541727879] وContext Map [48541727949]:** نجحت.
- Prettier للمستودع كاملًا يظل مبلّغًا عن تنسيق legacy قديم غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 94 clone.
- RLS/pgTAP وPlaywright والمعاينة الخاصة المرئية لم تُختبر؛ لا كتابة على Supabase أو تغييرات استضافة أو نشر.

## ADMIN-AD-PRICE-EDITOR-RELIABILITY-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كانت إجراءات السعر الأسبوعي وأسعار المدد داخل محرر المساحات تعتمد على نتيجة Server Action دون التقاط استثناءات الشبكة؛ قد يبقى التفاعل في حالة غير واضحة بعد فشل الاتصال.
- أضيفت معالجة صريحة لفشل الاتصال لكل إجراء. لا يتم تحديث السعر المحفوظ محليًا إلا بعد `{ok:true}` من الخادم، وتبقى القيمة المدخلة ظاهرة مع رسالة تفيد أن الحفظ لم يتأكد.
- أصبحت أخطاء الحفظ تُعرض بدور تنبيه، ورسالة تعذر قراءة أسعار المدد لا تفترض سببًا واحدًا مثل غياب الترحيل؛ كما تحولت قراءة الأسعار الإدارية إلى `available:false` عند استثناء القراءة بدل رميه إلى الصفحة.
- أضيف `web/app/admin/ads/slot-price-editor.test.tsx` بثلاثة اختبارات regression.
- **SHA:** `7412d721ee62977eb82ac7577a7a7e4559f82081`. **Quality Gate [48542586702]:** 110 ملفات / 617 اختبارًا ناجحًا؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48542586687] وInvariants [48542586761] وContext Map [48542586590]:** نجحت.
- Prettier للمستودع كاملًا ما زال يرصد formatting debt قديمًا غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 94 clone.
- RLS/pgTAP وPlaywright والتحقق البصري على المعاينة الخاصة غير منفذة. لا توجد كتابة على Supabase أو تغيير استضافة أو نشر.

## ADS-PUBLIC-PLACEMENT-AVAILABILITY-MESSAGING-01 — 2026-12-10

**الأولوية: P3 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كان placeholder الإعلاني على الرئيسية يصف الموضع بأنه «مساحة متاحة للمعلنين» وCTA «أعلن هنا» بمجرد كون slot مفعّلًا، رغم أن ذلك لا يثبت وجود شاغر في التاريخ المطلوب أو عدم امتلاء السعة.
- أصبحت الرسالة محايدة: «مساحة إعلانية داخل EAH» وزر «أماكن الإعلان والأسعار» إلى `/advertise`. حالة `isConfigured=false` توضّح أن المساحة غير مفعّلة، ولا يتم عرض CTA للحجز. الأكواد غير المعروفة لا تعرض placeholder.
- أضيفت اختبارات regression للحالات الثلاث.
- **SHA:** `a1cc4a749e2cd6a8f8a06327f8b258afc2f62164`. **Quality Gate [48543410821]:** 111 ملفات / 620 اختبارًا ناجحًا؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48543410685] وInvariants [48543410708] وContext Map [48543410690]:** نجحت.
- Prettier للمستودع كاملًا يظل يرصد تنسيق legacy قديمًا غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 94 clone.
- RLS/pgTAP وPlaywright والتحقق البصري على المعاينة الخاصة غير منفذة. لا تغييرات DB أو استضافة أو نشر.

## ADS-READER-NETWORK-EXCEPTION-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كانت `getMyAds()` و`getAllAds()` تتعاملان مع أخطاء PostgREST المعادة فقط؛ الاستثناء الشبكي أثناء قراءة السجلات أو تحويلها قد يصل إلى الصفحة ويعطل العرض بدل استخدام حالة الخطأ المجهزة في الواجهة.
- تمت إحاطة مرحلة الاستعلام والتحويل بـ try/catch وإرجاع `{ok:false}` عند الاستثناء. لم تتغير ضوابط الهوية أو النطاق: البايع مقيد بمعرّف النشاط والمالك، والأدمن مطالب باجتياز `requireAdmin()`.
- تم الحفاظ على القيم الافتراضية الأصلية لحقول النشاط داخل لوحة الأدمن. لم يُضف اختبار وحدة مخصص لمحاكاة استثناء الاستعلام في هذه الدفعة، ولذلك لا يُدّعى وجود تغطية regression مباشرة لهذا المسار.
- **SHA:** `74d750bac71b8121e5ccc83071037b687c43fa82`. **Quality Gate [48544602801]:** 111 ملفات / 620 اختبارًا ناجحًا؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48544602783] وInvariants [48544602923] وContext Map [48544602841]:** نجحت.
- Prettier للمستودع كاملًا يظل يبلغ عن تنسيق legacy قديم غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 94 clone.
- تخطت RLS/pgTAP الفعلية لعدم وجود قاعدة QA مستقلة، ولم ينفذ Playwright أو التحقق البصري على المعاينة الخاصة. لا توجد كتابة DB أو تغييرات استضافة أو نشر.

## ADS-PUBLIC-CANDIDATE-PAGING-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كان `getActiveAdsForSlot()` يقرأ حتى 30 مرشحًا فقط، ثم يُسقط المراجع غير المؤهلة المرتبطة بأنشطة غير منشورة أو QA. إذا امتلأت الدفعة الأولى بهذه السجلات، قد تختفي إعلانات حقيقية مؤهلة رغم وجودها بعد أول 30 نتيجة.
- تمت إضافة `filterEligiblePublicAds()` و`collectEligiblePublicAds()` في `web/lib/ads/public-serving.ts`. التحقق يراجع مرجعي النشاط المباشر والمستهدف كلًا على حدة، ولا يسمح لمرجع QA مستهدف بتمرير الإعلان باعتباره مستقلًا.
- أصبح الجلب يقرأ صفحات من 30 سجلًا، بحد أقصى 300 مرشح، حتى يجمع `safeLimit` إعلانات مؤهلة أو ينفد نطاق البحث. ترتيب الصفحات ثابت حسب وقت الإنشاء ثم المعرّف، وتم تدوير مفتاح الكاش إلى `ads-active-slot-v4`.
- اختبارات regression تغطي فلترة غير المنشور وQA، الإعلان المستقل، العلاقات المصفوفية، إيجاد إعلان مؤهل بعد الدفعة الأولى، وفشل أو استثناء قراءة صفحة لاحقة. النطاق محدود عمدًا إلى 300 سجل لتجنب الاستعلام غير المحدود.
- **SHA:** `12fccf73be1de8ff8274827d83fbcee0462fcfd9`. **Quality Gate [48546219982]:** 112 ملفات / 629 اختبارًا ناجحًا؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48546219985] وInvariants [48546219947] وContext Map [48546220041]:** نجحت.
- Prettier للمستودع كاملًا يظل يبلغ عن formatting debt قديم غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 95 clone.
- تخطت RLS/pgTAP الفعلية لعدم وجود قاعدة QA مستقلة، ولم ينفذ Playwright أو التحقق البصري على المعاينة الخاصة. لا توجد تغييرات DB أو استضافة أو نشر.

## ADMIN-ADS-INACTIVE-SLOT-GUARD-01 — 2026-12-10

**الأولوية: P2 — الحالة: FIXED IN CODE — QUALITY GATE + CODEQL + INVARIANTS + CONTEXT MAP PASSED; PRIVATE PREVIEW VERIFY PENDING.**

- كان بإمكان إجراء اعتماد إعلان pending أو استئناف إعلان paused أن يحدّث الحالة إلى active من دون إعادة التحقق من أن `ad_slots.is_active` ما زال true.
- أصبح الإجراءان يقرآن `slot_id` من الإعلان وحالة المساحة المرتبطة، ويرفضان التفعيل إذا كانت المساحة متوقفة/مفقودة أو تعذرت قراءة حالتها. كما أصبح تحديث الإعلان مشروطًا ببقاء `slot_id` نفسه.
- تمت إعادة تسمية عدّاد لوحة الأدمن إلى «إعلانات بحالة نشطة» مع تنبيه بأن الرقم إرشادي ولا يتحقق من تداخل المواعيد.
- أضيفت اختبارات مساعدة للحالة النشطة والمتوقفة والمفقودة وفشل القراءة، واختبار لرسالة السعة الإرشادية.
- **SHA:** `93fff56e56eb5c00a683535ac6ee407e67a8498a`. **Quality Gate [48547774500]:** 113 ملفات / 634 اختبارًا ناجحًا؛ TypeScript وESLint وPrettier للملفات المعدّلة وStylelint وWebpack Build وQA fixture safety وVitest وnpm audit (0 vulnerabilities) وKnip وjscpd اجتازت. **CodeQL [48547774654] وInvariants [48547774365] وContext Map [48547774473]:** نجحت.
- Prettier للمستودع كاملًا ما زال يرصد formatting debt قديمًا غير حاجب؛ فحص الملفات المعدّلة ناجح. jscpd أبلغ عن 95 clone.
- **لا يغلق هذا الحارس مشكلة السعة الذرية:** الفحص ثم التحديث عمليتان منفصلتان، ولا يمنع اعتمادين متزامنين من تجاوز `max_concurrent`. هذا القيد ما زال مفتوحًا في `ADS-SLOT-SERVING-CAPACITY-01` ويتطلب حماية/معاملة قاعدة بيانات واختبارات QA مستقلة. لا توجد تغييرات DDL/DML أو كتابة على Supabase.
- RLS/pgTAP الفعلية وPlaywright والتحقق البصري على المعاينة الخاصة لم تُنفذ. لم تُغير إعدادات Netlify/Vercel ولم يحدث نشر.


## RLS-DUPLICATE-PUBLIC-READ-01 — 2026-12-11

**الأولوية: P3 — الحالة: FIXED IN DEVELOPMENT DATABASE + MIGRATION COMMITTED.**

- كشف التدقيق عن سياستين متطابقتين في كل من `ad_slots` و`subscription_plans`: نفس الأمر SELECT، ونفس الدورين `anon` و`authenticated`، ونفس الشرط `is_active = true`.
- أُزيلت النسختان الزائدتان فقط: `public_read_slots` و`public_read_plans`. بقيت `ads_slots_read` و`plans_public_read`، كما بقيت سياستا كتابة/إدارة الأدمن على الجدولين دون تعديل.
- أضيفت assertions داخل migration `20261211101642_deduplicate_identical_public_read_policies` للتحقق من استمرار سياسات القراءة العامة وسياسات الإدارة قبل اعتبار الترحيل ناجحًا.
- تحقق ما بعد التطبيق: إجمالي سياسات public **234 → 232**؛ تحذير Multiple Permissive Policies **139 → 137**؛ لا توجد جداول public بلا RLS؛ البيانات ثابتة عند **50 نشاطًا و3 اشتراكات**.
- لا تُدمج بقية السياسات المتداخلة آليًا؛ بعضها يفصل عمدًا بين وصول الأدمن والمالك وصاحب السجل والقراءة العامة. يجب تدقيق كل مجموعة وفق نموذج ملكية البيانات واختبارات السلوك.
- لا يغلق هذا البند تحذيرات SECURITY DEFINER أو إعداد Leaked Password Protection أو اختبارات RLS الشاملة.


## RLS-DUPLICATE-NOTIFICATION-ADMIN-01 — 2026-12-11

**الأولوية: P3 — الحالة: FIXED IN DEVELOPMENT DATABASE + MIGRATION COMMITTED.**

- أثبت فحص تعريفات الدوال أن `private.is_admin()` تستخدم `private.has_role(auth.uid(), 'super_admin')`، وهو نفس شرط دور المشرف الأعلى الذي كانت تنفذه سياسة `nt admin write`.
- أزيلت السياسة القديمة مع الإبقاء على `notif_types_admin_all` (بـ`USING` و`WITH CHECK`)، وعلى `notif_types_public_read`. وضعت migration assertion تمنع تسجيل الترحيل إذا تغيرت الشروط المتوقعة.
- التحقق: سياسات public **232 → 231**؛ تحذير Multiple Permissive Policies **137 → 122**؛ لا جداول public بلا RLS؛ البيانات لم تتغير (**50 نشاطًا، 3 اشتراكات**).
- تبقى المجموعات الأخرى ذات شروط ومسؤوليات مختلفة، وتحذيرات SECURITY DEFINER وLeaked Password Protection مفتوحة للمراجعة.


- **قراءة عامة بعد الترحيل:** smoke tests بدور `anon` و`authenticated` غير الأدمن نجحت: 4 خانات إعلانية نشطة، 13 باقة نشطة، و33 نوع إشعار؛ صفر خانات/باقات غير نشطة مرئية. الاختبار read-only داخل معاملة منتهية بـ`ROLLBACK`.


- **CI:** Quality Gate `3989` passed (build, QA fixture safety, unit tests, production npm audit, Knip, jscpd); CodeQL `2748`, Invariants `2472`, Context Map `2296` passed. RLS/pgTAP CI was explicitly skipped because no separate QA database is configured; do not report the full RLS suite as passed.

## HOST-NETLIFY-RUNTIME-ENV-VERIFY-01 — 2026-12-13

**الأولوية: P1 — الحالة: OPEN / RUNTIME READ-ONLY QA REQUIRED.**

- Netlify's 2026-12-06 key inventory verified five core variable names in `branch-deploy` **Builds scope only**; that did not prove server-side access in the deployed Next.js/Netlify Functions runtime.
- The successful 2026-12-13 Branch Deploy proves build/deploy but not that `SUPABASE_SERVICE_ROLE_KEY` and Upstash values are readable by server functions. Do not infer runtime secret scope from `npm run build` success.
- Next step is read-only validation using the existing private deployment: a read-only server-rendered Supabase-backed page and a guarded rate-limited read. No writes, seed, cleanup, auth mutation or migration. Do not create a new build solely for this check.
- Free-plan scope controls may be coarse-grained; do not upgrade to obtain granular scopes. Keep server variables marked secret and branch-scoped to the private main deployment context.


## QA-DB-CONNECTOR-AUTH-2026-12-20 — OPEN / BLOCKED

**Date:** 20 December 2026. **Scope:** read-only migration-list inspection on dedicated QA project `eah-qa`.

- Project metadata reports `ACTIVE_HEALTHY` (PostgreSQL 17.12, `eu-central-1`), but the read-only SQL/catalog request returned PostgreSQL `28P01: password authentication failed`.
- This proves an authentication failure on that connector operation; it does not prove the database is offline or establish the precise cause.
- The attempt stopped after the failure. No retry loop, SQL write, DDL, DML, migration, backup, credential edit or provider-setting change was performed.
- **Prevention:** verify the QA-only credential source through a trusted channel before retrying. Never place passwords or full connection strings in chat, Git, logs or this register.
- **Status:** OPEN — blocks QA catalog verification, backup/restore verification and subsequent schema work.


## GITHUB-MAIN-BRANCH-UNPROTECTED-2026-12-21 — OPEN / OWNER CONFIGURATION

- **Evidence:** GitHub branch metadata for `main` returned `protected=false`, protection `enabled=false`, and no required status-check contexts.
- **Impact:** the branch does not enforce Pull Request review or required CI before changes reach the default branch. This is a release-governance gap, not evidence of a code vulnerability.
- **Action:** record as an owner configuration task. Before broader collaboration/launch, add a main-branch ruleset requiring Pull Requests and the appropriate successful CI checks, prevent force-push/deletion, and define an explicit emergency bypass policy.
- **Limit:** connected GitHub integration is read-only for branch protection/ruleset administration; no settings were changed.
- **Status:** OPEN — owner must configure and verify in GitHub Settings.


## UI-ADMIN-MODERATION-MOBILE-TABS-01 — 2026-12-22 — FIXED — SOURCE/CI VERIFIED; AUTHENTICATED VISUAL QA OPEN

**Priority:** P2 — mobile admin usability.

- **Symptom:** the moderation section tabs and four status filters shared a CSS-module class; the late mobile grid override could conflict with the base flex declaration and unintentionally affect the four filters.
- **Root cause:** repeated `.tabs` selectors represented two distinct navigation components with different responsive layouts.
- **Fix:** the section navigation now uses `sectionTabs` and an explicit three-column mobile grid; the four state filters use `filterTabs`, remain a horizontally scrollable flex row and have touch-sized targets. The change spans `web/app/admin/moderation/moderation-tabs.tsx`, `moderation-filters.tsx` and `moderation.module.css`.
- **Verification:** latest source checkpoint `b388c586ae4e3687a281c096c96cd61e2f26b387`; Quality Gate [50963219179](https://github.com/NExB7R/EAH/actions/runs/50963219179) SUCCESS (149/149 files, 871/871 tests, TypeScript/ESLint/Prettier changed files/Stylelint/Webpack and static SQL guards). Public UI Smoke [50963219183](https://github.com/NExB7R/EAH/actions/runs/50963219183) SUCCESS (24/24), but the public no-database suite does not sign in as admin or visually exercise the protected moderation workspace.
- **Remaining boundary:** authenticated admin visual QA and live RLS/pgTAP remain unverified because QA has no application schema. No synthetic account or database fixture was created. Do not close the protected-role verification item on the basis of public smoke alone.
- **Prevention:** when responsive components share a visual pattern but have different layouts, give them distinct CSS-module selectors and verify the final cascade for each component independently.

## UI-ACTIVITY-CTA-DOCK-MOBILE-01 — 2026-12-22 — FIXED — CI VERIFIED / DEVICE VISUAL OPEN

**Priority:** P2 — mobile activity-detail usability.

- **Symptom:** the fixed order/contact CTA and the shared mobile navigation dock occupied the same bottom viewport region; the dock's higher stacking order could cover the CTA.
- **Root cause:** the CTA bar was fixed at `bottom: 0` with `z-index: 50`, while the shared dock uses the mobile-dock geometry and `z-index: 110`.
- **Fix:** source commit `613e71bd1728f3b2c9ca0bc316ce89e8eaad5a82` offsets the CTA above the dock using `--mobile-dock-height`, `--mobile-dock-inset`, `--mobile-dock-clearance` and the safe-area inset; reserves combined bottom space in the activity page; and caps the contact-choice list so it scrolls on short phones.
- **Verification:** Quality Gate, Stylelint, Webpack, CodeQL and the 24/24 public no-database Playwright smoke passed on cumulative source `b388c586`. No authenticated session or real-device visual check was performed; retain that boundary.
- **Safety:** CSS-only. No order/contact logic, data, permissions, database, hosting setting or deployment changed.


## LEGACY-CLEANUP-DRAFT-2026-11-14 — CONTAINED / INERT

- **Finding:** `docs/migrations/2026-11-14-cleanup-demo-data.sql` contained direct DELETE statements targeting demo businesses, test Auth users, phone-search logs and audit logs.
- **Context:** the file is in the historical documentation migration directory, not `web/supabase/migrations/`; repository search found no current workflow or application reference to it. Its applied state is unknown and must not be inferred.
- **Action:** converted the current file to a single exception-only PostgreSQL block. It now stops with an explicit archived-script error and contains no DELETE/UPDATE/INSERT/DDL statements. Added a classification note to `DATABASE_MIGRATION_LEDGER.md`.
- **Safety:** no SQL was executed against any database, no record was deleted, and Git history was not rewritten.
- **Status:** current working-tree file is inert. Historical versions remain in Git history; do not restore or copy the deleted statements.


## QA-ENCRYPTED-BACKUP-WORKFLOW-CHECKOUT-WORKDIR-2026-12-23 — FIXED IN SOURCE / RETEST PENDING

**Priority:** P1 — recovery-path blocker. **Evidence:** manually approved run [51438735547](https://github.com/NExB7R/EAH/actions/runs/51438735547), job [158950270287](https://github.com/NExB7R/EAH/actions/runs/51438735547/job/158950270287), workflow `.github/workflows/qa-encrypted-backup.yml`.

- **Symptom:** the approved run failed before the first shell step could start. GitHub reported that `/usr/bin/bash` could not start with working directory `/home/runner/work/EAH/EAH/web`; the `always()` cleanup step reported the same missing-directory error. No artifact was produced.
- **Confirmed root cause:** job-level `defaults.run.working-directory: web` applied to the validation step that runs before `actions/checkout`. The runner's `web` directory did not exist yet. The same default also made the final cleanup depend unnecessarily on the checked-out application directory.
- **Second defect found during review:** `EAH_QA_BACKUP_ROOT` was defined only in the export step, while the encryption step also reads it. Without an explicit step-level value, encryption would not find the generated dump directory even after checkout ordering was fixed.
- **Fix:** remove the job-level `working-directory`; keep Bash as the default shell; set `working-directory: web` only on the export step after checkout; pass the same `runner.temp/eah-qa-backups` path explicitly into the encryption step. Cleanup remains independent of the repository working directory.
- **Safety/evidence boundary:** the first validation shell and the cleanup shell could not start. The export script, `psql`, Supabase CLI dump, encryption and upload steps were not reached. No database connection/query, schema/data export, QA/Production write, plaintext dump or artifact was created. Environment protection was approved; secret values were not printed in the supplied failure view.
- **Prevention:** any step-level working directory must exist before the step starts. Steps before checkout and `if: always()` cleanup must run from the workspace root or an explicitly created directory. Variables shared across steps must be declared in every consuming step or at an allowed job scope.
- **Status:** FIXED IN SOURCE + CI VERIFIED on `3479348ae859`. Quality Gate [51439484592](https://github.com/NExB7R/EAH/actions/runs/51439484592), CodeQL [51439484519](https://github.com/NExB7R/EAH/actions/runs/51439484519), Invariants [51439484660](https://github.com/NExB7R/EAH/actions/runs/51439484660), and Full Git History Secret Scan [51439484840](https://github.com/NExB7R/EAH/actions/runs/51439484840) all SUCCESS. Manual retest, encrypted artifact verification and restore drill remain pending. Do not mark backup or restore complete until checksum/manifest verification and a successful disposable restore drill succeed.


## HOST-NETLIFY-PR-DEPLOY-PREVIEW-STATUS-2026-12-23 — CLOSED / CANCELLATION CONFIRMED

**Priority:** P2 — misleading external deployment status, with no published PR preview established. **Affected site:** Netlify `eah-app`. **Observed:** 23 December 2026.

- **Expected control:** root `netlify.toml` defines `[context.deploy-preview]` with an ignore command that exits successfully and states that PR Deploy Previews are disabled by owner policy. Netlify's official Ignore Builds documentation confirms that exit code `0` stops the build; exit code `1` continues it: https://docs.netlify.com/build/configure-builds/ignore-builds/.
- **GitHub status records:** Dependabot PR [#77](https://github.com/NExB7R/EAH/pull/77) head `318e7e1215fd31ccb56a62a5cdfdf601d9dc3be7` reported `netlify/eah-app/deploy-preview = success`, record `6b2c41b9157101e3138fe2ee`; PR [#78](https://github.com/NExB7R/EAH/pull/78) head `b49e1794aa7f6ae853c575b61e2267c9cb08c897`, record `6b2c41c69cef2d51eab3021a`; PR [#79](https://github.com/NExB7R/EAH/pull/79) head `bcf6e0d63aeeab7e6181a16507d34edf7acbdcd9`, record `6b2c41f1d13445101bdd90d8`.
- **Decisive provider evidence:** Netlify Bot comments on each PR explicitly state: `Deploy Preview for eah-app canceled.` Evidence: [PR #77 bot comment](https://github.com/NExB7R/EAH/pull/77#issuecomment-8010131820), [PR #78 bot comment](https://github.com/NExB7R/EAH/pull/78#issuecomment-8010138446), [PR #79 bot comment](https://github.com/NExB7R/EAH/pull/79#issuecomment-8010161933). The comments link to the three deploy detail records above; no preview URL was posted.
- **Interpretation:** the green GitHub commit status must not be read as proof that a page was built, uploaded to the CDN or published. It coexists with Netlify's explicit cancellation comments and the configured ignore command. Netlify's Deploy Previews documentation says a completed preview exposes its unique URL; no completed preview URL is evidenced here: https://docs.netlify.com/deploy/deploy-types/deploy-previews/.
- **PR quality state:** all three heads have completed Quality Gate, CodeQL and Invariants workflows with `success`. This is source/CI validation only; the database-security companion was NOT RUN and RLS/pgTAP remains SKIPPED. All three PRs remain open and unmerged. Do not auto-merge dependency changes; #78 upgrades ESLint 9 to 10, #79 upgrades jsdom 25 to 31, and #77 groups 12 npm updates.
- **Residual verification:** this resolves the specific ambiguity about the three PR Deploy Previews: cancellation is confirmed and no published PR preview has been established. It does not verify the privacy or environment-variable scopes of the separate `main` branch deploy. Verify those scopes in Netlify's secure dashboard before any app-source push that could build `main`.
- **Safety boundary:** no PR was merged; no Netlify setting, build, secret, environment variable, database, DNS, billing or production deployment was changed.

**Status: CLOSED — the three PR Deploy Previews were canceled. Keep the `[context.deploy-preview]` ignore control. The private `main` branch preview remains a separate, unverified hosting gate.**


## QA-PRIVATE-PHONE-SEARCH-HMAC-RLS-DISABLED-2026-12-30 — P1 — OPEN / EXPOSURE NOT VERIFIED

**Scope:** isolated QA project `qtuiklyvlboazwcgyvoz` only. **Observed:** 30 December 2026. **Method:** Supabase read-only table inventory across all schemas and extension/advisor inventory. No row payload was read.

- **Finding:** `private.phone_search_hmac_keys` reports `rls_enabled=false` and an aggregate row count of zero. Supabase's table advisor labels the disabled-RLS condition **CRITICAL** because client roles can bypass row policies if the relation is reachable through an exposed API schema.
- **Exposure boundary:** the `private` schema exists, but this review did not verify the project's PostgREST exposed-schema configuration or prove that this relation is reachable through the public Data API. No key material or row data was selected. Do not state that an actual HMAC key was read or leaked.
- **Risk:** if `private` is API-exposed or a broad server/database credential is misused, a disabled-RLS table could reveal or permit modification of search-HMAC key material. The fact that the current table is empty does not prove the policy is safe for future rows.
- **Do not auto-remediate:** enabling RLS without the intended server-only policies could break legitimate lookup behavior. Do not execute the advisor's suggested `ALTER TABLE ... ENABLE ROW LEVEL SECURITY` automatically. First inspect PostgREST exposed schemas and every function/server callsite, then design and test the exact least-privilege policy on a verified disposable QA restore.
- **Production boundary:** this finding is from the dedicated QA project and does not establish the same condition in Production. Production remains read-only and untouched.
- **Status:** OPEN — review PostgREST exposure and intended server-only access; no schema/policy/grant change authorized.



## QA-EPHEMERAL-RESTORE-DRILL-IMPORT-PARSE-2026-12-30 — CLOSED

**Priority:** P2 — CI/source-quality defect in the new restore utility; no database operation was reached.

- **Evidence:** Quality Gate run [52650232563](https://github.com/NExB7R/EAH/actions/runs/52650232563) on the initial restore-drill head failed at ESLint with a parsing error on line 2 of `web/scripts/qa-restore-drill.mjs`.
- **Root cause:** the newly added `node:fs` import line lacked its `from 'node:fs'` clause. A follow-up checksum-verification edit also required the `node:crypto` `createHash` import; the import list was corrected and then verified by TypeScript/ESLint.
- **Fix:** commits `32600787cb87d307b847203e40d0e1e1f66a074c` and `3ea9b5413c89438e9bacd18c92dc8b1138565358` restore the complete module imports.
- **Final verification:** Quality Gate [52652089078](https://github.com/NExB7R/EAH/actions/runs/52652089078), CodeQL [52652088982](https://github.com/NExB7R/EAH/actions/runs/52652088982), and Invariants [52652089023](https://github.com/NExB7R/EAH/actions/runs/52652089023) all **SUCCESS** on head `14bdffb105d82d692539569224c4dc55382d6eeb`.
- **Safety boundary:** the failed job stopped during source linting. No QA connection, export, restore, SQL, DDL, DML, Auth/Storage write, Production operation or deployment occurred.
- **Prevention:** keep every Node built-in import explicit and ensure strict lint/parser checks run before any database-oriented job is considered ready.

**Status: CLOSED — source import fixed and the final source CI suite passed.**

---

## QA-EPHEMERAL-RESTORE-DRILL-ACL-REGEX-TEST-2026-12-30 — CLOSED

**Priority:** P2 — false-negative assertion in the newly added offline QA safety test; no database operation was reached.

- **Evidence:** Quality Gate run [52651804709](https://github.com/NExB7R/EAH/actions/runs/52651804709) on head `7e731bb73dfafc79476ef80ebb8036a163f7df50` failed in `QA fixture safety tests`. The failing test asserted that the catalog snapshot SQL includes both `postgres` and `supabase_admin` in the default-ACL inventory.
- **Root cause:** the regular expression in `web/scripts/qa-restore-drill.test.mjs` was over-escaped, so it did not match the correct SQL source text. The SQL owner-role filter itself was correct.
- **Fix:** commit `14bdffb105d82d692539569224c4dc55382d6eeb` corrects the test expression to match the literal SQL predicate.
- **Final verification:** QA fixture safety tests and every subsequent Quality Gate step passed in [52652089078](https://github.com/NExB7R/EAH/actions/runs/52652089078); CodeQL [52652088982](https://github.com/NExB7R/EAH/actions/runs/52652088982) and Invariants [52652089023](https://github.com/NExB7R/EAH/actions/runs/52652089023) also **SUCCESS** on the same head.
- **Safety boundary:** this was a local Node assertion against the static catalog SQL string. The test failed before database-target guard tests, unit tests and any manual restore workflow; no Supabase connection or database write occurred.
- **Prevention:** regression assertions over SQL source should use the minimum necessary escaping and remain independently readable; the exact SQL predicate must be checked as source text rather than inferred from a test-only mock.

**Status: CLOSED — assertion corrected; final CI passed on the corrected source.**

**Scope correction — 30 December 2026:** a later review of Supabase CLI's current `dumpSchemaScript` established that the CLI intentionally comments out `ALTER DEFAULT PRIVILEGES FOR ROLE "supabase_admin"` during schema export. The restore must therefore reset and compare `postgres` defaults only; Supabase-managed `supabase_admin` defaults are retained from the pinned target image and are not part of source-dump parity. The historical test's regex escaping defect was real, but its earlier assumption that both owners belong in the restorable default-ACL inventory was too broad. The current regression test now asserts the `postgres`-only contract.

