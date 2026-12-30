# Architecture SDD

> **Language:** English (technical contract).  
> **Location:** repository root `ARCHITECTURE_SDD.md`.

**Last updated:** 2026-12-30  
**Related OpenSpec change:** `openspec/changes/microsite-suggestions/` (nearby and similar suggestions on listing microsites)

---

## 1. System overview

Turismo Epuyén now has two cooperating surfaces:

1. The static public mirror under `mirror/` (home, activities, directories).
2. A provider portal and public listings under `portal/`, served on the same origin at `/portal/`, `/admin/`, and `/prestadores/<slug>/`.

The home keeps the current header and video hero. The header keeps the Contacto menu link and does not show a Contactenos button. After the video it shows a large search with "Mi lugar" and no subtitle, a provider map, stay and food card grids, tall horizontal banners for the published activities, favorite stay amenities as a clickable icon and title, a service-category rail with outlined SVG icons, editorial itineraries, coupon banners, the series agenda, and an institutional footer. The home does not show a Servicios card grid. Stay cards are white vertical listings with a 4:3 photo carousel. Food cards are compact banners with category pills. Food cards, the gastronomy directory, and food microsites use demo food photographs stored under `mirror/media/gastronomia/`, with source and license recorded beside them. Activity banners reuse the titles, excerpts, and photos already published on `/actividades/`. Each activity banner is a full-bleed poster: the photo covers the whole banner and is cropped to fit, and the title and excerpt overlay the photograph. On hover or keyboard focus, the banner lifts and the cropped photo scales slightly. Reduced motion keeps the banner still. Editorial itineraries are full-bleed posters. Guide cards stay on `/guias/`. Stay, food, activity, and itinerary cards have no action button; a click anywhere on the card opens its destination, except photo carousel dots. Each stay and food card exposes `data-category`, `data-id`, and `data-card-href`. Cards show only published catalog fields: ratings, opening hours, dishes, duration, and difficulty stay hidden when the catalog has none. Coupon banners overlay the title and expiry on the listing photo. On hover or keyboard focus, a coupon shrinks slightly and shows a vertical dashed cut and side notches. A click tears the banner and opens `/prestadores/<slug>/?cupon=<id>`. The microsite loads that coupon below the hero photographs in a 56px strip with the title, the listing rubro label, the tag CUPON APLICADO, and the listing photo. Coupons have no separate type field, so the strip shows the published listing rubro. Loading the coupon does not change stock. Stock drops only when the inquiry is sent with that coupon id. Listing photo flags stay inside the photograph. Directory cards use one spaced grid with a map preview and no contact buttons; contact stays on the listing page and the detail sheet. The header label stays "Registrá tu alojamiento"; the home footer uses "Registrá tu servicio". Both open `/portal/`. Listing microsites show one OpenStreetMap link for the listing coordinates. Each microsite ends with one titled suggestions section ("Para combinar con tu estadía" on stays) with a tab per group for food, stays, and activities. Each tab holds up to three compact horizontal mini cards and a "Ver todas" link. Desktop shows the three in a row; mobile shows a swipeable row. Every mini card has a match flag and exposes `data-category`, `data-id`, `data-source="cross_sell"`, and `data-preference-match`. Meta Pixel is not installed, so these attributes send no events. Other rubros come first and are chosen by distance. The same rubro comes last and is chosen by similarity. Guide and service microsites choose all three groups by distance.

Local demo does **not** require Supabase. Domain rules run in the browser against a seeded JSON snapshot persisted in `localStorage`. Production intent remains Cloudflare Pages + Supabase Auth/Postgres/Storage, with the final domain still TBD.

Payments, tourist login, outbound mail, and third-party scraping are out of scope.

## 2. Layer mapping (this project)

