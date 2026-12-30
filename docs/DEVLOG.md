## 2026-12-30 — Production migration and read-boundary reconciliation

- Read-only Production ledger returned 114 applied migrations, latest `20261227022707`. Compared 31 timestamped migration filenames on current `main` by migration name: 29 match. The order-request hardening source filename is not recorded as applied, but an alternate applied migration `20261227022707_restrict_order_request_insert_to_server` has already installed the equivalent live trigger/function and removed anon/authenticated table/column INSERT grants. Verified trigger enabled, zero browser insertable columns, `service_role` table INSERT retained; function definition checks registered identity, published/non-QA business, merchant role, active settings and derives server-side state/deadlines. Do not replay source migration blindly.
- The only remaining source migration not found by name or equivalent policy predicate is `20261211121000_scope_branch_and_location_reads_to_public_businesses`. Production `business_branches`/`business_locations` each have zero rows, RLS enabled and no table SELECT grants, but anon/authenticated have column SELECT on 13/7 columns; current branch/location policies check active/published parent but do not explicitly use `private.is_public_non_qa_business`. Parent businesses RLS currently filters public non-QA reads, so no current row disclosure was found. Keep hardening open before any child rows are introduced.
- Current Production Security Advisor: 0 Critical; warnings include 5 anon and 43 authenticated SECURITY DEFINER routines, leaked-password protection disabled, 114 multiple-permissive-policy combinations; informational findings include 9 RLS-enabled/no-policy and 68 unused indexes. No blanket revokes, policy drops or index deletions.
- No Production/QA writes, migrations, grants, extensions, row changes, account operations or provider settings occurred.

---

## 2026-12-30 — Final source CI passed; documentation handoff synchronized

- The consolidated one-commit PR #180 source tree passed final Quality Gate [52661777142](https://github.com/NExB7R/EAH/actions/runs/52661777142), CodeQL [52661777164](https://github.com/NExB7R/EAH/actions/runs/52661777164) and Invariants [52661777226](https://github.com/NExB7R/EAH/actions/runs/52661777226) — all SUCCESS.
- Final Quality Gate included TypeScript, ESLint, Prettier (changed files and baseline), Stylelint, Webpack build, QA fixture safety, QA database-target guards, read-only SQL scanner, RLS suite read-only checks and coverage inventory, Unit Tests, production-only npm audit, Knip and jscpd. Database-security companion and RLS/pgTAP remained SKIPPED/NOT RUN.
- PR #180 is one commit based directly on `main`, with 11 changed files. It remains open, Ready for review, mergeable, unmerged and undispatched.
- Exact catalog snapshot SQL was separately executed as a read-only SELECT against QA PostgreSQL 17.12 and returned valid JSON; the unsupported-feature and dependency preflights were checked by aggregate-only SELECTs. This is not a restore or behavioral test.
- Restore remains NOT RUN / NOT VERIFIED. No Production/QA DDL, DML, migration, grant, extension, role, Auth/Storage write, deployment, DNS, billing, Vercel setting or GitHub branch-protection change occurred.

---

## 2026-12-30 — Live QA catalog query validated read-only

- Executed the exact `CATALOG_SNAPSHOT_SQL` from the restore utility against QA PostgreSQL 17.12, wrapping it to return only JSON validity and category counts. It returned valid JSON across all 23 required catalog inventories; no row data or function definitions were surfaced.
- Read-only result counts: 87 public/private relations, 910 columns, 335 indexes, 231 policies, 173 routines, 58 triggers, 190 column ACL entries, 178 type ACL entries, 998 relation ACL entries, 183 function ACL entries, 6 schema ACL entries, 10 postgres default ACL entries, one publication and six event triggers. Sequence definition and ownership inventories are both valid and currently empty for application schemas.
- Separate aggregate-only QA preflight found zero unsupported inheritance/partitioning, domain/range/standalone/custom base types, custom collations/operators/opclasses, extended statistics or foreign tables; 89 base-type catalog rows are generated arrays and are excluded from the custom-base-type rejection count.
- This is a source-side read-only SQL/catalog validation, not a restore, cross-database parity result, pgTAP/RLS behavioral test or application E2E. No DB object/data/role/ACL/extension/Auth/Storage state was changed.

---

## 2026-12-30 — Release engineering, CI and hosting posture rechecked

