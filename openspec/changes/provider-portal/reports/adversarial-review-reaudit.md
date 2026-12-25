# Adversarial review re-audit — provider-portal

**Scope:** OpenSpec change `openspec/changes/provider-portal/`  
**Branch:** `feature/provider-portal`  
**Reviewer:** independent session (did not implement or fix this change)  
**Date:** 2026-12-22  
**Demo:** `http://127.0.0.1:8080/` (`python serve.py`)  
**Prior reports kept:** `reports/adversarial-review.md`, `reports/acceptance-matrix.md`  
**Sources:** `proposal.md`, `design.md`, `tasks.md`, all specs under `specs/`, `portal/src/**`, `serve.py`, `mirror/assets/directorio.js`, `directorio-portal.js`, `guias-portal.js`, public seed/index JSON, live browser + HTTP.

This re-audit tried to refute the claimed fixes. Implementer Vitest (42) was **not** treated as sole evidence. Previous FAIL reports were not overwritten.

## Spec and task alignment

The change still promises Cloudflare Pages + Supabase Auth/Postgres/Storage/RLS, admin-provisioned accounts, immediate public listings, two-level stay search, coupons with QR/redeem, and admin unpublish/disable as safety valves.

What runs is still a **browser demo**: stripped public seed, password sidecar `portal/private/credentials.json`, listing state in `localStorage` key `turismo-epuyen-portal-state-v2`, SHA-256 demo passwords, and a Supabase repository stub that throws. Tasks `2.3` and `8.1` remain open. `.openspec.yaml` still says `status: planned`.

Happy-path claims from Dirección / task 11.x were re-checked live, not trusted.

## Previous blockers — independent re-check

| Previous blocker | Re-audit result |
|---|---|
| Duplicate slugs Dulces/Miradas stay vs food | **Closed.** HTTP seed 61 providers, duplicate slugs `[]`. Index `dulces-momentos` stay → `/prestadores/dulces-momentos/`; food → `/prestadores/dulces-momentos-food/`. Browser: stay card opened stay layout with `checkIn`; gastronomy card opened food listing **without** calendar. Same for Miradas slugs `miradas-del-lago` / `miradas-del-lago-food`. |
| Admin unpublish undone by provider save | **Closed for the tested path.** Admin left Candi unpublished. Public `/prestadores/candi/` showed “Esta ficha no está disponible.” Candi editor still showed saved description `Candi ficha reaudit unpublished save` and the note that save does not republish. Directory Candi card `is-published=false`; click stayed on `/alojamientos/#candi`. Independent service: unpublish + save left `getPublicBySlug("amaike") === null`. `listing-service.ts` publishes only when `!adminUnpublished`. |
| Password hashes in public `seed.json` | **Closed for the public JSON.** HTTP `/portal-data/seed.json` 200, no `passwordHash`/`passwordSalt`, 0 hex-64 strings. Private credential URLs 404. `serve.py` still strips credential keys on JSON. |

Those three items are no longer archive blockers. They do **not** make the runtime production-ready.

## Findings

