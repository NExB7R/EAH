# EAH — Project instructions

This is the entry point for every developer and AI session. Read it before changing code.
Canonical product, permission and security decisions live in the linked documents, not in old chat history.

## Required session bootstrap — every developer and AI session

1. From the repository root, run node scripts/session-start.mjs. It is a local, read-only Git inspection: it does not fetch, pull, switch branches, stage files, read environment files or contact providers.
2. Read docs/SESSION_STATE.md. It is the single current operational snapshot for release status, verified evidence, blockers and the next safe task. The live Git HEAD printed by the script takes precedence over any SHA recorded in a document. If the bootstrap reports `Session state: STALE` or `CHECK REQUIRED`, do not rely on its release/readiness claims: inspect current main and relevant CI, reconcile the evidence, and refresh this file before making project decisions. The warning is intentionally non-blocking and read-only; never suppress it by changing the recorded SHA without verification.
3. Read this AGENTS.md completely before changing code. If the bootstrap reports a non-main branch or a dirty tree, preserve and inspect that state before proceeding; never discard unexplained work.
4. Read only the domain references required by the task, using the index below. Do not read the entire historical session log or all progress archives as a substitute for checking current code and CI.
5. Inspect the target files, callers, tests and latest relevant CI on the exact commit. Work directly on main as specified below, with only one writer touching the shared checkout at a time.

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

## Current lifecycle and working mode (owner-confirmed 2026-12-02)

- EAH is **pre-launch**: it has not entered the market and has no live public customer/merchant operations. Do not describe it as launched or assume the existing records are live market data.
- Work directly on `main`. Do not create feature branches, PRs, paid Supabase branches or extra projects for routine development. The previous discovery fix was merged back to `main`; continue from the current `main` SHA.
- The connected EAH Supabase project is the product's primary database, but its pre-launch status does not make it a QA database. Preserve all existing rows; never use this project for fixtures, E2E, cleanup, migrations, Registry DDL or pgTAP.
- All database tests and fixture operations require a dedicated non-production Supabase project with its own Project Ref, URL and keys. Do not incur paid QA/branch costs or create another project without the owner's explicit approval. When isolated QA is unavailable, report database/runtime checks as blocked or unverified and use read-only inspection plus static/unit checks only.
- Pre-launch status is not permission to expose secrets, skip authorization, or claim unrun tests. Keep migrations reviewed and separate from Git-only code changes.

## Product rules

- Exactly three registered roles: الأدمن (`super_admin`), البايع (`merchant`) and المشتري (`customer`). Visitor is an access state, not a fourth role. Use these exact Arabic labels in user-facing text; keep stored role keys unchanged.
- Keep stored role values and existing routes stable unless a reviewed migration and authorization tests explicitly require a change.
- Role, ownership, standing, verification, subscription, publication and order eligibility are separate facts. Never infer permissions from one another.
- Admin may create activities without an owner. Linking an existing user is optional and does not require that user's personal phone number.
- Draft/unpublished activities must never appear in public discovery or public activity detail pages.

## Repository and environment safety

- Work directly on `main`. Do not create test branches or unnecessary PR branches.
- Do not deploy, change Vercel settings, alter secrets or re-run workflows without a reviewed reason.
- Only one coding agent may write to the shared `main` working tree at a time. Do not let ChatGPT and local Codex edit the same checkout concurrently; inspect `git status` and `git diff` before switching tools.
- Never create synthetic accounts, activities, orders, uploads or other test data in the connected EAH Supabase project. The old `same-project-prelaunch` exception is disabled in code and must not be restored or bypassed, even with a Backup, allow-list or confirmation flag.
- Seeder and Cleanup may target only a dedicated non-production Supabase project whose Project Ref, URL and keys are distinct from EAH and match the explicit QA allow-list. Require a private Backup of that QA project, a service-role-only Fixture Registry, successful RLS/pgTAP boundary tests, and owner approval before creating a batch. Only newly registered synthetic rows may be removed; never alter existing accounts, businesses, orders, offers, trust history, historical QA rows or Storage objects. Do not send outbound messages or create active public announcements.
- Playwright E2E, RLS/pgTAP migrations and automated database mutation tests must also use that dedicated non-production project. Keep the CI guard that rejects the connected EAH Project Ref. If no separate QA project is available, these tests remain blocked/unverified; do not substitute the connected EAH database.
- Do not apply QA migrations, change RLS for test purposes, install Fixture Registry DDL, or perform fixture cleanup on the connected EAH project. Database changes to EAH itself require a separate explicit owner approval for the exact reviewed SQL operation and a verified recovery plan; that approval does not permit using EAH as a QA target.
- Treat service-role clients as server-only. Authenticate and authorize before using them; never expose private fields in public payloads.
- Never `cat`, print, grep values from, copy into prompts, or attach `.env`, `.env.local`, credential files, tokens, cookies or private keys. When checking configuration, report variable names and whether each is set; never report values.

## Owner-controlled hosting and release lock (owner-confirmed 2026-12-05)

