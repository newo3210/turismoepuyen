## Why

A listing microsite ends at its own content. Visitors who open a stay or a food place have no way to continue to nearby places or to similar options.

## What Changes

- Add a suggestions area at the bottom of each microsite, split into Dónde comer, Dónde dormir, and Qué hacer.
- Pick the other rubros by distance on the map, starting from a 600 m radius.
- Pick the same rubro by shared preferences.
- Show suggestions as compact horizontal mini cards inside one titled section with tabs per rubro.
- Give each mini card a flag that explains the match, and expose tracking attributes for a later Meta Pixel.

## Capabilities

### New Capabilities
- `microsite-suggestions`: Cross-linked nearby and similar suggestions on listing microsites.

### Modified Capabilities
- None in `openspec/specs/` yet.

## Impact

- New suggestion service and activity catalog in `portal/src/`, listing template, listing shells, tests, and root docs
