---
name: eah-session-bootstrap
description: Mandatory first step for every new EAH coding or review session. Reconstructs current repository state without repeating historical discovery.
---

# EAH session bootstrap

Run this before any implementation, review or operational task.

1. From the repository root, execute node scripts/session-start.mjs. This only reads local Git metadata. Do not replace it with an automatic fetch, pull, checkout or reset.
2. Read the full AGENTS.md.
3. Read docs/SESSION_STATE.md. Treat it as the one current operational snapshot. Live local Git state and current GitHub CI evidence override any recorded SHA.
4. If the tree is dirty or the branch is not main, inspect and preserve the state before making any change. Never discard work to make the check green.
5. Read the relevant source-of-truth documents for the exact task. Use docs/CONTEXT_MAP.md for code discovery; never hand-edit the generated map.
6. Inspect only the relevant current CI and historical evidence. Do not reread the entire SESSION_LOG.md, PROGRESS.md or HANDOFF.md on every session.
7. Keep one writer on the shared main checkout. Do not run database writes, migrations, seeds, cleanup, deployment, billing, secret or DNS changes without the exact approvals in AGENTS.md.

## Completion and continuity

- Update docs/SESSION_STATE.md when the current verified state, next safe action, blockers or owner decision changes.
- Add chronological evidence to docs/DEVLOG.md; add material incidents, root causes and prevention rules to docs/ERROR_REGISTER.md.
- Report the exact changed commit, CI run IDs, pass/fail/skipped/blocked results and what remains unverified.
- A skipped test is not a pass. A source check is not proof of a live database or visual browser result.
