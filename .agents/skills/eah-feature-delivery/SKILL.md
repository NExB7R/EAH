---
name: eah-feature-delivery
description: Implement or repair an EAH feature that spans route UI, data access, server actions, roles, or business rules. Use for feature work, bug fixes, refactors, and end-to-end journey changes.
---

# EAH feature delivery

1. Read `AGENTS.md`, `docs/AI_CONTRACT.md`, `docs/PRODUCT_SPEC.md`, `docs/ROLES_MATRIX.md`, and the relevant parts of `docs/CONTEXT_MAP.md`.
2. Inspect the current branch, working tree, recent commit, callers, data source, cache/revalidation path, permissions, and tests before editing.
3. Keep the three user-facing roles exactly: الأدمن, صاحب النشاط, المستخدم. A visitor is an access state, not a role.
4. Treat role, ownership, account standing, verification, subscription, publication, and order eligibility as separate facts. Never infer one from another.
5. For admin activity creation, owner assignment remains optional; the owner's personal phone is not required. Drafts must never leak into public discovery.
6. Trace the full path: route/component → action/API → validation → authorization → data access → cache invalidation → user-visible result. Use existing domain helpers rather than duplicating rules.
7. Make one bounded patch. Add a regression test for the behavior or invariant. Do not add dependencies without explicit owner approval.
8. Review RTL, keyboard access, visible focus, reduced motion, 320–390px layout, loading/empty/error states, and truthful success messages.
9. Update `docs/PROGRESS.md` and `docs/ERROR_REGISTER.md` only when project state changes. Never hand-edit generated `docs/CONTEXT_MAP.md`; run the generator through the approved quality workflow.
10. Report exact SHA, touched files, checks tied to that SHA, unresolved tests, and the next single priority.

## Stop conditions

Do not edit the Sacred home page `web/app/page.tsx`, apply migrations, mutate Supabase data, change RLS/grants/auth/secrets, add paid resources, alter Git history, or deploy without the explicit approval specified in `AGENTS.md`.

## UI/UX skill routing

For any visual or interaction change, load and follow:
- `.agents/skills/eah-design-director/SKILL.md`
- `.agents/skills/eah-motion-engineering/SKILL.md`
- `.agents/skills/eah-ui-quality-review/SKILL.md`

Follow `docs/EAH_EXPERIENCE_SYSTEM_2027.md` for role-specific information architecture, the cinematic-but-fast experience direction, cards, states, and phase order. Preserve the existing feature-delivery and authorization rules.
