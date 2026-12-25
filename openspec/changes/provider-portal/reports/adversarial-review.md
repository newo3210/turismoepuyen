# Adversarial review — provider-portal

**Scope:** OpenSpec change `openspec/changes/provider-portal/`  
**Branch:** `feature/provider-portal`  
**Reviewer:** independent session (did not implement this change)  
**Date:** 2026-12-22  
**Demo:** `http://127.0.0.1:8080/` (`python serve.py`)  
**Sources:** `proposal.md`, `design.md`, `tasks.md`, all specs under `specs/`, implementation in `portal/src/**`, `mirror/assets/directorio-portal.js`, `mirror/assets/guias-portal.js`, `mirror/assets/directorio.js`, `serve.py`, seed/index JSON, live browser + HTTP.

This review tried to refute happy-path claims. Implementer unit tests (22) were **not** treated as sole evidence.

## Spec and task alignment

The change promises a usable provider portal and marketplace-style public listings on **Supabase + Cloudflare Pages**, with two-level stay filters, an icon catalog picker, stay rules, QR coupons, redeem, and admin unpublish as a safety valve.

What actually runs is a **browser demo**: seed JSON in `localStorage` (`turismo-epuyen-portal-state-v1`), SHA-256 password hashes, a Supabase repository stub, and no live Cloudflare deploy. Tasks `2.3` and `8.1` remain open. `openspec/changes/provider-portal/.openspec.yaml` still says `status: planned`.

Several implementer task checkboxes claim UI behaviors that the live pages do not deliver (icon pickers, full two-level stay filters, stay rules in the editor, redeem UI, Cloudflare hosting).

Happy-path notes from Dirección were re-checked, not trusted:

| Claim | Independent result |
|---|---|
| Amaike listing works | Partial. Listing opens; 1 hero photo; no beds/rules/languages/highlights. |
| Coupon clip + inquiry issued `EPY-2PSC7QM7` | Clip and inquiry work; this session issued other codes (`EPY-Y36MH53Y`, `EPY-J23JKM8D`). QR is a fake SVG matrix. |
| Gastronomy 3 Halcones has no calendar | Confirmed. |
| Wifi filter left only Amaike | Confirmed. |
| Card click opens listing | True for Amaike / 3 Halcones / Rossi; **false** for gastronomy Dulces Momentos (opens the stay listing). |
| First login forces password change | Confirmed (Paty reset + Alfajores first login). |
| Editor has catalog checkboxes | Confirmed — checkboxes, not an icon picker. |

## Findings

