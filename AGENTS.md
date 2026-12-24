# EAH — Project instructions

This is the entry point for every developer and AI session. Read it before changing code.
Canonical product, permission and security decisions live in the linked documents, not in old chat history.

## Required session bootstrap — every developer and AI session

1. From the repository root, run node scripts/session-start.mjs. It is a local, read-only Git inspection: it does not fetch, pull, switch branches, stage files, read environment files or contact providers.
2. Read docs/SESSION_STATE.md. It is the single current operational snapshot for release status, verified evidence, blockers and the next safe task. The live Git HEAD printed by the script takes precedence over any SHA recorded in a document. If the bootstrap reports `Session state: STALE` or `CHECK REQUIRED`, do not rely on its release/readiness claims: inspect current main and relevant CI, reconcile the evidence, and refresh this file before making project decisions. The warning is intentionally non-blocking and read-only; never suppress it by changing the recorded SHA without verification.
3. Read this AGENTS.md completely before changing code. A non-main branch is expected for feature, bugfix and security work; preserve and inspect the current branch and dirty tree before proceeding. Never discard unexplained work or switch branches with uncommitted changes.
4. Read only the domain references required by the task, using the index below. Do not read the entire historical session log or all progress archives as a substitute for checking current code and CI.
5. Inspect the target files, callers, tests and latest relevant CI on the exact commit. Select the target branch from the owner-approved release model in `docs/RELEASE_PROCESS.md`; never push directly to a long-lived branch. Use a reviewed PR, with only one writer touching a shared working tree at a time.

docs/SESSION_STATE.md replaces repeated session summaries as the current source of operational truth. docs/HANDOFF.md, docs/PROGRESS.md, docs/DEVLOG.md and docs/ERROR_REGISTER.md preserve decisions and evidence over time; their older snapshots are historical unless explicitly re-verified.

## Read domain references when relevant

- Product and roles: docs/PRODUCT_SPEC.md, docs/ROLES_MATRIX.md.
- Security and data access: docs/SECURITY.md, docs/DATABASE_RULES.md, docs/STORAGE_AND_MEDIA_ARCHITECTURE.md.
- Database or migrations: docs/DATABASE_MIGRATION_LEDGER.md, docs/qa/README.md, docs/qa/FIXTURE_COVERAGE.md, and the current QA/launch evidence linked from docs/SESSION_STATE.md.
- Architecture and code discovery: docs/ARCHITECTURE.md and generated docs/CONTEXT_MAP.md. Never hand-edit the context map.
- Testing and release: docs/QUALITY_GATES.md, docs/TEST_ENVIRONMENT.md, docs/LAUNCH_CHECKLIST.md and docs/operations/HOSTING_POLICY.md.
- Provider, purchasing or routing decisions: docs/PALESTINE_POLICY.md before adding, renewing, paying for or routing data through an external provider.
- Recovery, custody or succession: docs/PROJECT_CONTINUITY.md.
- UI and brand: docs/SACRED.md, docs/DESIGN_SYSTEM.md, docs/DESIGN_TOKENS.md and docs/HOME_BRIEF_2026_v2.md.

Do not use chat history, an old AI handoff or a date-stamped session note to override the current repository state or the owner-approved rules.

## Palestine solidarity and responsible sourcing

- Every developer and AI agent must follow `docs/PALESTINE_POLICY.md` before adding, renewing, paying for, or routing data through an external provider. The audit records unresolved dependencies; do not claim full boycott compliance until the exit and verification work is complete.

## Product lifecycle and development model (owner-confirmed 24 December 2026)

- EAH remains **pre-public-marketing**. Do not describe it as publicly launched. Production already contains records and assets; preserve them and never infer that they are disposable QA data.
- The owner-approved branch model supersedes the older 2 December direct-to-`main` workflow: `develop` is the QA integration branch; `main` is the stable Vercel Preview-only source; `production-release` is the intended Production source. Normal feature, bugfix and security work branches from `develop` and returns through a PR to `develop`. Only after QA acceptance may a reviewed `develop → main` PR update the stable Preview source. A separate owner-approved `main → production-release` PR updates Production source. A manual Production deployment from the exact approved SHA is a further, separate owner action.
- Hotfixes branch from `production-release`, enter it through a reviewed PR, then are reconciled to `main` and `develop`. No direct pushes to `develop`, `main` or `production-release`. Documentation-only changes use a reviewed PR to the branch that owns the release/operational policy; they do not promote application code.
- Do not create paid Supabase branches or extra projects without explicit approval. The connected Production project is never a QA target. Preserve all existing rows and objects; never use Production for fixtures, E2E, cleanup, migrations, Registry DDL or pgTAP.
- All database tests and fixture operations require a dedicated non-production Supabase project with its own Project Ref, URL and keys. Do not incur QA/branch costs without approval. When isolated QA is unavailable, report database/runtime checks as blocked or unverified and use read-only inspection plus static/unit checks only.
- Pre-launch status is not permission to expose secrets, skip authorization, mutate existing data or claim unrun tests. Keep migrations reviewed and separate from Git-only code changes.