- **Production deployment is disabled by default on every provider.** Do not create, trigger, promote, alias, or roll back to a public Production deployment on Netlify, Vercel, or another provider unless the owner explicitly asks to publish publicly and identifies the intended target.
- The current source `web/vercel.json` declares `git.deploymentEnabled: false` and `github.enabled: false` (Deploy Hook guard), but this is **not yet verified as an effective live barrier**: the latest Vercel deployment is from 14 November 2026, while these locks were committed on 5 December, and the dashboard Root Directory/Git settings are not verified. Before any post-unpause push or Vercel event, confirm in the dashboard that Git auto-deploy is disabled and Root Directory is `web/`. Do not use a deployment to test the guard.
- Owner direction updated 23 December 2026: use the existing Netlify `eah-app` private `main` Branch Deploy as the temporary code-preview target while Vercel remains on Hobby; reconsider Vercel Preview only after the owner activates a commercially eligible Pro plan. This supersedes the 16 December preference for Vercel as the immediate Preview host. Keep Netlify Production and Deploy Preview contexts locked, preserve `netlify-prod-lock`, and do not expose the branch preview publicly or change DNS. Netlify environment scopes are not currently verified; never let this branch use the primary Production Supabase URL or Service Role key. Until QA isolation is verified, treat the preview as public-UI/no-database only.
- For a documentation-only commit that does not change `web/` or a real Netlify build input, include `[skip netlify]` in its commit message. This prevents an unnecessary branch-build attempt. Do not use the token when application code, dependencies, `netlify.toml`, or another build input changes; those commits must follow normal validation and deployment rules.
- **Multi-commit push guard:** Netlify applies `[skip netlify]` in the most recent commit message to the entire multi-commit push. Use it only when every commit in that pushed group is documentation-only and no application/build-input change is awaiting deployment. The next commit pushed without the marker triggers a deploy including all skipped commits. Never leave a skip-marked HEAD when an app change needs to reach the private preview.
- Do not add Netlify credentials to Git, chat, or `netlify.toml`. Add only the minimum required environment variables in the Netlify UI, scoped to the `branch-deploy` context; do not copy Production variables wholesale. Preserve Supabase and existing data; no database migration or project move is implied by hosting.
- Do not add a custom domain, alter DNS, expose the preview publicly, upgrade a plan, buy credits, or enable a paid add-on. The Free plan has a hard credit cap; monitor consumption and stop testing before exhaustion.
- Owner direction on 16 December 2026: Vercel is the primary intended private Preview host; Netlify is only a temporary fallback. The linked Vercel team remains Hobby. Current Vercel terms restrict Hobby to personal/non-commercial use, so do not create a Preview deployment for commercial EAH until a commercially eligible Pro/Enterprise plan is active. After subscription, a single private Preview still requires explicit owner authorization. Public Production remains separately locked.
- The repository has a documented historical Hobby deployment-rate incident: a burst of branch previews and main pushes exhausted the deployment allowance, and a later Preview request returned `402 api-deployments-free-per-day`. Never create a deployment for every small change; batch reviewed changes, and do not use CLI deploys, hooks, manual redeploys or Preview as diagnostics. Any deployment requires explicit owner approval.
- Environment scopes were initially narrowed on 16 December 2026 without decrypting secret values. A **23 December 2026 read-only metadata recheck supersedes the earlier claim that Preview contains only three QA variables**: the core QA settings are `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` and `EAH_QA_ALLOWED_PROJECT_REF`; Preview also has records for `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_CLOUD_NAME`, `OPENROUTER_API_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `UPSTASH_REDIS_REST_URL`, `TURNSTILE_SECRET_KEY` and `NEXT_PUBLIC_TURNSTILE_SITE_KEY`. `NEXT_PUBLIC_APP_VERSION` is scoped to Development, Preview and Production. The Cloudinary, OpenRouter, Upstash and Turnstile integration names also have Production-scoped records. **No values were decrypted or compared**: this does not prove a shared-value leak, but QA-specific provenance and necessity remain unverified. `SUPABASE_SERVICE_ROLE_KEY` is Production-scoped only and absent from Preview; the last Preview build correctly failed closed at the missing-key guard. Never copy the Production key into Preview. Before any owner-authorized Preview, verify each third-party credential's provider/account/project and exact value through the secure provider UI; remove or change variables only with explicit owner approval. A QA-only Service Role key may be added directly to Preview only after the QA backup/schema-baseline gates and owner approval. Source code continues to fail closed unless the Preview URL and allow-listed Project Ref match the exact approved QA project.
- Before the first permitted Vercel deployment, verify the dashboard's Root Directory (`web/`), framework/build/install settings, Node version, Ignored Build Step, Cron inventory, deployment protection, and environment-variable target scopes. Repository configuration alone does not prove dashboard state.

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
- Netlify states its Free plan permits commercial projects within its 300 monthly credit allowance and has no automatic recharge; monitor actual account usage and accept that service may pause at the hard cap. Do not infer that current usage is below the cap from a successful build.


## Vercel-first Preview gate — 2026-12-16

- Primary intended Preview host: Vercel. Netlify is temporary fallback.
- Hobby is not approved for commercial EAH use, including Preview. Do not deploy until Pro/Enterprise is active and the owner separately authorizes one private Preview.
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