| Severity | Area | Finding | Evidence | Suggested fix |
|---|---|---|---|---|
| Blocker | Identity / public listing | Duplicate slugs `dulces-momentos` and `miradas-del-lago` (stay + food). `getPublicBySlug` returns the first provider. A gastronomy card opens the **stay** listing, with stay capacity and a date inquiry form. | Seed/index dup slugs. Browser: `/gastronomia/` card Dulces Momentos → `/prestadores/dulces-momentos/` showing `4 huéspedes · 1 dorm. · 1 baños · Apart hotel` and `checkIn`. `listing-service.ts` `publicListing` uses `providers.find(slug)`. `001_init.sql` requires `slug text not null unique`, so this seed cannot load on the specified Postgres. | code + seed |
| Blocker | Admin safety valve | Admin unpublish is undone by the provider clicking **Guardar y publicar**. `ListingService.save` always sets listing and provider `publishStatus = "published"`. Design names unpublish as the control for immediate publish. | Browser: after admin unpublished Chofer Pablo, public URL was unavailable; provider save restored `published` and `/prestadores/chofer-pablo/` rendered the listing again. Independent service run: `afterProviderSave.public = true`. `listing-service.ts` lines 63–65. | code |
| Blocker | Auth / privacy | The live runtime is not Supabase Auth/RLS. `/portal-data/seed.json` is world-readable and contains emails plus 64-char SHA-256 hashes for 62 profiles. Login copy prints demo passwords. Session and the whole padrón live in the visitor’s browser. Anyone can read or rewrite `localStorage`. | HTTP 200 on `/portal-data/seed.json`. `browser-store.ts`, `password.ts` (“local demo only, not a production KDF”), `supabase-repository.ts` stub throws. Specs/design require admin-provisioned auth and RLS ownership. | code + infra |
| Major | Stay listing content | Public stay listing does not show beds, stay rules, host languages, or location highlights. Capacity line shows guests/bedrooms/bathrooms/type only. Seed has empty `beds`. | Amaike and Cabure pages: no “cama”, rules, languages, or highlights. `boot.ts` lines 211–213. Taxonomy scenario “Capacity is visible on the listing” requires beds. | code |
| Major | Editor completeness | Stay rules are non-toggle labels. Family / free cancellation / self check-in cannot be set. Map pin, WhatsApp, phone, and email are not editable. Sector bed notes cannot be entered. Beds inputs always default matrimonial=1 and save `Math.max(1, …)`, so a stay cannot record zero double beds. | Paty/Cabure editor: Reglas are `<span>`s; CDP `hasContact=false`, `hasBedNote=false`. `boot.ts` 337–347, 423–427. Spec: provider SHALL edit taxonomy tags, map pin, and contact. | code |
| Major | Icon catalog | Editor “picker” is plain checkboxes. Catalog has `iconKey`, but no icon is rendered (`chips: 43, withSvg: 0`). Spec requires selectable on-screen options **with icons**, marketplace-style. Unit test only checks `iconKey` exists in data. | Stay editor snapshot; `boot.ts` `picker()`. `tests/icon-catalog.test.ts`. | code + tests |
| Major | Directory search/filters | Public directories do **not** use `SearchService`. Stay UI filters are Tipo / Huéspedes / Desde / Hasta / pets / Wifi only. Missing: place type, bedrooms, beds, bathrooms, languages, highlights, price; **Departamento** is absent from Tipo. Search matches name/zone/address, not description. Guides have a search box and no zone/category/amenity filters. `guias-portal.js` ignores `localStorage`, so admin unpublish would not update guide cards. | `/alojamientos/` filter labels. Search `Amaike` → 1 card; search `Amaike en Epuy` (listing description) → 0. `directorio.js` 88–91. `directorio-portal.js` 58–70. `guias/` snapshot. Spec `listing-search` SHALL match description and provide two-level filters. | code |
| Major | Directory cards | Stay cards for Dulces Momentos and Miradas del Lago omit guests and property type because `byId[legacyId]` is overwritten by the later food index row. Cards never show approximate price even when the index has one (`Amaike` has `Consultar tarifa`). | Alojamientos snapshot: Dulces/Miradas cards have no `data-stay-meta`. Amaike card text has no price. `directorio-portal.js` 77–80, 101–114. Spec result cards SHALL show price; stay cards SHALL show guests and type. | code |
| Major | Coupons | Coupon use is not bound to the listing. An Amaike coupon id submitted on a 3 Halcones inquiry succeeded and decremented Amaike stock. Expired coupons remain listed (`stock > 0` only); use then throws. Redeem exists in the service and **not** in the UI. QR is a decorative 21×21 SVG, not a scannable QR. | Service: `foreignCoupon.accepted=true`, `expiredCouponListed` still present. Editor CDP `hasRedeem=false`. `qr.ts` 7–23. `inquiry-service.ts` 40–46. `listing-service.ts` 180. Spec: unique code **and QR**; provider/admin SHALL redeem. | code |
| Major | Hosting / production path | Production domain, Cloudflare preview HTTPS, and free-tier launch are not deployed. Portal hosting scenarios cannot pass. | Tasks 8.1 open. `portal/CLOUDFLARE.md` is notes only. No `*.pages.dev` URL. | infra + tasks |
| Major | Tests vs product | The 22 unit tests use a 2-stay demo (`amaike@local`), not the 61-provider seed. They assert `SearchService` and catalog ids, while the public UI uses a different filter/search path. Search test title says “unpublished” but only queries a published Amaike. | `tests/helpers.ts`, `demo-accounts.ts`, `search-filters.test.ts` 62–63. Live description search failed. | tests |
| Minor | Stay inquiry validation | Inverted dates (`checkIn` after `checkOut`) are accepted and stored as pending. | Service: `invertedDates.accepted=true`. `inquirySchema` has no range check; `nightsInRange` returns `[]`, so overlap is false. | code |
| Minor | Export source labels | CSV header matches the scenario, but gastronomy/service/guide inquiries are labeled `inquiry`, while the spec text says source is coupon or stay request. | `admin-service.ts` 116. Service export contained `inquiry`. | spec or code |
| Minor | Photo / banner UX | Hero upload appends until the cap; there is no replace control. Banner promo text is hard-coded `"Promo"`. Seed listings have one shared placeholder hero and no secondary photos, so visitors cannot browse a 5-photo grid. | `boot.ts` 438–450. Amaike CDP `heroes: 1`. | code + seed |
| Minor | Calendar UX | Stay “calendar” is two date inputs plus a comma-separated unavailable list, not a calendar control. Dates still work. | Amaike/Cabure listing rail. | code |
| Minor | Seed taxonomy | All 30 stays are seeded `maxGuests=4`, `pets=false`, no highlights, no beds. Pet and waterfront filters cannot demonstrate a positive match on seed data. Property-type mapper defaults unknown categories to `cabin`. | Index inspection. `build-seed.ts` 155–157, 180–188. | seed |
| Minor | Docs drift | `.openspec.yaml` remains `planned`. Task 4.1/5.1/7.4 claim icon pickers, two-level filters, and redeem UI that the live editor/directories do not provide. | tasks.md vs browser. | tasks / docs |
| Suggestion | Multi-user demo | `localStorage` cannot support two browsers or a real provider and a visitor at once. Acceptable only as an explicit local stub, not as the change runtime. | `browser-store.ts`. | docs / infra |
| Suggestion | Guide listing contact | Rossi guide listing had inquiry form, no map/WhatsApp on that seed row. | `/prestadores/guia-rossi-paola-andrea/`. | seed |

