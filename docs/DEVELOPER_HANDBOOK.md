# EAH — Developer Handbook

**Last reviewed:** 24 December 2026  
**Purpose:** the shortest reliable route for a developer who has never worked on EAH.

This is an operational hand-off guide, not a replacement for product, security or database specifications. The mandatory start is: run `node scripts/session-start.mjs`, read `AGENTS.md`, then read `docs/SESSION_STATE.md`. When documents disagree, that state file and current GitHub evidence take precedence over historical onboarding notes.

## 1. What the product is

EAH is an Egyptian local discovery and marketing platform starting with Shebin El-Qanater and nearby villages. Public marketing launch is still pending, but the owner confirms Production is already used with real users. Treat its existing accounts, rows, Storage objects and audit history as live operational data.

The three registered roles are fixed:

| Display label | Stored role | Main responsibility |
|---|---|---|
| الأدمن | super_admin | Platform administration, moderation, activity and system management |
| صاحب النشاط | merchant | Manage the single activity linked to the account under server/DB ownership checks |
| المستخدم | customer | Discover activities and use permitted buyer interactions |

A visitor is an access state, not a fourth role. Keep role, owner relationship, account standing, verification, subscription, publication and order eligibility separate. Admin-created activities may be ownerless; linking an existing user is optional.

## 2. Read in this order

1. Run `node scripts/session-start.mjs` from the repository root.
2. AGENTS.md — binding project rules, owner approvals and forbidden operations.
3. SESSION_STATE.md — the single current operational status, evidence, blockers and next action.
4. DEVELOPMENT_GUIDE.md — architecture, workflow and hand-off.
5. PRODUCT_SPEC.md and ROLES_MATRIX.md — product behavior and permissions.
6. ARCHITECTURE.md and generated CONTEXT_MAP.md — code structure.
7. SECURITY.md, DATABASE_RULES.md and DATABASE_MIGRATION_LEDGER.md — security and DB change control, only for relevant tasks.
8. STORAGE_AND_MEDIA_ARCHITECTURE.md — media classes and authorization, when relevant.
9. QUALITY_GATES.md, TEST_ENVIRONMENT.md, qa/README.md and qa/FIXTURE_COVERAGE.md — test scope and blockers.
10. PROJECT_CONTINUITY.md — account, recovery, backup and successor responsibilities.
11. PROGRESS.md, ERROR_REGISTER.md and HANDOFF.md are historical evidence archives; do not use them instead of SESSION_STATE.md.

## 3. Repository map

The product is one Next.js App Router application under web/.

| Location | Responsibility |
|---|---|
| web/app/ | Public, buyer, merchant and admin pages; API routes and Server Actions |
| web/components/ | Shared UI, navigation, cards, forms and client interactions |
| web/lib/auth/ | Session, role and ownership authorization helpers |
| web/lib/data/ | Domain read models and server-side data-access functions |
| web/lib/supabase/ | Browser, session-aware server and server-only Service Role clients |
| web/lib/validations/ | Input schemas and validation contracts |
| web/lib/ads/, web/lib/orders/, web/lib/notifications/, web/lib/search/ | Domain-specific business rules |
| web/middleware.ts | Edge request boundary, nonce CSP and protected-route session refresh |
| web/supabase/ | Supabase config, migration directory and database tests |
| docs/ | Product, security, operational, QA and historical records |
| .github/workflows/ | Quality, security, context-map and isolated DB workflows |

Use docs/CONTEXT_MAP.md for the current generated inventory of routes, components and lib modules. Regenerate it from web/ with npm run context-map; never hand-edit it.

## 4. Request, identity and data flow

A normal read should follow:

1. Route/page resolves the request context.
2. A web/lib/data function reads through the correct Supabase client.
3. Data is mapped to an explicit typed model.
4. Server/client components render only fields appropriate to that audience.

A mutation should follow:

1. Parse and validate untrusted input.
2. Authenticate the caller using a server-side session.
3. Check the required role and the exact resource relationship/ownership.
4. Use the lowest-privilege database client that can perform the operation.
5. Use Service Role only on the server and only after authorization has already succeeded.
6. Write an audit record where required; revalidate only affected paths/tags.
7. Return a typed, truthful success/error result.

### Supabase client rules

- Browser client: browser session operations only.
- Session-aware server client: user cookies/session and RLS-scoped operations.
- Public client: intentionally public reads only.
- createServiceClient(): imports server-only, uses SUPABASE_SERVICE_ROLE_KEY, bypasses RLS. It is a privileged transport, not an authorization mechanism.

requireAdmin() checks authenticated identity and the stored super_admin role. requireMerchantBusiness() checks identity, the stored merchant role and exact owner_profile_id independently. Reuse these helpers; do not rebuild role checks ad hoc in a page or client component.

A Service Role query cannot prove RLS. RLS must be tested as anon/authenticated/service roles against a dedicated non-production Supabase project.

## 5. Local development and commands

The application package and lockfile are in web/. Use a supported Node runtime matching the lockfile/CI (Node 24 in current GitHub CI).

Run application commands from web/:

| Goal | Command |
|---|---|
| Development server | npm run dev |
| Type checking | npm run typecheck |
| Lint | npm run lint |
| Unit/component tests | npm test |
| Targeted test | npx vitest run path/to/test-file |
| App build | npm run build |
| Regenerate map | npm run context-map |
| QA safety tests (no remote DB write) | npm run qa:test |
| Invariants gate | from repo root: node scripts/verify-invariants.mjs --strict |

