# EAH — Palestine supplier migration plan for developers

**Audience:** project owner and maintainers/developers only.  
**Status:** planning inventory — no provider removal or migration is authorized by this file.  
**Last reviewed:** 2026-12-05.

> **Important — do not change current behavior from this plan alone.** This document records possible future alternatives. Keep existing integrations, secrets, stored values, endpoints, and user-visible behavior intact until the owner explicitly approves a specific migration. Do not remove SDKs, env vars, database columns, links, CSP allowances, or features just because an entry appears here.

## 1. Operating rule

For every supplier, distinguish:
1. **Current implementation:** what the code actually calls today.
2. **Supplier due diligence:** legal entity, ownership, BDS classification, contracts/evidence, subprocessors, data regions, retention/training.
3. **Potential replacement:** a candidate to evaluate, not an approved provider.
4. **Migration gate:** tests, backups, compatibility, rollout, and rollback required before switching.

The absence of a company from a BDS list does not certify that it has no relevant relationship. Do not claim a contract or affiliation without a source that proves it. Do not conflate a pressure target with a consumer-priority boycott target.

## 2. Current integrations and future options

| Current integration | Current code / data locations | What may be evaluated later | Acceptance requirements before a future switch |
|---|---|---|---|
| **Gemini direct API** | `web/lib/ai/providers.ts` — optional `GEMINI_API_KEY`, Google Generative Language OpenAI-compatible endpoint, Gemini model. Key was not found in project-level Vercel inventory on 2026-12-05; team/local environments were not checked. | A reviewed direct model API, a self-hosted open model via vLLM, or another inference server on audited infrastructure. Keep provider routing modular. | Compare Arabic quality, tool calling, JSON/tool response compatibility, context limits, latency, rate limits, retention/training, data regions, error handling, and cost. Test both EAH assistant and support assistant before changing priorities. |
| **OpenRouter** | `web/lib/ai/providers.ts` — optional `OPENROUTER_API_KEY`; `OPENROUTER_MODEL` selects the route, with `google/gemini-3.8-flash` as the code default. Project-level inventory previously found the key in Production/Preview/Development; do not delete or blank it under this plan. Calls are server-side. | Direct connection to an owner-approved model provider, or a self-hosted inference gateway. A future direct route avoids an intermediary selecting the final model. | Verify selected model, model fallback, tools, response shape, rate limits, data handling, request logging, spend, and error paths. Keep the existing route available until preview tests and rollback pass. Do not add OpenRouter to browser CSP; it is a server-side call. |
| **Google Maps business URL (optional)** | Admin input: `web/app/admin/businesses/sections/location-section.tsx`. Validation: `web/lib/validations/admin-business.ts`. Save: `web/app/admin/businesses/edit-actions.ts`. Admin read: `web/lib/data/admin-business.ts`. Public selects/types: `web/lib/data/businesses.ts`, `web/lib/data/business-detail.ts`, `web/lib/data/suggest.ts`. Public display: `web/components/business-tabs.tsx`. Existing DB column: `businesses.map_url`; no migration was run. | Keep the current field for now. Later, prefer coordinates plus OpenStreetMap or a reviewed OSM-derived provider. A user-entered external map link can remain as a compatibility fallback until verified. | Inventory stored `map_url` values; classify valid/invalid links; compare coordinates; preserve links until equivalent location data is confirmed; test admin save, public business page, branches, mobile, redirects, and old records. Never drop the DB column or clear stored values as part of code-only cleanup. |
| **Google Authenticator wording in 2FA help** | `web/components/account/two-factor-section.tsx`. The feature uses TOTP-compatible authenticator codes; no Google Authenticator SDK or Google API is required. | No technical replacement is needed. The copy may list any compatible TOTP app or keep Google Authenticator/Authy as examples. | Do not change TOTP implementation, QR URI, secrets, backup codes, login verification, or recovery flow just to change a product name. |
| **Chrome Web Push / FCM indirect transport** | `web/lib/push/client.ts`, `web/lib/push/server.ts`, `web/app/api/push/subscribe/route.ts`, `web/components/push-toggle.tsx`, and `web/app/sw.ts`. EAH uses standard Web Push/VAPID and sends to the endpoint supplied by the browser. Chrome's Web Push delivery uses FCM. | There is no EAH-side setting that swaps Chrome's built-in push service. If the owner later decides not to route Chrome Web Push through FCM, the product option is to disable browser Push on Chrome and preserve the in-app notification center. Other browsers must be evaluated individually. | Make an explicit product decision; test browser detection carefully, permission states, old subscriptions, unsubscribe, in-app notifications, delivery for Firefox/Safari/other supported browsers, and user messaging. Do not block endpoints globally or alter all subscriptions. |
| **OpenStreetMap preview** | `web/lib/openstreetmap.ts`, `web/app/admin/businesses/sections/location-section.tsx`, `web/components/business-tabs.tsx`; uses coordinates and OSM public service. | A reviewed OSM-derived tile provider, or self-hosted tiles if volume, storage, updates, and operational skills justify it. OSM data is open; public tile servers/CDNs remain separate suppliers to review. | Respect attribution, tile-use policy, cache limits, privacy/referrer behavior, availability, geographic coverage, and provider/CDN ownership. Test preview, links, mobile behavior, load, and failure fallback. |
| **Cloudinary media** | `web/lib/cloudinary.ts`; upload routes for avatar, comments, admin/merchant business images, and order images/voice; read/transform/cache dependencies include `web/lib/avatar-url.ts`, `web/components/wm-image.tsx`, `web/next.config.ts`, `web/proxy.ts`, `web/lib/offline/service-worker-policy.ts`. | Garage or SeaweedFS are technical candidates for S3-compatible storage, plus Sharp or imgproxy for transformations. Neither the storage software nor a hosting provider is approved yet. | Asset inventory, backups, checksums, content-type validation, access/public-private rules, upload limits, image transformation parity, old URL compatibility, delete/rollback, and restore drills. Migrate in batches; keep old URLs readable until verified. |
| **GitHub / Microsoft** | Repository, Git history, Issues, Actions, Quality Gate, CodeQL, context map. | Codeberg after the owner decides the project license and CI feature parity is proven; otherwise Forgejo on audited infrastructure with runners and backups. | Decide rights/license first; test mirror, Actions replacement, CodeQL/security scanning, branch protection, artifacts, secrets, issues, tags, releases, backups, and restore. Do not move the only copy or interrupt current CI. |
| **Vercel** | Current Next.js hosting/build/analytics; deployment status has been blocked by the Vercel account state in prior checks. | A Docker/Node deployment on audited hosting, with independent CI and CDN/logging/rollback plan. No host is approved yet. | Verify Next.js runtime, ISR, Server Actions, scheduled jobs, uploads, image optimization, environment secrets, domains, observability, backups, rollback, and load behavior before moving. |
| **Supabase / Turnstile / Upstash / Open-Meteo** | Core database/Auth/Realtime, anti-bot, rate limiting/Redis, weather API. | PostgreSQL/Auth alternatives, self-hosted Redis, reviewed anti-bot alternative, or reviewed weather API. | These are core dependencies. Review legal entity, data processing terms, regions, subprocessors, retention, security, and disaster recovery. Do not replace without isolated QA, RLS/pgTAP, migration and restore tests. |

