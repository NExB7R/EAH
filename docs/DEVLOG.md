## 2026-12-24 — QA/Production release model and Netlify retirement

- Owner clarified the operational model: experiment in a dedicated QA environment, approve changes, then release only selected work to the stable Production environment.
- Created Git branch `develop` from the latest `main` after the hosting-removal source commit passed all required source CI checks.
- Authoritative branch plan: `main` = Production source; `develop` = QA/Preview integration; `feature/*` and `bugfix/*` PR into `develop`; `hotfix/*` PR into `main` and reconcile back.
- Production deployment remains manual from the exact approved `main` SHA. Stable tags use `vMAJOR.MINOR.PATCH` only after Production verification; no release tag exists yet.
- Supabase Production ref `npmpiivmdksdirrumbmt` has 104 applied migrations and existing data; QA ref `qtuiklyvlboazwcgyvoz` has zero public tables and zero migrations. No SQL, DDL, DML, Auth, Storage or data changes were made.
- Read-only review found Production `public.release_notes` table has zero rows and authenticated lacks SELECT privilege despite a read RLS policy; QA does not have the table. Track/repair through a canonical migration and QA first; no DB mutation was performed.
- Current Service Worker uses `skipWaiting: true`, so user-visible update consent is not implemented. Record the branded update-available prompt and controlled reload as a required PWA feature.
- Retired Netlify source/dependency cleanup commit: `afa6dac19ae825702ee6922717aa8dbe2089698f`. Quality Gate, Public UI Smoke, CodeQL, Invariants, Context Map and full-history secret scan all succeeded.
- Vercel remains Hobby and Git deployments remain globally locked. No Preview/Production deployment, plan upgrade, secret edit, alias/domain/DNS change or paid operation occurred.