### Spec vs code mismatches

1. Spec `listing-search`: search SHALL match description. Live `directorio.js` does not.
2. Spec `listing-search`: two-level stay filters include place type, bedrooms, beds, bathrooms, languages, highlights, price. Live UI omits them. `SearchService` implements many of these filters and is unused by public pages.
3. Spec `listing-taxonomy`: capacity visible includes beds. Listing template omits beds.
4. Spec `listing-taxonomy`: icon picker. UI is unlabeled checkboxes.
5. Spec `provider-microsite`: editable map pin and contact. Editor has no such fields.
6. Spec `provider-coupons`: redeem by owner or admin. No redeem control in `boot.ts`.
7. Spec `provider-coupons`: QR. `couponQrSvg` is not a QR code.
8. Spec `public-directory-bridge`: each published provider links to **that** listing. Duplicate slugs break this for two gastronomy providers.
9. Spec `portal-hosting` / design runtime: Cloudflare + Supabase. Live path is `serve.py` + `localStorage`.
10. Spec `provider-admin`: unpublish hides the microsite. Provider save republishes it.

## Verdict

**FAIL**

Counts: **Blocker 3** · **Major 8** · **Minor 6** · Suggestion 2.

Archiving is **not** advisable. Mechanical unit tests passing does not close the live spec gaps, the slug collision, the unpublish bypass, or the missing production auth/hosting path.

## Recommended next steps (before archive)

1. Make slugs unique across rubros; fix directory index keys to use slug or `legacyId+rubro`.
2. Stop provider save from republishing an admin-unpublished or disabled microsite; add an explicit republish path for admin.
3. Do not treat the localStorage demo as done: provision Supabase Auth/RLS/Storage or rewrite specs/design to an accepted local runtime **and** stop serving password hashes.
4. Complete stay listing fields, stay-rule toggles, contact/map editor, icon picker, two-level filters, description search, card price/guests, coupon listing bind, expiry hide, real QR, and redeem UI.
5. Deploy a Cloudflare preview or keep hosting scenarios BLOCKED and tasks 2.3/8.1 open.
6. Expand tests to the 61-provider seed and the public directory scripts, including negative cases above.
7. Re-run acceptance matrix + a new independent review after spec or code updates. Writer of the fix must not be the next reviewer.
