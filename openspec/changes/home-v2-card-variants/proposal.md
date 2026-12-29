## Why

Home and directory cards currently share one generic listing card. Stay, food, and activity browsing use different visitor questions, so the three categories need different card layouts while keeping the same brand.

## What Changes

- Add three card variants: stay, food, and guide/activity.
- Render those variants on the home grids and on the matching directory pages.
- Keep service cards on the current generic layout.
- Put `data-category` and `data-id` on each card and its primary action.
- Show only fields that exist in the published catalog. Do not invent ratings, opening hours, dishes, duration, or difficulty.

## Capabilities

### New Capabilities
- `home-v2-card-variants`: Differentiated stay, food, and activity cards with catalog tracking attributes.

### Modified Capabilities
- None in `openspec/specs/` yet.

## Impact

- `mirror/assets/v2-catalog.js`, `mirror/assets/v2-cards.js`, `mirror/assets/v2-cards.css`, `mirror/assets/v2-home.js`
- Directory pages for stays, food, and guides
- Portal catalog helpers and tests
- Root architecture docs and the README changelog
