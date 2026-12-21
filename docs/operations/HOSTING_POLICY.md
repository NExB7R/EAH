# EAH — Hosting and Release Policy

**Last verified:** 21 December 2026  
**Primary intended host:** Vercel, private Preview first.  
**Production status:** locked until the owner subscribes and explicitly authorizes public launch.

## 1. Current state

- The linked Vercel team `eah-74a0` is already on free **Hobby**; no downgrade/cancellation is required.
- Project `eah` reports `live=false`, has SSO protection enabled for `all_except_custom_domains`, and has no current Preview deployments.
- One old READY Production deployment from 14 November 2026 remains, mapped to `eah-sq.vercel.app`, `eah-eah-74a0.vercel.app` and `eah-git-main-eah-74a0.vercel.app`. It is an old artifact, not a new release. Do not claim it is deleted.
- The source lock in `web/vercel.json` has `git.deploymentEnabled=false` and `github.enabled=false`, disabling automatic Git deployment. Keep the lock until Preview and Production are separately authorized.

## 2. Commercial plan rule

Vercel's [Terms](https://vercel.com/legal/terms) and [Pricing](https://vercel.com/pricing) restrict Hobby to personal/non-commercial use. Vercel staff guidance clarifies that Hobby can be used to experiment with non-commercial prototypes, but the product should move to Pro once it is commercial or the owner intends to charge users: [official clarification](https://community.vercel.com/t/is-hobby-plan-suitable-for-a-saas-prototype/7205).

EAH plans ads and paid packages; a private Preview label alone does not establish Hobby eligibility. No EAH deployment on Hobby without written approval from Vercel for this exact pre-launch staging use. Otherwise the owner activates a commercially eligible plan with explicit budget approval. Never upgrade or spend without approval.

## 3. Private Preview controls

Before the single authorized Preview:
- Confirm dedicated QA database URL and publishable key.
- Add only the QA project's own `SUPABASE_SERVICE_ROLE_KEY` to Preview scope. Never copy the Production key.
- Verify Preview values for Cloudinary, Upstash, Turnstile and OpenRouter are dedicated and safe.
- Confirm project Root Directory `web/`, Git integration settings, deployment protection, SSO and environment scopes in the Dashboard.
- Allow only the chosen Preview branch; keep `main` excluded from automatic Production deployment.
- Retain SSO protection and Preview no-index headers.
- Verify no test data or credentials can reach Production.

## 4. Production release controls

Production is a separate owner-authorized event. Before it:
- Commercial plan and billing approval are in place.
- Production secrets and domains are reviewed.
- QA backup/restore, schema baseline, RLS/pgTAP and real functional journeys pass.
- Production security remediation is reviewed and approved.
- QA/demo data cleanup has a current backup, exact inventory and explicit approval.
- Visual QA and first real activity flow succeed.
- Do not automatically promote a Preview or change aliases/DNS.

## 5. Database, secrets and data protection

- Never run a database migration, DDL, DML, cleanup or Storage write without target verification, backup/recovery evidence and exact approval.
- Do not paste secrets, database connection strings or tokens into chat, Git, logs or documentation.
- No synthetic Auth accounts or persisted test records.
- Preview must never use Production Supabase secrets.
- Distinguish `PASS`, `SKIPPED`, `CANCELED` and `NOT VERIFIED`.

## 6. Netlify

Netlify is not the primary intended Preview platform. Do not trigger Netlify builds or deployments unless the owner explicitly reselects it as a fallback. Keep its Production context locked and avoid spending its Free credit budget unnecessarily.

## 7. Historical resource incidents

The project has prior Vercel Hobby deployment-rate and Fluid Active CPU pause history. Avoid preview-per-commit experimentation. Batch reviewed changes, keep Git auto-deployment locked, and never use a deployment as a diagnostic test. See `docs/RESOURCE_BUDGET.md` and `docs/ERROR_REGISTER.md`.
