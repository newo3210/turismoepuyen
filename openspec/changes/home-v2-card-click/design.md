## Context

The Astra header includes a Contacto menu item and a Contactenos button whose href is `#`. V2 cards render a primary button. Directory variant cards also append WhatsApp, email, and directions buttons. Coupon banners are photo strips with no ticket cue.

## Goals / Non-Goals

**Goals:**
- Leave one contact entry in the header: the Contacto link.
- Make listing and itinerary cards open from any part of the card, with no action button.
- Show a vertical dashed cut and side notches on coupon hover and keyboard focus.
- Keep carousel dots from opening the listing.

**Non-Goals:**
- Adding related food or activity listings to microsites.
- Changing listing-page contact links, inquiry forms, or coupon clipping.
- Merging this branch.

## Decisions

- Remove the Contactenos button markup from mirrored HTML, and have `site-chrome.js` remove any remaining header button.
- Card renderer drops the CTA. A card click, outside carousel controls, opens `listingHref`.
- Directory paint stops appending contact buttons. Those contacts remain on the listing page.
- Itinerary posters drop "Ver ruta sugerida" and store the destination on the card.
- Coupon hover uses a dashed vertical rule and circular notches. The existing title and expiry stay visible.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/**/*.html`, `mirror/assets/site-chrome.js`, `mirror/assets/v2-cards.js`, `mirror/assets/v2-home.css`, `mirror/assets/directorio-portal.js`, `mirror/assets/guias-portal.js` |
| Application / services | Unchanged |
| Infrastructure | Unchanged |
| Contracts | Unchanged |

## Risks / Trade-offs

- Food cards no longer open WhatsApp directly. WhatsApp stays on the listing.
- Header cleanup touches many mirrored HTML files because the button is copied into each page.
