---
name: eah-quality-release
description: Run or review EAH TypeScript, lint, formatting, CSS, unit tests, build, dependency audit, CodeQL, Playwright, RLS/pgTAP, and release readiness.
---

# EAH quality and release gate

1. Read `AGENTS.md`, `docs/QUALITY_GATES.md`, `docs/LAUNCH_CHECKLIST.md`, and `web/package.json`. Confirm the exact branch/SHA and working-tree state.
2. Use commands from `web/`; run only the checks relevant to the change and never invent command names:
   - `npm run typecheck`
   - `npm run lint`
   - `npx prettier --check <changed-files>`
   - `npx stylelint "app/**/*.module.css" "components/**/*.module.css"`
   - `npm test -- --run` only if supported by the package script, otherwise use `npx vitest run <files>`
   - `npm run build`
   - `npm audit --omit=dev --audit-level=high`
   - `npm run knip` and `npm run dup`
3. Prefer focused tests before the full suite. Do not run destructive E2E or database tests without a separate non-production environment.
4. Inspect GitHub Actions on the exact SHA. A skipped job, absent run, runner provisioning failure, or stale run is not a passing check.
5. RLS/pgTAP is valid only when the workflow's production-ref guard passes and the tests actually execute against a dedicated non-production `SUPABASE_DB_URL`.
6. Playwright must use the configured E2E fixture guard. Never point a write-capable E2E test at production or seed/delete connected EAH data.
7. UI changes need browser evidence at 320, 390, tablet, and desktop widths, plus keyboard focus and reduced-motion checks. Build success does not prove visual correctness.
8. Do not deploy or change Vercel settings. Release approval remains with the owner, and any external provider pause must be rechecked.
9. Track historical formatting debt separately; every changed file must pass its blocking Prettier check.
10. End with exact SHA, pass/fail/skipped status for every gate, and the remaining release blockers. Never label the platform launch-ready while P0 items remain open.
