## Why

The home catalog still shows coupons as ordinary cards, and the search only accepts typed text. Visitors also need a faster way to pick stay amenities, browse service categories, and search from their current location.

## What Changes

- Render home coupons as narrow horizontal image banners, with the title and expiry over the photo and no button.
- Keep provider photo pills and flags visible above listing photographs.
- Add a favorite-amenities section that opens the lodging directory with that amenity selected.
- Add a service-category rail in the shared category style.
- Rename the search field to "Zona, nombre o lugar" and add "Mi lugar" for a geolocated nearby search.

## Capabilities

### New Capabilities
- `home-v2-discovery`: Home coupon banners, amenity shortcuts, service categories, and nearby search.

### Modified Capabilities
- None in `openspec/specs/` yet. The home catalog order from `home-v2-catalog-turn` stays in force, with the new discovery sections inserted after the search.

## Impact

- `mirror/index.html`, `mirror/assets/v2-home.js`, `mirror/assets/v2-home.css`, `mirror/assets/v2-catalog.js`
- Directory scripts that read `?amenity=`, `?categoria=`, `?lat=`, and `?lng=`
- Root architecture docs and the README changelog
