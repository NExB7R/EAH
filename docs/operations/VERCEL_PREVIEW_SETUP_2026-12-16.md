# EAH — Vercel Preview and Release Setup

**Last rechecked:** 22 December 2026  
**Desired rollout:** protected Preview first; Production stays closed until the owner subscribes and authorizes launch.

## 1. Current Vercel account and project

| Item | Verified state |
|---|---|
| Team | `EAH` / `eah-74a0` |
| Team plan | **Hobby (free)** |
| Project | `eah` |
| Framework / Node | Next.js / Node 24.x |
| Project API `live` | `false` |
| SSO protection | Enabled: `all_except_custom_domains` |
| Latest Preview attempt | **One manual Preview on 22 Dec failed closed** — `dpl_J2NPHp7iXMPSMPNETHB7xFXnWSgk`, source `main` / `63e14b5`, build error due missing QA-only Service Role key |
| Automatic Git deploys in source | Disabled for all branches |

The team remains on Hobby. One Preview build was attempted on 22 Dec after the owner renewed the request to return to Vercel; it failed closed at the application safety assertion. Do not repeat the deployment until commercial eligibility and QA readiness gates are satisfied.

## 2. Existing Production artifact — do not confuse with a new launch

One old Vercel deployment is still listed as `READY` with target `production`:

- Deployment: `dpl_BQXxyVzXpPFKDusQYAR2krW5mU8e`
- Date: 14 November 2026
- Source: `main`, SHA `62e152d3a1d834416a4a307a279a9403298fb18f`
- Existing aliases: `eah-sq.vercel.app`, `eah-eah-74a0.vercel.app`, `eah-git-main-eah-74a0.vercel.app`

The project API reports `live=false`, and project SSO protection is enabled. The aliases still exist in deployment metadata; do not describe this old artifact as deleted. Access was not independently tested. The failed Preview attempt also reported `eah-git-main-eah-74a0.vercel.app` as its branch alias, while the old Production artifact metadata reports the same alias. Treat this generated branch URL as **routing-ambiguous and not an approved review link** until a successful Preview is verified and the branch/domain assignment is separated from Production. No alias cleanup was performed.

## 3. Hobby eligibility

Vercel's [Terms of Service](https://vercel.com/legal/terms), last updated 19 October 2026, restrict Hobby to personal/non-commercial use. The [Pricing page](https://vercel.com/pricing) describes Hobby as personal/non-commercial and Pro as the professional/business plan.