## Product rules

- Exactly three registered roles: الأدمن (`super_admin`), البايع (`merchant`) and المشتري (`customer`). Visitor is an access state, not a fourth role. Use these exact Arabic labels in user-facing text; keep stored role keys unchanged.
- Keep stored role values and existing routes stable unless a reviewed migration and authorization tests explicitly require a change.
- Role, ownership, standing, verification, subscription, publication and order eligibility are separate facts. Never infer permissions from one another.
- Admin may create activities without an owner. Linking an existing user is optional and does not require that user's personal phone number.
- Draft/unpublished activities must never appear in public discovery or public activity detail pages.

## Repository and environment safety

- Follow `docs/RELEASE_PROCESS.md`: feature/bugfix/security branches start from `develop` and return by PR to `develop`; promotion to `main` and `production-release` requires its separate QA and owner-approval gates. Never push directly to a long-lived branch.
- Do not deploy, change Vercel settings, alter secrets or re-run workflows without a reviewed reason.
- Only one coding agent may write to the shared `main` working tree at a time. Do not let ChatGPT and local Codex edit the same checkout concurrently; inspect `git status` and `git diff` before switching tools.
- Never create synthetic accounts, activities, orders, uploads or other test data in the connected EAH Supabase project. The old `same-project-prelaunch` exception is disabled in code and must not be restored or bypassed, even with a Backup, allow-list or confirmation flag.
- Seeder and Cleanup may target only a dedicated non-production Supabase project whose Project Ref, URL and keys are distinct from EAH and match the explicit QA allow-list. Require a private Backup of that QA project, a service-role-only Fixture Registry, successful RLS/pgTAP boundary tests, and owner approval before creating a batch. Only newly registered synthetic rows may be removed; never alter existing accounts, businesses, orders, offers, trust history, historical QA rows or Storage objects. Do not send outbound messages or create active public announcements.
- Playwright E2E, RLS/pgTAP migrations and automated database mutation tests must also use that dedicated non-production project. Keep the CI guard that rejects the connected EAH Project Ref. If no separate QA project is available, these tests remain blocked/unverified; do not substitute the connected EAH database.
- Do not apply QA migrations, change RLS for test purposes, install Fixture Registry DDL, or perform fixture cleanup on the connected EAH project. Database changes to EAH itself require a separate explicit owner approval for the exact reviewed SQL operation and a verified recovery plan; that approval does not permit using EAH as a QA target.
- Treat service-role clients as server-only. Authenticate and authorize before using them; never expose private fields in public payloads.
- Never `cat`, print, grep values from, copy into prompts, or attach `.env`, `.env.local`, credential files, tokens, cookies or private keys. When checking configuration, report variable names and whether each is set; never report values.

## Owner-controlled environments and release lock (owner-confirmed 2026-12-24)