## 3. Google-specific inventory — what is and is not a Google integration

- **Gemini:** direct AI model API option in code; optional secret, not a static dependency of the whole platform.
- **OpenRouter:** optional intermediary; its current code default routes to Gemini unless `OPENROUTER_MODEL` is set. The integration is retained. The Vercel project-level key was present in all three environments in the last inventory; do not delete it under this plan.
- **Google Maps:** optional manually entered business URL retained in the database and admin/public code. OSM coordinates work alongside it.
- **Google Authenticator:** a help-text example for a standards-based TOTP feature; there is no Google SDK/API integration in 2FA.
- **Google Business Profile, Search Console, Vision:** no active EAH API integration found in the current code inventory. Do not add them by default. General SEO remains based on Sitemap, Robots, and Schema.org.
- **Chrome FCM:** indirect browser transport dependency, not a Firebase SDK or Firebase project configured by EAH. Current Web Push behavior remains unchanged.

## 4. Secrets and configuration — do not delete

Last project-level Vercel inventory (2026-12-05, names only; no secret values read):
- `OPENROUTER_API_KEY`: present in Production, Preview, and Development. **Keep it for now; no deletion request is authorized.**
- `OPENROUTER_MODEL`: not found; code default is Gemini.
- `GEMINI_API_KEY`: not found in project-level inventory. The code path remains optional; no key was added.
- `GROQ_API_KEY` / `CEREBRAS_API_KEY`: not found in project-level inventory.
- Shared team variables, local `.env.local`, and GitHub Actions secrets were not inspected.

Never print, copy into chat, or commit secret values. A future owner-approved switch must inventory names, set up new keys securely, test Preview, then switch environments deliberately. Revoke old keys only after the new path passes acceptance and the owner approves the cutover.

## 5. Developer workflow for any future supplier replacement

1. Open an issue or plan entry that names the current feature and exact code/data paths.
2. Record the supplier's legal entity, ownership, BDS classification and date, evidence, contracts (where available), subprocessors, data region, retention, training, and uncertainty.
3. Pick at least one alternative candidate and verify its ownership, license, location, privacy terms, service status, cost, and operational requirements. “Open source” alone is not supplier due diligence.
4. Make an architecture proposal that identifies data conversion, old-record compatibility, feature parity, observability, secrets, schema changes, rollback, and what happens if the new supplier fails.
5. Implement behind an adapter or feature flag where possible. Do not delete the old adapter during the first migration release.
6. Run unit/integration tests, isolated QA tests, permission/RLS tests, browser tests, mobile/desktop UI review, backup/restore, and a rollback rehearsal.
7. Update privacy text and the supplier register only when the code behavior actually changes.
8. Get the owner's explicit approval before production cutover, secret revocation, destructive migration, domain move, or feature disablement.
9. Remove old integration code, CSP entries, environment variables, and database fields only in a later cleanup after data/traffic verification and the agreed rollback window.

## 6. Current non-actions

No Google integration, AI provider, map link, TOTP feature, browser notification feature, Cloudinary integration, GitHub repository, Vercel project, Supabase project, or production secret is to be removed as a result of this document. This file records future options for the developer; it does not authorize a migration.
