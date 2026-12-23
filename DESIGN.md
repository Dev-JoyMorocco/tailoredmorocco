# tailoredmorocco — Design system & build notes

> The Stitch screens use the placeholder brand "MOUKALA"; the site uses `BRAND_NAME = 'tailoredmorocco'`
> (`app/lib/site.ts`), shown in capitals in the header and footer wordmarks like the design.

Source: Stitch project **TAILOREDMOROCCO-EN** (`14155820454387448992`), six visible screens.
Tokens live in `app/styles/tailwind.css` (`@theme static`); component classes are defined there too.
Site copy and links live in `app/lib/site.ts`.

## Which design-system card

The project has two cards, both named "Sahara Editorial". The screens are rendered with the
**orange card** (`#CE7220`, Noto Serif headings and body, Inter labels and nav), so that card's
values are the ones used here. The clay card (`#82533a`) isn't used.

## Tokens

| Group | Token | Value |
|---|---|---|
| Color | primary / on-primary | `#000000` / `#fff` |
| | secondary (CTA, overlines, icons) | `#CE7220` (hover `#b4621c`) |
| | secondary-deep | `#934b00` |
| | secondary-tint (tag bg) | `#fde8d7` |
| | background / surface | `#fcf9f5` |
| | surface-container-lowest → highest | `#fff` `#f6f3ef` `#f0ede9` `#eae8e4` `#e5e2de` |
| | surface-paper (contact form) | `#f8f7f3` |
| | ink (About impact band) | `#1c1b1a` |
| | on-surface / on-surface-variant | `#1c1c1a` / `#444748` |
| | outline / outline-variant | `#747878` / `#c4c7c7` |
| | Greys in nav/footer | Tailwind `stone-*` (as in the screens) |
| Fonts | headline, body | Noto Serif |
| | label, sans | Inter |
| Type | display-lg / xl / md / sm | 72 / 64 / 56 / 40px, lh 1.1–1.15, −0.02em |
| | headline-lg / md / sm | 40 / 32 / 24px |
| | title-lg, body-lg, body-md | 20 / 20 / 16px |
| | label-sm, label-xs | 12px 0.1em bold / 11px 0.15em |
| Spacing | unit, stack-sm/md/lg | 4 / 12 / 32 / 80px |
| | gutter, margin-page, header | 24 / 64px / 6rem |
| Radius | everything | 0 (`rounded-full` only for the itinerary day circles) |
| Shadow | ambient / glow | `0 24px 64px` at 4% ink / 5% orange |
| Motion | ease | `cubic-bezier(0.22,1,0.36,1)` |
| | reveal / stagger / hero zoom / accordion | 900ms 28px / 90ms / 2400ms ×1.06 / 400ms |

**Contrast:** `#CE7220` on `#fcf9f5` is about 3.3:1. That's fine for large text and icons, but below
WCAG AA for the small orange overlines. The design uses it that way anyway; `secondary-deep` is
there if you want to fix it.

## Component classes

`container-page`, `container-narrow`, `label`, `label-sm`, `overline`, `nav-link`, `footer-link`,
`btn` + `btn-primary | btn-dark | btn-light | btn-ghost-light | btn-outline`, `link-underline`,
`field-label`, `field`, `prose-editorial`, `accordion`, `hero-zoom`, `hero-stagger`, `.icon`
(Material Symbols; only the names in `ICON_NAMES` are loaded).

## Screens → routes

| Stitch screen | Route | Notes |
|---|---|---|
| Private Morocco Journeys | `/` | Header and footer come from this screen |
| Curated Experiences | `/collections/:handle`, `/collections/all` | Products grouped by product type into "themes" |
| Sahara Escape | `/products/:handle` | **Hero replaced** by the marruecosatumedida@3fa9d57 hero |
| Inquiry Summary | `/cart` (+ cart drawer) | |
| The Art of the Reveal | `/pages/about` | |
| Refined Contact Experience | `/pages/contact` | Form opens an email (no Storefront endpoint) |
| — (no screen) | `/pages/:handle`, `/policies/*`, 404 | `TextPage` / `ErrorPage`, styled like the Contact header |

## Left out of the design on purpose (sample content)

- Homepage testimonial ("Elena & Thomas R., Geneva").
- Product: "Guest Reflections" (5-star reviews), "From $4,250 pp", "Interactive Map View",
  "The Sanctuaries" (no data source), per-day photos, sample FAQs.
