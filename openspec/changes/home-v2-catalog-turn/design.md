## Context

The public home is `mirror/index.html`. V2 already added search, coupons, and card grids, but the old parallax modules still occupy most of the page. `/alojamientos/` already uses a map preview plus a card grid. The shared portal HTML defines the new home order: catalog, editorial itineraries, series agenda, and an institutional footer.

## Goals / Non-Goals

**Goals:**
- Keep the current header and video hero.
- Replace the rest of the home with search, map, provider grids, coupons, itineraries, agenda, and the new footer.
- Reuse listing cards, coupons, and directory coordinates already in the mirror.

**Non-Goals:**
- Rewriting inner pages or their video headers in this slice.
- Live event ticketing, Meta Pixel, or invented contact numbers.
- Replacing the header with the mockup header.

## Decisions

- Presentation stays in `mirror/index.html` plus `mirror/assets/v2-home.js`, `mirror/assets/v2-home-map.js`, and `mirror/assets/v2-home.css`.
- Map pins come from `alojamientos.json`, `gastronomia.json`, and `servicios.json`.
- Card grids keep `listings-index.json` and the existing V2 catalog helpers.
- Footer contact and social URLs come from the current site footer, not from placeholder mockup values.
- The footer registration label is "Registrá tu servicio" and opens `/portal/`. The header label stays "Registrá tu alojamiento".
- Home parallax script can stay loaded; with only the hero module left it no longer stages the old stories.
- Replacing the footer keeps the Astra mobile popup so the header menu still opens on small screens.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/index.html`, `mirror/assets/v2-home.js`, `mirror/assets/v2-home-map.js`, `mirror/assets/v2-home.css` |
| Application / services | `portal/src/services/v2-catalog-service.ts`, `mirror/assets/v2-catalog.js` |
| Infrastructure | `mirror/data/listings-index.json`, `mirror/data/alojamientos.json`, `mirror/data/gastronomia.json`, `mirror/data/servicios.json`, `mirror/data/portal-seed.json` |
| Contracts | `portal/src/contracts/v2-catalog.ts` |

## Risks / Trade-offs

- Inner pages keep the old footer until a later slice.
- Agenda dates come from the shared editorial HTML and are labeled as the published agenda module, not as a live ticketing feed.
- GitHub Pages still needs the rewrite in `scripts/prepare_pages.py`.
