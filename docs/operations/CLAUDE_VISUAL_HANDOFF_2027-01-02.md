# EAH — Claude visual work handoff

**Prepared:** 2 January 2027 (Africa/Cairo)  
**Recovered source:** `brand/1230-223345`, final reviewed head `17107cb563154a61636b2654ad9c471388bc162b`  
**Integrated destination:** PR #233, `integration/hero-plus-visual-refresh-20270102`  
**Current integrated head:** `d7b981b1e91f04ab8e34938ad19616560af1dd8b`

## 1. Source trail

The original Claude visual work was not limited to the three commits visible in the initial screenshot. The branch history included:
- `72aee684` — mobile-first admin dashboard layout.
- `fbf7f935` — intermediate engraved-hook/brand iteration.
- `024aa3c` — lamp hero iteration.
- Further commits refined the logo reveal, smoke/wordmark, icons, PWA assets and responsive interaction.
- Final branch head `17107cb` is the reviewed source of the shared lamp/smoke identity and latest Claude Preview. Its Vercel Preview was READY at https://eah-2zi5pas9a-eah-74a0.vercel.app .

The temporary engraved treatment and early standalone SVG `HeroLamp` prototype are not the final brand architecture and must not be restored in place of the final shared logo.

## 2. Final design behavior to preserve

- Reuse one shared logo component across homepage/header/workspaces; do not add a second independent logo implementation.
- The logo has two official image layers: `/eah-crown.webp` (lamp) and `/eah-word.webp` (smoke/wordmark).
- The lamp is visible by default; the smoke/wordmark reveals with opacity/transform on pointer hover, keyboard focus and touch. **Interaction mismatch to resolve:** final Claude branch `brand/1230-223345` suppresses the first touch-generated click during its 3.2-second reveal window, so the first tap reveals and the next tap navigates. Current PR #233 head `d7b981b` sets touch reveal state but has no click-suppression handler, so a tap may navigate immediately. Add a focused pointer/touch regression test and decide/implement one deliberate contract; do not state the two implementations are identical.
- Honor `prefers-reduced-motion`; keep a meaningful static brand representation when transitions are disabled.
- Keep the current story-led hero: the hook, dynamic `HomeHeroMessages`, search, marquee and categories remain in their existing composition/order. Do not replace it with the earlier stacked hero layout from the initial lamp prototype, and do not re-add `HomeWishes`.
- Preserve EAH palette/font and existing hero placement unless subsequent visual acceptance explicitly identifies a defect.

## 3. Mobile admin dashboard

The Claude mobile-first hierarchy was restored in `web/app/admin/page.module.css` on top of current dashboard markup and is present at PR #233 head `d7b981b`:
1. Welcome/context.
2. Priority work needing attention.
3. Quick admin controls.
4. Overview metrics.
5. Orders.
6. Remaining activity/details.

Keep the side operations area as a semantic `aside`; do not set that element itself to `display: contents`. On extra-narrow widths, KPI/order/admin-shortcut cards use two columns rather than squeezing three columns. The regression test `web/lib/admin-mobile-dashboard.test.ts` protects this contract.

## 4. What PR #233 carries forward

PR #233 combines the visual system (#170), lamp/smoke identity (#190), story-led hero and current homepage structure on synchronized `develop`. The original footer brand/legal strip (Palestine, signature and copyright) remains a separate bottom band. The footer conflict was reconciled with approved visible language:
- `للمستخدمين` (general user navigation).
- `لأصحاب الأنشطة`.
- Product role labels remain `الزائر`, `المستخدم`, `صاحب النشاط`, `الإدارة` where applicable; technical role keys and permission logic are unchanged.

PR #170 and #190 were closed as duplicate review paths only after file coverage was checked. Their branch refs are intentionally retained as recovery sources until visual acceptance and merge of #233. PR #229 was also closed because canonical `develop` already lacked the situational wishes section and its files; the branch is retained.

## 5. Current acceptance state

- PR #233 head: `d4b29b8df97380afbe21ba4f1944e2e40d766c7a`.
- CI: Quality Gate, Public UI Smoke, CodeQL, Invariants, Full Git History Secret Scan all **SUCCESS**.
- RLS/pgTAP and DB security jobs: **SKIPPED / NOT RUN**; no approved isolated QA database target is enabled.
- Review deployment: `dpl_2ps9KL3KMeDpLxjQAGF7KkgLZ4He`, READY: https://eah-mjrq8hfbe-eah-74a0.vercel.app .
- Still required before PR acceptance: visual review on desktop and real phones (including 320/360/390/414px), RTL, focus/keyboard and reduced motion; check menu/header/footer spacing, brand reveal on pointer and touch, hero hook/messages, search/category area and admin dashboard hierarchy. Visual screenshots/owner acceptance are not recorded yet.
- Still required before release: authenticated journeys for user / صاحب النشاط / الإدارة on an approved isolated target; QA/RLS/database evidence; branch protections; hosting eligibility and full recovery. A READY deployment is not Production approval.

## 6. Safe continuation rules

- Continue from current `develop` and use one short-lived task branch per integrated task.
- Do not merge the entire divergent `brand/1230-223345` history. Port only reviewed files/behavior after comparing against current develop.
- Keep original Claude branch refs until #233 is visually accepted and merged; then audit their unique commits before deleting anything.
- Never restore `HomeWishes`, the discarded SVG lamp prototype or intermediate engraved plaque just because those files exist in older history.
- No edits to Production DB, persistent QA schema, Auth/Storage data, secrets, Vercel settings, billing, domains or DNS without explicit owner approval.

