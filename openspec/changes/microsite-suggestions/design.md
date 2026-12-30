## Context

Every stay and food listing in the seed has coordinates. Guide listings have none. The published activities on `/actividades/` had no coordinates in the repository. Only 8 of 30 stays have three food places within 600 m, and half of the stays have none.

## Goals / Non-Goals

**Goals:**
- Cross-link rubros at the bottom of each microsite.
- Keep a 600 m radius as the starting point without leaving remote listings empty.
- Rank same-rubro suggestions by shared published attributes.

**Non-Goals:**
- Personalized recommendations.
- Installing Meta Pixel or sending events.
- Inventing ratings, open status, travel minutes, duration, or dishes.
- Walking or driving routes.
- An embedded map. The request uses "mapa" as the selection criterion, parallel to similar preferences.

## Decisions

- Order. Stay: Dónde comer (nearby), Qué hacer (nearby), Dónde dormir (similar). Food: Dónde dormir (nearby), Qué hacer (nearby), Dónde comer (similar). Guide and service microsites show the three groups by distance.
- Radius. Start at 600 m. If fewer than three candidates fall inside, widen to 1.5, 3, 5, 10, and 20 km. The group lead states the 600 m radius, or the distance of the farthest card when the radius widened. Each group shows up to three cards, nearest first.
- Distance is straight-line (haversine). The lead says distances are approximate.
- A listing without coordinates gets the same groups ordered by shared zone and directory rank, with no distance labels.
- Similarity for stays weighs property type, categories, place type, capacity, price, location highlights, amenities, offerings, rules, and zone.
- Similarity for food weighs shared categories most, then related category families, price, zone, and amenities.
- Each mini card carries one flag above its content with up to two reasons. Similar cards name shared traits, with distinctive preferences (pets, location highlights, families) ahead of generic ones. Nearby cards name the distance from the current listing plus one published trait of the candidate.
- Stay similarity gives pets, location highlights, and families more weight so the flag reflects the ranking.
- Qué hacer reuses the seven published activities. Coordinates come from OpenStreetMap and the existing directory. Each entry records its source.
- Pesca has no single site. It uses the nearer of two lake accesses: Puerto Bonito and Laguna Las Mercedes, whose page mentions sport fishing.
- Piedra Pintada and Senderismo use the Puerto Bonito viewpoint inside Parque Municipal Puerto Bonito, where the published trails start.
- An activity is skipped on the microsite of the same place.
- Only published listings of active providers are suggested, and never the current listing.
- Suggestions sit in one tinted section with a title that fits the current rubro, such as "Para combinar con tu estadía". Discreet tabs switch rubro, so only one row of three cards is visible. Each tab keeps its own "Ver todas" link.
- Desktop shows three cards in a row. Mobile shows a swipeable row with scroll snap.
- Mini cards are rendered by `suggestions-view.ts` with their own markup: small thumbnail on the left, compact type, subtle border, no heavy shadow, and a link-style action. The listing shells no longer load `v2-cards.js`.
- Mini stay: 4:3 thumbnail, title, capacity, and a short "Desde $X" price.
- Mini food: round thumbnail, name, and the categories on one line. There is no open badge because the catalog has no hours.
- Mini activity: thumbnail with a category badge, title, and duration with a clock icon only when the published page states one. Today that is Piedra Pintada. Other activities show one fact from their published page.
- Flag icons are outlined SVGs, in line with the rest of the site.
- The whole mini card is one link carrying `data-category`, `data-id`, `data-source="cross_sell"`, and `data-preference-match`. The last holds the stable keys of the reasons in the flag, comma-separated, primary first.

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
- Tabs hide two groups until the visitor opens them.
- Without an installed pixel, the data attributes send no events.
