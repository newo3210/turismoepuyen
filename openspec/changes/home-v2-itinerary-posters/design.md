## Context

The home renders three static itinerary articles with a 180px photo, a tag, a title, a paragraph, and a text link. Qué hacer cards are full-bleed posters with a badge, white title, facts, and a high-contrast button.

## Goals / Non-Goals

**Goals:**
- Make each itinerary card a full-bleed poster like Qué hacer.
- Keep the current itinerary copy and destination links.

**Non-Goals:**
- Turning itineraries into bookable experiences.
- Adding ratings, prices, duration invented beyond the existing tag, or new routes.

## Decisions

- Reuse the activity poster classes: photo, badge, title, body, and CTA.
- The existing tag becomes the badge. The existing paragraph stays as the poster description.
- The CTA stays "Ver ruta sugerida" and keeps the current directory href.
- Itinerary cards do not receive catalog `data-id` values because they are editorial routes, not listings.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/index.html`, `mirror/assets/v2-cards.css` |
| Application / services | Unchanged |
| Infrastructure | Existing itinerary photos under `mirror/media/` |
| Contracts | Unchanged |

## Risks / Trade-offs

- A long paragraph can crowd the poster. Keep the current sentences and let the poster grow.
