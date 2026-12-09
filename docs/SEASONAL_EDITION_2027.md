# EAH Seasonal Editions 2027

## Scope

The seasonal layer is a presentation-only edition of the existing EAH directory. It does not create seasonal activity records, alter business visibility, change prices, or require a database migration.

Two separate editions are prepared:

- **Ramadan 1448:** warm night-sky treatment, crescent and lantern artwork, local discovery and available offers.
- **Eid al-Fitr 1448:** a brighter teal-and-gold treatment, celebratory arch artwork, local outings and available offers.

Both editions keep the existing EAH identity, navigation, activity cards, search, and accessibility behavior. The campaign banner links to the existing Explore and Offers pages; it does not imply a special category or offer filter that does not exist.

## Egypt 2027 date handling

The current astronomical estimate places the first day of Ramadan on **8 February 2027**. Eid al-Fitr is expected around **9–10 March 2027**. These are planning estimates, not official religious dates; Egypt's final dates depend on the crescent sighting and the announcement of Dar al-Ifta.

The default automatic windows are:

| Edition | Cairo-local window |
|---|---|
| Ramadan | 8 February – 8 March 2027 |
| Eid al-Fitr | 9–12 March 2027 |

A one-day adjustment may be required after the official announcement. The server-only environment variable EAH_SEASONAL_EDITION supports:

- auto — use the planning windows (default).
- ramadan-2027 — manually keep the Ramadan edition active.
- eid-fitr-2027 — manually activate the Eid edition.
- off — turn the seasonal layer off.

Set the variable in the private Netlify branch-deploy context when needed. Do not use NEXT_PUBLIC_; the value is resolved server-side. Do not unlock or publish the production branch to configure the QA preview.

## Admin-only previews

A super-admin can preview the editions without changing the live schedule:

- /?campaignPreview=ramadan-2027
- /?campaignPreview=eid-fitr-2027

The query parameter is only a preview request. A server-verified super_admin session is required. Visitors, buyers, and sellers cannot use it to activate an edition.

Combine with qaPreview=1 only when also reviewing the existing QA activity fixtures. Fixture visibility remains subject to its separate server-side role check.

## Content and operational safeguards

- Keep the two editions separate; switch the edition after the official crescent announcement.
- Do not publish specific Iftar, Suhoor, or prayer times from a generic city value. Any future time feature must use a documented Egyptian source and the visitor's selected locality.
- Only refer to offers as available when the existing active-offer query returns them.
- Keep paid placements clearly labeled as ads; seasonal styling must not make organic placements look sponsored.
- Do not create duplicate Ramadan/Eid business records. Businesses remain the same EAH directory records; only the presentation layer changes.
- Before launch, remove QA fixtures through a reviewed, backed-up cleanup procedure. Do not delete them as part of a UI/theme deployment.

## Release checklist

1. Review both admin-only preview links on a narrow phone viewport and desktop.
2. Check the official date announcement before the Ramadan-to-Eid transition.
3. Set EAH_SEASONAL_EDITION only in the intended Netlify context and verify the private branch build.
4. Review Arabic copy, asset quality, contrast, reduced-motion behavior, and link destinations.
5. Keep production publishing locked until the owner separately approves public launch.