# EAH — Project instructions

This is the entry point for every developer and AI session. Read it before changing code.
Canonical product, permission and security decisions live in the linked documents, not in old chat history.

## Required session bootstrap — every developer and AI session

1. From the repository root, run node scripts/session-start.mjs. It is a local, read-only Git inspection: it does not fetch, pull, switch branches, stage files, read environment files or contact providers.
2. Read docs/SESSION_STATE.md. It is the single current operational snapshot for release status, verified evidence, blockers and the next safe task. The live Git HEAD printed by the script takes precedence over any SHA recorded in a document. If the bootstrap reports `Session state: STALE` or `CHECK REQUIRED`, do not rely on its release/readiness claims: inspect the relevant current branch and CI, reconcile the evidence, and refresh this file before making project decisions. The warning is intentionally non-blocking and read-only; never suppress it by changing the recorded SHA without verification.
3. Read this AGENTS.md completely before changing code. Normal feature/bug-fix work belongs on a short-lived branch based on develop; releases and hotfixes follow docs/RELEASE_PROCESS.md. Preserve and inspect dirty or unexpected branch state; never discard unexplained work.
4. Read only the domain references required by the task, using the index below. Do not read the entire historical session log or all progress archives as a substitute for checking current code and CI.
5. Inspect the target files, callers, tests and latest relevant CI on the exact commit. For routine work, branch from develop and open a PR back to develop; do not push routine work directly to main or develop. Follow docs/RELEASE_PROCESS.md for releases and hotfixes.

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

## Product lifecycle and active-data boundary (owner-confirmed 2026-12-24)

- EAH has not had its public marketing launch. The owner confirms that Production is already used for work with real users. These facts are separate: pre-public-launch does not mean Production is empty, disposable or test-only.
- Treat every existing Production row, Auth account, Storage object, audit record and operational setting as live user/business data. Preserve it. Do not bulk-delete records based on labels or old demo/QA classifications; review exact records under a separately approved recovery/cleanup plan.
- Normal work uses `develop` as the QA integration branch. Short-lived `feature/*` and `bugfix/*` branches start there and return by reviewed PR. After code/QA acceptance, a reviewed `develop → main` PR updates the stable Vercel Preview source.
- `main` is Preview-only; it is not the Production branch. `production-release` is the intended protected Production source, but GitHub currently reports it unprotected. It is updated only by an owner-approved `main → production-release` PR after the explicit release decision; owner must configure branch protection first. Do not push directly to `main` or `production-release`.
- An emergency Production fix starts from `production-release` as `hotfix/*`, merges through a reviewed/owner-approved PR, then is reconciled into both `main` and `develop`.
- Production Supabase is never a QA target. All schema, RLS, pgTAP and database mutation tests require the isolated QA project. If QA is unavailable or lacks a verified schema/restore, mark these checks BLOCKED, SKIPPED or NOT VERIFIED; never substitute Production.
- Do not create paid Supabase branches/projects or consume paid resources without explicit owner approval. Do not deploy, alter secrets, billing, DNS or hosting settings without the separate approval required by the release policy.

## Product rules

- The three registered technical role keys remain `super_admin`, `merchant` and `customer`; their approved user-facing labels are **الأدمن**، **صاحب النشاط** and **المستخدم**. **الزائر** is an access state, not a fourth role. Use **الإدارة** when referring to the platform team, not as a role badge. Follow `docs/PRODUCT_LANGUAGE.md` for all product-facing wording; never rename stored role keys or infer permissions from labels.
- Keep stored role values and existing routes stable unless a reviewed migration and authorization tests explicitly require a change.
- Role, ownership, standing, verification, subscription, publication and order eligibility are separate facts. Never infer permissions from one another.
- Admin may create activities without an owner. Linking an existing user is optional and does not require that user's personal phone number.
- Draft/unpublished activities must never appear in public discovery or public activity detail pages.

## Repository and environment safety

- Use docs/RELEASE_PROCESS.md: feature/bugfix branches target `develop`; QA-accepted code promotes to Preview on `main`; only an owner-approved `main → production-release` PR authorizes a Production release.
- Do not deploy, change Vercel settings, alter secrets or re-run workflows without a reviewed reason.
- Only one writer may modify a given working tree/branch at a time. Do not let two agents edit the same checkout concurrently; inspect `git status` and `git diff` before changing tools or branches.
- Never create synthetic accounts, activities, orders, uploads or other test data in the connected EAH Supabase project. The old `same-project-prelaunch` exception is disabled in code and must not be restored or bypassed, even with a Backup, allow-list or confirmation flag.
- Seeder and Cleanup may target only a dedicated non-production Supabase project whose Project Ref, URL and keys are distinct from EAH and match the explicit QA allow-list. Require a private Backup of that QA project, a service-role-only Fixture Registry, successful RLS/pgTAP boundary tests, and owner approval before creating a batch. Only newly registered synthetic rows may be removed; never alter existing accounts, businesses, orders, offers, trust history, historical QA rows or Storage objects. Do not send outbound messages or create active public announcements.
- Playwright E2E, RLS/pgTAP migrations and automated database mutation tests must also use that dedicated non-production project. Keep the CI guard that rejects the connected EAH Project Ref. If no separate QA project is available, these tests remain blocked/unverified; do not substitute the connected EAH database.
- Do not apply QA migrations, change RLS for test purposes, install Fixture Registry DDL, or perform fixture cleanup on the connected EAH project. Database changes to EAH itself require a separate explicit owner approval for the exact reviewed SQL operation and a verified recovery plan; that approval does not permit using EAH as a QA target.
- Treat service-role clients as server-only. Authenticate and authorize before using them; never expose private fields in public payloads.
- Never `cat`, print, grep values from, copy into prompts, or attach `.env`, `.env.local`, credential files, tokens, cookies or private keys. When checking configuration, report variable names and whether each is set; never report values.

