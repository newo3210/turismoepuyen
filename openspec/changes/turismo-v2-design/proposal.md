## Why

The public site still reads as isolated parallax screens. Visitors cannot search the trip, scan a card grid, open a listing from rich metadata, see the map beside that catalog, or find coupons on the home. Providers are sent to an internal "portal" label instead of a public invitation to register a stay. The design criteria from the Booking.com capture, the Visita Epuyen mockup, and the kept video/parallax arrival are now closed, so V2 can start.

## What Changes

- Close one public design contract: video hero and parallax stay; catalog surfaces use a large search, card grids, spaced metadata, map preview, and home coupons.
- Rename the provider entry to "Registrá tu alojamiento" and point it at `/portal/`.
- Add a home catalog after the arrival: large search, coupon grid, and stay/food/activity card grids that open `/prestadores/<slug>/`.
- Turn stay, food, and service directories into card grids with more text spacing, while keeping the map as a visible preview.
- Keep inquiry, WhatsApp, approximate price, and coupon clip/QR. No online payment.

## Capabilities

### New Capabilities
- `v2-public-catalog`: Home search, home coupons, card-grid catalog, listing-card metadata, map preview, and the public provider registration label.

### Modified Capabilities
- None in `openspec/specs/` yet. Directory ranking, listing publish, and coupon rules stay in force.

## Impact

- Public mirror home, directory CSS/JS, and shared header chrome.
- Catalog helpers and tests in `portal/`.
- Root architecture docs and README changelog after the first V2 slice.
