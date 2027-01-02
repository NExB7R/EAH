# EAH — Design System 2026/2027

**Status:** implementation standard for all UI work.  
**Last reviewed:** 21 December 2026.  
**Authority:** docs/SACRED.md owns protected identity and sacred files. docs/DESIGN_TOKENS.md and web/app/globals.css define existing implementation tokens. This document refines component and interaction quality; it does not authorize changing protected brand values.

## 1. The intended experience

EAH should feel like a polished, fast Egyptian local-discovery product: familiar, direct, lively and trustworthy. It should feel close to everyday life in Egyptian towns and villages without relying on caricatures, visual clichés, forced slang or noisy promotional styling.

The experience should combine:
- **Local warmth:** natural Egyptian Arabic, clear directions, recognizable categories and real activity photography.
- **Product clarity:** one obvious next action per section, consistent information hierarchy and predictable navigation.
- **Modern restraint:** carefully spaced layouts, purposeful surfaces, calm transitions and selective purple/gold accents.
- **Trust:** honest publication, availability, distance, ratings and review states; no invented market activity or social proof.
- **Speed:** light UI, stable layouts, fast first paint and no unnecessary visual effects.

The product is discovery and marketing for local activities, not a generic e-commerce template.

## 2. Non-negotiable brand contract

Before changing any visual source, read docs/SACRED.md.

Preserve the approved identity:
- Deep purple-black backgrounds: #07020D, #0A0514, #130822.
- Purple family: #9D4EDD, #A855F7, #C77DFF.
- Gold family: #E8C79A, #F5D9A7.
- Semantic status colors remain semantic: teal for success, orange for trend, red for warning/error.
- Arabic typography remains Cairo Variable for body and Tajawal Variable for display headings.
- RTL and dark-only remain the product baseline.
- Preserve the exact approved EAH name, logo, slogan and local identity text.

Do not add a second palette, random gradients, new font families, heavy card glass, permanent glow, or a parallel design system. Reuse the tokens that already exist. If a desired treatment requires changing a protected value or Sacred file, stop for the explicit approval required in AGENTS.md and SACRED.md.

## 3. Egyptian voice and content

Write like a clear, helpful local service—not a formal government form and not a noisy advertisement.

- Use short, familiar Egyptian Arabic where it improves understanding.
- Keep the approved product labels: **الأدمن، البايع، المشتري**.
- Prefer clear action language such as "اكتشف اللي حواليك"، "اعرف التفاصيل"، "اتواصل مع النشاط" and "سجّل نشاطك مجاناً" when accurate in context.
- Avoid exaggerated claims, fake urgency, false scarcity, forced jokes, excessive emojis and filler slogans.
- Use technical or legal Arabic that stays precise on security, payments, privacy and errors.
- Do not invent activities, ratings, counts, followers, reviews, offers, locations or availability to fill a design gap.
- Use real, owner-approved activity images only after the activity is eligible for the relevant audience. Never surface QA imagery in public UI.

## 4. Layout and hierarchy

### Responsive layout
- Design mobile-first from 320px; support 360, 390 and 430px, then tablet and wide desktop.
- Prevent horizontal overflow. Use RTL-safe logical properties such as margin-inline, padding-inline and inset-inline instead of left/right assumptions.
- Respect safe-area insets and reserve space for fixed bottom navigation, floating actions and sticky CTAs.
- Keep readable line lengths on desktop; do not stretch text-heavy panels across the entire viewport.
- Use spacing from the established scale. Prefer consistent rhythm over arbitrary margins and one-off offsets.

### Typography
- Use Cairo/Tajawal only, following the brand contract.
- Body and form text should normally be 16px or larger on touch layouts. Metadata may be smaller when still comfortably legible; do not use tiny text to fit more content.
- Build clear hierarchy: page title, section heading, primary content, supporting metadata and secondary actions.
- Arabic line-height should support connected letterforms and multi-line labels. Avoid clipping tashkeel or descenders.
- Prefer short copy and natural wrapping over shrinking font sizes or truncating essential information.

### Surfaces and cards
- Use one clear surface per content group, consistent borders/radii and subtle depth from existing tokens.
- Cards should prioritize the image, activity name, category/location and one clear action.
- Show rating, distance, open/closed state, verification or premium status only when real and supplied by a trusted source.
- Avoid nested cards, stacked borders, excessive badges, high-intensity glow and decorative gradients that compete with the content.
- Preserve a consistent image ratio and reserve image dimensions to prevent layout shift.

## 5. Components and interaction

- Primary actions must be visually distinct; secondary actions must remain secondary.
- Target 44–48px touch areas for important interactive controls.
- Inputs need persistent labels, clear focus state, useful error messages and no reliance on placeholder text alone.
- Menus and dialogs need keyboard navigation, visible focus, sensible escape/close behavior and correct accessible names/states.
- Use one coherent navigation model across public, buyer, seller and admin surfaces. Do not add duplicate drawers, docks or sidebars.
- Show loading, empty, success and failure states deliberately. Never show success before the server confirms a write.
- Use skeletons only when they prevent disorientation; keep them lightweight and static or one-shot. Do not introduce endless shimmer.
- Make destructive and irreversible actions explicit and confirmable; never disguise them as ordinary navigation.

