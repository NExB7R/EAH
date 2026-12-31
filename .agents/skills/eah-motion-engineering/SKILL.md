---
name: eah-motion-engineering
description: Use whenever adding or changing animation, transitions, gesture feedback, page entrance, carousels, sheets, menus, loading states, or responsive interaction in EAH.
---

# EAH Motion Engineering

Motion must make the platform feel precise and alive without spending user time, battery, CPU, or attention.

## Motion hierarchy
1. **Response motion:** press, selected, focus, expansion, dismissal, save confirmation, and filter feedback.
2. **Spatial motion:** dialogs, bottom sheets, drawers, menus, and route transitions where supported by the existing app architecture.
3. **Narrative motion:** at most one restrained, one-shot opening sequence on the public hero. Never delay content behind a splash or animation.
4. **Decorative motion:** omit unless it conveys real status or the user explicitly activates it.

## Implementation rules
- CSS first for simple transitions. Use the existing React/Next.js architecture; do not add Motion, GSAP, or another runtime without a measured need and explicit approval.
- Animate only `transform` and `opacity` for routine motion. Do not animate width, height, top/left, large shadows, filters, backdrop blur, or layout-heavy properties.
- Typical response duration: 120–180ms. Surface transitions: 160–240ms. One-shot intro: 220–320ms. Do not exceed the existing 400ms brand ceiling.
- Use a consistent easing curve from existing tokens. Motion must be interruptible and must never block input, navigation, data loading, or form submission.
- Avoid large or cascading stagger sequences and never animate every card or control independently on scroll.
- Selected major page scenes may use distinct, restrained scroll-linked choreography when it communicates progression or orientation. Prefer CSS view/scroll timelines behind `@supports`; never add JS scroll listeners or an animation runtime for this.
- Scroll scenes must remain static-first in unsupported browsers, must not start hidden, and must be completely understandable without motion. Keep each scene's movement subtle, use only `transform`/`opacity`, and stay within 220–320ms (never above the existing 400ms brand ceiling).
- Use different movement only when it reflects the section's role; do not turn every section into the same fade/slide template. Never use infinite shimmer or perpetual decorative loops.
- Hover styles belong only in `(hover: hover) and (pointer: fine)`. Touch devices need immediate active feedback without hover emulation.
- Provide static, fully functional behavior under `prefers-reduced-motion: reduce`. Do not make content initially invisible while waiting for JavaScript or an observer.
- Do not add persistent `will-change`; use it only after measured profiling demonstrates a need.
- Keep touch targets and focus behavior stable while elements move. Modals and sheets must preserve keyboard focus and close behavior.

## Low-end device policy
- No full-screen video, WebGL scene, canvas particles, animated background gradients, parallax, or cursor-following effects in the critical path.
- Prefer one short composited transition over multiple simultaneous effects.
- Lazy-load non-critical assets; do not increase the initial JavaScript bundle for a cosmetic effect.
- Test on throttled CPU and network. Measure dropped frames/INP when browser tooling is available; do not claim 60fps without evidence.

## Review checklist
- Does the motion explain a state change or strengthen orientation?
- Can the user act before the motion finishes?
- Is the same experience clear with motion disabled?
- Does it avoid layout shift and large paint work?
- Does it behave correctly for touch, keyboard, screen readers, and RTL?
- Does it make the task faster or merely make the UI move?
