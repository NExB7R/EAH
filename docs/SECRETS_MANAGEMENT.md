# EAH — Secrets Management

## Non-negotiable rules

- Never commit credentials, paste secrets into chat, expose them in logs, or print values from local environment files.
- Production credentials belong only in Vercel Production scope and the Production Supabase project.
- Preview/QA and Development must use dedicated non-production provider projects and credentials.
- Never copy SUPABASE_SERVICE_ROLE_KEY from Production into Preview or Development.
- A variable name in an environment inventory does not prove its value belongs to the correct provider account. Verify provenance through the secure provider UI without disclosing the value.
- No secret edit, rotation, deletion or scope change without explicit owner authorization.

## Environment mapping

| Runtime | Supabase target | Secret rule |
|---|---|---|
| Local Development | No Production data; use approved local/non-production credentials | Never pull Production secrets |
| Vercel Preview from develop | QA project qtuiklyvlboazwcgyvoz only | QA-only credentials |
| Vercel Production from main | Primary project npmpiivmdksdirrumbmt | Production-only credentials |

## Current Vercel metadata — read-only review

- Preview has QA Supabase URL, publishable key and EAH_QA_ALLOWED_PROJECT_REF.
- Preview also has metadata records for Cloudinary, OpenRouter, Upstash and Turnstile variables. Values were not decrypted or compared; QA account/project provenance and necessity remain UNVERIFIED.
- SUPABASE_SERVICE_ROLE_KEY was Production-scoped and absent from Preview. The last Preview build therefore failed closed at the dedicated QA-key guard.
- Do not add a QA Service Role key until QA schema bootstrap, backup restore and RLS/pgTAP are complete and the owner separately authorizes the secret addition.
- QA Supabase project is active but has no EAH application schema or migrations.

## Safe handling workflow

1. Identify the exact runtime and provider project.
2. Verify variable name, purpose, account and scope in the secure provider UI.
3. Confirm Preview/Development credentials belong to dedicated non-production projects.
4. Record only variable name, scope, date and verification result.
5. Rotate/remove only with explicit owner approval and dependency review.