- Final source CI on PR #180 head `fcba62335b35154ad9a3ca90094698f46e0e830d`: Quality Gate [52656999200](https://github.com/NExB7R/EAH/actions/runs/52656999200), CodeQL [52656999041](https://github.com/NExB7R/EAH/actions/runs/52656999041), and Invariants [52656999073](https://github.com/NExB7R/EAH/actions/runs/52656999073) all SUCCESS. QA database security companion remains NOT RUN and RLS/pgTAP remains SKIPPED. PR #180 remains open, Ready for review, unmerged and undispatched; schema restore remains NOT VERIFIED.
- Read-only GitHub branch audit: `main`, `develop` and `production-release` are all unprotected, with no required checks and no repository rulesets. Repo visibility is Public. No branch protection was configured in this session.
- Read-only Vercel audit: team `eah-74a0` remains Hobby. The latest deployment targeted to Production is READY but dates to 14 November 2026 and was built from `main` SHA `62e152d3a1d834416a4a307a279a9403298fb18f`. The latest READY Preview is 29 December from `feature/brand-lamp-motion-preview-2027`; a READY Preview from `develop` exists from 28 December. The current Project → Git production-branch setting was not present in tool readback and must be verified in Dashboard.
- Vercel's current Hobby terms restrict that plan to personal/non-commercial use. EAH's intended paid listings/advertising are commercial, so the owner must approve the appropriate paid hosting plan before a commercial public beta. Section 3 also allows model training and third-party sharing of Hobby `Your Content`; paid Pro has Model Training off by default unless opted in. The owner must review the content categories and DPA before any real-user beta. No billing, Model Training or plan change was made. Official reference: https://vercel.com/legal/terms.
- Preview-scoped metadata records now include `SUPABASE_SERVICE_ROLE_KEY`; its value was not decrypted or tested. Third-party Cloudinary/OpenRouter/Upstash/Turnstile records are present across environments, but values and account/project provenance were not decrypted or compared. No credential was read or edited.
- Reconfirmed the owner-approved source flow: `develop` = QA integration; reviewed `develop → main` = stable Preview source; separate reviewed `main → production-release` = intended Production source; production deployment from the exact approved SHA is an additional separate action. A historical 24 December entry below records an earlier branch interpretation and is superseded by this owner-approved flow.
- No GitHub branch protection, Vercel setting, deployment, secret, domain, DNS, billing or Supabase database setting was changed. Current launch decision remains NO-GO.

---

## 2026-12-30 — Restore drill extension parity and cleanup hardening

- A deeper review of the current Supabase CLI `dumpSchemaScript` confirmed that `supabase db dump` excludes the managed `extensions` schema and extension-owned schemas. A further ACL review found column-level and custom-type grants were not in the original comparison, so the catalog snapshot now compares both. Sequence ownership edges and an object-owner inventory (schemas, relations, types, routines, extensions, publications and event triggers) are also in the catalog snapshot. The restore preflight fails closed on non-platform database roles and unsupported catalog features (inheritance/partitioning, domains/ranges, standalone custom types, collations/operators/opclasses, extended statistics and foreign tables), all of which have zero findings in the current QA schema. The earlier catalog comparison would therefore fail on QA's `pgtap` 1.3.3 and `fuzzystrmatch` 1.2 because a fresh image template does not activate those extensions automatically.
- Updated the restore utility to inventory source and target extensions, create missing non-platform application extensions in the disposable target at the exact QA version/schema/owner using scoped `SET ROLE`, and fail closed on version/schema/owner drift or unsupported extension schemas. `supabase_vault` and system `plpgsql` are excluded from app-extension parity because Vault and its secrets are outside this schema-only drill. It now also rejects public/private routines, views, policies or triggers referencing excluded Vault objects; current read-only QA checks found zero such dependencies.
- Added regression tests for missing-extension provisioning, exact version/schema matching, Vault/system-extension exclusions and malformed catalog input.
- Hardened cleanup ownership: `EAH_QA_RESTORE_ROOT` must resolve to the dedicated `eah-qa-restore-drill` child under the OS/GitHub runner temp root before the script may remove it. Restore preparation now preserves the template `public` schema and internal `supabase_admin` default ACLs, dropping only the disposable template's `public.schema_migrations` marker. Arbitrary or parent paths are rejected.
- Latest read-only QA security recheck: `private.phone_search_hmac_keys` still has RLS disabled and zero rows, but no direct table privileges for `anon`, `authenticated` or `service_role`; the phone-search SECURITY DEFINER RPC is executable by `service_role` only. Supabase Dashboard Exposed Schemas remains unverified. Evidence updated in `ERROR_REGISTER.md`; no RLS or ACL change made.
- Updated the restore runbook and schema-only drill record. The workflow remains manual-only, unmerged and undispatched. The extension preparation and cleanup changes are source-only; no QA/Production SQL, extension, role, ACL, row or deployment change occurred. CI on the current head is the next verification gate.

---

## 2026-12-24 — QA/Production release model and Netlify retirement

- Owner clarified the operational model: experiment in a dedicated QA environment, approve changes, then release only selected work to the stable Production environment.
- Created Git branch `develop` from the latest `main` after the hosting-removal source commit passed all required source CI checks.
- Authoritative branch plan: `main` = Production source; `develop` = QA/Preview integration; `feature/*` and `bugfix/*` PR into `develop`; `hotfix/*` PR into `main` and reconcile back.
- Production deployment remains manual from the exact approved `main` SHA. Stable tags use `vMAJOR.MINOR.PATCH` only after Production verification; no release tag exists yet.
- Supabase Production ref `npmpiivmdksdirrumbmt` has 104 applied migrations and existing data; QA ref `qtuiklyvlboazwcgyvoz` has zero public tables and zero migrations. No SQL, DDL, DML, Auth, Storage or data changes were made.
- Read-only review found Production `public.release_notes` table has zero rows and authenticated lacks SELECT privilege despite a read RLS policy; QA does not have the table. Track/repair through a canonical migration and QA first; no DB mutation was performed.
- Current Service Worker uses `skipWaiting: true`, so user-visible update consent is not implemented. Record the branded update-available prompt and controlled reload as a required PWA feature.
- Retired Netlify source/dependency cleanup commit: `afa6dac19ae825702ee6922717aa8dbe2089698f`. Quality Gate, Public UI Smoke, CodeQL, Invariants, Context Map and full-history secret scan all succeeded.
- Vercel remains Hobby and Git deployments remain globally locked. No Preview/Production deployment, plan upgrade, secret edit, alias/domain/DNS change or paid operation occurred.


