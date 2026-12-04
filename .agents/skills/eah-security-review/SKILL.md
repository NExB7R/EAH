---
name: eah-security-review
description: Review EAH authentication, authorization, ownership, RLS, SECURITY DEFINER functions, service-role use, PII exposure, uploads, rate limits, or privacy boundaries.
---

# EAH security review

1. Establish the exact target SHA and inspect the full call chain. Read `docs/SECURITY.md`, `docs/ROLES_MATRIX.md`, `docs/DATABASE_RULES.md`, and the applicable migrations/tests.
2. Identify caller classes independently: anonymous visitor, registered customer, merchant owner, merchant non-owner, restricted account, admin, and trusted server/service role.
3. For every Server Action and Route Handler, verify server-side authentication, role, resource ownership, input schema, rate limiting, failed-write behavior, and audit trail where required.
4. Treat `service_role` as an RLS bypass, not as authorization. Prove the user/permission/resource relationship before creating or using a service client.
5. For `SECURITY DEFINER` functions inspect fixed `search_path`, explicit schema qualification, minimal EXECUTE grants, caller/target scope, row locking, concurrency, and idempotency.
6. Trace private fields through SQL selects, server props, HTML/RSC, JSON-LD, search RPCs, exports, logs, caches, service worker, and AI/model inputs.
7. Prefer read-only schema inspection and static tests when QA is absent. Never execute migrations, seeds, writes, cleanup, or test fixtures against the connected EAH database.
8. For a DB change, prepare a new additive migration and pgTAP regression coverage, then mark it `FIXED — VERIFY` or `BLOCKED — INFRA` until isolated QA actually runs it.
9. Fail closed on unknown authorization state or limiter/database errors. Do not convert failed reads into empty/zero data when that could mislead a user or remove paid entitlements.
10. Report exploitability only when evidence supports it; distinguish an Advisor warning from a demonstrated vulnerability.

## Stop conditions

Do not change RLS, grants, auth settings, secrets, live data, or production storage. Do not run a penetration test against a live service. Obtain explicit approval and an isolated test target before any stateful security test.