| Conceptual layer | Paths in this repo | Notes |
|---|---|---|
| Presentation / HTTP thin | `portal/public/**`, `portal/src/presentation/**`, `mirror/**/*.html`, `mirror/assets/directorio*.js`, `guias-portal.js`, `mirror/assets/v2-home.js`, `mirror/assets/v2-cards.js`, `mirror/assets/v2-home-map.js`, `mirror/assets/site-chrome.js` | Thin UI; `serve.py` is local preview |
| Application / services | `portal/src/services/` | Auth, listing publish, search, inquiries, coupons, stays, admin, activity ranking, contact clicks, V2 home catalog selection, microsite suggestions |
| Infrastructure / repositories | `portal/src/repositories/` | Memory, JSON file, Supabase stub reading env vars |
| Contracts / schemas | `portal/src/contracts/` Zod + `portal/src/catalog/listing-taxonomy.ts` + `portal/src/catalog/activities.ts` | First-party catalog; no scrape |

## 3. Data & control flow

```text
Visitor
  → home header + video hero
    → v2-home.js and v2-home-map.js read listings and directory coordinates
      → large search opens the matching directory with optional ?q=
      → "Mi lugar" adds ?lat= and ?lng= after the visitor shares a position
      → favorite amenities open /alojamientos/?amenity= and service categories open /servicios/
      → map pins and listing cards open the catalog
      → a coupon click tears the banner and opens the microsite with ?cupon=
      → stay, food, and guide cards use separate layouts and keep data-category plus data-id
      → itineraries, agenda, and the institutional footer close the home
  → mirror directory pages
    → directorio.js + listings-index.json
      → directory-rank.js reorders cards by activity score
      → stay filters hide cards and directorio.js repaints map pins from that same visible set
      → guide cards match the guide row, not a same-titled service
      → WhatsApp, phone, and email clicks on the detail sheet and the listing are stored for ranking
      → published card opens /prestadores/<slug>/
        → listing template reads portal state (local demo) or future Supabase
        → a matching ?cupon= loads the coupon strip; inquiry submit claims it
        → SuggestionService reads published listings and the activity catalog
        → suggestions-view renders the tabbed section of mini cards with match flags

Provider / admin
  → /portal/ or /admin/
    → AuthService
      → Listing/Admin/Stay/Coupon services
        → repository adapter
```

Local preview:

```text
python serve.py
  → mirror/ for public pages
  → portal/public for /portal, /admin, /prestadores, /portal-data
```

GitHub Pages preview (`scripts/prepare_pages.py`) copies `mirror/`, writes a static `prestadores/<slug>/index.html` for each listings-index slug, and ships `data/portal-seed.json` so listing pages can boot without `serve.py`. The rewrite prefixes site URLs and leaves JavaScript regex flags such as `/g` unchanged, so the home catalog script still parses under `/turismoepuyen`.

## 4. API routes

There is no Node HTTP API in v1 local demo. Browser services act as the application boundary. Planned Supabase RPCs:

| RPC | Purpose |
|---|---|
| `use_coupon` | Unique email claim, stock--, issue code |
| `confirm_stay_inquiry` | Confirm stay and block nights |

Local paths:

| Path | Role |
|---|---|
| `/portal/` | Provider/admin sign-in and editor |
| `/admin/` | Admin console |
| `/prestadores/<slug>/` | Public listing |
| `/` V2 catalog | Home search, coupons, and listing cards after the arrival |
| Header register link | "Registrá tu alojamiento" → `/portal/` |

## 5. Data schemas & models

Portal snapshot: `profiles`, `providers`, `listings`, `listing_photos`, `listing_sectors`, `listing_beds`, `stay_unavailable_dates`, `inquiries`, `coupons`, `coupon_claims`, `contactClicks`.

Activity fields: `profiles.lastConnectedAt`, `listings.contentUpdatedAt`. A stay confirm that blocks new nights stamps `contentUpdatedAt`. Public `listings-index.json` exposes `rankScore` only.

Directory score: `50 * contentFreshness + 25 * loginFreshness + 15 * contactSignal + 10 * completeness`. Content stays fully fresh for 7 days and reaches zero at 30 days. Login stays fully fresh for 3 days and reaches zero at 21 days. Contacts are inquiries plus WhatsApp, phone, and email clicks from the last 90 days, deduped per visitor or email per UTC day.