## 2026-12-30 — QA inventory correction and schema-only ephemeral restore workflow

- Rechecked the exact QA project with read-only Supabase table/extension inventories across all schemas. QA is not empty: 127 relations across auth (27), vault (1), realtime (3), storage (10), public (85) and private (1). The prior 26 December note claiming zero public application tables is superseded.
- Aggregate-only counts show one Auth user, five Storage buckets and several Auth session/token rows; no personal row payloads, email values, identifiers, passwords, token values, file paths or object contents were fetched. QA has no EAH public migration ledger and no EAH migration records.
- Confirmed pgtap 1.3.3 is installed, but no RLS/pgTAP suite has executed.
- Supabase read-only advisor/catalog reports `private.phone_search_hmac_keys` with RLS disabled and zero rows. Whether the `private` schema is PostgREST-exposed is NOT VERIFIED. No RLS/ACL/DDL remediation was applied; finding recorded in ERROR_REGISTER.md for separate review.
- Added optional `includeRoles` and `includeData` switches to the existing QA exporter; default values preserve the encrypted backup workflow behavior. A schema-only regression verifies the ephemeral restore mode creates only `schema.sql`, with no roles or row data.
- Added a manual-only `qa-ephemeral-restore-drill.yml` workflow using the existing QA-only GitHub Environment secret and a pinned Supabase PostgreSQL 17 container bound to loopback with no persistent volume. The pinned image seeds the required empty Auth/Storage support baseline; the drill verifies `auth.users` remains empty. Before restore, it clears inherited default privileges for all API roles (`anon`, `authenticated`, `service_role`) under `postgres` only in the temporary target. The pinned image's platform-managed `supabase_admin` defaults are preserved because Supabase CLI strips their default-ACL statements from schema dumps. The script validates both source QA project ref and exact local target URL, restores the schema, compares detailed catalogs, and removes the temporary export/container. No artifact is uploaded.
- The new drill excludes all application rows, Auth data, Storage schema/data/objects, database roles/password hashes and Vault secrets. It validates schema reconstruction only; it does not prove row-data recovery, migration provenance, pgTAP/RLS behavior or app role journeys.
- The workflow has not been dispatched. Restore remains NOT RUN / NOT VERIFIED until a successful GitHub Actions run is available after merge to the default branch and manual owner dispatch.
- No QA/Production SQL, DDL, DML, migration, row mutation, Auth/Storage write, deployment, DNS, billing, secret read or provider setting change occurred.



## 2026-12-30 — Schema-only restore drill source CI passed

- Final source head before this documentation consolidation: `14bdffb105d82d692539569224c4dc55382d6eeb`.
- Quality Gate [52652089078](https://github.com/NExB7R/EAH/actions/runs/52652089078) SUCCESS, including the corrected default-ACL regression, QA safety tests, build, unit tests, production npm audit, Knip and jscpd.
- CodeQL [52652088982](https://github.com/NExB7R/EAH/actions/runs/52652088982) SUCCESS; Invariants [52652089023](https://github.com/NExB7R/EAH/actions/runs/52652089023) SUCCESS.
- Two source-CI defects were detected and closed before review: the restore script's malformed Node import and an over-escaped default-ACL test regex. Evidence and prevention are recorded in `docs/ERROR_REGISTER.md`.
- At this earlier checkpoint PR #180 was still Draft; the later review-ready update is recorded below. It remained unmerged and undispatched. Source CI is not a restore drill. No QA/Production SQL, DDL, DML, Auth/Storage write, migration, deployment or provider-setting change occurred.


## 2026-12-30 — PR #180 ready for review

- After the final documentation commit, Quality Gate [52652599530](https://github.com/NExB7R/EAH/actions/runs/52652599530), CodeQL [52652599548](https://github.com/NExB7R/EAH/actions/runs/52652599548), and Invariants [52652599529](https://github.com/NExB7R/EAH/actions/runs/52652599529) all passed on head `48a69f67da80f753d56caf73b58c62f0057d2a3e`.
- PR [#180](https://github.com/NExB7R/EAH/pull/180) was changed from Draft to **Ready for review**. It remains open, mergeable and unmerged.
- The manual restore workflow has not been dispatched. The schema-only restore remains NOT RUN / NOT VERIFIED. No QA/Production mutation, deployment or provider change occurred.
