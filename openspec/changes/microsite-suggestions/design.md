## Context

Every stay and food listing in the seed has coordinates. Guide listings have none. The published activities on `/actividades/` had no coordinates in the repository. Only 8 of 30 stays have three food places within 600 m, and half of the stays have none.

## Goals / Non-Goals

**Goals:**
- Cross-link rubros at the bottom of each microsite.
- Keep a 600 m radius as the starting point without leaving remote listings empty.
- Rank same-rubro suggestions by shared published attributes.

**Non-Goals:**
- Personalized recommendations or visitor tracking.
- Walking or driving routes.
- An embedded map. The request uses "mapa" as the selection criterion, parallel to similar preferences.

## Decisions

- Order. Stay: Dónde comer (nearby), Qué hacer (nearby), Dónde dormir (similar). Food: Dónde dormir (nearby), Qué hacer (nearby), Dónde comer (similar). Guide and service microsites show the three groups by distance.
- Radius. Start at 600 m. If fewer than three candidates fall inside, widen to 1.5, 3, 5, 10, and 20 km. The group lead states the 600 m radius, or the distance of the farthest card when the radius widened. Each group shows up to three cards, nearest first.
- Distance is straight-line (haversine). The lead says distances are approximate.
- A listing without coordinates gets the same groups ordered by shared zone and directory rank, with no distance labels.
- Similarity for stays weighs property type, categories, place type, capacity, price, location highlights, amenities, offerings, rules, and zone.
- Similarity for food weighs shared categories most, then related category families, price, zone, and amenities.
- Cards in a similar group name up to two shared traits.
- Qué hacer reuses the seven published activities. Coordinates come from OpenStreetMap and the existing directory. Each entry records its source.
- Pesca has no single site. It uses the nearer of two lake accesses: Puerto Bonito and Laguna Las Mercedes, whose page mentions sport fishing.
- Piedra Pintada and Senderismo use the Puerto Bonito viewpoint inside Parque Municipal Puerto Bonito, where the published trails start.
- An activity is skipped on the microsite of the same place.
- Only published listings of active providers are suggested, and never the current listing.
- Cards reuse `v2-cards.js` and `v2-cards.css`. A plain link card is the fallback if that script is missing.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `portal/src/presentation/suggestions-view.ts`, `portal/src/presentation/boot.ts`, `portal/public/assets/portal.css` |
| Application / services | `portal/src/services/suggestion-service.ts` |
| Infrastructure | Existing `PortalRepository`; built copies in `portal/public/assets/` and `mirror/assets/` |
| Contracts | `portal/src/contracts/suggestions.ts`, `portal/src/catalog/activities.ts` |

## Risks / Trade-offs

- Some directory pins mark a zone and not the exact door, so distances can be off.
- Demo amenities, capacity, and prices feed similarity until providers load real data.
- Activity coordinates are a copy of public map data and need manual upkeep.
