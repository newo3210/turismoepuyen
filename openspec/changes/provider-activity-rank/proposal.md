## Why

Public directories currently follow the stored payload order, which for gastronomy and services is alphabetical. That order does not reward providers who keep offers, banners, photos, or prices current. The directory should rise with real microsite use, using the activity data the portal already can record, because there are no visitor ratings.

## What Changes

- Record the owning provider's last successful sign-in and the last meaningful microsite content change.
- Rank visible directory cards with a fixed activity score: recent content updates first, then recent connections, then recent contacts, with listing completeness only as a small remainder.
- Count a contact as an inquiry form submission or a WhatsApp, phone, or email click on the directory card or the public listing.
- Apply the same order on stays, gastronomy, services, and guides, after existing search and filters.
- Keep scores, login times, and inquiry counts off the public cards.
- Tell the signed-in provider, in Spanish, that keeping the listing updated helps its directory place.
- Leave taxonomy photo flags for a later change.

## Capabilities

### New Capabilities
- `directory-activity-rank`: Activity timestamps, ranking rules, public directory order, and the provider-facing ranking note.

### Modified Capabilities
- None in `openspec/specs/` yet. Directory search and listing edit behavior from `provider-portal` stay in force; this change adds order after those filters.

## Impact

- Portal contracts and snapshot fields for connection and content timestamps.
- Auth, listing, photo, coupon, and stay services that must stamp activity.
- New ranking service used by directory search and the listings index.
- Public directory scripts that reorder cards from the computed rank.
- Local demo seed, SQL migration draft, tests, and root architecture docs after implementation.
