## Context

The repo today ships a static `mirror/` (directories in JSON, no auth). This change adds a provider portal and public listings. Inventory to seed: 30 stays, 19 gastronomy, 8 services, 4 guides.

Human decisions (2026-12-22): admin + provider; Tourism creates accounts; same UI for all rubros; live publish; stay calendar with request-and-confirm; other rubros contact inquiry without calendar; no payments; both admin and provider see captured emails; Cloudflare hosting; new domain because `turismoepuyen.com.ar` no longer exists.

Later the same day the public listing was upgraded to an Airbnb-like information architecture **in this project’s own design**: search, filters, cover, extra photos, title, amenities, host (avatar may come from a social photo), photos by provider-chosen sectors, offerings, calendar + approximate price, promotional banners, and coupons beside the price that are clipped and used once per email on the inquiry.

Directory linking: keep listing pages; add search/filters; cards open listings.

## Goals / Non-Goals

**Goals:**
- Usable portal and public listings on Cloudflare + Supabase
- Listing UX structured like a marketplace listing, visually ours
- Clean Architecture split even though the current repo is static
- Free-tier first, RLS ownership, compressed uploads
- Seed from current inventory

**Non-Goals:**
- Payments, deposits, tourist login, instant book
- Self-signup, approval queue
- Outbound coupon email in v1
- Copying a third-party logo, wordmark, proprietary typeface, or scraped listing photos/copy
- Scraping Airbnb or any other site for labels, photos, or listing copy
- AI auto-classification of photos
- Scraping social networks for avatars (provider pastes URL or uploads)
- Replacing the entire Elementor `mirror/` visual system
- Choosing the final domain string (municipality)

## Decisions

### 1. Runtime
- **Cloudflare Pages** hosts static public site + portal/admin/listing frontend.
- **Supabase** provides Auth, Postgres, Storage, RLS, and RPCs for coupon use and stay confirm.
- No Vercel in v1.

### 2. Frontend shape
- Keep public marketing pages as static files derived from `mirror/`.
- Add a small app for `/portal/`, `/admin/`, `/prestadores/<slug>/`, and directory search widgets.
- Listings are data-driven from Supabase.
- Public copy Spanish; code identifiers English.
- Visual system: listing microsites use a white marketplace page (mosaic gallery, sticky inquiry card, icon amenities, map, host) with Epuyén green actions and first-party photos/copy. Portal and admin keep the previous chrome.

### 3. Conceptual layers and concrete paths

| Conceptual layer | Paths in this change |
|---|---|
| Presentation | `portal/` UI and `mirror/` public pages; thin fetch/render only |
| Application / services | `portal/src/services/` (auth, listing publish, search, inquiry, coupon clip/use) |
| Infrastructure / repositories | `portal/src/repositories/` (Supabase adapters, storage upload) |
| Contracts | `portal/src/contracts/` Zod schemas |

Business rules live in services + Postgres constraints/RPCs, not in HTML.

### 4. Data model (Postgres)

- `profiles`: user id, role, status, must_change_password
- `providers`: id, slug, rubro, legacy_id, publish status
- `listings`: provider_id, title, description, host_name, host_avatar_path or host_avatar_url, approximate_price_text, currency hint, contact, lat, lng
- Stay fields on listing: property_type, place_type, max_guests, bedroom_count, bathroom_count, pets, family_ok, free_cancellation, self_checkin, host_languages[], location_highlights[]
- `listing_beds`: listing_id, bed_type, quantity, sector_id nullable
- `listing_amenities` / `listing_offerings`: selected catalog ids from the editor icon picker (+ optional free-text extra). Public listing and search read these ids.
- `listing_photos`: path, sort, kind (`hero` \| `banner` \| `sector`), hero_rank 1–5, sector_id nullable
- `listing_sectors`: provider_id, sector_type, label (e.g. Dormitorio 1), bed_note, sort
- Catalog source of truth: `portal/src/catalog/listing-taxonomy.ts` (ids + Spanish labels). No live scrape.
- `stay_unavailable_dates`
- `inquiries`: provider_id, name, email, message, stay dates nullable, party size nullable, coupon_claim_id nullable, status
- `coupons`: title, conditions, expires_at, stock
- `coupon_claims`: coupon_id, email, code, redeemed_at; unique (coupon_id, email)

### 5. Contracts (Zod)

- `createProviderSchema`, `listingUpdateSchema`, `sectorSchema`, `bannerSchema`
- `directorySearchSchema`
- `inquirySchema`, `stayDecisionSchema`
- `couponUpsertSchema`, `couponClipSchema` (client-only), `couponUseSchema`, `couponRedeemSchema`

### 6. Coupon interaction
1. Visitor sees coupon beside approximate price.
2. Click clips it (UI state only).
3. Inquiry form requires email.
4. Submit RPC uses coupon if clipped: unique email, stock--, code+QR on screen.
5. Inquiry without coupon still allowed.

### 7. Security
- RLS ownership; public read only published listings
- Coupon use via RPC
- Compress in browser (max edge ~1920px, jpeg/webp)
- Host avatar URL must be https; no server-side social scrape

### 8. Directory search
- Client or Supabase query over published listings
- Stay filters, two levels: property/place type; then capacity, rules, language, highlights, amenities, dates, price
- Non-stay filters: category, zone, reduced amenities
- Cards: primary hero photo, title, price, zone; stays also guests + property type

### 9. Limits
- Hero: 5 photos (1 primary + 4 secondary)
- Photo-tour sectors: 8; photos per sector: 6
- Suggested spaces (optional uploads): Living / Estar, Cocina / Comedor, Dormitorio (numbered), Baño, Exteriores / Vistas, Zonas comunes / Extras. Empty spaces are omitted from the public photo tour.
- Banners: 3
- Host avatar: 1

### 10. Hosting / domain
- New domain TBD; DNS on Cloudflare
- Paths: `/`, `/portal/`, `/admin/`, `/prestadores/<slug>/`

## Risks / Trade-offs

- Scope grew from a simple microsite to a marketplace-like listing; still no payments.
- Approximate price is free text/number for v1, not a live quote engine.
- Social avatar URL can break if the network blocks hotlinking; upload fallback required.
- New domain not chosen: preview URLs first.
- Supabase free pause after 7 idle days.
- Immediate publish: admin unpublish/disable as safety valve.

## Migration / rollback

1. Seed providers from JSON/HTML.
2. Deploy preview.
3. Point new domain when chosen.
4. Rollback: disable Pages production; static `mirror/` remains in git.