- Cart: "Enhance Your Journey" add-ons (€850 / €320), and "Price is indicative … finalized
  upon consultation", because checkout charges the real total.

## Changed from the design

- Product hero: the full-photo hero with info boxes (user's request). Boxes use the design's
  "At A Glance" labels: Duration, Pace, Ideal For, Starts/Ends. No rating box.
- Booking widget: "Travellers" is the variant option; "Preferred Month" lists the next 12 months
  (the screen shows 2024 dates). Added a "Total" line and, on phones, a fixed "Request Proposal"
  button that jumps to the form.
- Header: added a cart icon and a mobile menu button; the six links show from 1024px up.
- Footer copyright year is the current year instead of "2024".
- Homepage "Curated Journeys": the three design cards (Imperial Cities, Sahara Escape, Atlantic
  Coast Journey) keep the Stitch title, copy and photo, and link to `journeys`, `desert` and
  `coast` until collections with the handles `imperial-cities`, `sahara-escape` and
  `atlantic-coast` exist (then those are used).
- Footer: every page uses the homepage screen's footer. The About, Contact, Collection and
  Product screens each draw a slightly different footer (other column names and taglines).

## Data model (provisional — check against the target store)

| Metafield | Used for |
|---|---|
| `custom.subtitle` | Hero subtitle |
| `details.duration`, `custom.pace`, `custom.ideal_for`, `details.from`, `details.to_` | Hero boxes + At A Glance |
| `description.Highlights` | Check list under "About This Journey" |
| `description.Itinerary` | "The Journey" (`parseItinerary`) |
| `description.Included`, `description.Not_Included` | "What's Included" |
| `custom.faqs` → `trip_faqs_profile` (`display`, `faqs_list` → `question`, `answer`) | FAQ |

Cart line attributes: `Guest Name`, `Preferred Month`. Cart attribute: `Preferred Pace`. Cart note:
Special Requirements.
**Pricing:** a variant is a group size and its price is the group total. Quantity is always 1.

## Collections & menus the navigation expects

Handles (in `site.ts › COLLECTIONS`): `journeys`, `destinations`, `experiences`, `desert`, `coast`,
`mountains`, `imperial-cities`, `sahara-escape`, `atlantic-coast`, `marrakech`, `atlas-mountains`,
`fez`, `chefchaouen`.

`main-menu`: Journeys `/collections/journeys` · Destinations `/collections/destinations` ·
Experiences `/collections/experiences` · Desert `/collections/desert` · Coast `/collections/coast` ·
Mountains `/collections/mountains`.

`footer` (nested): **Discover** → Journeys, Destinations, Journal `/blogs/journal` ·
**Support** → Contact `/pages/contact`, Privacy `/policies/privacy-policy`, Terms
`/policies/terms-of-service` · **Connect** → Instagram, Facebook (URLs still to come).

Until these menus exist (and always on mock.shop), the site uses the same links from `site.ts`.

**In the store (tailoredmorocco-1uruhdke, 2026-12-19):** `main-menu` = Journeys · Destinations · Experiences ·
Desert · Coast · Mountains. `footer` = Discover (Journeys, Destinations, Journal → `/blogs/news`) ·
Support (Contact, Privacy). Terms is left out (no Terms of Service policy yet). Connect isn't in the store
menu: the footer adds it from `site.ts` (social URLs still empty). Scripts: `shopify-config/create-menus.mjs`
(backup of the old menus in `menus-backup.json`), `create-mountains.mjs`.
Still missing in the store: `marrakech`, `atlas-mountains`, `fez`, `chefchaouen` (homepage destination tiles).

## Placeholder content (replace before launch)

- All photos in `public/images/`: Stitch mock-ups, only 512 × 512 px.
- `CONTACT` (concierge@tailoredmorocco.com — confirm the mailbox exists, +212 555 019 283), `OFFICES` (Marrakech, London), `SOCIAL` URLs.
- About page: the three curators, and the impact claims "15% of booking fees",
  "certified plastic-free" and "74 communities" (`SHOW_TEAM` / `SHOW_IMPACT` flags).
- Brand claims: "5-star riad", "premier charter services", "24/7 concierge", "Unrivaled Privacy".

## Known gaps

- The starter `reset.css` was removed. `app.css` is wrapped in `@layer components`, so utilities win.
- `PUBLIC_CHECKOUT_DOMAIN` must be set once a store is linked (analytics and consent).
