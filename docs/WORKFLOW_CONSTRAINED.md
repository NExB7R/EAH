# EAH — Constrained Workflow Rules

## Before any action

- Read AGENTS.md, docs/SESSION_STATE.md and docs/RELEASE_PROCESS.md.
- Confirm current main and develop SHAs, clean/dirty state and latest relevant CI.
- Identify whether an action can trigger GitHub Actions, Vercel Deployment, Supabase operations, billing or DNS changes.
- Read the exact workflow/script before running it. Do not assume it is read-only.
- Never use Production Supabase for QA, fixtures, E2E or disposable data.

## Branch and release rules

- develop is QA integration; main is stable Vercel Preview-only source; production-release is the intended Vercel Production Branch/source.
- feature/*, bugfix/* and security/* branches PR into develop.
- After QA acceptance, a reviewed develop-to-main PR updates stable Preview source.
- Only a separate owner-approved main-to-production-release PR updates Production source.
- Production deployment remains a separate manual action from the exact approved production-release SHA after an explicit owner request.
- hotfix/* branches start from production-release, PR back to production-release, then reconcile into main and develop.
- Do not push directly to develop, main or production-release.
- Create stable semantic tags only after successful Production verification.
- Keep the Vercel deployment lock. Intended future routing enables only main Preview; production-release and every other branch stay excluded from Git-triggered deployment.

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
