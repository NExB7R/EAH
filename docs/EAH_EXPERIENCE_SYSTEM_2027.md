# EAH Experience System 2027

**Status:** Owner-approved direction for the platform-wide UI/UX programme.
**Scope:** Visitor, user, activity owner, and platform administration experiences.
**Implementation rule:** Preserve product truth, authorization, route behavior, existing brand values, and live data. Improve how each task is understood and completed.

## 1. Product experience thesis

EAH is a local discovery and service platform rooted in Egyptian towns and villages. It is not a generic marketplace, SaaS dashboard, or e-commerce theme.

The experience should feel cinematic in its composition, not theatrical in its operation:
- One memorable opening moment establishes EAH's identity and local relevance.
- Every section quickly explains what it contains and what the person can do next.
- Layout, photography, typography, and movement create atmosphere without delaying content.
- Information density changes by task: discovery is visual; workspaces are scannable; forms are calm and explicit.
- The platform earns return visits through relevance, usefulness, transparency, and trustworthy fresh content—not dark patterns, fake urgency, or endless motion.

## 2. Brand contract

Use the approved EAH identity in `docs/SACRED.md`, the current tokens in `docs/DESIGN_TOKENS.md`, and the shared patterns in `docs/DESIGN_SYSTEM.md`.

Keep:
- Dark-only, Arabic-first, RTL layouts.
- Approved purple, gold, and semantic status colors.
- Cairo Variable and Tajawal Variable typography.
- Existing approved logo, slogan, local signature, and core brand assets.
- Existing Next.js, React, CSS Modules, image pipeline, and shared components unless evidence justifies a change.

Do not introduce a parallel palette, generic SaaS card kit, excessive glass, permanent glow, decorative video, new font families, emoji-as-icons, or dependencies without a specific engineering case and owner approval.

## 3. Language and audience model

Use the owner's latest visible terminology:
- **الزائر:** a person browsing without a signed-in session.
- **المستخدم:** the general person using EAH; may also own or manage an activity.
- **صاحب النشاط:** the person responsible for an activity.
- **الإدارة:** people using platform administration tools.

These are user-facing labels, not replacements for stored authorization keys. Keep internal roles, ownership, verification, standing, publication, subscription, and order eligibility separate. A person may be both a user and an activity owner. Never infer permissions from a display label.

Use concise, natural Egyptian Arabic. Maintain consistent action names from entry point through confirmation. Never invent activities, ratings, counters, followers, reviews, offers, distances, availability, or testimonials.

## 4. The first impression: first seconds, not a splash screen

The public entry should answer, in order:
1. What is EAH?
2. What can I discover here?
3. Which location or area is being used?
4. What is the fastest useful action?

The hero should use the approved brand, a clear promise, fast search, the four approved categories, and eligible real activity imagery. Do not gate content behind a video, intro screen, animation, permission prompt, or account wall.

Location is opt-in. When unavailable or declined, show the documented local fallback clearly and retain a useful discovery path. Keep the first useful content visible without waiting for optional personalization.

## 5. Information architecture by experience

### Public discovery
- Home, explore, search, nearby, offers, featured, trends, and new listings form one coherent discovery journey.
- Keep the hero focused. Avoid duplicating category chips, filters, and explanatory cards in multiple sections.
- Order sections by visitor usefulness and availability of trustworthy content, not by decorative novelty.
- Empty, unavailable, and filtered-empty states must explain the state and offer a real next action.
- Ad placements remain clearly distinguishable from organic discovery. Empty ad inventory must not create fake ads.

### Activity details
- Establish the activity identity first: name, category, location, and genuine media.
- Group primary actions by intent: directions, call/contact, WhatsApp, and online ordering are separate capabilities.
- Make branches, hours, offers, media, reviews, and maps discoverable without creating nested-card clutter.
- Show status only when its source is known and current. Keep unavailable information distinct from false/negative information.

### User and account
- Prioritize the person's immediate task: orders, saved activities, followed activities, notifications, profile, and security.
- Make order state and the next available action immediately scannable.
- Avoid vanity metrics and personal data exposure in public or shared cache surfaces.

### Activity-owner workspace
- Organize around today's work: incoming orders and pending actions first, then activity quality, offers, branches, advertising, insights, and settings.
- Use clear status, timestamps, ownership context, and next steps. Never show a success state before the server confirms the write.
- Keep destructive, publish, pricing, and subscription actions explicit and separated from ordinary navigation.

### Administration
- Organize by operational priority: safety/urgent queue, moderation and publishing, activities, people, orders, advertising, reports, audit, and system health.
- Surface actionable exceptions before aggregate charts.
- Tables must support scanning, filtering, responsive alternatives, clear row actions, and safe confirmation for destructive changes.
- Never turn a diagnostic warning into a one-click mutation without showing target, impact, and confirmation.

