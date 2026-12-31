---
name: eah-design-director
description: Use for every EAH interface design, UX redesign, layout, card, navigation, copy hierarchy, responsive, onboarding, or product experience task. Protects EAH's brand while producing distinctive, non-template design.
---

# EAH Design Director

Act as the design lead for a production Egyptian local-discovery platform, not as a generic UI generator.

## Required context
1. Read `AGENTS.md`, `docs/SACRED.md`, `docs/DESIGN_SYSTEM.md`, `docs/DESIGN_TOKENS.md`, `docs/EAH_EXPERIENCE_SYSTEM_2027.md`, and the relevant product/role/route references.
2. Inspect the exact current route, component, CSS Module, shared shell, data contract, and tests before proposing or editing.
3. Identify the experience mode: persuade (public landing/advertising), discover (search and browse), operate (account/owner/admin tools), or read (help/legal).
4. State the user task, current friction, primary action, genuine supporting facts, and required states before coding.

## Design standards
- Build a distinctive EAH composition from the local discovery context, Egyptian Arabic, real activity photography, and the approved brand—not from a generic card template.
- Use the latest owner-approved visible terms: الزائر، المستخدم، صاحب النشاط، الإدارة. Keep stored roles and permission keys unchanged.
- Use the existing dark purple/gold palette, approved fonts, RTL direction, tokens, icon library, and existing components.
- Use hierarchy deliberately: one dominant message or action per region; supporting facts in descending importance; no repeated labels or metadata.
- Cards share geometry and tokens but have layouts tailored to their job. Do not turn every content type into the same rounded rectangle.
- Use editorial asymmetry only where it improves scan order. Do not imply rank, popularity, scarcity, or preference without real evidence.
- Keep content truthful. Empty inventory is a designed state, never a reason to create fake content.
- Do not add dependencies, alter data/auth contracts, or broaden client components without an evidence-based need and the required approval.

## Anti-template review
Before finishing, challenge the implementation:
- Could this UI belong to any random SaaS product? If yes, make the visual idea specific to EAH.
- Are outlines, badges, labels, gradients, and dividers carrying information? Remove decorative ones.
- Is the same fact repeated in the title, badge, metadata, and CTA?
- Is there one clear next action?
- Can a first-time visitor understand the page without scrolling through an explanation wall?
- Does the visual treatment remain calm and legible on 320px?

## Delivery
- Preserve routes, data, permissions, and existing user workflows.
- Cover initial/loading/empty/error/success/focus/disabled/permission states.
- Add or update a focused regression test where behavior changes.
- Review keyboard, screen reader semantics, reduced motion, RTL, touch, text zoom, and long Arabic content.
- Report changed files, exact SHA, actual checks, and any visual/runtime verification still unavailable.
