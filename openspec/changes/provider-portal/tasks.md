## 0. Branch

- [x] 0.1 Create and switch to `feature/provider-portal` before any implementation. Evidence: current branch is `feature/provider-portal`.

## 1. Scaffold and contracts

- [x] 1.1 Add `portal/` with presentation / services / repositories / contracts / catalog folders and Zod schemas from design.md. TDD the schemas and taxonomy catalog first. Evidence: `portal/src/**`, `portal/tests/taxonomy.test.ts`.
- [x] 1.2 Add failing tests for ownership, photo caps, coupon uniqueness on inquiry, stay date overlap, two-level stay filters, icon-catalog selection, and hidden empty photo spaces. Evidence: first Vitest run failed 22/22; later 22/22 passed.
- [x] 1.3 Document required env vars. No secrets in git. Evidence: `portal/.env.example`.

## 2. Supabase

- [x] 2.1 Migrations: listings, stay taxonomy fields, beds, sectors, photos, amenities, offerings, inquiries, coupons, claims, RLS, RPCs. Evidence: `portal/supabase/migrations/001_init.sql`, `002_rls_rpc.sql`.
- [x] 2.2 Seed script: 30 stays, 19 food, 8 services, 4 guides. Evidence: `npm run seed` → `Seeded 61 providers`; `tests/seed.test.ts`.
- [ ] 2.3 Storage bucket + per-provider prefixes + public read for published assets. Open: SQL notes only; no live Supabase Storage project in this session.

## 3. Auth and admin

- [x] 3.1 Provider login, first-login password change, disabled-account rejection. Evidence: `tests/ownership.test.ts`; browser first login forced password change.
- [x] 3.2 Admin create user, reset password, disable, unpublish, lead export. Evidence: admin console at `/admin/`; `AdminService`.
- [x] 3.3 Tests: provider cannot access admin or another provider's data. Evidence: `tests/ownership.test.ts`; browser `/admin/` blocked for provider session.

## 4. Listing editor and public template

- [x] 4.1 Shared editor: title, 5-photo hero, host name/avatar, icon pickers for filters/amenities/offerings, optional prompted photo spaces, price, banners, pin, contact. Stay editor also captures property type, capacity, beds, rules, languages, highlights. Evidence: `/portal/` editor shows SVG icon chips, stay-rule checkboxes, contact/map fields, bed notes, and `min=0` double beds.
- [x] 4.2 Compress on upload; enforce caps in design.md; persist only spaces that received photos. Evidence: `compress.ts`; photo cap tests; empty spaces omitted in `publicPhotoTour`.
- [x] 4.3 Public listing template (own design, marketplace structure, hero grid + photo tour); save publishes immediately. Evidence: `/prestadores/amaike/`.
- [x] 4.4 Non-stay listings: reduced catalog, inquiry without calendar, stay-only fields hidden. Evidence: `/prestadores/3-halcones/` inquiry has no dates.

## 5. Search and directories

- [x] 5.1 Directory search; stay two-level filters (type + attributes, dates, guests); non-stay reduced filters. Evidence: `/alojamientos/` includes Departamento, place type, bedrooms, beds, bathrooms, price, language, highlights, stay rules; search `Amaike en Epuy` matches listing description; `/guias/` has zone/wifi filters and unpublish overlay.
- [x] 5.2 Result cards with primary hero photo, title, price, zone; stay cards show guests and property type; published cards open listings. Evidence: Amaike card shows `Consultar tarifa` and `4 huéspedes · Cabaña`; gastronomy Dulces Momentos opens `/prestadores/dulces-momentos-food/`.
- [x] 5.3 Unpublished cards do not open hidden listings. Evidence: `directorio-portal.js` only sets `listingHref` when published; unpublished stays on the contact card.

## 6. Stay inquiries

- [x] 6.1 Stay calendar editor. Evidence: stay editor “Marcar no disponible”.
- [x] 6.2 Stay inquiry with dates; pending / confirm / decline; overlap rejected. Evidence: overlap tests + browser inquiry.
- [x] 6.3 Confirming blocks dates. Approximate price visible, not payable. No payment UI. Evidence: stay decide service; listing rail shows approximate price only.

## 7. Coupons

- [x] 7.1 Coupon editor with stock and expiry. Evidence: editor coupon form.
- [x] 7.2 Coupon beside price; clip on click without consuming stock. Evidence: coupon uniqueness test; listing clip button.
- [x] 7.3 Inquiry use RPC: email uniqueness, stock decrement, code + QR on screen. Evidence: coupon use is bound to the listing; expired coupons hidden; `qrcode` SVG encodes `EPYEN-COUPON:<code>`.
- [x] 7.4 Redeem by owner or admin. Leads visible to provider and admin. Evidence: editor redeem form `data-redeem`; `CouponService.redeem`; inquiry list in editor; admin CSV export.

## 8. Hosting

