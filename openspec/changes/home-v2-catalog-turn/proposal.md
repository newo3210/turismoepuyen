## Why

The published home still reads as the old parallax page. The V2 search and card grids sit between leftover modules, so the catalog aesthetic already used on `/alojamientos/` is hard to see. The home needs a full turn: keep only the header and video headers, then follow the shared portal order with the V2 catalog look.

## What Changes

- Keep the current site header and the home video hero.
- Remove the old home modules: cover cards, sticky map story, stay banner, culture video, Conocé Epuyén, Piedra Pintada, artisans, and Por qué Epuyén.
- After the video, show the large search, a map preview like the lodging directory, then provider card grids for stay, food, activities, and services.
- Keep the home coupon grid.
- Add Editorial Itineraries and the Series and Comarca Agenda from the shared HTML.
- Replace the home footer with the shared institutional footer: real contact data, social links, and a "Registrá tu servicio" button.

## Capabilities

### New Capabilities
- `home-v2-catalog-turn`: Home catalog layout after the kept header and video hero.

### Modified Capabilities
- None in `openspec/specs/` yet. The earlier V2 catalog rules for search, cards, coupons, and listing links stay in force.

## Impact

- `mirror/index.html`, `mirror/assets/v2-home.js`, `mirror/assets/v2-home.css`, and a home map script.
- Root architecture docs and the README changelog.
