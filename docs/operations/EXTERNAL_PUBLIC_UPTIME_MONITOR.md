# EAH — External public availability monitor

**Status:** PREPARED — NOT CONFIGURED / NOT RUN  
**Prepared:** 1 January 2027

## What it monitors

- `GET /api/healthz` and its fixed response contract only.
- A public HTTPS origin supplied explicitly through the GitHub repository variable `EAH_MONITOR_BASE_URL`.
- A scheduled GitHub Actions probe every 15 minutes, with manual dispatch for verification.

The liveness endpoint deliberately does **not** query Supabase, Auth, Storage, AI providers, or read secrets. It reveals only a minimal service identifier and liveness result. It must not be interpreted as database readiness or full application health.

## Configuration needed

1. Review and merge this monitor PR.
2. Add the approved public HTTPS origin as the repository variable `EAH_MONITOR_BASE_URL`. Use the canonical public application domain selected by the owner; do not assume a Vercel preview URL.
3. The repository default branch is `main`. GitHub Actions schedules and manual-dispatch discovery require the workflow file to be present on that default branch. This PR does not promote it to `main`; the scheduled monitor remains inactive until the owner explicitly approves that promotion and configures the target variable.

No variable, secret, DNS record, hosting setting, or deployment is created or changed by this source PR.

## Safety properties

- HTTPS is required. Credentials, path/query/hash, localhost, local/internal hostnames and all IPv4/IPv6 literals are rejected; use the approved public DNS hostname.
- The checker requests only the fixed `/api/healthz` path; it does not follow redirects.
- A 12-second abort timeout is enforced.
- It validates HTTP 200, JSON content type and exact minimal response shape.
- It does not log the target URL, response body, request headers or remote diagnostics.
- The workflow reads a repository variable only. No database/API credentials are needed.

## What it does not do

This is a GitHub Actions availability probe, not a hosted 24/7 monitoring provider. GitHub Actions scheduling/queue availability still affects it; there is no independent SMS, phone-call, email provider or on-call escalation configured by this change. It detects public liveness failure while GitHub Actions is able to run. The admin health page remains responsible for application/database checks once the health-history PR is adopted.