## Owner-controlled environments and release lock (owner-confirmed 2026-12-24)

- **Environment map:** `develop` = QA integration; `main` = stable Vercel Preview source; `production-release` = Vercel Production Branch. Feature/bugfix PRs target `develop`; QA-accepted work promotes via `develop → main`; Production requires a separate owner-approved `main → production-release` PR. `hotfix/*` starts from `production-release`, merges there by reviewed PR, then is reconciled into `main` and `develop`.
- **Production and QA are separate Supabase projects.** Primary EAH Production ref: `npmpiivmdksdirrumbmt`. Isolated QA ref: `qtuiklyvlboazwcgyvoz`. Preview/QA must never use Production URL, publishable key, Service Role key, rows, Auth users or Storage. Do not copy Production data into QA.
- Current QA project is ACTIVE_HEALTHY but has **85 public EAH application tables and one private application relation**. Its application migration ledger has **zero recorded migrations**; the canonical manifest remains `NOT_READY`, source/schema provenance and hashes are incomplete, and the isolated PostgreSQL 17 restore drill is **NOT VERIFIED**. RLS/pgTAP and database-security jobs remain **SKIPPED / NOT RUN**. An encrypted export/checksum pass is not a restore proof. Keep QA frozen: no DDL, migrations, ACL/RLS changes, pgTAP, E2E writes or fixtures until provenance, backup/restore and the canonical baseline are independently verified and the exact QA operation is separately approved. Never use Production as a substitute.
- Production is already used with real users according to the owner, even though public marketing launch is pending. Its current migration ledger has 104 applied migrations; the source has 10 more migrations not yet applied. Existing records and Storage must be preserved. No DDL, DML, Auth, Storage, cleanup or migration without an exact target, backup/recovery proof and separate owner approval.
- **Vercel is the only approved hosting provider.** Project `eah` is linked to `NExB7R/EAH`; team `eah-74a0` is Hobby. All Git deployments remain globally disabled in `web/vercel.json`. Public/commercial and Production use still require a commercially eligible plan or written provider approval. Owner exception recorded 2026-12-24: the owner explicitly accepts a private, SSO-protected, non-production Preview on the current Hobby tier, including the risk that Vercel may pause it or request payment. This exception does not authorize public use, Production deployment, plan upgrades, billing changes, or weakening any QA, credential-provenance, protection, or per-deployment approval gate.
- Intended Vercel routing after all gates: Production Branch = `production-release`; `main` is the only Preview branch; `develop`, feature/bugfix, security and Dependabot branches do not deploy. The target repository rule is `git.deploymentEnabled: { "*": false, "main": true }`. It is not applied; `production-release` remains disabled for Git-triggered deployment so Production can be deployed manually from an exact owner-approved SHA. Vercel confirms that a branch matching multiple rules deploys if any matching rule is true.
- `production-release` is the Vercel Production Branch but remains excluded from Git-triggered deployments. An owner-approved PR updates the release source only; a separate explicit owner request is required before a manual Production deployment from the exact approved SHA. Do not use auto-deploy, promote, alias, rollback or direct push as a shortcut. A successful Preview on `main` is not Production approval.
- Vercel team `eah-74a0` remains on Hobby. EAH plans advertisements and paid packages; do not use Hobby for EAH hosting absent written Vercel approval for this exact use or an owner-approved Pro plan. Never upgrade, add a card, buy credits or enable auto-recharge without explicit budget approval.
- The last Vercel Preview attempt failed closed because Preview lacked its own QA-only `SUPABASE_SERVICE_ROLE_KEY`. Never copy the Production key. Existing Preview third-party variable values were not decrypted or compared; QA provider/account provenance remains UNVERIFIED.
- Before enabling `main` Preview, verify Vercel Production Branch = `production-release`, Root Directory `web/`, SSO/protection, the `main` branch URL, ignored-build rules, Cron inventory and every Preview/Production environment scope in the Dashboard.
- Existing Git state: `develop` is the QA integration branch. `production-release` was created from stable `main` SHA `f92a5b50b627660ef4036adff4fec152583530bc` so it preserves the currently recorded Production source without deploying it. The old `netlify-prod-lock` branch is obsolete; do not use it. Draft PR #72 remains preserved for separate security review. Dependabot branches remain bot-managed.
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
- Netlify has been retired from active EAH source and is not an approved fallback. Keep only dated incident records for historical reference; do not recreate a Netlify project, integration, plugin or deployment configuration.


## Vercel-first Preview gate — 2026-12-16

- Primary and only intended host: Vercel. Netlify is retired; do not restore it as a fallback.
- **Owner-approved private Preview exception (2026-12-24):** the owner accepts the risk of using the current Hobby tier for a private, SSO-protected, non-production Preview and understands Vercel may pause it or request payment. This is not approval for public/commercial operation or Production. It does not authorize an upgrade, card/payment change, auto-recharge, or weakening the remaining gates.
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