- **Environment map:** `develop` is the QA integration branch; `main` is the stable Vercel Preview-only source; `production-release` is the intended Vercel Production Branch/source. Normal `feature/*`, `bugfix/*` and `security/*` work branches from `develop` and returns by PR to `develop`. After QA acceptance, a reviewed PR promotes `develop → main`. A separate owner-approved PR promotes `main → production-release`. Production deployment is a further, distinct manual action from the exact approved `production-release` SHA.
- **Hotfixes:** branch from `production-release`; use a reviewed PR into `production-release`, then reconcile the accepted fix to `main` and `develop`. No direct pushes to any long-lived branch.
- **Production and QA are separate Supabase projects.** Primary EAH Production ref: `npmpiivmdksdirrumbmt`. Isolated QA ref: `qtuiklyvlboazwcgyvoz`. Preview/QA must never use Production URL, publishable key, Service Role key, rows, Auth users or Storage. Do not copy Production data into QA.
- Current QA project is ACTIVE_HEALTHY but has zero EAH application tables and zero application migrations. A QA encrypted backup passed checksum verification, but remote restore and reproducible clean schema bootstrap remain NOT VERIFIED. Database security CI and RLS/pgTAP are SKIPPED/NOT RUN until this is repaired. No test or migration may be directed at Production as a substitute.
- Production is preserved as the live user-facing database. Its current migration ledger has 104 applied migrations; the source has 10 more migrations not yet applied. Existing records and Storage must be preserved. No DDL, DML, Auth, Storage, cleanup or migration without an exact target, backup/recovery proof and separate owner approval.
- **Vercel is the only approved hosting provider.** Project `eah` is linked to `NExB7R/EAH`; team `eah-74a0` is Hobby. All Git deployments remain globally disabled in `web/vercel.json`. No Preview/Production deployment is authorized until commercial-plan eligibility, QA schema/restore, QA-only credential provenance and Dashboard settings are verified.
- Intended Vercel routing after all gates: Production Branch = `production-release`; `main` is the only automatic Preview branch; `develop`, `production-release` and all other branches remain excluded from Git-triggered deployment. The intended repository rule is `git.deploymentEnabled: { "*": false, "main": true, "production-release": false }`. This is a target policy, not yet applied.
- Production deployment is a separate manual action from the approved `production-release` SHA. Do not merge, promote, alias, roll back or deploy Production without the owner's explicit release request. A successful Preview is not Production approval.
- Vercel team `eah-74a0` remains on Hobby. EAH plans advertisements and paid packages; do not use Hobby for EAH commercial hosting absent written Vercel approval for this exact use or an owner-approved eligible plan. Never upgrade, add a card, buy credits or enable auto-recharge without explicit budget approval.
- The last Vercel Preview attempt failed closed because Preview lacked its own QA-only `SUPABASE_SERVICE_ROLE_KEY`. Never copy the Production key. Existing Preview third-party variable values were not decrypted or compared; QA provider/account provenance remains UNVERIFIED.
- Before enabling `main` Preview, verify Vercel Production Branch = `production-release`, Root Directory `web/`, SSO/protection, ignored-build rules, Cron inventory and every Preview/Production environment scope in the Dashboard. Keep deployment lock until commercial eligibility and QA gates are independently closed.
- GitHub `develop`, `main` and `production-release` currently require owner-configured branch protection; no direct push, force-push or deletion should be allowed. Require PR review and current source CI checks, with explicit owner approval for `production-release`.
- Release tags use `vMAJOR.MINOR.PATCH` and are created only for a Production release after deployment verification. QA/Preview commits do not receive stable version tags. Existing `archive/*` tags are historical and must not be rewritten.
- See `docs/RELEASE_PROCESS.md` for the authoritative branch, Supabase, release-note and PWA update workflow.

## Automatic incident and decision capture (required)

Documentation of material incidents is part of the task, not an optional follow-up. The owner does not need to ask for it.

- Automatically record meaningful defects, regressions, misleading failures, CI/build/deploy incidents, security/privacy findings, data-integrity risks, failed approaches, near misses, and operational decisions that affect future work.
- Use the project records consistently: `docs/SESSION_STATE.md` is the **only current operational snapshot**; `docs/ERROR_REGISTER.md` records symptoms, root cause, severity/status, evidence, remediation and prevention; `docs/DEVLOG.md` records chronological changes and verification. `docs/PROGRESS.md`, `docs/HANDOFF.md`, `docs/NEW_SESSION_BRIEF.md` and `docs/SESSION_LOG.md` are historical/archive records and must not become competing status summaries. Update the canonical state file when the next safe action or release status changes. Update `docs/DEVELOPMENT_GUIDE.md` and this file when a lesson becomes a reusable operating rule.
- Record the finding in the same task once evidence supports it. Include the date, affected scope, exact commit/run/deploy IDs, relevant log evidence, confirmed root cause versus hypothesis, fix or rejected workaround, regression/prevention rule, verification performed, and anything still unverified.
- Record failed or temporary mitigations too, including why they were used and when/how they were removed. Do not leave a risky temporary override undocumented.
- Distinguish a real code/build failure from a provider's intentional skip, cancellation, rate limit, account block, or missing test environment. `SKIPPED`, `CANCELED` and `UNVERIFIED` are not synonyms for a passing check.
- Preserve historical entries; add dated records and mark superseded status explicitly rather than silently rewriting the history. Never include secrets, tokens, private keys, credential values or private personal data in documentation.
- Small routine edits do not need an incident entry, but every material operational/security/quality lesson must be captured without waiting for a separate owner request.

## Engineering contract

