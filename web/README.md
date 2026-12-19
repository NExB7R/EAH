# EAH — Web application

The Next.js application lives in this directory. The repository-level project instructions are in [`../AGENTS.md`](../AGENTS.md); the canonical documentation index is [`../docs/README.md`](../docs/README.md).

## Requirements

- Node.js 22 or newer.
- npm 10 or newer.
- Environment values from `.env.example` in a local `.env.local` file.

Never commit `.env.local`, credentials or production secrets.

## Local setup

```bash
npm ci
cp .env.example .env.local
# Fill the required values in .env.local
npm run dev
```

Open `http://localhost:3000`.

## Main commands

```bash
npm run typecheck
npm run lint
npm run format:check
npm test
npm run build
npm run audit:security
npm run knip
npm run dup
# BLOCKED by owner policy — do not run E2E with synthetic users or fixtures
# npm run test:e2e
```

Run only the checks relevant to the change while iterating, then follow the full quality loop in `../AGENTS.md` before considering work complete. Verify the GitHub Actions result for the exact commit.

## Application layout

- `app/` — public routes, buyer/seller/admin areas, API handlers and server actions.
- `components/` — shared and feature-oriented UI.
- `lib/` — domain rules, authorization, data access, validation and infrastructure.
- `supabase/` — local Supabase configuration and SQL tests.
- `e2e/` — Playwright end-to-end tests.
- `public/` — static assets.
- `middleware.ts` — current Edge request/session boundary, nonce CSP and protected-route Supabase session refresh. A future Next.js Proxy migration needs a reviewed runtime compatibility change, not a rename.

Use [the architecture map](../docs/ARCHITECTURE.md) for module boundaries and safe file placement. Keep route-specific code close to its route; do not move modules solely to make the tree look different.

## Data safety

Do not run seed scripts, destructive test utilities or SQL migrations against the connected EAH Supabase project. Database mutation testing requires a dedicated non-production database. A skipped database test must be reported as unverified.
