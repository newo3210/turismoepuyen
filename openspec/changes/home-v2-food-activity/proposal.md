## Why

Food cards and food microsites currently reuse lodging photos. The home Qué hacer grid shows guide providers, the Servicios card grid still sits on the home, and editorial itineraries appear after coupons. Coupon hover already reads as a ticket, and the visitor also needs a small motion that the banner can be clicked.

## What Changes

- Add a slight shrink on coupon hover and keyboard focus, keeping the vertical cut.
- Show freely licensed Patagonian and quick-food photos on food cards, the gastronomy directory, and food microsites.
- Render Qué hacer as tall horizontal activity banners whose photo covers the whole banner, in the activity-card style, for the published activities, not services or guides.
- Remove the Servicios card grid from the home.
- Move editorial itineraries above Ofertas y cupones.

## Capabilities

### New Capabilities
- `home-v2-food-activity`: Food photography, activity banners, home order, and coupon press motion.

### Modified Capabilities
- None in `openspec/specs/` yet.

## Impact

- Home catalog renderer and markup, coupon CSS, food listing photos in the public index and seed, tests, and root docs