- [ ] 8.1 Cloudflare Pages config for static site + portal paths; HTTPS preview. Open: `_redirects` and `portal/CLOUDFLARE.md` exist; no live Cloudflare preview deploy in this session.
- [x] 8.2 README / DESPLIEGUE notes for new domain (string TBD) and Cloudflare. Evidence: README local portal section; `DESPLIEGUE.md` Cloudflare notes.

## 9. Mandatory verification

- [x] 9.1 Review and update unit tests. Evidence: `portal/tests/*.test.ts`.
- [x] 9.2 Run unit tests; write report under `openspec/changes/provider-portal/reports/`. Evidence: `reports/2026-12-22-unit-test-and-db-verification.md`; later fix run `reports/2026-12-22-fix-unit-tests.md` (42 passed).
- [x] 9.3 Manual RPC checks (coupon reuse, overlap inquiry, cross-provider write). Evidence: `npx tsx scripts/verify-rpc.mjs` all true. Live Supabase RPC HTTP not available.
- [x] 9.4 Browser pass: two-level stay filters, hero grid, photo tour, grouped amenities, clip coupon + inquiry, stay calendar, portal edit. Evidence: local browser on `127.0.0.1:8080`.
- [x] 9.5 Update `ARCHITECTURE_SDD.md` (EN) and `STUDENT_DECISION_LOG.md` (ES) plus README changelog.

## 10. Docs gate before archive

- [x] 10.1 Confirm root architecture and student log mention this change.
- [ ] 10.2 Do not archive until human OK, acceptance matrix, and independent review.

## 11. Adversarial-review fixes (2026-12-22)

- [x] 11.1 Unique slugs across rubros; directory index keyed by slug or `legacyId+rubro`. Evidence: food Dulces Momentos slug `dulces-momentos-food`; browser card opens `/prestadores/dulces-momentos-food/` without stay dates; `tests/adversarial-fixes.test.ts`.
- [x] 11.2 Provider save does not republish after admin unpublish; disabled stays hidden; admin Republish button. Evidence: Amaike unpublished, provider save kept `/prestadores/amaike/` unavailable until admin Republicar.
- [x] 11.3 Public `/portal-data/seed.json` has no `passwordHash`/`passwordSalt`; credentials in non-served `portal/private/credentials.json`; `serve.py` strips JSON and exposes local `/portal-data/login`. Evidence: HTTP seed body has no hash keys; private path 404; login POST 200.
- [x] 11.4 Stay listing shows beds, rules, languages, highlights. Evidence: `/prestadores/amaike/` shows `1 matrimonial`, languages, rules, highlights.
- [x] 11.5 Editor stay-rule checkboxes, contact + map pin, bed notes, zero double beds allowed. Evidence: stay editor fields + `listingUpdateSchema` nonnegative quantity.
- [x] 11.6 Catalog options render inline SVG from `iconKey`. Evidence: editor CDP `icon-chip` 43 / svg 43.
- [x] 11.7 Directories use listing-search filters including Departamento and description search; guides filters + unpublish overlay. Evidence: `/alojamientos/` filter set; search description; `guias-portal.js` reads localStorage publish state.
- [x] 11.8 Cards show price; stay cards show guests/type without slug collisions. Evidence: Amaike card `Consultar tarifa` + `4 huéspedes · Cabaña`; Dulces stay card keeps stay meta.
- [x] 11.9 Coupon use bound to listing provider; expired coupons hidden; redeem UI; real QR. Evidence: unit tests + editor redeem form + `qrcode` SVG.
- [x] 11.10 Tests added/adjusted; `npx vitest run` green. Evidence: `reports/2026-12-22-fix-unit-tests.md`; 42 passed.

## 12. Fixes from re-audit (2026-12-22)

- [x] 12.1 Require an authenticated admin session for `POST /portal-data/set-password`; ignore caller-supplied `profileId` for privilege; add negative HTTP tests. Evidence: unauthenticated POST → 401; takeover login → 401; `tests/reaudit-fixes.test.ts`; live `http://127.0.0.1:8080/`.
- [x] 12.2 Persist disable/enable to the credential sidecar so a disabled account cannot sign in from any browser. Evidence: admin Deshabilitar Clickar wrote sidecar `status: disabled`; `POST /portal-data/login` `clickar@local` → 403; Habilitar restored 200.
- [x] 12.3 Directory search matches live listing description after provider save. Evidence: `/alojamientos/` search `Cabanas Paty ficha reaudit` kept 30 cards in the DOM and showed only Cabañas Paty; `directorio.js` defers text search to the overlay.
- [x] 12.4 Admin console can redeem a used coupon code. Evidence: `/admin/` form `data-admin-redeem`; admin redeem + second-redeem rejection in `tests/reaudit-fixes.test.ts`.
- [x] 12.5 Stay directory amenity filters include the stay catalog, not Wifi only. Evidence: `/alojamientos/` `data-filter-amenities` lists 28 stay catalog amenities including Cocina completa, leña, estacionamiento.
- [x] 12.6 Keep 2.3 / 8.1 open until live Supabase and Cloudflare exist. Evidence: tasks 2.3 and 8.1 remain `[ ]`; no live Storage bucket or Cloudflare preview in this session.

