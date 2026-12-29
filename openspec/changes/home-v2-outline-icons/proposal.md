## Why

The home discovery shortcuts currently use emoji icons, and favorite amenities look like outlined buttons. The visitor asked for outlined SVG icons, and for favorite amenities to be only a clickable icon plus title. The search subtitle should go away, and the favorite-amenities and service-category sections should move down to the Servicios catalog block.

## What Changes

- Replace emoji icons in favorite amenities and service categories with outlined SVG icons.
- Restyle favorite amenities as icon plus title, with no button background and no button outline.
- Remove the search subtitle under "Armá tu visita".
- Move favorite amenities and service categories to the Servicios catalog block.

## Capabilities

### New Capabilities
- `home-v2-outline-icons`: Outlined SVG icons for home amenity and service shortcuts, and unboxed favorite-amenity links.

### Modified Capabilities
- None in `openspec/specs/` yet. The amenity and service destinations from `home-v2-discovery` stay the same.

## Impact

- `mirror/index.html`, `mirror/assets/v2-home.css`
- Home structure test, root architecture docs, and the README changelog