SQL: `portal/supabase/migrations/001_init.sql`, `002_rls_rpc.sql`, `003_activity_rank.sql`. Unique coupon claim: `(coupon_id, email)`.

Seed: 30 stays, 19 food, 8 services, 4 guides from `mirror/data/*.json` and `mirror/guias/index.html`.

Catalog ids live in `portal/src/catalog/listing-taxonomy.ts` with Spanish labels and icon keys.

Suggestions (`portal/src/contracts/suggestions.ts`): `SuggestionGroup { kind, basis: nearby | similar | general, radiusMeters, items }`, where each item holds a `CatalogCardView`, `distanceMeters`, up to two `reasons` (`key`, `label`), `preferenceMatch` (the reason keys joined by commas, such as `pet-friendly,vista-lago` or `cercania,regional`), `detail`, and `duration`. Nearby selection uses haversine distance and the first radius in 600 m, 1.5, 3, 5, 10, 20 km that holds three candidates. Without origin coordinates, groups use shared zone and directory rank. Similarity is a weighted sum of shared attributes: for stays, property type, categories, capacity, price, highlights, place type, amenities, offerings, rules, and zone; for food, shared categories, related category families, price, zone, and amenities. Distance breaks ties. `portal/src/catalog/activities.ts` holds the seven published activities with reference coordinates, their source, a category, one published fact, and a duration when the page states one.

Caps: hero 5, sectors 8, 6 photos/sector, banners 3, avatar 1.

## 6. AI / LLM boundaries

Not applicable. No photo classification.

## 7. Error handling

- Disabled account cannot sign in; unpublished/disabled listing returns unavailable.
- Cross-provider writes rejected in services (and planned RLS).
- Stay overlap rejected; coupon reuse per email rejected.
- Missing live Supabase: stub adapter throws until `SUPABASE_URL` and `SUPABASE_ANON_KEY` exist.
- Empty suggestion groups are omitted. If suggestions fail, the listing still renders.

## 8. Non-goals / out of scope

- Payments, deposits, tourist accounts
- Self-signup
- Outbound coupon email
- Choosing the production domain string
- Live Cloudflare/Supabase provisioning in this implementation session

## 9. Change log (architecture)

| Date | Change | OpenSpec change |
|---|---|---|
| 2026-11-27 | Initial archaeology after SDD bootstrap | _(bootstrap)_ |
| 2026-12-22 | Documented planned provider portal | `provider-portal` |
| 2026-12-22 | Implemented local portal, listings, seed, SQL, and directory bridge | `provider-portal` |
| 2026-12-27 | GitHub Pages preview serves static listing shells and a public seed copy | `provider-portal` |
| 2026-12-25 | Ranked public directories by microsite activity, sign-in, and contacts | `provider-activity-rank` |
| 2026-12-27 | V2 public catalog: home search, card grids, coupons, register label | `turismo-v2-design` |
| 2026-12-29 | Stay, food, and activity cards use separate layouts and catalog tracking attributes | `home-v2-card-variants` |
| 2026-12-29 | Editorial itineraries use the Qué hacer poster layout | `home-v2-itinerary-posters` |
| 2026-12-29 | Header keeps Contacto, cards open from the whole surface, coupons show a ticket cut on hover | `home-v2-card-click` |
| 2026-12-29 | Food photos, activity banners, itineraries before coupons, and coupon press motion | `home-v2-food-activity` |
| 2026-12-29 | Activity banners lift and their photos shift on hover | `home-v2-banner-hover` |
| 2026-12-29 | Home coupon tear loads the microsite coupon; claim happens on inquiry | `home-v2-coupon-claim` |
| 2026-12-30 | Microsites suggest nearby places of other rubros and similar places of the same rubro | `microsite-suggestions` |
| 2026-12-30 | Suggestions use compact mini cards in tabs, with match flags and cross-sell attributes | `microsite-suggestions` |
