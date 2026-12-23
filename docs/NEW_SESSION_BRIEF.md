# EAH — New Session Entry

> This is an entry pointer, not a second status database. The current project state lives in docs/SESSION_STATE.md.

## Required start

From the repository root, run:

    node scripts/session-start.mjs

Then read, in order:
1. AGENTS.md — project rules and owner approval boundaries.
2. docs/SESSION_STATE.md — current verified status, blockers and next safe task.
3. The specific product, architecture, security, database, design or testing references required by the task.

The bootstrap script reports the actual local branch, HEAD, working-tree state and the last-fetched upstream relationship. It never contacts the network or changes the repository. A SHA written in a document is only a dated snapshot; live Git state wins. It also compares the recorded application-code checkpoint in `docs/SESSION_STATE.md` with the latest application/source commit already present locally and prints `CURRENT`, `STALE` or `CHECK REQUIRED`. If stale, verify current code and CI, then refresh the single canonical snapshot before relying on release claims. This freshness check is local and read-only; it does not fetch or infer remote state.

## Continuity rules

- For normal work, create a short-lived feature/bugfix branch from `develop` and open a PR to `develop`; use `main` only for approved release/hotfix PRs.
- Keep one writer on the shared working tree at a time.
- Do not reread every historical session or giant progress file at every start. Search the relevant record only when the task needs its history.
- Update SESSION_STATE.md whenever the next safe action, release status, evidence or blocker changes.
- Record material decisions and incidents in DEVLOG.md / ERROR_REGISTER.md; preserve old evidence and explicitly supersede stale snapshots.
- Do not treat SKIPPED, NOT RUN, source-only checks or an old SHA as a pass.
- Never create fake Auth accounts or synthetic persisted business/test data.
- Do not deploy, mutate Supabase, change secrets, billing, domains or provider settings without the exact separate approval.

## Historical records

AI_HANDOFF.md, AI_ONBOARDING.md, NEXT_SESSION.md, BRAIN.md, SESSION_LOG.md, older handoffs and previous chat summaries may explain history. They are not live instructions and cannot override AGENTS.md or SESSION_STATE.md.
