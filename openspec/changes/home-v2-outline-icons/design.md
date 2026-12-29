## Context

The home already links favorite amenities to `/alojamientos/?amenity=` and service categories to `/servicios/`. Those links currently show emoji glyphs, and each amenity sits inside a white outlined pill.

## Goals / Non-Goals

**Goals:**
- Use outlined SVG icons for favorite amenities and service categories.
- Show each favorite amenity as a clickable icon and title, without a button background or outline.

**Non-Goals:**
- Changing which amenities or service categories are linked.
- Restyling coupon banners, search, or listing cards.

## Decisions

- Icons are inline SVG with stroke only, so they stay sharp and do not depend on emoji fonts.
- Favorite amenities drop the pill chrome. The link is the icon and the label.
- Service categories keep the existing rail layout. Only the icon changes from emoji to outlined SVG.
- The search keeps the title and the form. The explanatory subtitle is removed.
- Favorite amenities and service categories move below "Qué hacer" and immediately above the Servicios provider grid.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/index.html`, `mirror/assets/v2-home.css`, `mirror/assets/v2-home.js` |
| Application / services | Unchanged |
| Infrastructure | Unchanged |
| Contracts | Unchanged |

## Risks / Trade-offs

- A text-only amenity link can look less like a control. Hover and focus styles keep it visibly clickable without restoring a button box.
