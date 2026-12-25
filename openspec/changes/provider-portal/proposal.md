## Why

Providers cannot update their own public information. Dirección de Turismo needs a usable portal and public listings with an Airbnb-like information architecture (search, filters, gallery, host, amenities, calendar, approximate price) in Epuyén’s own visual design. Listings also show promotional banners and coupons that a visitor can clip and attach to an inquiry (one use per email). The old domain `turismoepuyen.com.ar` is gone, so the site must ship on a new Cloudflare-hosted domain.

## What Changes

- Add Supabase-backed auth (provider + admin). Tourism creates accounts and hands credentials. No self-signup.
- Add a shared provider editor and a shared public listing template for stays, gastronomy, services, and guides.
- Listing layout (own design, marketplace structure): two-level stay filters; hero grid of 5 photos; title; icon-selectable filters, amenities, and offerings from a first-party catalog (grouped on the listing and in search); host block (name + avatar, which MAY be a social-network photo); optional prompted photo spaces that appear on the listing only when photos exist; stay capacity, rules, and location highlights; stay calendar + approximate price; promotional banners; clippable coupons next to the price.
- Catalog of tags lives in this repo. The project SHALL NOT scrape Airbnb or other third-party sites for labels.
- Saving in the portal publishes immediately. Admin can disable a provider or unpublish a listing.
- Stay providers manage availability and confirm or decline inquiries. Other rubros send a contact inquiry without a calendar. No payments.
- Coupons sit beside the approximate price. Visitor clips a coupon, then uses it on the inquiry. One successful use per email per coupon. Unique code + QR. Stock.
- Directory pages stay as the public index, upgraded with search and filters; cards open the listing.
- Compress uploads. Hero set, host avatar, banners, and sector photos follow explicit caps.
- Host public site + portal on Cloudflare Pages. Prefer free tiers.

**BREAKING** for operations: production URL will not be `turismoepuyen.com.ar`.

## Capabilities

### New Capabilities

- `provider-auth`: Admin-provisioned login, roles, password reset, disable account.
- `provider-admin`: Admin console for accounts, unpublish, email export.
- `provider-microsite`: Shared listing template and editor (Airbnb-like structure, own design).
- `listing-search`: Directory search and two-level stay filters.
- `listing-taxonomy`: First-party catalog of property types, capacities, rules, amenities, offerings, and photo-sector tags.
- `stay-requests`: Availability calendar, approximate price context, inquiry confirm/decline for stays.
- `provider-coupons`: Clip beside price, attach to inquiry, uniqueness per email, stock, QR/code, redeem.
- `public-directory-bridge`: Keep listing pages; cards open listings; seed from current JSON.
- `portal-hosting`: New domain, Cloudflare Pages, HTTPS, preview vs production.

### Modified Capabilities

- None. `openspec/specs/` has no product capabilities yet.

## Impact

- New app code beside the static `mirror/` (portal UI, admin UI, listing pages, directory search).
- Supabase project (Auth, Postgres, Storage, RLS, RPCs).
- Cloudflare Pages project and DNS for a domain still to be chosen by the municipality.
- Seed/import from `mirror/data/*.json` and the four guide cards.
- Root docs: `ARCHITECTURE_SDD.md`, `STUDENT_DECISION_LOG.md`, README changelog.
