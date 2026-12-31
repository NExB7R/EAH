---
name: eah-ui-quality-review
description: Run a focused UI/UX, accessibility, responsiveness, interaction, and performance review before accepting EAH interface work.
---

# EAH UI Quality Review

Use this skill after every meaningful UI/UX change and before closing a design phase.

## Inspect
- Route composition and navigation state.
- Shared components and CSS Modules.
- RTL direction, Arabic wrapping, long activity names, and mixed Latin identifiers.
- Images, aspect ratios, placeholders, loading, and layout stability.
- Primary/secondary actions and their real permission/data dependencies.
- Empty, filtered-empty, loading, offline, permission-denied, validation, success, and error states.

## Accessibility
- Semantic buttons for actions and links for navigation.
- Logical heading hierarchy and persistent form labels.
- Visible `:focus-visible` and full keyboard operation.
- Accessible names for icon-only controls; decorative icons hidden from assistive technology.
- Status announcements for asynchronous feedback.
- Contrast equivalent to WCAG 2.2 AA targets; do not rely on color alone.
- Touch target baseline 44×44px where practical.
- Zoom and text resizing without loss or horizontal scrolling.

## Responsive matrix
Review 320, 360, 390, 430, 768, 1024, and 1440 CSS-pixel widths. Check both touch and fine-pointer behavior. Include long Arabic strings, empty imagery, and one/two/many content items.

## Performance
- Server Components by default; client components only for genuine interaction.
- No unnecessary dependency, repeated fetch, duplicated state, render-time layout reads, or unbounded animation.
- Explicit image dimensions/aspect ratios; lazy-load below-fold content; prioritize only the real LCP element.
- Avoid `transition: all`, animated blur, large box-shadow interpolation, and layout properties.
- Validate with CI and safe browser tooling. Use CPU/network throttling where possible.

## Finding format
Classify each issue by severity (P0–P3), file/component, user impact, evidence, smallest safe correction, and regression test. Mark visual/runtime checks **NOT VERIFIED** when no browser evidence exists. Never treat build success as visual acceptance.
