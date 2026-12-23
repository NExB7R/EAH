# EAH — Constrained Workflow Rules

## Before any action

- Read AGENTS.md, docs/SESSION_STATE.md and docs/RELEASE_PROCESS.md.
- Confirm current main and develop SHAs, clean/dirty state and latest relevant CI.
- Identify whether an action can trigger GitHub Actions, Vercel Deployment, Supabase operations, billing or DNS changes.
- Read the exact workflow/script before running it. Do not assume it is read-only.
- Never use Production Supabase for QA, fixtures, E2E or disposable data.

## Branch and release rules

- main is Production source; develop is QA integration source.
- feature/* and bugfix/* PR into develop; hotfix/* PR into main, then reconcile the fix back into develop.
- Do not push feature work directly to main.
- Only a reviewed and approved develop-to-main PR is a normal release.
- Create stable semantic tags only after successful Production verification.
- Keep the Vercel deployment lock. Intended future routing enables only develop Preview and keeps main auto-deployment disabled.

## Resource and provider controls

| Resource | Rule |
|---|---|
| Vercel | Hobby plan; no EAH deployment until Pro or written approval. Check Usage before authorized builds. |
| GitHub Actions | Run only workflows required by the reviewed change. |
| Supabase QA | No migrations/write tests until schema baseline and backup restore pass. |
| Supabase Production | Preserve current records; no testing or writes without exact separate approval. |
| Third-party providers | Verify QA account/project provenance for every credential before Preview. |

## Current verified facts

- Vercel is the only intended host; no Preview is currently active.
- The active former-host integration was removed from source and dependencies.
- The latest Vercel Preview attempt failed closed because its own QA Service Role key was absent.
- QA Supabase has zero application tables and zero migrations; RLS/pgTAP remains SKIPPED / NOT RUN.
- Production Supabase has 104 applied migrations and existing records; preserve them.
- The app's existing public.release_notes table is not ready for application use: QA lacks it and authenticated SELECT is not granted in Production despite a read policy.

## Stop conditions

Stop before any action that would publish Production, edit secrets, change billing/DNS, modify Supabase schema/data/Auth/Storage, or create persisted synthetic records. Request approval for the exact operation and target.