## 6. Motion and feedback

- Favor short transitions around 150–240ms; keep one-time entrance motion within the existing brand limit.
- Animate opacity and transform only when they improve orientation or feedback.
- Honor prefers-reduced-motion everywhere.
- No perpetual animation, parallax, autoplay hero video, bouncing/elastic motion, blur animation, or decorative motion that competes with reading.
- Avoid will-change as a permanent default. Do not animate layout-heavy properties such as large blur, width or height.

## 7. Performance and rendering

- Keep Server Components by default; make a component client-side only for genuine browser interaction.
- Avoid adding UI dependencies. Existing CSS Modules, icons and shared primitives are the default.
- Use next/image or the existing approved image component with accurate sizes, stable dimensions/aspect ratio, eager loading only for the actual LCP image and lazy loading below the fold.
- Do not load large images, fonts, video or icon bundles for decoration.
- Avoid repeated network reads, duplicated state, broad client-side data payloads and expensive render loops.
- Keep user-specific content out of shared public caches and the service worker.
- Prevent layout shift by reserving dimensions for images, cards, media and dynamic navigation.
- Measure before optimizing; do not add speculative memoization or complex animation libraries.

## 8. Accessibility and quality

Every visual change should preserve:
- semantic HTML and correct heading order;
- readable color contrast (target WCAG 2.2 AA);
- visible focus-visible styles and keyboard operability;
- labels, accessible names, status announcements and useful alternative text;
- reduced-motion behavior;
- zoom and text resizing without content loss;
- no color-only indication of status;
- 320px layout without horizontal scrolling or covered controls.

## 9. Page-family consistency

Treat the following as coordinated experiences, not isolated pages:
1. Public discovery: home, explore, search, nearby, offers and featured.
2. Activity detail: identity, media, quick actions, branches, reviews, map and trustworthy status.
3. Buyer account: orders, favorites, profile, notifications and security.
4. Seller workspace: activity, orders, insights, offers, ads, branches and subscription.
5. Admin workspace: moderation, activities, users, operations, reports and audit.

Reuse existing shells and components. Before creating anything new, inspect docs/CONTEXT_MAP.md and the existing route/component. Do not create competing navigation or duplicate domain rules.

## 10. Implementation and verification sequence

For each page family:
1. Inventory current route composition, shared components, styles and existing tests.
2. Record the visible problem and the desired outcome before editing.
3. Change one coherent component/page family at a time; keep protected Sacred files untouched unless separately authorized.
4. Add or update regression tests for responsive behavior and interaction states.
5. Run focused unit tests, TypeScript/lint/format/style checks and the relevant GitHub CI gates.
6. Capture browser evidence at 320, 360, 390, 430, tablet and desktop widths when the safe browser environment is available.
7. Review keyboard flow, reduced motion, empty/loading/error states, image loading and layout stability.
8. Update SESSION_STATE.md, DEVLOG.md and ERROR_REGISTER.md when project status or important risks change.

A successful build is not visual QA. If no safe browser/Preview is available, mark visual behavior **NOT VERIFIED** and continue with source-level checks without asking the owner to repeat mobile-device experiments.

## 11. EAH Experience System 2027

The detailed product-wide experience contract is maintained in `docs/EAH_EXPERIENCE_SYSTEM_2027.md`. It is the implementation companion to this design system.

- Use the EAH Design Director skill for interface direction, card composition, information hierarchy, and role-specific journeys.
- Use the EAH Motion Engineering skill for every transition, entrance, gesture, and motion optimization.
- Use the EAH UI Quality Review skill before accepting a page-family change.
- The owner-approved visible language is: الزائر، المستخدم، صاحب النشاط، الإدارة. These labels do not change stored authorization keys.
- "Cinematic" means a memorable opening, deliberate visual hierarchy, real content, and coherent transitions. It does not mean video-first, constant movement, heavy blur, fake urgency, or blocking content behind an intro.
- Keep the existing identity and use movement only where it communicates state or orientation. CSS-first and reduced-motion-safe remain mandatory.
- Treat public discovery, activity details, user account, activity-owner workspace, administration, and help/auth/legal as coordinated page families—not isolated redesigns.



## 11. Iconography and semantic consistency

- Use the existing shared SVG icon library. Do not add emoji, ad-hoc Unicode symbols, or a second icon package for interface controls.
- Choose icons by meaning, not by visual decoration: `ShieldCheckIcon` for the administration identity, `CrownGoldIcon` for featured/paid/loyalty states, `SparklesIcon` for AI assistance, `HeartIcon` for favorites, `BadgeCheckIcon` for achievements/verified badges, `BroadcastIcon` for platform announcements, `PinIcon` for a primary/pinned branch, and category-specific icons for restaurants, pharmacies and delivery.
- Keep icon weight, optical size and alignment coherent within each component family. Use 16–20px for compact controls and navigation, 20–24px for prominent section actions, and smaller sizes only for secondary inline status marks.
- Never shrink a complex icon into a tiny role badge or rotate a semantic symbol for decoration. A badge must have a deliberate anchor point, adequate contrast, a defined hit-independent visual container, and must not collide with a verification marker.
- Preserve the existing palette and icon library. A semantic correction must not change permissions, role keys, publication state, or business logic.
