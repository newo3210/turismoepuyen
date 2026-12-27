## Why

Turismo wants Instagram campaigns that sell the whole visit, not only a bed. The public site currently sends no Meta signals, and microsites do not recommend complementary providers. Visitors cannot assemble lodging, food, and things to do as one trip, so providers compete for a single click instead of working as a destination team.

## What Changes

- Add consent, a privacy page, and a shared measurement layer for public pages and microsites.
- Emit travel-style events whose content IDs match catalog IDs (`slug` for listings, stable destination IDs for attractions).
- Generate Meta catalog feeds from published listings and destination pages.
- Add a public **Visita Epuyén** hub and short itineraries that combine stay, food, and activities.
- Show cross-offer recommendations on every published microsite and on destination pages.
- Give each current activity card a stable public URL when it does not already have one.
- Record cross-offer clicks and multi-rubro visits so later campaigns can retarget destination intent.
- Keep one Tourism-owned pixel and catalog. Provider-owned pixels on municipal microsites stay out of scope.

## Capabilities

### New Capabilities

- `privacy-consent`: Privacy page and consent gate before any Meta tag loads.
- `destination-measurement`: Shared pixel events, UTM capture, and later Conversions API for public pages and listings.
- `offer-catalog-feed`: Generated catalog files for stays, destinations, and other published offers.
- `visita-epuyen-hub`: Public destination hub and itineraries for lodging, gastronomy, and things to do.
- `cross-offer`: Team recommendations across rubros on microsites and destination pages.
- `activity-urls`: Stable public URLs for activity cards that today exist only on `/actividades/`.

### Modified Capabilities

- None. `openspec/specs/` has no archived product capabilities yet. This change adds destination behavior beside the local `provider-portal` listings without rewriting that change's requirements.

## Impact

- Public `mirror/` pages, directory scripts, and listing template under `portal/`.
- New feed output and destination catalog data derived from `mirror/data/listings-index.json` and attraction pages.
- Admin/provider surfaces only as needed to keep unpublished listings out of feeds and recommendations.
- Human inputs still required before production: pixel ID, canonical domain, Instagram professional account, privacy text.
- Planning docs: `INTEGRACION-META-WEB.md`, `REUNION-PRESTADORES-VISITA-EPUYEN.md`.
