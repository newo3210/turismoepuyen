## Why

A home coupon already opens the listing microsite, but the click does not tear the banner and the microsite still asks the visitor to clip a plain button. Loading a coupon should be visible on the microsite, and the coupon should stay unclaimed until the visitor sends the inquiry.

## What Changes

- Tear the home coupon banner on click, then open the listing microsite with that coupon.
- Replace the microsite clip button with a narrower coupon strip below the photographs.
- Show the loaded coupon with its title, listing rubro, the tag CUPON APLICADO, and the listing photo.
- Keep stock unchanged until the inquiry is sent.

## Capabilities

### New Capabilities
- `home-v2-coupon-claim`: Coupon tear on the home, loaded coupon on the microsite, and claim only on inquiry.

### Modified Capabilities
- None in `openspec/specs/` yet.

## Impact

- Home coupon markup and click motion, listing microsite coupon strip, portal build output, tests, and root docs
