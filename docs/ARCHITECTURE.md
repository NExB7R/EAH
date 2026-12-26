# EAH — Architecture and repository map

> Repository map verified: 24 December 2026; hosting uses Vercel Preview/Production separation.
> This document describes the code that exists. Product rules belong in `PRODUCT_SPEC.md` and `ROLES_MATRIX.md`; operational rules belong in `AGENTS.md` and `DEVELOPMENT_GUIDE.md`.

## 1. Technology and application boundary

EAH is a single Next.js App Router application housed in `web/`.

- Next.js 16, React 19 and strict TypeScript.
- CSS Modules and shared design tokens; the interface is Arabic-first and RTL.
- Supabase provides Postgres, Auth, Storage and Realtime.
- Cloudinary handles activity imagery; Web Push handles browser notifications.
- Hosting: Vercel only. `develop` is QA integration; `main` is the stable Preview-only source; `production-release` is the intended Production Branch/source. All Git deployments remain locked until commercial eligibility, isolated QA schema/restore and Dashboard branch tracking are verified. Production deploys manually from an explicitly approved `production-release` SHA.

There is no separate root-level application package. Run npm commands from `web/`, where `package.json` and `package-lock.json` live.

## 2. Repository map

```text
EAH/
├── AGENTS.md                 # Mandatory project instructions
├── README.md                 # Short project entry point
├── docs/
│   ├── README.md             # Canonical documentation index
│   ├── PRODUCT_SPEC.md       # Product contract
│   ├── ROLES_MATRIX.md       # Role and permission matrix
│   ├── SECURITY.md           # Security decisions
│   ├── DEVELOPMENT_GUIDE.md  # Daily developer workflow
│   ├── PROGRESS.md           # Current project state
│   ├── ERROR_REGISTER.md     # Open issues and evidence
│   ├── LAUNCH_PLAN.md        # Ordered launch gates
│   ├── migrations/           # Reviewed SQL change files
│   ├── qa/                   # QA notes and test references
│   └── seeds/                # Historical/test fixture scripts; do not run on EAH
├── scripts/                  # Repository-level verification utilities
├── .github/workflows/        # CI, CodeQL, invariants and context map
└── web/
    ├── app/                  # Routes, layouts, route handlers, server actions
    ├── components/           # Shared and feature-oriented UI
    ├── lib/                  # Domain logic, data access and infrastructure
    ├── public/               # Static public assets
    ├── e2e/                  # Playwright end-to-end tests
    ├── supabase/             # Supabase config and SQL tests
    ├── types/                # Shared application types
    ├── scripts/              # Web-app tooling
    ├── middleware.ts         # Edge request/session and nonce CSP boundary
    └── package.json          # App dependencies and scripts
```

## 3. Application layers

### Routes — `web/app/`

The App Router owns URL structure and route-level composition.

- Public discovery: `/`, `/explore`, `/find`, `/nearby`, `/featured`, `/new`, `/offers`, `/trends`, `/businesses/[slug]`.
- Buyer account: `/account/*`.
- Seller workspace: `/merchant/*`.
- Admin workspace: `/admin/*`.
- Identity and support: `/auth`, `/about`, `/help`, legal and support routes.
- Server endpoints: `/api/*`.

Route-owned UI and actions should normally stay beside the route that owns them. Move code to `components/` or `lib/` only when it is genuinely shared or represents reusable domain logic.

### UI — `web/components/`

Contains reusable presentation and interaction components, including feature areas such as `account/`, `admin/`, `dashboard/`, `explore/`, `profile/`, `icons/` and `ui/`.

- Keep rendering and interaction concerns in components.
- Keep privileged database access and authorization out of client components.
- Reuse existing design tokens, UI primitives and CSS Modules.
- Preserve RTL, keyboard interaction, focus visibility, touch targets and reduced-motion behavior.

### Domain and infrastructure — `web/lib/`

Important existing boundaries include:

| Area | Responsibility |
|---|---|
| `auth/` | Session, role and authorization helpers |
| `data/` | Typed read models and data-access functions |
| `supabase/` | Browser, public, session-aware server and service clients |
| `validations/` | Zod input contracts |
| `search/`, `ranking/` | Discovery, filtering and ranking logic |
| `notifications/`, `push/` | In-app and browser notifications |
| `logging/`, `audit/` | Operational and audit records |
| `offline/` | Offline state and queued interactions |
| `ai/` | AI-related features and tool definitions |
| `utils/`, `types/` | Shared helpers and contracts |

Keep one source of truth for each domain rule. Do not duplicate publication, ownership, contact availability, order eligibility or role logic inside pages.

