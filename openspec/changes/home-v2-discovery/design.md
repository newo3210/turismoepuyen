## Context

The home already has a large search, map, card grids, and coupon cards. Directory pages filter by `?q=` and stay amenities, but they do not yet accept a nearby coordinate or an amenity shortcut from the home.

## Goals / Non-Goals

**Goals:**
- Make coupons read as narrow horizontal banners with title and expiry on the photo.
- Add favorite amenities, service categories, and a "Mi lugar" nearby search.
- Keep provider photo flags and pills unobstructed.

**Non-Goals:**
- Publishing the provider portal on GitHub Pages.
- Inventing service providers or a washer amenity that the catalog does not store.
- Asking for location before the visitor chooses "Mi lugar".

## Decisions

- Coupon banners use the published listing photo, title, and expiry. The whole banner opens the listing. There is no separate button.
- Favorite pills use amenities that already exist in the stay catalog: pool, parking, air conditioning, wood heating, TV, heating, and grill. Lavarropas is omitted because listings have no washer field.
- Service categories follow the shared rail. "Traslados hacia y desde el..." maps to the published Remís category. Other shared labels open `/servicios/` with that search term. The directory shows the real published result, including an empty state.
- "Mi lugar" asks the browser for the current position only after a click, then opens the selected directory with `lat` and `lng`. The directory sorts geolocated providers by distance.
- Home listing photos keep any flag or pill inside the photo box, above the image.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/index.html`, `mirror/assets/v2-home.js`, `mirror/assets/v2-home.css`, `mirror/assets/directorio.js`, `mirror/assets/directorio-portal.js`, `portal/src/presentation/directory-rank.ts` |
| Application / services | `portal/src/services/v2-catalog-service.ts`, `mirror/assets/v2-catalog.js` |
| Infrastructure | `mirror/data/listings-index.json`, `mirror/data/portal-seed.json`, directory JSON |
| Contracts | `portal/src/contracts/v2-catalog.ts` |

## Risks / Trade-offs

- Browser geolocation can be denied; the search then keeps the typed query and shows a short message.
- Shared service labels that are not in the padrón open an empty directory result.
- Coupon titles in the current seed are demo text; the banner still uses the published coupon title and expiry.