### Authentication, help, legal, and onboarding
- Reduce cognitive load; show only the fields and explanations needed for the current step.
- Keep labels persistent, errors adjacent to inputs, and recovery paths obvious.
- Explain privacy, permissions, and consequences before requesting access or sensitive information.

## 6. Cards are content layouts, not interchangeable containers

Every card family shares a design language but not an identical composition.

- **Featured:** image-led, premium restraint, identity and one useful action.
- **Trending:** evidence-based rank or trend context; never imply a rank unless the underlying ordering supports it.
- **Nearby:** distance and location context lead; permission state remains understandable.
- **New:** publication recency and activity identity lead; do not imply popularity.
- **Offers:** offer title, genuine price/benefit, validity when available, and the linked activity.
- **Orders:** order state, counterparty, time, amount only when appropriate, and the next safe action.
- **Admin records:** status, ownership, evidence, and actionable controls—not marketing decoration.
- **Summary/stat cards:** one metric, a clear label, period/source, and a meaningful interpretation.

Each card should have one dominant visual anchor, a readable title, only decision-relevant metadata, and an obvious action. Remove repeated metadata before shrinking text. Keep media ratios stable and reserve dimensions.

## 7. Motion direction

Motion is functional choreography:
- One short, restrained hero entrance may establish the brand on first paint.
- Press, select, expand, dismiss, save, filter, and navigate states respond immediately.
- Sheets and dialogs communicate spatial continuity without trapping interaction.
- Content reordering or updating must not cause surprise jumps.
- Use purposeful, section-specific scroll choreography for selected major scenes when it strengthens the visitor's journey. Each scene may have its own restrained entrance or spatial cue; do not apply the same reveal to every card or repeat a generic fade/slide pattern everywhere.
- Keep scroll motion CSS-first and progressive: use view/scroll timelines only behind feature detection, preserve a complete static-first fallback, and never hide content while waiting for an observer or JavaScript.
- Limit scene motion to small `transform` and `opacity` changes. Keep motion interruptible, short (normally 220–320ms and never above the existing 400ms ceiling), and disabled or fully neutralized by `prefers-reduced-motion`.
- Avoid endless shimmer, parallax, cursor-following effects, autoplay hero scenes, perpetual decorative movement, per-card scroll cascades, and simultaneous effects that distract from reading or consume low-end device resources.
- Respect `prefers-reduced-motion`; provide a fully understandable static path.

Detailed implementation constraints are in `.agents/skills/eah-motion-engineering/SKILL.md`.

## 8. Performance and accessibility are design requirements

- Design from 320px upward; validate 320, 360, 390, 430, tablet, and desktop layouts.
- No horizontal overflow, covered controls, tiny metadata, or hover-only behavior.
- Important touch targets should be at least 44×44 CSS px where layout permits.
- Keep semantic HTML, keyboard navigation, visible focus, clear labels, and accessible status announcements.
- Prefer server components and existing primitives. Add client code only for real interaction.
- Prefer CSS transitions for simple interactions. Animate `transform` and `opacity`; avoid layout animation and large painted effects.
- Use responsive image transformations, dimensions/aspect-ratio, lazy loading below the fold, and priority only for the true LCP image.
- Preserve first useful paint; optional geolocation, personalization, or recommendations must not block core discovery.
- Test under CPU and network throttling. A smooth desktop preview is not proof of low-end mobile performance.

## 9. State design

Every interactive page family must have designed states:
- Initial and partially loaded.
- Loading without layout shift.
- Empty with a useful next action.
- Filtered-empty.
- Permission denied or unavailable.
- Success after confirmed operation.
- Validation failure and recoverable server failure.
- Offline or stale-data state where applicable.
- Disabled, pending, selected, expanded, focused, and destructive-confirmation states.

Never fabricate preview data in public surfaces. Never persist synthetic accounts, activities, offers, orders, or uploads into connected EAH environments.

## 10. Programme sequence

1. **Shared foundation and public discovery:** brand entrance, card families, section rhythm, search, categories, carousels, navigation, image loading, and empty states.
2. **Activity detail:** identity, action hierarchy, media, branch/map/review structure, and mobile action behavior.
3. **User journeys:** authentication, account, orders, favorites, notifications, and security.
4. **Activity-owner workspace:** dashboard, orders, activity management, offers, ads, branches, insights, and settings.
5. **Administration:** command center, moderation, activities, users, orders, ads, reports, audit, and health.
6. **Cross-platform polish:** reduced motion, accessibility, responsive review, low-end performance, PWA/offline states, and full journey validation.

A phase is not accepted by screenshot quality alone. Preserve its behavior contracts and pass focused source checks, regression tests, exact-SHA CI, and visual/runtime review when the safe browser environment is available. Record unavailable visual verification as **NOT VERIFIED**, not as a pass.
