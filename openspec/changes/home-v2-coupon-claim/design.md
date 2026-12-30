## Context

Home coupons link to `/prestadores/<slug>/`. The microsite shows a teal button labeled with the coupon title and "recortar". Clipping only stores the coupon id in the page. Stock drops when the inquiry is submitted with that id.

Coupons have title, conditions, expiry, and stock. They have no separate type field. The listing rubro is already published.

## Goals / Non-Goals

**Goals:**
- Play a short tear animation on coupon click, then open the microsite with `?cupon=<id>`.
- Show the loaded coupon below the hero photographs, narrower than the home banner.
- Claim the coupon only when the inquiry is sent.

**Non-Goals:**
- Inventing a coupon type field or new coupon copy.
- Changing coupon uniqueness, QR, or redeem rules.
- Applying the coupon on page load.

## Decisions

- The home coupon href keeps the listing path and adds `?cupon=` plus the coupon id.
- Click prevents the immediate navigation, adds `is-tearing`, and navigates after the animation. Reduced motion navigates immediately.
- The microsite reads `cupon` from the query. If that id belongs to the listing, the page loads it without changing stock.
- The clip button is replaced by a strip under the hero photos. A loaded coupon shows title, the listing rubro label, the tag CUPON APLICADO, and the first hero photo.
- A visitor who opens the microsite without a query can still load a coupon by choosing the same strip. The inquiry form sends `clippedCouponId` only after that load.
- The strip height stays below the home coupon height of 96px.

## Layer mapping

| Layer | Paths |
|---|---|
| Presentation | `mirror/assets/v2-home.js`, `mirror/assets/v2-home.css`, `portal/src/presentation/boot.ts`, `portal/src/presentation/coupon-view.ts`, `portal/public/assets/portal.css` |
| Application / services | Existing clip and inquiry claim stay unchanged |
| Infrastructure | Built copies in `portal/public/assets/` and `mirror/assets/portal-app.js` |
| Contracts | Unchanged |

## Risks / Trade-offs

- The rubro label stands in for coupon type because the coupon record has no type field.
- A tear animation delays navigation by a fraction of a second.