## 4. Request and data flow

A typical read follows this boundary:

1. The App Router page or route handler identifies the request context.
2. The appropriate `lib/data` function reads data through the correct Supabase client.
3. The returned typed model is passed to a server or client component.
4. Public output is explicitly shaped for public use; private profile, owner and administrative fields must not leak into it.

A typical mutation follows this boundary:

1. A server action or API route parses and validates untrusted input.
2. It authenticates the caller and checks the required permission for that specific resource.
3. It performs the mutation using the appropriate database client.
4. It records audit information where required and revalidates only the affected paths/tags.
5. It returns a typed success or error result; failed writes must not be reported as successful.

### Supabase client rules

- Browser client: browser session operations only.
- Session-aware server client: operations tied to the current user's cookies/session.
- Public client: intentionally public reads.
- Service client: server-only and bypasses RLS. It is not an authorization mechanism.

A service-role query is never proof that RLS works. A server action using the service client must establish identity and permission before privileged access. Database authorization remains a separate control and must be tested with anon/authenticated roles on an isolated non-production database.

### Cache rules

- Public, published data may use the project's explicit public caching strategy.
- User-, seller- and admin-specific responses must not be placed in shared public caches.
- Do not cache authenticated HTML, RSC payloads or private API responses in the service worker.
- Invalidate the relevant cache after a successful mutation; do not mask a failed write with revalidation.

## 5. Product and data invariants

These rules are cross-layer invariants, not UI-only conventions:

- The three registered role keys remain `super_admin`, `merchant`, and `customer`. Their user-facing Arabic labels are الأدمن، صاحب النشاط، المستخدم. الزائر حالة وصول فقط وليس دورًا رابعًا. مفاتيح التخزين والمسار `/merchant` ومعرّفات API تظل كما هي؛ راجع `docs/PRODUCT_LANGUAGE.md` قبل تعديل نصوص المنتج.
- Role, ownership, verification, account standing, subscription and publication are separate facts.
- The admin may create an activity without an owner. Linking an existing platform user is optional.
- Only published and eligible activities may appear in public discovery or public detail pages.
- QA fixtures must remain excluded from public results. Never seed, delete or modify connected EAH data as part of routine code work.

For the authoritative definitions, use `PRODUCT_SPEC.md`, `ROLES_MATRIX.md`, `SECURITY.md` and `DATABASE_RULES.md`.

## 6. Tests and quality commands

Run commands from `web/`. The available scripts are defined in `web/package.json`.

| Command | Purpose |
|---|---|
| `npm run typecheck` | TypeScript |
| `npm run lint` | ESLint |
| `npm run format:check` | Prettier |
| `npm test` | Vitest unit/component tests |
| `npm run build` | Production build |
| `npm run audit:security` | npm dependency audit |
| `npm run knip` | Unused files/exports/dependencies |
| `npm run dup` | Duplicate-code threshold |
| Playwright E2E | Blocked by owner policy; do not run with synthetic users or fixtures. |
| `npm run context-map` | Regenerate `docs/CONTEXT_MAP.md` |

SQL policy tests live under `web/supabase/tests/`. Database mutation tests require an isolated non-production database. A skipped database test is unverified, not passed.

The quality workflow is the CI source of truth. Check its result for the exact commit being evaluated; do not infer a new commit passed because an earlier commit passed.

## 7. File placement and change discipline

- Keep route-specific page, form, action and CSS files close to their route.
- Put genuinely reusable visual components in `web/components/`.
- Put shared business rules, typed contracts and data access in the relevant `web/lib/` domain.
- Add a regression test beside the code for each fixed invariant or defect.
- Prefer small modules with explicit input/output types. Split a large file only after tracing its callers, exports, cache behavior and permission boundary.
- Do not move or rename files only for visual tidiness; preserve imports, route semantics and ownership boundaries.
- Do not add a new documentation file when an existing canonical document can be updated.

## 8. Protected operational boundaries

- Do not apply migrations to the connected EAH database from an agent session.
- Do not run seed scripts against the connected EAH project.
- Do not change secrets, Vercel settings or deployment configuration without a specific reviewed need.
- The homepage source `web/app/page.tsx` is owner-protected; do not change it without explicit approval.
- Keep the generated `docs/CONTEXT_MAP.md` machine-generated. Regenerate it with the script instead of editing it manually.

## 9. Documentation authority

Start with `AGENTS.md`, then use `docs/README.md` to find the canonical document for the task. In case of conflict, verify against current code, tests and the latest CI evidence; do not follow old session notes as current instructions.
