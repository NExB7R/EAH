# Netlify QA environment variables — 2026-12-06

## Scope

This inventory is for the private Netlify Branch Deploy of the single source branch `main`. Add secret values in Netlify's **Keys and secrets** UI, scoped to the `main` branch context. Do not paste secret values into Git, GitHub issues, chat, screenshots, or this document. Do not copy local QA/backup variables into Netlify.

The Netlify project currently shows:
- Site address: `eah-app.netlify.app`.
- Expected `main` Branch Deploy address: `main--eah-app.netlify.app` (Netlify's documented `<branch>--<site>.netlify.app` pattern). The old `netlify-qa` URL is not the source of truth.
- Project/previews visibility: Private (owner-only).
- Netlify plan/usage screen: Free, 0 of 300 credits used at last observation.
- No runtime environment variables configured at last observation.
- GitHub Quality Gate `47581073371` passed on the current preview-hardening code: TypeScript, ESLint, Prettier, Stylelint, Webpack Build, QA fixture safety, 409/409 Vitest tests across 71 files, production audit, Knip, and jscpd. CodeQL `47581073368`, Invariants `47581073311`, and Context Map `47581073375` also passed. RLS tests were skipped because no dedicated non-production database was available. A Netlify Branch Deploy remains pending until the Dashboard branch allowlist and runtime secrets are configured.
- Production branch: `netlify-prod-lock`.
- Intended sole Branch Deploy source: `main`.
- The owner confirmed Pull Request previews are now disabled.
- Owner confirmed `Lock production deploys to Git`; the Manage summary still displayed `auto publishing on` while the app remained `Not published yet`. Keep the Production branch inert and never push to it.

## Required for the core application runtime

| Variable | Type | Purpose |
|---|---|---|
| `NEXT_PUBLIC_SUPABASE_URL` | Public | Existing EAH Supabase project URL |
| `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` | Public | Current Supabase publishable/anon-compatible key consumed by the app |
| `SUPABASE_SERVICE_ROLE_KEY` | Secret, server-only | Server-side service client; bypasses RLS, never expose to browser |
| `NEXT_PUBLIC_SITE_URL` | Public | Set by `netlify.toml` for the `main` branch context to `https://main--eah-app.netlify.app`; used for canonical URLs and the Server Actions origin allowlist |
| `UPSTASH_REDIS_REST_URL` | Secret/config | Shared rate-limiting backend URL |
| `UPSTASH_REDIS_REST_TOKEN` | Secret | Shared rate-limiting token |

Important: the previous `web/.env.example` listed `NEXT_PUBLIC_SUPABASE_ANON_KEY`, but the active server/browser clients read `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`. The example has been corrected. Do not add only the legacy variable.

## Needed for feature-specific QA

| Variable | Type | Feature |
|---|---|---|
| `CLOUDINARY_CLOUD_NAME` | Server config | Signed image/audio upload and authenticated asset handling |
| `CLOUDINARY_API_KEY` | Secret | Cloudinary signed API |
| `CLOUDINARY_API_SECRET` | Secret | Cloudinary signatures and attachment-proof security |
| `NEXT_PUBLIC_CLOUDINARY_CLOUD_NAME` | Public | Client/public Cloudinary URL helpers |
| `NEXT_PUBLIC_TURNSTILE_SITE_KEY` | Public | Browser Turnstile widget; must be authorized for the QA hostname |
| `TURNSTILE_SECRET_KEY` | Secret | Server verification for signup and phone-search challenges; must match the site key |
| `GROQ_API_KEY`, `GEMINI_API_KEY`, `OPENROUTER_API_KEY`, `CEREBRAS_API_KEY` | Secrets | Optional AI provider routing; configure only providers intentionally enabled for this test |
| `OPENROUTER_MODEL` | Config | Optional model override when OpenRouter is enabled |
| `NEXT_PUBLIC_VAPID_PUBLIC_KEY` | Public | Browser push subscription |
| `VAPID_PRIVATE_KEY` | Secret | Server push delivery |
| `VAPID_SUBJECT` | Config | Optional VAPID contact subject; defaults in code |
| `EAH_VISITOR_SALT` | Secret | Optional privacy-preserving IP fingerprint salt |
| `CRON_SECRET` | Secret | Protects cron API routes if manually invoked; no Netlify scheduled jobs are enabled |

The auth form now reads `NEXT_PUBLIC_TURNSTILE_SITE_KEY` with the existing public key as a backwards-compatible fallback. The new key is public, but it must be paired with the corresponding server secret and a Cloudflare Turnstile widget that authorizes the Netlify QA hostname.

## Do not add these to Netlify

These are local-only pre-launch safety, backup, fixture, or browser-test variables and must remain on the owner's local machine:

- `SUPABASE_DB_URL`, `EAH_QA_SUPABASE_URL`, `EAH_QA_ALLOWED_PROJECT_REF`, `EAH_QA_SERVICE_ROLE_KEY`.
- `EAH_QA_TARGET_MODE`, `EAH_PRELAUNCH_CONFIRMATION`, `EAH_PRELAUNCH_BACKUP_MANIFEST`.
- `EAH_ALLOW_QA_ACCOUNT_SEED`, `EAH_QA_ALLOW_FIXTURE_CLEANUP`, `DEMO_BYPASS_QA_FILTER`.
- `EAH_E2E_BATCH_CODE`, `EAH_E2E_ADMIN_PHONE`, `EAH_E2E_ADMIN_PASSWORD`, `PLAYWRIGHT_BASE_URL`.

Do not run Seeder, Cleanup, Playwright E2E, Supabase migrations, or cron schedules from the hosted preview. The live EAH Supabase project already contains existing records and has unresolved database-security blockers documented in `docs/TEST_ENVIRONMENT.md` and `docs/ERROR_REGISTER.md`.

## Order of operations

1. Confirm Pull Request Deploy Previews are disabled.
2. Confirm project and branch preview visibility is Private.
3. Create the required runtime variables above in Netlify, scoped only to the `main` branch context; `NEXT_PUBLIC_SITE_URL` is supplied by `netlify.toml`. Keep server-only keys secret and never prefix them with `NEXT_PUBLIC_`.
4. For any feature whose provider isn't configured, keep that feature out of the QA scope rather than inserting placeholder credentials.
5. Review Netlify usage/activity and verify that Production branch remains `netlify-prod-lock`.
6. In Netlify's Branch deploy controls, replace the allowed branch `netlify-qa` with `main` (do not choose All branches). Keep Production branch as `netlify-prod-lock`. The stable preview URL is `https://main--eah-app.netlify.app`; the `main` context in `netlify.toml` supplies this canonical URL. Do not merge or sync the stale `netlify-qa` branch.
7. Verify the branch preview URL and exact commit SHA. Test read-only pages first.
8. Before testing any DB-writing action, complete the existing same-project pre-launch Backup, migration, RLS/pgTAP, and fixture-registry gates described in `docs/TEST_ENVIRONMENT.md`. A private preview does not isolate or clone Supabase data.

## Build/publish guardrails

- Branch Deploy URLs use the `<branch>--` hostname, so the `main` preview is `main--eah-app.netlify.app` and is separate from the site's Production URL.
- Netlify does not automatically add `X-Robots-Tag: noindex` to Branch Deploys. The app now adds `X-Robots-Tag: noindex, nofollow, noarchive` whenever it builds in a non-production Netlify context; project visibility must also remain Private.
- A Branch Deploy build is a preview, not a Production publish. Do not use the top-level `Publish` button.
- The Production branch `netlify-prod-lock` is intentionally inert. Never merge or push application changes to it.
- The single application source branch is `main`. Netlify should use it only as the explicitly allowlisted Branch Deploy while `netlify-prod-lock` remains Production branch.
- Netlify's `Lock production deploys to Git` setting restricts the source of Production publishing; it is not the same as stopping auto-publishing from Git. Since the site currently has no published version, retain the inert Production branch as the safety boundary.
- Do not change DNS, domains, Supabase project, or production hosting as part of this QA setup.
