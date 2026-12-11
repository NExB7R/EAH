# EAH — Local SEO growth plan

**Status:** Pre-launch implementation plan. No claim of launch, indexing, rankings, or search traffic.

## Strategic principle

Build discoverability from genuine local supply, not from keyword pages. Every indexable page must help a person choose or contact a real, published activity and must not expose QA fixtures, private contact data, or unpublished records.

## Implemented technical baseline — 11 December 2026

- Activity detail metadata now uses a unique title/description, stable canonical URL, and activity-specific Open Graph/Twitter image.
- JSON-LD uses the most specific supported local business type and emits only validated, public data. Phone numbers and owner identifiers are excluded.
- QA activity previews, search/filter variants, phone lookup, nearby personalization, account recovery, personalised suggestions, and private workspaces are not indexable.
- `robots.txt` leaves private page routes crawlable so search engines can observe their `noindex` metadata; server-side redirects and authorization remain the security boundary. API routes remain disallowed.
- Sitemap collection URLs are included only when eligible public inventory exists. QA fixtures are excluded and the activity count is kept below the single-file URL limit.

## Phase-one locality allowlist

The first `/areas/` pages are deliberately restricted to Shibin El-Qanater city and this EAH area-catalogue subset: شبين القناطر، الاحراز، الحزانية، الحسانية، الحصافة، الزهويين، السلمانية، الشوبك، العطارة، الغريري، القشيش، القلزم، الكوم الاحمر، المريج، عرب الصوالحة، كفر الدير، كفر الشرفا القبلى، كفر الشوبك، كفر الشيخة سالمة، كفر سعد بحيرى، كفر شبين، منشأة الكرام، منية شبين، نزلة عرب جهينة، نوى. This is a rollout allowlist, not a complete official locality master. It is based on the Egyptian Tax Authority's Shibin El-Qanater office coverage page, which names villages and administrative boundaries for the centre ([ETA](https://www.incometax.gov.eg/ar/node/945)); the State Information Service separately reported that the centre is served by 36 villages and affiliated areas ([SIS, 13 December 2025](https://mediadr.sis.gov.eg/handle/123456789/117029)). Existing EAH labels with unresolved spelling variants (including `طحا نوب`) remain excluded until their canonical locality label is reviewed. Other Qalyubia centres (including Toukh, Qalyub, and Qaha) remain phase two until a reviewed governorate/markaz/village hierarchy is available.

## Geographic rollout

1. **Shibin El-Qanater and nearby villages:** establish clean, complete activity profiles first. Use each activity's verified area and locality in its title, description, visible address, and structured data. Add an area landing page only when it contains a useful, distinct selection of real activities plus locally useful context.
2. **Qalyubia:** expand only after locality values are normalized and sufficient genuine inventory exists across more than one locality. Avoid claiming a governorate-wide directory when coverage is partial.
3. **Egypt:** introduce governorate/city landing pages only when coverage, address quality, and moderation can support them. Add a clear location hierarchy and separate XML sitemap indexes if URL volume approaches search-engine limits.

## Page eligibility

- Public activity detail pages: index only when the activity is published and not a QA/demo fixture.
- Search results with query/filter/location parameters, phone-lookup pages, and user-geolocated nearby pages: keep out of the index.
- Locality directories under `/areas/` are linked from the unfiltered public catalogue and included in the sitemap only for approved localities with at least five published, non-QA activities.
- Empty collection pages (featured, new, trends, offers): noindex and omit from the sitemap until they contain eligible public inventory.
- Informational pages can remain indexable when their content is complete and useful.
- Canonical URLs must use the approved site origin and a stable activity slug; query parameters must not create duplicate indexable documents.

## Activity data and structured markup

- Use the most specific truthful Schema.org subtype supported by the activity category.
- Emit only fields that are accurate, publicly visible on the page, and safe to disclose. Never add private phone values, owner IDs, hidden notes, or internal moderation data.
- Mark up reviews only when they are genuine user-submitted reviews and the rating shown on-page matches the structured data.
- Do not invent a governorate, village, street address, opening hours, coordinates, or social URL to satisfy schema requirements.
- Keep title, description, images, address, hours, and canonical URL consistent between HTML, Open Graph, JSON-LD, and the visible activity page.

## Content quality and local relevance

- Do not mass-generate near-identical village pages or swap locality names in boilerplate. Each area page must have distinct real inventory, verified coverage, practical local details, and clear links to activity profiles.
- Build useful editorial content around local services and needs only when facts can be maintained accurately.
- Prefer Arabic terms people actually use in the locality, while keeping business names and categories faithful to the source data.
- Treat search volume and rankings as measured outcomes, not assumptions. Use Search Console after public launch and verify actual queries, index coverage, canonical selection, rich-result eligibility, and crawl errors.

## Current limitations

- The current activity model exposes area and city, but not a verified governorate hierarchy. Nationwide area SEO needs a separately reviewed location-normalization design before generating locality pages.
- Pre-launch data currently includes QA fixtures and no genuine public activity inventory. QA data must remain excluded from public search results, structured data, and sitemaps.
- No public deployment or indexing request is part of this work.