A Vercel staff accepted answer says Hobby may be used to experiment and build a non-commercial prototype, but the product should move to Pro once it becomes commercial — including when the owner intends to charge users: [official Vercel community clarification](https://community.vercel.com/t/is-hobby-plan-suitable-for-a-saas-prototype/7205).

EAH's established product plan includes advertising and paid packages. A private Preview label does not automatically make that use non-commercial. Therefore:

- Keep the free Hobby account as-is for now.
- Do not deploy EAH to Hobby unless Vercel confirms in writing that this exact private pre-launch staging use is allowed.
- Otherwise, activate a commercially eligible plan before the first EAH Preview, with the owner's separate budget approval.
- Do not upgrade, purchase credits, or enable billing automatically.

## 4. Deployment locks

Current `web/vercel.json` on `main` contains:

- `git.deploymentEnabled: false` — disables all automatic Git deployments.
- `github.enabled: false` — legacy/deprecated GitHub deployment switch.

Keep both protections until Preview is explicitly approved. Once the environment is eligible and QA-ready, configure only the selected private Preview branch while keeping `main` excluded from automatic Production deployment. Vercel supports branch-specific `git.deploymentEnabled` rules; see [Git Configuration](https://vercel.com/docs/project-configuration/git-configuration).

The connected project API does not currently prove the Dashboard Root Directory or Ignore Build Step. Expected Root Directory is `web/`; verify it in the dashboard before the approved deployment. Do not create a deployment just to test settings.

## 5. Environment-variable separation

The Vercel environment inventory was inspected without decrypting secret values.

**Core QA database variables in Preview:**
- `NEXT_PUBLIC_SUPABASE_URL` pointing to the dedicated `eah-qa` project.
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` for QA.
- `EAH_QA_ALLOWED_PROJECT_REF=qtuiklyvlboazwcgyvoz`.

**Additional Preview-scope records confirmed on 23 December 2026:**
- Secret integration variables: `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, `CLOUDINARY_CLOUD_NAME`, `OPENROUTER_API_KEY`, `UPSTASH_REDIS_REST_TOKEN`, `UPSTASH_REDIS_REST_URL` and `TURNSTILE_SECRET_KEY`.
- `NEXT_PUBLIC_TURNSTILE_SITE_KEY` has a Development/Preview scope record; `NEXT_PUBLIC_APP_VERSION` is scoped to Development/Preview/Production.
- The Cloudinary, OpenRouter, Upstash and Turnstile integration variable names also have Production-scoped records. No values were decrypted or compared; this neither proves that values are equal nor proves that they are different. Treat their QA-specific provider/account/project provenance as **unverified**, not as a confirmed leak. Owner review in the secure Vercel UI is required before Preview authorization.

**Preview does not have:**
- QA-only `SUPABASE_SERVICE_ROLE_KEY`. A fresh environment metadata query confirmed the key is Production-scoped only. Add a QA key directly from `eah-qa` to Preview scope only after QA bootstrap and approval. Never paste it into chat/Git and never copy the Production key.

**Production-target Supabase variable records (separate from the QA Preview records):**
- `SUPABASE_SERVICE_ROLE_KEY`
- `NEXT_PUBLIC_SUPABASE_URL`
- `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`
- `NEXT_PUBLIC_SITE_URL`

The 23 December inventory supersedes any earlier statement that Preview has only the three QA database variables. No third-party value was decrypted, edited, copied or deleted.

## 6. Application-side safety already present

- `web/lib/supabase/preview-safety.ts` enforces the exact approved QA Supabase URL/project ref for Vercel Preview and rejects Production or unknown refs.
- Next.js config and Middleware perform Preview database checks; the service client also repeats the database and Service Role presence checks.
- The build fails when Preview lacks the required service-role key.
- Preview sets `X-Robots-Tag: noindex, nofollow, noarchive`.
- Server Action allowed origins exclude Production origins in Preview.
- The Preview source is still protected by a code-level allow-list and SSO.

The service-key check validates that the key exists; correct QA scope and value selection remain an environment-management control. Never place a Production secret into Preview.

## 7. Upload compatibility

Business logo/cover uploads have a prepared-image path bounded below Vercel's default Function body size. Other flows — including larger order attachments, comment images, transcription and voice uploads — may exceed the 4.5 MB default Function request-body limit. Before enabling those features on Vercel, either prove requests remain below the cap or implement and test an approved signed direct-upload path. Do not silently disable user-facing features without a product decision.

## 8. Required sequence to private Preview then Production

1. Resolve Hobby eligibility: written Vercel confirmation for this exact private use, or a commercially eligible plan.
2. Establish a private/encrypted pg_dump path. Supabase integration read-only catalog access works; local TCP pooler access on 5432/6543 is blocked before authentication. This is a backup-path prerequisite, not a reason to repeat password resets.
3. Create and verify a private QA backup/restore.
4. Reconcile a clean-install schema baseline and migration dependencies.
5. Apply reviewed migrations to QA only; run real catalog and RLS/pgTAP tests.
6. Verify Preview third-party secrets; add the dedicated QA Service Role key directly in Preview scope.
7. Verify Vercel Dashboard Root Directory, Git settings, deployment protection and environment scopes.
8. Authorize one private Preview deployment; confirm it uses the isolated QA database and is not indexed.
9. Complete visual/functional QA before first real activity.
10. Production remains a separate later release: subscription, environment review, Production remediation/data cleanup, and explicit public-launch approval.

## 9. Controlled Preview attempt — 22 December 2026

- One manual Preview deployment was created for GitHub `main` at exact commit `63e14b5c894db7842069074ba280361871960879` (`dpl_J2NPHp7iXMPSMPNETHB7xFXnWSgk`). Vercel identified it as **Preview** and the dashboard build duration was 19 seconds.
- Build failed at `assertVercelPreviewServiceRoleKeyIsConfigured`: `Vercel Preview requires a QA-only SUPABASE_SERVICE_ROLE_KEY.` The application correctly failed closed. This is not a successful deployment and not a visual QA pass.
- Deployment detail: https://vercel.com/eah-74a0/eah/J2NPHp7iXMPSMPNETHB7xFXnWSgk. Unique build URL: `eah-dag5afarn-eah-74a0.vercel.app`.
- The Preview environment metadata contains the QA URL, publishable key and `EAH_QA_ALLOWED_PROJECT_REF`, but no QA-only `SUPABASE_SERVICE_ROLE_KEY`. No secret was decrypted, added, copied or changed.
- A read-only Supabase recheck found `eah-qa` ACTIVE_HEALTHY but with **zero public tables and zero recorded migrations**. QA backup/restore and a canonical schema baseline are still absent. Do not add the Service Role key or run another Preview build yet.
- The team remains on Hobby. Vercel Terms restrict Hobby to personal/non-commercial use; EAH's intended advertising/paid-package model requires written Vercel permission for this exact use or an owner-approved commercially eligible plan before further EAH Preview use. No upgrade or billing action was taken.
- The generated branch URL `https://eah-git-main-eah-74a0.vercel.app` is intended as the easy stable review address because Vercel documents branch URLs as following the latest deployment for a branch. However, `main` also has an old Production deployment and the same alias appears in both deployment metadata records. Do not rely on or circulate that address until a successful Preview is READY and Vercel routing is verified to avoid confusing it with Production.
- No Production deployment, promotion, custom-domain or DNS change, database write, QA migration, environment-secret edit, or plan/billing change occurred.

**Next safe action:** no further Vercel build. First resolve Hobby eligibility, create and verify the private QA backup/restore, reconcile and bootstrap the QA schema on QA only, execute RLS/pgTAP, then add the QA-only Service Role key in Preview scope and authorize one Preview build. Production remains closed.