## 7. Post-preview work found after the initial handoff — 2 January

### Claude's later branch: selective port only

The final source ref `brand/1230-223345` is at `17107cb563154a61636b2654ad9c471388bc162b`, with 19 commits after final theme commit `f905d3898f92cce95a6028564729ddb765ddbe9c`. Its latest READY historical Vercel Preview is https://eah-2zi5pas9a-eah-74a0.vercel.app .

**Not yet in current PR #233:**
- Desktop `AdminSidebar`, grouped searchable navigation in `web/components/admin/admin-sidebar.tsx`, `admin-sidebar.module.css`, `nav-groups.ts`, and the desktop shell in `web/app/admin/layout.tsx`.
- Final Claude logo touch behavior: first touch suppresses navigation for the reveal window; current PR #233 does not suppress the first click. Resolve with a focused test before porting.

**Already in current PR #233 — preserve these:**
- Mobile admin hierarchy from `72aee684`, including quick controls, KPI/order ordering and narrow-screen two-column fallback.
- Current story-led hero with `HomeHeroMessages`, search, marquee and categories.
- Shared dual-layer logo assets and the global neon-glass theme.
- PWA standard PNG icons plus separate `icon-512-maskable.svg` and regression test.

**Do not copy from the branch:** `HomeWishes`, the older `HeroBrand` hero composition, the old manifest that marks a 512px PNG as maskable instead of using the current separate SVG, or any intermediate engraved/SVG-lamp experiment. The older brand preview is useful for visual comparison, not a merge source.

### Later page-specific Draft PRs

All below have five standard CI workflows **SUCCESS** on their recorded original source heads (Quality Gate, Public UI Smoke, CodeQL, Invariants, Secret Scan). Their RLS/pgTAP/database jobs are skipped for UI-only changes. These checks do not carry over to the current develop base: the sources are 28–31 commits behind current `develop`. Exact-head CI after rebase/port and authenticated/device UAT are still required.

| PR | Source SHA | Scope | Ahead / behind current develop |
|---|---|---|---:|
| [#197](https://github.com/NExB7R/EAH/pull/197) | `7c4c2bc3` | Local discovery opening, search and filters | 10 / 28 |
| [#183](https://github.com/NExB7R/EAH/pull/183) | `bc270c38` | Customer orders and accessible feedback | 10 / 28 |
| [#184](https://github.com/NExB7R/EAH/pull/184) | `046b1e02` | Owner order workspace | 8 / 29 |
| [#185](https://github.com/NExB7R/EAH/pull/185) | `9bae726c` | Admin moderation and fraud review | 10 / 29 |
| [#186](https://github.com/NExB7R/EAH/pull/186) | `0bb1c85e` | Admin business operations | 9 / 30 |
| [#187](https://github.com/NExB7R/EAH/pull/187) | `ec8e4508` | Account favorites/following/notifications | 6 / 29 |
| [#188](https://github.com/NExB7R/EAH/pull/188) | `c94dbd35` | Admin order monitoring | 7 / 29 |
| [#189](https://github.com/NExB7R/EAH/pull/189) | `00e9a517` | Owner offer management | 4 / 29 |
| [#191](https://github.com/NExB7R/EAH/pull/191) | `60204d6b` | Owner dashboard order-first hierarchy | 8 / 29 |
| [#206](https://github.com/NExB7R/EAH/pull/206) | `c28acab5` | Activity detail, branches, map, gallery and reviews | 12 / 31 |

Do not merge these together or reuse their old CI. Port one area at a time, resolve shared-file overlap, rerun all five CI checks on the new exact head, and retain Draft until visual/authenticated acceptance.

### Other references
- [#177](https://github.com/NExB7R/EAH/pull/177) `batch/1228-134342` is a 413-file Draft into `main` (9,481 additions / 4,105 deletions) with an unfilled template body. Do not integrate wholesale.
- `feature/brand-lamp-motion-preview-2027` ends at `f68761e9` with an explicit revert after a failed asset upload attempt; do not use as source.
- `feature/brand-lamp-smoke-identity-2027` is the story-led source already represented in PR #233; no replay is needed.
- `design/1228-032537` (`f905d389`) is the final visual theme source already ported to PR #233. `design/1228-032033` is older.

## 8. Current PR #233 verification (2 January)
- Current exact head: `d7b981b1e91f04ab8e34938ad19616560af1dd8b`.
- PR state: OPEN / DRAFT; not merged.
- Quality Gate, Public UI Smoke, CodeQL, Invariants and Full Git History Secret Scan: **SUCCESS**.
- RLS/pgTAP and database security companion jobs: **SKIPPED / NOT RUN**.
- Exact-head READY Preview: deployment `dpl_DRLmSnHahSzXMvvBo98g5dE7gPLn`, https://eah-d96vmvkpk-eah-74a0.vercel.app .
- Historical Claude preview for source comparison only: https://eah-2zi5pas9a-eah-74a0.vercel.app .

## 9. Continuation order
1. Port/test the desktop AdminSidebar and resolve the first-touch logo contract on current PR #233.
2. Rebase/port page PRs individually in a stable dependency order: discovery → activity details → customer/owner/admin orders → moderation/business operations → account/owner offers.
3. Run the five standard CI workflows on each exact new head; do not reuse green source-head results.
4. Obtain desktop, 320/360/390/414px, RTL, reduced-motion, keyboard and authenticated user/owner/admin visual acceptance.
5. Keep PR #233 Draft until the owner accepts the whole composition. Do not merge or delete source branches during this audit.
