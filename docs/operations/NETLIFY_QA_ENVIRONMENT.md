# Netlify QA environment variables — reviewed 2026-12-13

## Scope

This inventory is for the private Netlify Branch Deploy of the single source branch `main`. Add secret values in Netlify's **Keys and secrets** UI, scoped to the `main` branch context. Do not paste secret values into Git, GitHub issues, chat, screenshots, or this document. Do not copy local QA/backup variables into Netlify.

The Netlify project currently shows:
- Site address: `eah-app.netlify.app`.
- Expected `main` Branch Deploy address: `main--eah-app.netlify.app` (Netlify's documented `<branch>--<site>.netlify.app` pattern). The old `netlify-qa` URL is not the source of truth.
- Project/previews visibility: Private (owner-only).
- Historical Usage snapshot (2026-12-06): Free, 0 of 300 credits used. This is not a current balance; re-read Usage before any further build or release.
- On 2026-12-06, the five required core variables were configured in Netlify's `branch-deploy` context: `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, and `UPSTASH_REDIS_REST_TOKEN`. A targeted `env:list --context branch-deploy --scope builds --json` check confirmed that all five keys resolve for builds. The three server-side values remain marked as secrets in Netlify; the two `NEXT_PUBLIC_` values are not marked secret. No values were written to Git or this document. The temporary filtered `.env.netlify` file is local-only and must be deleted after deployment configuration work.
- GitHub Quality Gate `47581073371` passed on the current preview-hardening code: TypeScript, ESLint, Prettier, Stylelint, Webpack Build, QA fixture safety, 409/409 Vitest tests across 71 files, production audit, Knip, and jscpd. CodeQL `47581073368`, Invariants `47581073311`, and Context Map `47581073375` also passed. RLS tests were skipped because no dedicated non-production database was available. The first Netlify Branch Deploy failed because the core variables were not available to the build context. The owner subsequently set and verified all five keys in the `branch-deploy` context and `builds` scope. The owner later supplied a successful `branch-deploy` log dated 2026-12-13 (Build `6b1dbd9292c0f358d66a3b11`, Deploy `6b1dbd9292c0f358d66a3b13`, `Site is live`). The log did not expose an exact source SHA and does not verify runtime secret access, browser behavior, auth, database or visual QA. Do not launch another build solely to repeat this check.
- Production branch: `netlify-prod-lock`.
- Branch Deploy allowlist is configured for `main` only; the old `netlify-qa` entry was removed. Intended sole Branch Deploy source: `main`.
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
- `EAH_ALLOW_QA_ACCOUNT_SEED`, `EAH_QA_ALLOW_FIXTURE_CLEANUP`, `DEMO_BYPASS_QA_FILTER`.
- `EAH_E2E_BATCH_CODE`, `EAH_E2E_ADMIN_PHONE`, `EAH_E2E_ADMIN_PASSWORD`, `PLAYWRIGHT_BASE_URL`.

Do not run Seeder, Cleanup, Playwright E2E, Supabase migrations, or cron schedules from the hosted preview. The live EAH Supabase project already contains existing records and has unresolved database-security blockers documented in `docs/TEST_ENVIRONMENT.md` and `docs/ERROR_REGISTER.md`.

## Order of operations

1. Confirm Pull Request Deploy Previews remain disabled and project/preview visibility is Private.
2. Configure the five core environment variables above in Netlify's `branch-deploy` context. This was verified on 2026-12-06 with `env:list --context branch-deploy --scope builds --json`; `NEXT_PUBLIC_SITE_URL` is supplied by `netlify.toml`. The Netlify Branch Deploy allowlist must remain `main` only, so no other branch is allowed to consume this context. Keep server-only keys secret and never prefix them with `NEXT_PUBLIC_`.
3. Keep feature-specific providers out of the QA scope unless their real credentials and hostname settings are configured.
4. Keep Production branch as `netlify-prod-lock`; the project must not publish from `main` to its Production URL.
5. In Netlify Branch deploy controls, allow `main` only (not All branches). This was completed on 2026-12-06; the stale `netlify-qa` entry was removed. Do not merge or sync the stale `netlify-qa` branch.
6. Verify the first branch build, stable preview URL `https://main--eah-app.netlify.app`, and exact commit SHA. Test read-only pages first.
7. Before any DB-writing action, configure and verify a dedicated non-production Supabase QA project, back up that QA database, apply reviewed migrations there, pass RLS/pgTAP and install its fixture Registry. The primary EAH database is rejected by code; a private Netlify preview does not isolate or clone Supabase data.

## Build/publish guardrails

- Branch Deploy URLs use the `<branch>--` hostname, so the `main` preview is `main--eah-app.netlify.app` and is separate from the site's Production URL.
- Netlify does not automatically add `X-Robots-Tag: noindex` to Branch Deploys. The app now adds `X-Robots-Tag: noindex, nofollow, noarchive` whenever it builds in a non-production Netlify context; project visibility must also remain Private.
- A Branch Deploy build is a preview, not a Production publish. Do not use the top-level `Publish` button.
- The Production branch `netlify-prod-lock` is intentionally inert. Never merge or push application changes to it.
- The single application source branch is `main`. Netlify should use it only as the explicitly allowlisted Branch Deploy while `netlify-prod-lock` remains Production branch.
- Netlify's `Lock production deploys to Git` setting restricts the source of Production publishing; it is not the same as stopping auto-publishing from Git. Since the site currently has no published version, retain the inert Production branch as the safety boundary.
- Do not change DNS, domains, Supabase project, or production hosting as part of this QA setup.


## Actual build-context verification — 2026-12-06

A subsequent Netlify log for refs/heads/main reported production context and ran the production ignore command, which exited 0 and returned early. This shows that the expected Branch Deploy context was not used for that run. The environment-variable inventory above documents previously configured key names, but it does not prove that the current deploy uses the intended branch-deploy context. Do not repeat the build until the live Netlify UI is verified:

- Production branch: netlify-prod-lock.
- Sole Branch Deploy: main.
- Pull Request previews disabled.
- Site and previews Private / owner-only.
- Runtime variables scoped to branch-deploy, with server-side values kept secret.

This historical acceptance gate was met for build/context evidence by the owner-supplied 2026-12-13 log: it explicitly shows `branch-deploy`, `refs/heads/main`, a successful Next.js build and a live Branch Deploy. The exact deploy SHA remains unknown because it was not present in the supplied log. No Production Publish is authorized.

## Runtime scope verification — 2026-12-06

The earlier `env:list --context branch-deploy --scope builds --json` check proved that the five core key names were available to the build system only. It did **not** prove that the Next.js server runtime can read them after deployment.

Netlify's current official environment-variable documentation distinguishes:
- `Builds`: build commands, plugins and framework compilation.
- `Functions`: Functions, Edge Functions, Netlify Server and On-demand Builders; server-side runtime secrets must be available here.
- `Runtime`: browser-served forms and signed redirects; it is not the server-function scope.

Required scope by EAH variable:
- `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`, and `NEXT_PUBLIC_SITE_URL`: `Builds` (these are public/build configuration inputs).
- `SUPABASE_SERVICE_ROLE_KEY`, `UPSTASH_REDIS_REST_URL`, `UPSTASH_REDIS_REST_TOKEN`: `Functions` at minimum, and `Builds` as well wherever the build evaluates server configuration or prerenders routes. Keep all three server values secret.

Netlify currently documents granular custom scopes as a Pro/Enterprise feature. The owner previously recorded the site on Free. Therefore, do not assume the dashboard offers a Builds-only/Functions-only selector on this site. If the free UI exposes only the default all-scope behavior, keep these variables in the `branch-deploy` context with the minimum available scope (all) and retain their secret markers; do not upgrade the plan to obtain granular scopes. The key requirement is that the three server values are available to the deployment Functions runtime as well as the build.

Remaining runtime verification for the already deployed private `main` Branch Deploy (do not create another build solely for this check):
1. Verify the five keys are set in `branch-deploy` context, without displaying or copying values.
2. Verify server-side keys are marked secret and are available to Functions runtime (not merely `--scope builds`).
3. Ensure `NEXT_PUBLIC_` keys are build-available.
4. The 2026-12-13 build log already confirms `main` as `branch-deploy`; do not re-run a build just to prove that fact. Recheck dashboard settings only if they have changed.
5. Using the existing private deployment, verify a read-only server-rendered page can reach Supabase and a guarded rate-limited read can access Upstash. Do not invoke any write operation. This browser/runtime check remains open.

Official documentation: Netlify Environment Variables Overview, Environment Variables and Serverless Functions, and Build Environment Variables.

## Owner-supplied successful Branch Deploy evidence — 2026-12-13

- Context: `branch-deploy`; ref: `refs/heads/main`.
- Build ID: `6b1dbd9292c0f358d66a3b11`; Deploy ID: `6b1dbd9292c0f358d66a3b13`.
- Next.js `16.5.0` compiled successfully; Netlify Build completed and reported `Site is live`.
- The log did not expose the exact Git commit SHA. This proves Build/Branch Deploy only, not runtime credentials, Auth/RLS, visual correctness, PWA or end-to-end journeys.
- The `0/300` credit balance was observed on 6 December only; no 13 December balance was supplied. Do not assume current credits remain unused.
- No further build should be triggered solely for confirmation. Use the existing private URL for read-only/browser checks; retain the open Functions-runtime variable-scope check.