The owner's local machine has previously failed on native build tooling with SIGILL. Do not repeat expensive local builds there; use existing GitHub CI evidence and targeted source tests. Do not run every test on every edit.

## 6. Non-negotiable data and security boundary

The connected EAH Supabase project is the primary Production database, not QA. The owner confirms it is already used with real users; its pre-launch marketing status does not make it disposable.

Never target it for:
- synthetic users/activities/orders or fixture seeding;
- fixture cleanup or broad deletes;
- Playwright E2E or pgTAP/RLS tests;
- QA migrations, Registry DDL or schema experiments;
- test Storage uploads or destructive recovery drills.

A separate non-production Supabase QA project does exist: `eah-qa`, ref `qtuiklyvlboazwcgyvoz`. It is ACTIVE_HEALTHY but currently has zero EAH application tables and zero recorded migrations. The encrypted backup passed integrity/checksum verification, but remote restore and a canonical clean-schema baseline remain NOT VERIFIED. Until recovery/bootstrap and grants are verified, RLS/pgTAP and database tests are BLOCKED/SKIPPED — not PASS. Preview requires QA-only credentials; never use the Production Service Role key.

Never print secret values, commit credentials, put recovery keys in issue comments, or use production Service Role in Preview/Development. Keep actual credentials in an owner-controlled password manager and provider secret stores.

## 7. Database changes

There are two historical SQL locations today:
- docs/migrations/ — 111 SQL files in the 14 December inventory. Some are explicitly consumed by CI/QA and must not be assumed archival.
- web/supabase/migrations/ — 26 timestamped application migrations in the same inventory.

CI applies a curated list of 42 files from both locations via psql to an explicitly supplied isolated database. docs/qa/README.md separately documents an 11-step security/fixture boundary sequence. These are not automatically a complete from-zero schema bootstrap.

Before changing schema or RLS, read docs/DATABASE_MIGRATION_LEDGER.md. Do not rename, move, reorder or edit an existing migration. Do not run supabase db push against a connected project as a shortcut. Reconcile migration history and the target schema on isolated QA first, then add a new migration, pgTAP coverage and the required CI/QA ledger entries.

## 8. Hosting and deployment state

- Vercel is the only intended host. `develop` is QA integration, `main` is the stable Preview branch, and `production-release` is the Vercel Production Branch. Automatic deployments remain disabled pending commercial eligibility, QA schema/restore and Dashboard verification.
- `web/vercel.json` currently disables all Git deployments. Intended Dashboard Production Branch is `production-release`; intended sole Preview branch is `main` after commercial eligibility, QA restore/schema, QA-only credentials and Dashboard settings are verified. The source guard does not prove the Dashboard is configured correctly.
- Do not create Vercel Preview/Production, CLI Deploy, Redeploy, Deploy Hook or Sandbox as a test.
- Vercel Hobby is not an approved commercial production target for EAH without written policy confirmation or a separately owner-approved compatible plan.
- No Production, public link, DNS, alias, billing upgrade or auto-recharge is authorized by default.

Use docs/operations/HOSTING_POLICY.md, docs/RESOURCE_BUDGET.md and docs/LAUNCH_CHECKLIST.md for the current evidence and gates.

## 9. Testing truth

Use `docs/SESSION_STATE.md` and GitHub Actions to verify checks on the exact current PR/commit SHA. The historic SHA `63b5ca50908bfcc8aaa6aeddb4586b0d726dd526` is not the current source checkpoint. PR #82's QA workflow-guard fix passed Quality Gate, CodeQL, Invariants and Full Git History Secret Scan, while database companion and RLS/pgTAP remained SKIPPED. PR #81 must be synced with current `develop` and rerun before approval. Do not claim a check passed based on an older SHA.

RLS/pgTAP was skipped because a dedicated DB target was unavailable. The skipped job is not a pass. A successful CI build or Vercel Preview does not prove database isolation, runtime secrets, browser behavior or authenticated paths.

Every hand-off must state the exact SHA tested and distinguish PASS, FAIL, SKIPPED and BLOCKED.

## 10. How to make a maintainable change

- Fix one domain fully; trace caller → action/route → authorization → data layer → DB policy → UI → tests → docs.
- Prefer existing domain helpers and shared components over new parallel abstractions.
- Add regression tests for the bug and relevant authorization failures.
- Keep changes focused, with explicit error states, logging and audit behavior.
- Do not add services/dependencies or change storage providers without policy, cost and owner review.
- For structural changes, regenerate Context Map and verify generated diffs.
- For docs-only changes, use repository skip markers only if no app/config/build file changed.
- Record a precise decision in the relevant source-of-truth doc. Do not make developers search 1,700 lines of session history to discover today's rule.

## 11. Required hand-off

Each completed work batch should update PROGRESS.md, ERROR_REGISTER.md and the relevant specialized guide, then report:
- base and final SHA;
- changed files and reason;
- tests run and exact result/run IDs;
- tests skipped/blocked and why;
- DB/project target, if any, and whether it was read-only;
- secrets/provider/hosting side effects (or explicitly none);
- remaining risk and the next highest-priority action.

## 12. Further operational references

- PROJECT_CONTINUITY.md — account, backup and successor checklist.
- DATABASE_MIGRATION_LEDGER.md — migration inventory and reconciliation gates.
- ARCHITECTURE.md — current application architecture.
- PRODUCT_SPEC.md — confirmed product behavior.
- ROLES_MATRIX.md — roles and ownership.
- SECURITY.md — security review history and current boundaries.
- QUALITY_GATES.md — automated quality checks.
