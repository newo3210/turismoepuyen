## Why

The header repeats contact as a menu link and a dead "Contactenos" button. Listing cards still use a separate button even though the visitor expects the whole card to open the listing. Coupon banners do not read as tickets on hover.

## What Changes

- Remove the header "Contactenos" button and keep the "Contacto" menu link.
- Remove card action buttons. The whole stay, food, activity, service, and itinerary card opens its destination.
- Add a coupon hover that draws a vertical ticket cut.
- Related listings on microsites are reviewed only. This change does not add them.

## Capabilities

### New Capabilities
- `home-v2-card-click`: Header contact cleanup, whole-card navigation, and coupon ticket hover.

### Modified Capabilities
- None in `openspec/specs/` yet.

## Impact

- Mirrored headers, `site-chrome.js`, card renderer, directory card paint, itinerary markup, coupon CSS, tests, and root docs
