# EAH Seasonal Editions 2027

**Status:** presentation layer implemented; admin-to-homepage schedule wiring remains incomplete.

## 1. Scope and safety

Seasonal editions are presentation variants of the existing EAH directory. They must not create duplicate activities, alter publication eligibility, manufacture offers, change prices, or introduce separate seasonal business records. Existing activity, search, navigation, offers, ads and accessibility rules remain authoritative.

The canonical implementation is:
- `web/lib/seasonal-edition.ts` — edition identifiers, Arabic content, Cairo-local date windows, mode normalization and role-gated preview resolution.
- `web/components/seasonal-edition-banner.tsx` and its CSS module — artwork and presentation.
- `web/app/admin/settings/settings-form.tsx` — admin control UI.
- `web/app/admin/settings/actions.ts` — validation, authorization, persistence and audit logging.
- `web/lib/data/site-settings.ts` — typed parsing of the stored `seasonal_edition_mode`.

Do not hand-edit the generated Context Map. No database migration is required for the seasonal mode key because it is stored in the existing `app_settings.value` JSON object.

## 2. Current Egyptian edition catalogue

The catalogue currently contains seven editions. The dates below are the current product configuration, not a guarantee that a religious or public holiday date is official.

| Edition | Cairo-local window in code | Theme/content |
|---|---|---|
| Christmas and New Year 2027 | 20 December 2026 – 8 January 2027 | Winter, gifts, cafés and local celebrations |
| Ramadan 1448 | 8 February – 8 March 2027 | Ramadan night atmosphere, nearby activities and existing offers |
| Eid al-Fitr 1448 | 9 – 12 March 2027 | Eid outings and existing offers |
| Sham El-Nessim / spring | 1 – 5 May 2027 | Parks, family outings and spring activities |
| Eid al-Adha 1448 | 15 – 20 May 2027 | Nearby services, activities and existing offers |
| Mawlid al-Nabi 1448 | 12 – 17 August 2027 | Sweets shops and nearby activities |
| Back to school 2027 | 15 September – 5 October 2027 | Stationery, school supplies, clothing and education services |

Islamic-date windows are planning values and may need adjustment following Egypt's official crescent-sighting announcement. Keep the manual override available for that adjustment. Never present an estimated date as an official religious announcement.

## 2A. Date-source verification — 21 December 2026

The configured windows are campaign-planning windows, not official government holiday announcements.

- The National Research Institute of Astronomy and Geophysics (NRIAG) 1448 AH astronomical guide lists 2027 Eid al-Fitr on 9 March, Sham El-Nessim on 3 May, Arafah on 15 May and Eid al-Adha on 16 May in its official-holidays table (printed page 109): [NRIAG guide PDF](https://www.nriag.sci.eg/wp-content/uploads/2026/11/arabic2026-Final-WEB.pdf#page=109).
- Egypt Independent's 11 November 2026 report, citing astronomical calculations, expected Ramadan to start on 8 February 2027 and projected Eid al-Fitr on 10 March 2027: [Ramadan 2027 dates](https://www.egyptindependent.com/when-is-ramadan-2027-and-eid-al-fitr-all-you-need-to-know/). This differs by one day from the NRIAG holiday table's 9 March entry.
- Timeanddate lists 15 August 2027 as a tentative Mawlid date for Egypt: [Egypt holidays 2027](https://www.timeanddate.com/holidays/egypt/2027). This remains a forecast, not a final local moon-sighting notice.

The app windows deliberately cover the expected date ranges and preserve manual override. Before each relevant campaign, check the current Dar al-Ifta announcement and any Prime Minister holiday-shift decision; update the mode/window only through a reviewed release. Never describe a forecast as a final religious date.

## 3. Resolution and authorization

The resolver uses Cairo-local calendar dates through `Africa/Cairo`.

The resolver supports:
- `auto` — choose the edition whose configured window contains the Cairo-local date.
- `off` — show the standard EAH presentation.
- A valid edition ID — manually select that edition.
- `campaignPreview=<edition-id>` — preview an edition only when the server has verified the session role as `super_admin`.

The server-only `EAH_SEASONAL_EDITION` environment override is currently passed by the public home page to the resolver. Never prefix it with `NEXT_PUBLIC_`. Preview query parameters are not authorization; the server-verified role check is mandatory.

## 4. Known integration gap — do not claim admin scheduling is complete

The admin form currently writes `seasonal_edition_mode` into `app_settings` through the existing authenticated admin action, Zod validation, service-side write and audit log. `site-settings.ts` also parses the stored value.

There are currently **two separate integration defects**:

1. The public home page calls `resolveSeasonalEdition` with `process.env.EAH_SEASONAL_EDITION ?? 'auto'`; it does not pass the stored `seasonal_edition_mode` from `app_settings`. The saved admin selection is therefore **not connected to the public seasonal resolver**.
2. The admin form emits links as `/?season=<edition-id>`, but the home page reads `campaignPreview`, not `season`. In addition, the home page only calls `getUserSession()` for `ramadan-2027` and `eid-fitr-2027`; the other five catalog entries cannot reach the resolver's super-admin preview check through the current page flow. The seven seasonal preview links are therefore not all functional.

Do not describe the admin control as a live schedule or any of the seven preview links as working until both defects are resolved and tested.

The required integration touches `web/app/page.tsx`, which is listed as a protected file in `docs/SACRED.md`. Do not edit it without the specific owner approval required by `AGENTS.md` and `SACRED.md`. A future approved change must:
- Read only the typed `seasonal_edition_mode` value through a narrow server-only accessor; never pass unrelated settings or secrets to the public page.
- Preserve the server-only `EAH_SEASONAL_EDITION` override precedence (or document an intentional replacement), safe fallback to `auto` when settings are unavailable, and `site-settings` cache invalidation on admin save.
- Use one canonical query parameter (`campaignPreview`) and authorize preview only after a server-verified `super_admin` session for **all seven valid edition IDs**.
- Add tests for all seven preview IDs, non-admin/null roles, invalid IDs, override precedence, cached settings refresh and safe failure behavior.
- Keep `qaPreview=1` and campaign preview authorization completely separate; seasonal previews must not enable QA activities or offers.

## 5. Content and presentation safeguards

- Keep the existing EAH identity, typography, colors, RTL behavior and navigation.
- Keep copy natural and locally understandable; avoid forced slang, exaggerated claims and noisy promotional styling.
- Use only real eligible activities and current offer queries. Never invent counts, reviews, availability, locations or ratings.
- Keep paid placements clearly marked as advertisements. Seasonal decoration must not make an ad look organic.
- Do not publish specific prayer, Iftar or Suhoor times from a generic city value.
- Respect reduced-motion preferences, keyboard focus, readable Arabic text and 320px mobile layouts.
- Do not create or expose QA fixtures through seasonal rendering.

## 6. Verification and release

Before marking the feature complete:
1. Resolve the admin-setting/public-home integration gap under the required protected-file approval.
2. Add tests proving the effective precedence of admin mode, server-only environment override, automatic Cairo date and authorized preview.
3. Run TypeScript, ESLint, formatting, Stylelint, production Webpack build and unit tests.
4. Run the no-database Playwright suite at 320, 360, 390, 430, 768 and desktop widths; test labels, safe areas, focus, reduced motion and overflow.
5. Verify campaign content and estimated dates against current authoritative Egyptian announcements before each relevant transition.
6. Keep production publishing and hosting settings locked until their separate commercial, security, recovery and owner-approval gates are satisfied.

A successful UI/build test does not establish database RLS/pgTAP, backup/restore, or launch readiness.
