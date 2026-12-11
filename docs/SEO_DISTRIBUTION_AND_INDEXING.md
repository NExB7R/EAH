# EAH — Search, Maps & Social Distribution

## Search indexing

- Search indexing is enabled only on an identified production deployment: `VERCEL_ENV=production`, `CONTEXT=production`, or `NETLIFY_CONTEXT=production`, with `NODE_ENV=production`.
- Vercel previews, Netlify branch deploys, deploy previews, and local development inherit `noindex,nofollow`. Preview robots output has no sitemap declaration so it is not advertised to crawlers.
- On a production host that exposes none of these deployment markers, set `EAH_SEARCH_INDEXING=true` only after the canonical public domain is configured. `EAH_SEARCH_INDEXING=false` is an unconditional opt-out.
- `GOOGLE_SITE_VERIFICATION` and `BING_SITE_VERIFICATION` are optional production environment variables. They must contain tokens issued by the platform owner through the relevant webmaster account; the application does not invent or retrieve verification tokens.
- After the public launch, verify the canonical domain in Google Search Console and Bing Webmaster Tools, then submit `/sitemap.xml`. Verification and sitemap submission are owner-account operations.

The internal EAH search remains available to visitors. The historical Google Sitelinks Search Box enhancement was retired by Google in November 2024; EAH does not claim that `SearchAction` markup will create a search box in results.

## Social identity and sharing

- Official EAH Facebook, Instagram, Telegram, TikTok, WhatsApp support, and WhatsApp Channel links are optional settings in Admin → Settings → Contact. Empty settings stay hidden.
- Configured official HTTPS profile links are reused in the Organization `sameAs` structured data. No social handles are hard-coded or fabricated.
- Mobile's native Web Share sheet is used first where supported. WhatsApp, Facebook, Telegram, and X have direct web-share destinations. Instagram and TikTok use native sharing where the operating system exposes those apps, otherwise EAH copies the canonical link and explains how to use it.
- Direct posting to Instagram or TikTok is not implied. Such integrations require registered applications, platform permissions, review, and owner-authorized credentials.

## Maps and directions

- Verified coordinates create a Google Maps directions destination. If coordinates are not available, the published street address can be used instead.
- Existing manually entered Google Maps URLs remain stored, but public display validates their host and protocol. OpenStreetMap remains an independent alternative for valid coordinates.
- Structured data publishes `geo` and `hasMap` only from validated public values; missing or invalid location data is omitted rather than guessed.