| Severity | Area | Finding | Evidence | Suggested fix |
|---|---|---|---|---|
| Blocker | Auth / privilege | `POST /portal-data/set-password` is unauthenticated. A caller can create a credential with any `profileId` and overwrite any provider password. | Independent POST created `adv-reaudit-takeover3@local` with `profileId: usr_admin` → 200. Login returned `profileId: usr_admin`. Browser sign-in opened **Consola de Turismo** with 62 provider rows. Independent overwrite of 3 Halcones password: old `CambioDemo2026!` → 401, new password → 200; restored afterward. `serve.py` `handle_set_password` 141–162. Client `localDemoSetPassword` never sends `profileId`, but the server accepts it from anyone. No unit test covers this endpoint. | code + tests |
| Major | Disable lockout | Admin disable is stored only in the disabling browser. The credential sidecar is not updated, so the disabled account can still authenticate on the local auth server. A fresh browser loads seed as active. | Live: Clickar `disabled` / `unpublished`; `/prestadores/clickar/` unavailable; same-browser login showed `Account disabled`. HTTP `POST /portal-data/login` `clickar@local` / `CambioDemo2026!` → **200** `usr_service_clickar`. Sidecar row still `"status": "active"`. `admin-service.ts` disable writes only repository state. Spec: disabled account SHALL NOT sign in. | code |
| Major | Directory search | Public search SHALL match listing description. After a provider save, the live unique description is not searchable because `directorio.js` re-renders from the boot-time index description and removes non-matching cards before the overlay can show them. | `/alojamientos/` search `Amaike` → 1 card. Seeded `Amaike en Epuy` → 1 card. Post-save `Cabanas Paty ficha reaudit` → **0** cards, while `/prestadores/cabanas-paty/` showed that description. `directorio.js` 23–29, 97–108; `directorio-portal.js` 162–165. Task 11.7 claims description search works. | code + tests |
| Major | Admin redeem | Spec: owning provider **and admin** SHALL mark a used code redeemed. Provider editor redeem works. Admin console has no redeem control. | Amaike redeemed `EPY-LNEYHHAN` → `canjeado`. Second redeem left `redeemedAt` unchanged. Admin snapshot: create/unpublish/republish/disable/reset/export only; CDP `redeem: false`. Task 7.4 claims redeem by owner or admin. | code |
| Major | Stay amenity filters | Two-level stay attribute filters SHALL include amenities. Live stay toolbar amenity control is Wifi only. | CDP filter labels: Tipo, Lugar, Huéspedes, Dorm., Camas, Baños, dates, Precio, Idioma, Destacado, four stay-rule flags, **Wifi**. No Cocina / heating / parking / other catalog amenities. Wifi filter left Amaike + Paty (PASS for that named scenario only). | code |
| Major | Production runtime | Specs, proposal, and design require Supabase Auth/RLS and Cloudflare Pages on a new HTTPS domain. Live path is `serve.py` + `localStorage`. Hosting scenarios cannot pass. Local demo is not an accepted substitute for “done.” | `supabase-repository.ts` stub throws. Task 2.3/8.1 open. No `*.pages.dev` URL. Domain TBD. `ARCHITECTURE_SDD.md` states live Supabase/Cloudflare not provisioned. | infra + tasks / spec if local runtime is accepted as interim |
| Minor | Export source labels | CSV header matches the scenario, but gastronomy/service/guide inquiries are labeled `inquiry`, while the spec text says source is coupon or stay request. | Live export `leads-turismo (2).csv`: stay request + coupon rows, and `reaudit.guide@example.com,Rossi Paola Andrea,inquiry,...`. `admin-service.ts` 136. | spec or code |
| Minor | Price filter | Max-price filter keeps listings whose price is non-numeric (`Consultar tarifa`). | Precio máx. 10000 hid Paty `52000` and left 29 cards including Amaike. `directorio-portal.js` 158–160. | code |
| Minor | Calendar UX | Stay “calendar” is two date inputs plus a comma-separated unavailable list, not a calendar control. Dates still work. | Amaike/Paty listing rail and stay editor. | code |
| Minor | Seed taxonomy | All 30 seed stays still use `maxGuests=4`. Guest filter 4 keeps 30; 5 hides all. Positive capacity differentiation depends on later edits. | `build-seed.ts` 160; live guests=4 → 30, guests=5 → 0. | seed |
| Minor | Demo secrets on UI | Login copy still prints `turismo@local / AdminDemo2026!` and provider `CambioDemo2026!`. | `/portal/` and `/admin/` login forms. | code / docs |
| Minor | Browser hash residue | Public seed is stripped, but admin-created accounts write SHA-256 hashes back into this browser’s `localStorage`. | CDP: `reaudit.adv@local` `hashLen: 64`. `browser-store.ts` persist writes the full snapshot. | code |
| Minor | New-provider sidecar id | Admin create writes sidecar credentials via `localDemoSetPassword(email, …)` without `profileId`. If the row is new, sidecar `id` becomes the email, not the local profile id. | Sidecar: `"id": "reaudit.adv@local"`. Local profile id `usr_yjwpkmby77lc`. Fresh-browser login uses sidecar `profileId` then `openSession`. | code |
| Minor | Redeem error UX | Second redeem of `EPY-LNEYHHAN` left the claim redeemed; the editor handler does not catch `Code already redeemed`. | `boot.ts` 585–588 has no try/catch. Live second submit did not change `redeemedAt`. | code |
| Minor | Sticky coupon clip | After a coupon confirmation paint, a later inquiry can still attach the clipped coupon unless the listing is reloaded. Fresh page without clip left stock unchanged. | Earlier contaminated `reaudit.nocoupon@example.com` claim `EPY-X2X2Y546`. Fresh `reaudit.noclip3@example.com` inquiry: `couponClaimId=null`, stock stayed 4. | code |
| Minor | Guides filters | Non-stay directories SHALL filter by category, zone, and reduced amenities. Guides have search + zone + Wifi; no category chips and no parking. | `/guias/` snapshot. | code |
| Minor | Docs / task drift | `.openspec.yaml` remains `planned`. Several task checkboxes claim behaviors the live UI does not fully deliver (description search after save, admin redeem). | `tasks.md` 11.7 / 7.4 vs browser. | tasks / docs |
| Suggestion | Multi-user demo | `localStorage` cannot support two browsers, a real provider and a visitor, or a durable disable/unpublish across devices. Acceptable only as an explicit local stub, not as the change runtime. | `browser-store.ts`. | docs / infra |
| Suggestion | Guide listing contact | Rossi guide listing had inquiry form and no map/WhatsApp on that seed row. | `/prestadores/guia-rossi-paola-andrea/`. | seed |

