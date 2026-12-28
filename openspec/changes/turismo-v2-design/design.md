## Context

The public site is the static mirror under `mirror/`. Listings, coupons, and ranking already live in `portal/` and `mirror/data/listings-index.json` plus `portal-seed.json`. The home still uses a video hero and sticky parallax modules. Directories already have cards and a Leaflet map, but stay cards are horizontal rows beside the map.

## Goals / Non-Goals

**Goals:**
- Keep the video hero and home parallax arrival.
- Put a large trip search on the home, under the hero.
- Show active coupons on the home as a card grid.
- Show stay, food, and activity cards in a grid with spaced metadata and a listing link.
- Keep the directory map visible as a preview above or beside the grid.
- Label the provider entry "Registrá tu alojamiento".

**Non-Goals:**
- Online payment, tourist accounts, or Booking.com branding.
- Rewriting every WordPress inner page in this first slice.
- Cross-offer recommendations on listing sheets (later V2 slice).
- Meta Pixel wiring (later V2 slice).

## Decisions

- Presentation stays in `mirror/assets/v2-home.js`, `mirror/assets/site-chrome.js`, and directory CSS. Catalog rules live in `portal/src/services/v2-catalog-service.ts` and a matching browser module `mirror/assets/v2-catalog.js`.
- Home search routes by rubro: stay → `/alojamientos/`, food → `/gastronomia/`, activity → `/actividades/`, with optional `?q=`.
- Home coupons come from the public seed: stock > 0, not expired, listing published. Cap 6.
- Home cards use published listings-index rows, ranked by existing `rankScore`, cap 6 per rubro.
- Directory stay, food, and service layouts become map preview plus card grid, not horizontal rows.
- Directory search reads `?q=` from the home search.
- Header chrome injects the register link so dozens of mirrored HTML menus do not need a manual rewrite.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/index.html`, `mirror/assets/v2-home.*`, `mirror/assets/site-chrome.*`, `mirror/assets/directorio.css` |
| Application / services | `portal/src/services/v2-catalog-service.ts` |
| Infrastructure | `mirror/data/listings-index.json`, `mirror/data/portal-seed.json` |
| Contracts | `portal/src/contracts/v2-catalog.ts` |

## Risks / Trade-offs

- Home parallax keys off `.home-module`. V2 catalog blocks stay outside that class so the arrival story keeps working.
- Demo coupons are titled "Beneficio de prueba". The home still shows them because they are the live seed offers.
- GitHub Pages needs the same `/assets` and `/data` files already copied from `mirror/`.
- `prepare_pages.py` must not treat a JavaScript regex flag such as `/g` as a site path. Header chrome must not prefix `/turismoepuyen` twice when the rewrite already added the project base.
