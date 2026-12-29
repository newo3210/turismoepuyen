## Context

Food demo listings currently point at bedroom and landscape photos. Home Qué hacer selects published guides. The Servicios card grid is rendered in the catalog tail, and itineraries follow that tail. Coupons already draw a ticket cut on hover.

## Goals / Non-Goals

**Goals:**
- Keep the coupon cut and add a small shrink on hover and focus.
- Replace food listing photos with locally stored, freely licensed food photos.
- Show the seven activities already published on `/actividades/` as horizontal banners taller than a coupon.
- Drop the home Servicios card grid.
- Place editorial itineraries immediately before coupons.

**Non-Goals:**
- Changing `/guias/`, `/servicios/`, or the service-category rail.
- Inventing dishes, hours, or ratings for food providers.
- Replacing lodging or activity photos.

## Decisions

- Store downloaded food photos under `mirror/media/gastronomia/` and record source, author, and license beside them.
- Point each published food listing at one of those photos in `listings-index.json` and in both seed copies, so cards, the directory, and the microsite stay aligned.
- Home Qué hacer reads a fixed activity list copied from the published activity cards. Each banner opens the matching activity page when one exists, otherwise `/actividades/`.
- Activity banners are full-width rows in the activity-card style. The photo covers the whole banner with `object-fit: cover`, and the title and excerpt overlay the photograph. They stay tall enough to read as a card.
- The catalog tail renders coupons only. The itinerary section moves above that tail.
- Coupon hover keeps the dashed cut and adds `transform: scale(0.98)`.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/index.html`, `mirror/assets/v2-home.js`, `mirror/assets/v2-home.css`, `mirror/assets/v2-cards.css` |
| Application / services | Unchanged |
| Infrastructure | `mirror/media/gastronomia/`, `mirror/data/listings-index.json`, `mirror/data/portal-seed.json`, `portal/public/data/seed.json` |
| Contracts | Unchanged |

## Risks / Trade-offs

- Demo food photos illustrate the rubro. They are not photographs of each provider's kitchen.
- CC BY and CC BY-SA photos require the stored credit line.