- TypeScript strict mode. Do not introduce `any`, ignored errors, casual type assertions, swallowed write failures or untracked fire-and-forget mutations.
- Validate untrusted server input with schemas; enforce authorization in each server action/route and at the database boundary where applicable.
- Public reads use explicit field allowlists. User-specific responses are `private, no-store`; never cache authenticated HTML, RSC payloads or account/admin APIs in the service worker.
- Use shared EAH design tokens and existing UI primitives. Keep RTL, keyboard navigation, visible focus, touch targets, responsive layouts and reduced-motion behavior.
- Prefer small focused modules, one source of truth per behavior, typed result contracts and explicit error states.

## Required quality loop

1. Trace the caller, data source, permissions, cache behavior and related routes before editing.
2. Make the smallest coherent change and add regression coverage for the defect/invariant.
3. Run TypeScript, ESLint, Prettier, Stylelint, unit tests, build, production dependency audit and dead-code/duplication checks.
4. Review the diff for authorization bypass, private-data exposure, race conditions, failed writes, mobile overflow, keyboard access and reduced-motion support.
5. Inspect GitHub Actions on the exact commit. Separate runner/setup failures from real test/build failures.
6. Update the relevant docs automatically: log material incidents and decisions in the Error Register/Devlog, refresh Progress and hand-off state when affected, and regenerate the context map after structural changes.
7. Report the exact SHA, changes, checks, unverified areas and safe test environment.

A task is not done just because code was written. It is done after the relevant automated checks and isolated runtime/database checks pass.

### Vercel guard verification status — 2026-12-13

The Vercel repository-level deployment guard was added after the last observed Vercel deployment. Its existence in Git does not prove the dashboard is correctly rooted at web/ or that the live Git integration is disabled. Treat this as an open pre-deployment verification gate; do not create a test deployment.

## Commercial hosting compatibility gate (owner approval required)

- Vercel Hobby is restricted by current Vercel Terms/Fair Use to personal, non-commercial use. EAH is a business/discovery platform with planned advertising and paid packages; do not approve Hobby for a public/commercial EAH deployment unless Vercel confirms in writing that the exact use is permitted. A pause expiring does not change plan eligibility.
- Never upgrade to Pro, buy credits, change billing, or enable auto-recharge without the owner's explicit budget approval. Select a commercially compatible plan/provider first.
- Netlify has been retired from EAH hosting and the owner confirmed the GitHub repository/site integration was detached on 24 December 2026. Do not treat Netlify as an active fallback or reconnect it without a new owner decision.


## Vercel Preview gate — current owner-approved routing

- Vercel is the only intended host; Netlify has been detached and is not a fallback.
- Hobby is not approved for EAH's planned commercial use absent written Vercel approval for this exact use or an owner-approved commercially eligible plan. Do not upgrade, alter billing or deploy without separate owner approval.
- Review Vercel's current Model Training terms and the EAH team's effective preference before uploading private source, business or customer data. Do not assume an opt-out is active without reading the actual team setting.
- No Preview may run until the isolated QA project has a verified private backup, full application schema baseline, required migrations and successful RLS/pgTAP tests. The QA Service Role key must be set directly in Vercel Preview scope.
- Keep Vercel SSO protection and Git auto-deploy locks enabled. Never expose Production service-role credentials to Preview or Development.


## Terminal-first collaboration and professional hand-off (owner-confirmed 2026-12-21)

- Prefer the local terminal for Git status, safe repository inspection, focused Git operations and lightweight targeted tests.
- When a command is needed, provide a short copy-ready block and explain every line in plain Arabic, including what a normal result looks like.
- Do not ask the owner to edit source files manually as a routine workaround. Make a focused reviewed patch and provide a small terminal verification step.
- Use GitHub Actions for heavyweight builds and full test suites. A previous local build hit `SIGILL`; do not repeatedly request a full local build.
- The owner's workstation has limited resources. Do not ask the owner to install or run Docker/Podman, PostgreSQL Server, or heavy local database containers for QA/restore. Keep database restore exercises remote, isolated and disposable; until a safe target is approved and the restore passes, record restore as NOT VERIFIED.
- Do not claim access to the owner's local terminal unless a real terminal session is available.
- Explain the purpose of material changes and what remains unverified. Keep explanations direct and suitable for a project owner learning the system.
- Keep repository documentation professional and project-focused; do not include private personal details or characterize the owner's education or experience.
- Never create fake/disposable Auth users or synthetic persisted activities, offers, orders, uploads or fixture batches. Prefer source/unit tests, static checks, read-only catalog checks and non-persistent mocks.
- Do not treat `SKIPPED`, `CANCELED` or `NOT RUN` as successful validation.
