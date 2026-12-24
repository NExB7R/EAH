# Current release status — 24 December 2026

**<span style="color:red">NO-GO</span> for public marketing launch.** The repository has strong source-level CI, but the isolated QA database, Production migration/security drift, commercial hosting eligibility, branch protection and runtime acceptance gates are still open. Preserve every existing Production row, account and Storage object.

## Verified Git and CI state

- `main`: `16c490a75eed93ee09743a6369a52dc2517c22c4`. PRs #91 and #101 were documentation-only. PR #101 records the owner's confirmation that Netlify was detached. Full Git History Secret Scan [51478815280](https://github.com/NExB7R/EAH/actions/runs/51478815280) passed on this exact SHA. No application code was promoted and no Vercel deployment exists for this update.
- `develop`: `1aba2b0948a8d5247a73c7321c8a4ab4e424b6f5`. Quality Gate [51480517144](https://github.com/NExB7R/EAH/actions/runs/51480517144), CodeQL [51480517168](https://github.com/NExB7R/EAH/actions/runs/51480517168), Invariants [51480517276](https://github.com/NExB7R/EAH/actions/runs/51480517276) and Full Git History Secret Scan [51480517261](https://github.com/NExB7R/EAH/actions/runs/51480517261) all passed. Database security tests were **NOT RUN** and RLS/pgTAP was **SKIPPED**; this does not establish database security.
- `production-release`: `f92a5b50b627660ef4036adff4fec152583530bc`. No production-source promotion or deployment occurred.
- **Open QA ACL PR:** [#114](https://github.com/NExB7R/EAH/pull/114), head `980c6fc966673cace1ae1f1b0b2cd2723fb8e173`, adds fail-closed inspection for table, sequence and function defaults, implicit PostgreSQL `PUBLIC EXECUTE`, and inherited browser-role privileges. At the last exact-head check, CodeQL, Invariants and Secret Scan passed; Quality Gate was still running. It remains unmerged pending complete checks and review. It does not mutate the database.
- No GitHub protections are active: `develop`, `main` and `production-release` all report `protected=false`; repository Rulesets are empty. Owner must enable PR/review/required-check protections, disallow force-push/deletion and require explicit approval on `production-release`.

## Hosting and data gates

- **Vercel is the only intended host.** Team `eah-74a0` remains Hobby, and commercial eligibility for EAH's planned ads/paid packages is unresolved. [Issue #93](https://github.com/NExB7R/EAH/issues/93) tracks written approval or a commercially eligible plan and Model Training preference verification. No billing, preference, environment, domain or deploy change has been made.
- Git deployments are globally locked by `web/vercel.json`. Intended routing: `main` is the sole Preview branch; `production-release` is the Production source; `develop` is not deployed. Actual Dashboard branch/root/environment settings still require read-back before any Preview.
- The owner confirmed Netlify was detached from the repository/site; [issue #92](https://github.com/NExB7R/EAH/issues/92) is closed. Do not reconnect it or treat it as a fallback.
- QA Supabase ref `qtuiklyvlboazwcgyvoz` is ACTIVE_HEALTHY but has zero EAH tables/migrations. The encrypted backup checksum is verified; a remote PostgreSQL 17 restore drill is NOT VERIFIED. The canonical schema/manifest remains `NOT_READY`; QA default ACLs are still unsafe and have not been changed. No DDL or migrations are authorized.
- Production Supabase ref `npmpiivmdksdirrumbmt` has 104 recorded migrations; 10 timestamped source migrations are absent from that ledger. Production contains existing data and must not be used for QA. No Production migration, row change, Auth/Storage operation or cleanup is authorized.
- The 20 MiB Vercel Function request-body beta is not a Hobby workaround: current docs require Pro/Enterprise, Fluid Compute and Performance (4 GB) memory, and Routing Middleware receives no body when enabled. Edge functions remain at 4.5 MB. EAH order attachments (5 MiB), comment images (up to 5 MiB) and transcription/voice (up to 10 MiB) need a tested provider-neutral signed direct-upload design. See [Vercel limits](https://vercel.com/docs/functions/limitations).
- A Preview-only QA Service Role credential and third-party Preview credential provenance remain unverified. Never copy Production credentials into Preview.

## Product/runtime acceptance still open

- Complete create → publish → search → detail journeys for admin, seller and buyer have not been verified against the isolated QA database.
- CSP, Supabase session refresh, role separation, PWA manifest/service worker, media delivery, authenticated order attachments and actual Vercel runtime behavior require private Preview/browser QA after infrastructure gates close.
- The seasonal admin/home integration still has query-parameter and persisted-mode gaps; the protected homepage fix remains separately reviewed work before the Ramadan/Eid campaign.
- Signed-in Updates and user-approved PWA refresh remain draft in [PR #115](https://github.com/NExB7R/EAH/pull/115) (with older duplicate PR #111). They are not merged or accepted for release. Closed PR #81 is historical.
- Keep `middleware.ts` until a tested Next.js Proxy migration proves CSP, Supabase cookie refresh and protected-route behavior.

**Release rule:** Do not promote `develop → main`, promote `main → production-release`, enable Vercel deployments, deploy Production, or write any SQL until the relevant QA, hosting and owner-approval gates are independently satisfied. A green source CI run does not replace database or runtime validation.

See [read-only launch recheck](operations/READ_ONLY_LAUNCH_RECHECK_2026-12-24.md), [Vercel Preview setup](operations/VERCEL_PREVIEW_SETUP_2026-12-16.md), [QA bootstrap report](operations/QA_PROJECT_BOOTSTRAP_2026-12-16.md), [database migration ledger](DATABASE_MIGRATION_LEDGER.md), and [release process](RELEASE_PROCESS.md).

---