### Closed previous Majors (re-checked live)

These previous Majors were **not** rubber-stamped; they were re-executed:

- Stay listing beds/rules/languages/highlights: Amaike `4 huéspedes · 1 dorm. · 1 matrimonial · 1 baños · Cabaña`; Paty also showed `Acepta mascotas`, idiomas, `Frente al lago/río`.
- Editor contact/map/rules/icons: Candi/Amaike editors have email/phone/WhatsApp/lat/lng, stay-rule checkboxes, bed `min=0`, icon chips **43/43 SVG**. Gastro editor chips **13/13 SVG**.
- Two-level filters: Departamento, place, guests, bedrooms, beds, baths, dates, price, language, highlights, stay-rule flags are present. Named filter scenarios passed.
- Card price/guests/type: Amaike `Consultar tarifa` + `4 huéspedes · Cabaña`; Paty `52000`; Dulces/Miradas stay cards keep stay meta.
- Coupon bind/expiry/QR/provider redeem: foreign bind is in `coupon-service.ts`; expired/zero-stock coupons hidden (`Cupon stock cero` not listed); live QR `viewBox 0 0 25 25`, 326 rects, payload `EPYEN-COUPON:EPY-LNEYHHAN`; provider redeem works.

### Spec vs code mismatches still open

1. Spec `provider-auth` / disable: disabled account SHALL NOT sign in. Sidecar still authenticates Clickar.
2. Spec `listing-search`: search SHALL match description. Post-save description search returns 0 cards.
3. Spec `listing-search`: attribute filters SHALL include amenities. Stay UI exposes Wifi only.
4. Spec `provider-coupons`: admin SHALL redeem. Admin console has no redeem UI.
5. Spec `portal-hosting` / design runtime: Cloudflare + Supabase. Live path is localhost demo.
6. Local auth: password mutation endpoint has no admin session check.

## Verdict

**FAIL**

Counts: **Blocker 1** · **Major 5** · **Minor 11** · Suggestion 2.

Archiving is **not** advisable. The three previous blockers are closed on the live demo, but unauthenticated password takeover is a new security blocker, disable does not lock the credential sidecar, and production runtime still does not match the specs.

## Recommended next steps (before archive)

1. Authenticate and authorize `/portal-data/set-password`; never accept a caller-supplied `profileId`; add a negative HTTP test.
2. Persist disable/unpublish to the credential sidecar (or replace the demo auth with Supabase) so a disabled provider cannot sign in from any browser.
3. Make directory search use live listing descriptions after save, including cards already filtered by `directorio.js`.
4. Add admin redeem UI, or update the spec if admin redeem is deferred.
5. Expose stay amenity filters beyond Wifi, or narrow the spec.
6. Provision Cloudflare preview + Supabase, or explicitly accept a local stub in OpenSpec with the hosting scenarios remaining blocked.
7. Re-run the acceptance matrix and a new independent review. The writer of the next fix must not be that reviewer.
