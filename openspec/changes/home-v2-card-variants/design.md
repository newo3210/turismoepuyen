## Context

The home renders stay, food, and guide rows from `listings-index.json` with one `v2-card` layout. Stay and food directories use `directorio__card`. Guide cards are static `actividades-cards__card` articles. The catalog has prices, zones, capacity, amenities, categories, photos, and WhatsApp. It does not store ratings, opening hours, signature dishes, duration, or difficulty. Meta Pixel is not installed.

## Goals / Non-Goals

**Goals:**
- Give stay, food, and guide cards distinct layouts on the home and their directories.
- Keep brand colors, Playfair headings, Source Sans body, and a responsive grid.
- Expose `data-category` and `data-id` for a later ViewContent catalog event.
- Use real published names, photos, prices, zones, and amenities.

**Non-Goals:**
- Installing Meta Pixel or sending events.
- Inventing reviews, live open status, dishes, duration, or difficulty.
- Restyling service cards, coupons, itineraries, or listing detail pages.
- A booking engine. Stay and activity actions open the listing. Food actions open WhatsApp when a number exists.

## Decisions

- Card view models live in the catalog helpers, mirrored in the portal service and `v2-catalog.js`.
- Markup and carousel behavior live in `v2-cards.js` and `v2-cards.css`, shared by home and directories.
- Stay cards use a 4:3 photo carousel when the seed has more than one hero photo, a type and zone badge, capacity and up to three amenity labels, the published price as "Desde …", and "Consultar disponibilidad".
- Food cards use a photo banner, a circular initials mark because the catalog has no logo, category pills, zone, published price, and WhatsApp when present. The status badge shows the zone, not "Abierto ahora".
- Guide cards are full-bleed posters with a category badge, zone, price, and "Ver Experiencia". Rating, duration, and difficulty stay hidden when absent.
- Demo descriptions that start with "Datos de prueba" are not shown as a suggested dish.
- Directory filters keep using the existing card root and `data-id`. The inner markup is replaced with the matching variant.
- Missing WhatsApp falls back to the listing link labeled "Ver ficha".

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/assets/v2-cards.js`, `mirror/assets/v2-cards.css`, `mirror/assets/v2-home.js`, `mirror/assets/directorio-portal.js`, `mirror/assets/guias-portal.js` |
| Application / services | `portal/src/services/v2-catalog-service.ts`, `mirror/assets/v2-catalog.js` |
| Infrastructure | `mirror/data/listings-index.json`, `mirror/data/portal-seed.json` |
| Contracts | `portal/src/contracts/v2-catalog.ts` |

## Risks / Trade-offs

- Directory filters read card text. Replacing inner markup must keep the title and `data-id`.
- Seed photos include demo images. The carousel shows the published photo set already used by the listing.
- Without a pixel, the data attributes do not send events until that later slice.
