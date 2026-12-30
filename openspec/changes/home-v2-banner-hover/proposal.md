## Why

Qué hacer banners are full-bleed fichas and open on click, but they stay still when the pointer is over them. Coupons already move on hover, and the activity banners need the same kind of signal that they can be clicked.

## What Changes

- Move each Qué hacer banner on hover and keyboard focus.
- Ease the cropped photo slightly inside the banner during that hover.
- Leave the coupon hover unchanged.

## Capabilities

### New Capabilities
- `home-v2-banner-hover`: Activity banners move on hover and focus.

### Modified Capabilities
- None in `openspec/specs/` yet.

## Impact

- Home activity banner CSS, cache query, home structure test, and root docs
