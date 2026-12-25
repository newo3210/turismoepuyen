# Acceptance matrix — provider-portal

Independent execution on 2026-12-22 against `http://127.0.0.1:8080/`, live browser, HTTP, and service calls on a **clone** of `portal/public/data/seed.json`. Implementer Vitest results were not used as sole evidence.

WHEN/THEN text is copied literally from `openspec/changes/provider-portal/specs/`.

## provider-auth

### Scenario: Admin creates a provider
- **WHEN** an authenticated admin creates a provider with email, display name, and rubro
- **THEN** the provider account exists and can sign in with the credentials handed over by Tourism
- **Result:** PASS
- **Notes:** Admin console listed `Prestador Adv / nuevo.adv@local / service / active / unpublished` created earlier in this browser. Independent service create of `nuevo.adv.svc@local` signed in with the temporary password and `mustChangePassword=true`.

### Scenario: Visitor cannot self-register
- **WHEN** an unauthenticated visitor opens the portal login
- **THEN** the UI shows sign-in only and no registration form
- **Result:** PASS
- **Notes:** `/portal/` shows email, password, Ingresar, and “No hay registro público. Turismo entrega las cuentas.” No registration fields.

### Scenario: Provider cannot open admin screens
- **WHEN** a signed-in provider requests an admin route
- **THEN** the system denies access
- **Result:** PASS
- **Notes:** Signed in as Cabañas Paty, `/admin/` rendered “Esta pantalla es solo para Turismo.” Service `listProviders` with a provider token threw `Admin access forbidden`.

### Scenario: Cross-provider edit is rejected
- **WHEN** provider A submits an update for provider B's microsite
- **THEN** the system rejects the write
- **Result:** PASS
- **Notes:** Service: Amaike token saving Cabure’s `providerId` threw `Ownership forbidden`. UI always loads the signed-in provider’s own listing.

### Scenario: First login forces password change
- **WHEN** a provider signs in with a temporary password
- **THEN** the system requires a new password before the editor is usable
- **Result:** PASS
- **Notes:** Paty after admin reset (`TempClave1!`) and Alfajores first login (`CambioDemo2026!`) both landed on “Cambiá tu clave” before the editor.

### Scenario: Admin resets password
- **WHEN** an admin resets a provider password
- **THEN** the previous password stops working and the provider must use the new temporary password
- **Result:** PASS
- **Notes:** Paty seed password `CambioDemo2026!` returned Invalid credentials after reset. `TempClave1!` worked and forced a password change. Service reset of Candi matched.

### Scenario: Disabled provider is locked out
- **WHEN** admin disables a provider
- **THEN** that provider cannot sign in and visitors receive a not-found or unavailable response for the microsite
- **Result:** PASS
- **Notes:** Admin Deshabilitar on Clickar. Login `clickar@local` → “Account disabled”. `/prestadores/clickar/` → “Esta ficha no está disponible.”

## provider-admin

### Scenario: Admin lists providers
- **WHEN** an authenticated admin opens the console
- **THEN** the system shows every provider with rubro, account status, and microsite publish status
- **Result:** PASS
- **Notes:** Consola de Turismo listed 62 rows (61 seed + created account) with rubro, `active|disabled`, and `published|unpublished`.

### Scenario: Unpublished microsite is hidden
- **WHEN** admin unpublishes a live microsite
- **THEN** public visitors cannot view it and the provider still sees the saved content in the editor
- **Result:** PASS
- **Notes:** Immediately after unpublish, visitors cannot view the listing and the editor still shows saved title/description. Separate Blocker: a later provider save republishes the microsite (`listing-service.ts` 63–65; Chofer Pablo live).

### Scenario: Admin exports leads
- **WHEN** admin requests an export
- **THEN** the file includes email, provider, source (coupon or stay request), and timestamp
- **Result:** PASS
- **Notes:** Service export header `email,provider,source,timestamp` with stay-request and coupon rows. Prior browser download `leads-turismo.csv` existed from the same demo. Gastronomy inquiries use source `inquiry` (Minor).

### Scenario: Provider sees own leads only
- **WHEN** a provider opens their leads
- **THEN** they see emails captured on their microsite and do not see other providers' emails
- **Result:** PASS
- **Notes:** Cabure editor Consultas showed `cabure.visit@example.com` and `decline.visit@example.com` only, not Amaike/gastro leads. Service: Amaike actor did not see Cabure lead emails.

## provider-microsite

### Scenario: Stay and gastronomy share layout
- **WHEN** a visitor opens a stay listing and a gastronomy listing
- **THEN** both use the same layout regions: title, hero photos, host, amenities, offerings, sector photo tour, description, banners, map, coupons, and inquiry/contact rail
- **Result:** PASS
- **Notes:** Amaike/Cabure and 3 Halcones share title, hero, host, amenities, offerings, photo tour, description, map, and inquiry rail. Banners/coupons render only when data exists. Gastronomy Dulces incorrectly received the stay layout because of the slug collision (covered under directory scenarios).

### Scenario: Save publishes immediately
- **WHEN** a provider saves a valid listing
- **THEN** the public listing shows those changes without an admin approval step
- **Result:** PASS
- **Notes:** Cabure public page showed saved description `Cabure ficha adversarial.`, price `Desde 45000`, and later Wifi + Cocina completa with no admin action.

### Scenario: Visitor browses hero photos
- **WHEN** a visitor opens a published listing with hero photos
- **THEN** they can view the primary photo and the secondary hero photos
- **Result:** FAIL
- **Notes:** Amaike, Cabure, and 3 Halcones each exposed **1** hero image. No secondary hero photos on the live listings opened in this review.

### Scenario: Social avatar URL
- **WHEN** a provider saves a social-network photo URL as host avatar
- **THEN** the public listing shows that image in the host block
- **Result:** PASS
- **Notes:** Cabure host avatar `src` was `https://upload.wikimedia.org/wikipedia/commons/8/89/HD_transparent_picture.png`.

### Scenario: Visitor reads what the place offers
- **WHEN** a visitor opens a published listing with selected amenities and offerings
- **THEN** both lists are visible as distinct grouped sections
- **Result:** FAIL
- **Notes:** Cabure showed grouped amenities (Wifi; Cocina completa) but Prestaciones remained “Sin datos cargados.” No listing opened in this review had selected offerings.

### Scenario: Visitor opens the kitchen sector
- **WHEN** a visitor opens a listing that has Cocina / Comedor photos
- **THEN** those photos appear under that sector
- **Result:** BLOCKED
- **Notes:** No live listing had Cocina photos; file upload was not completed in the browser. Service `publicPhotoTour("amaike")` after injected kitchen photos returned that sector — not accepted as sole UI evidence.

### Scenario: Missing sector is omitted
- **WHEN** a listing has no Exteriores / Vistas photos
- **THEN** the public photo tour does not show that sector
- **Result:** PASS
- **Notes:** Amaike/Cabure/3 Halcones tours did not list Exteriores / Vistas. Empty tours showed “Todavía no hay fotos de ambientes.”

### Scenario: Price is visible and not payable online
- **WHEN** a visitor opens a listing with an approximate price
- **THEN** the price is shown and no checkout or payment form appears
- **Result:** PASS
- **Notes:** Cabure rail: `Desde 45000` and “Precio aproximado. No se cobra online.” No payment form.

### Scenario: Banner is visible on the listing
- **WHEN** a provider publishes a banner
- **THEN** visitors see that promotion on the listing
- **Result:** BLOCKED
- **Notes:** No banner was published in the live listings. Editor banner input exists; promo text is hard-coded `"Promo"` in `boot.ts`.

### Scenario: Seventh sector photo is rejected
- **WHEN** a sector already has 6 photos and the provider tries to add another
- **THEN** the system rejects the upload and keeps the existing 6
- **Result:** PASS
- **Notes:** Service clone: seventh kitchen photo threw `Sector photo cap reached`; tour kept 6 photos. UI file-input path not re-run.

### Scenario: Hero photos do not consume sector slots
- **WHEN** a provider replaces a hero photo
- **THEN** sector photo counts stay unchanged
- **Result:** PASS
- **Notes:** Service clone reached 5 hero photos and 7 sector photos independently. UI has separate hero vs space inputs. There is no explicit “replace hero” control (Minor).

### Scenario: Non-stay inquiry without calendar
- **WHEN** a visitor opens a gastronomy, service, or guide listing
- **THEN** they can send a contact inquiry and do not see a stay availability calendar
- **Result:** PASS
- **Notes:** 3 Halcones and Rossi Paola Andrea had Nombre/Email/Consulta and no date fields. Chofer Pablo service listing likewise had no calendar.

## listing-search

### Scenario: Search by name
- **WHEN** a visitor types a published listing title in the directory search
- **THEN** the results include that listing and hide non-matching listings
- **Result:** PASS
- **Notes:** `/alojamientos/` search `Amaike` left only Amaike. `/guias/` search `Rossi` left only Rossi Paola Andrea. Description search is a separate Major gap, not this scenario.

### Scenario: Filter by property type
- **WHEN** a visitor filters stays by Cabaña
- **THEN** only published stays with property type Cabaña remain visible
- **Result:** PASS
- **Notes:** Tipo=Cabaña left 18 cards, all cabin titles from the index (`cabin: 18`). Departamento is missing from the Tipo dropdown (Major vs the two-level requirement, not this Cabaña scenario).

### Scenario: Filter stays by amenity
- **WHEN** a visitor filters stays by an amenity that only some listings have
- **THEN** only matching published listings remain visible
- **Result:** PASS
- **Notes:** Wifi checkbox left only Amaike.

### Scenario: Filter stays by available dates
- **WHEN** a visitor selects a date range on the stays directory
- **THEN** listings with overlapping unavailable or confirmed nights are hidden
- **Result:** PASS
- **Notes:** Cabure had unavailable `2027-08-15`. Range 2027-08-15..2027-08-17 hid Cabure (29 cards remained).

### Scenario: Filter by guest capacity
- **WHEN** a visitor sets minimum guests to 4
- **THEN** stays with max guests below 4 are hidden
- **Result:** FAIL
- **Notes:** All 30 seed stays have `maxGuests=4`, so 30 cards should remain. Live filter left **28**. Dulces Momentos and Miradas del Lago lose stay `maxGuests` because `directorio-portal.js` keys `byId` only by `legacyId` and the food row overwrites the stay row.

### Scenario: Food directory has no bedroom filter
- **WHEN** a visitor opens the gastronomy directory filters
- **THEN** bedroom and bed filters are not shown
- **Result:** PASS
- **Notes:** `/gastronomia/` portal filters were Zona + Wifi only. Category chips are the legacy directory chips. No bedroom/bed controls.

### Scenario: Card opens listing
- **WHEN** a visitor clicks a published result card
- **THEN** they land on `/prestadores/<slug>/`
- **Result:** FAIL
- **Notes:** Amaike stay card and 3 Halcones gastronomy card landed on the matching listing. Gastronomy Dulces Momentos landed on `/prestadores/dulces-momentos/`, which rendered the **stay** listing (capacity + check-in dates).

## listing-taxonomy

### Scenario: Catalog is local
- **WHEN** the portal or a public listing loads filter or amenity options
- **THEN** the options come from the repository catalog, not from a live third-party fetch
- **Result:** PASS
- **Notes:** Editor options come from `portal/src/catalog/listing-taxonomy.ts`. Repo grep found no Airbnb fetch. Stay editor listed the local Spanish labels.

### Scenario: Stay editor requires property type
- **WHEN** a stay provider saves a listing without a property type
- **THEN** the system rejects the save
- **Result:** PASS
- **Notes:** Service save `{ title, rubro: stay }` threw Zod errors `Stay listings require a property type` and place type. UI always submits the Tipo select, so the empty case is service-level.

### Scenario: Capacity is visible on the listing
- **WHEN** a visitor opens a published stay listing
- **THEN** they see max guests, bedrooms, beds, and bathrooms
- **Result:** FAIL
- **Notes:** Amaike/Cabure showed `4 huéspedes · 1 dorm. · 1 baños · Cabaña`. Beds were absent even after Cabure saved a matrimonial bed.

### Scenario: Pet filter
- **WHEN** a visitor filters stays by Acepta mascotas
- **THEN** only published stays with that flag remain visible
- **Result:** PASS
- **Notes:** Checkbox hid all 30 stays. Seed has `pets=false` for every stay, so the remaining set is empty and matches the flag. Positive match was not demonstrable on seed data.

### Scenario: Waterfront filter
- **WHEN** a visitor filters stays by Frente al lago/río
- **THEN** only published stays tagged with that highlight remain visible
- **Result:** FAIL
- **Notes:** `/alojamientos/` has no Frente al lago/río control. CDP confirmed the stays toolbar lacks highlight filters. `SearchService` supports `highlight`, but public pages do not call it.

### Scenario: Provider selects amenities with icons
- **WHEN** a stay provider opens the listing editor
- **THEN** amenities and offerings appear as selectable icon options grouped by catalog category
- **Result:** FAIL
- **Notes:** Amenities/offerings are grouped checkboxes. CDP: 43 `.icon-chip` nodes, 0 with `svg`/`img`/`i`.

### Scenario: Selected items feed search
- **WHEN** a provider selects Wifi and the listing is published
- **THEN** the public listing shows Wifi and the stays directory can filter by Wifi
- **Result:** PASS
- **Notes:** Amaike listing showed Wifi; stays Wifi filter left only Amaike. Cabure later showed Wifi on the listing after save.

### Scenario: Grouped display
- **WHEN** a visitor opens a stay listing with amenities from more than one group
- **THEN** the amenities appear under their group headings
- **Result:** PASS
- **Notes:** After Cabure saved Wifi + Cocina completa, the listing showed headings `Esenciales / Conectividad` and `Cocina y comedor`.

### Scenario: Gastronomy editor hides bedroom counts
- **WHEN** a gastronomy provider opens the editor
- **THEN** bedroom, bed, and bathroom capacity fields are not shown
- **Result:** PASS
- **Notes:** Alfajores Epuyen editor had no Huéspedes/Dormitorios/Baños/Camas/Tipo/Reglas. Reduced amenities: Wifi, parking, accessibility, languages, offerings.

### Scenario: Search card uses primary hero photo
- **WHEN** a published listing has a primary hero photo
- **THEN** the directory card shows that photo
- **Result:** PASS
- **Notes:** Amaike card photo `backgroundImage` was `url("http://127.0.0.1:8080/wp-content/uploads/2024/04/alojamientos.jpeg")`.

### Scenario: Sixth hero photo is rejected
- **WHEN** a provider already has 5 hero photos and tries to add another hero photo
- **THEN** the system rejects the upload
- **Result:** PASS
- **Notes:** Service clone: sixth hero threw `Hero photo cap reached`. UI advertises “Fotos hero (máx. 5)”; sixth file was not uploaded in the browser.

### Scenario: Empty space is hidden
- **WHEN** a published listing has no Baño photos
- **THEN** the public photo tour does not list a Baño group
- **Result:** PASS
- **Notes:** Live listings with empty tours did not list Baño. Service tour after kitchen/bedroom uploads still omitted Baño.

### Scenario: Uploaded space is catalogued
- **WHEN** a provider uploads photos requested for Cocina / Comedor
- **THEN** the public listing shows those photos under Cocina / Comedor
- **Result:** BLOCKED
- **Notes:** Browser file upload was not completed. Service tour returned `Cocina / Comedor` after injected photos — insufficient as sole UI evidence.

### Scenario: Bedroom tour shows bed note
- **WHEN** a visitor opens the photo tour for Dormitorio 1 that has a bed note
- **THEN** the sector shows the photos and the bed note
- **Result:** FAIL
- **Notes:** Stay editor has no bed-note field (`hasBedNote=false`). No live listing showed Dormitorio 1 with a bed note. Service can persist `bedNote` if supplied, but the product UI cannot set it.

## stay-requests

### Scenario: Non-stay editor hides calendar
- **WHEN** a gastronomy provider opens the editor
- **THEN** no availability calendar controls are shown
- **Result:** PASS
- **Notes:** Alfajores editor had no Calendario / Marcar no disponible. Service `setUnavailable` for 3 Halcones threw `Calendar is stay-only`.

### Scenario: Non-stay visitor can still inquire
- **WHEN** a visitor opens a guide listing
- **THEN** they can send an inquiry with name, email, and message
- **Result:** PASS
- **Notes:** `/prestadores/guia-rossi-paola-andrea/` showed Nombre, Email, Consulta, Enviar consulta, and no stay dates. Prior 3 Halcones inquiry stored as pending.

### Scenario: Visitor requests available dates
- **WHEN** a visitor submits a stay inquiry for available dates
- **THEN** the inquiry is stored as pending and the stay provider can see it
- **Result:** PASS
- **Notes:** Cabure inquiry 2027-09-01..03 stored pending. Cabure editor showed `Visitante Cabure · cabure.visit@example.com · pending`.

### Scenario: Provider confirms inquiry
- **WHEN** the stay provider confirms a pending inquiry
- **THEN** the inquiry status becomes confirmed and those dates are no longer offered as available
- **Result:** PASS
- **Notes:** Confirmar set status `confirmed`. Public Cabure rail listed unavailable nights `2027-09-01, 2027-09-02`.

### Scenario: Provider declines inquiry
- **WHEN** the stay provider declines a pending inquiry
- **THEN** the inquiry status becomes declined and the dates remain available
- **Result:** PASS
- **Notes:** Rechazar set `decline.visit@example.com` to `declined`. Unavailable dates stayed `2027-08-15, 2027-09-01, 2027-09-02` and did not add 2027-10-01/02.

### Scenario: Overlap rejected
- **WHEN** a visitor requests dates that include an unavailable night
- **THEN** the system rejects the inquiry and does not create a pending record
- **Result:** PASS
- **Notes:** Service: Amaike inquiry covering blocked `2027-11-11` threw `Stay dates overlap unavailable nights` and created 0 pending rows for that email. Prior browser overlap on Cabure `2027-08-15` was also rejected.

### Scenario: Rail shows price and inquiry
- **WHEN** a visitor opens a stay listing with a saved approximate price
- **THEN** the rail shows that price, available coupons, calendar, and inquiry action
- **Result:** PASS
- **Notes:** Cabure rail showed `Desde 45000`, `Promo Cabure · recortar`, date inputs, unavailable nights, and Enviar consulta. Calendar is date inputs rather than a month grid (Minor).

## provider-coupons

### Scenario: Visitor clips a coupon
- **WHEN** a visitor clicks a visible coupon beside the price
- **THEN** the coupon is marked as clipped in the inquiry rail and stock stays unchanged
- **Result:** PASS
- **Notes:** Cabure clip added `is-clipped`. Promo Cabure stock stayed 5 until inquiry use.

### Scenario: Save coupon publishes it
- **WHEN** a provider saves a valid coupon with remaining stock and a future expiry
- **THEN** visitors can see and clip the coupon on the listing
- **Result:** PASS
- **Notes:** Cabure listing showed `Promo Cabure · recortar` beside `Desde 45000` after the provider coupon existed in local state.

### Scenario: First inquiry with clipped coupon succeeds
- **WHEN** a visitor submits an inquiry with a valid unused email and a clipped coupon that has stock
- **THEN** the inquiry stores the coupon use, the visitor sees the unique code and QR, and stock decrements
- **Result:** PASS
- **Notes:** Cabure inquiry issued `EPY-J23JKM8D`, rendered `.listing__qr svg`, stored claim, stock 5→4. QR is not a real scannable code (Major). Amaike earlier issued `EPY-Y36MH53Y`.

### Scenario: Same email cannot use the same coupon twice
- **WHEN** the same email submits another inquiry using the same coupon
- **THEN** the system rejects the coupon use and does not decrement stock again
- **Result:** PASS
- **Notes:** Second Cabure inquiry with `cabure.visit@example.com` showed `Coupon already used by this email`. Stock stayed 4; claim count stayed 1.

### Scenario: Empty stock blocks use
- **WHEN** stock is 0
- **THEN** the coupon cannot be clipped for use
- **Result:** PASS
- **Notes:** Service clone: stock 0 hid the coupon from `getPublicBySlug` (`stock0Listed=0`) and `useOnInquiry` threw `Coupon stock empty`. Live stock was not driven to 0 in the browser.

### Scenario: Inquiry without clipping a coupon
- **WHEN** a visitor submits an inquiry without a clipped coupon
- **THEN** the inquiry is stored and no coupon stock changes
- **Result:** PASS
- **Notes:** Cabure decline inquiry had `couponClaimId=null`. Service inquiry without coupon left Amaike stock unchanged.

### Scenario: Provider redeems code
- **WHEN** the provider marks a used unused-for-redeem code as redeemed
- **THEN** the code status becomes redeemed
- **Result:** FAIL
- **Notes:** No redeem control in the provider editor or admin console (`hasRedeem=false`). Service `redeem` can mark a code redeemed and reject a second redeem — UI scenario not met.

### Scenario: Use works if outbound mail is unavailable
- **WHEN** a visitor successfully uses a clipped coupon on an inquiry
- **THEN** they still receive the code and QR on the confirmation screen
- **Result:** PASS
- **Notes:** Confirmation showed `Consulta enviada.` plus code and SVG. No mailer is configured. SVG is not a real QR (Major), but the on-screen confirmation path exists.

## public-directory-bridge

### Scenario: Directory card opens listing
- **WHEN** a visitor clicks a published provider on `/alojamientos/`, `/gastronomia/`, `/servicios/`, or `/guias/`
- **THEN** they land on that provider's listing
- **Result:** FAIL
- **Notes:** Stay Amaike, food 3 Halcones, service Chofer Pablo, and guide Rossi opened listings. Gastronomy Dulces Momentos opened the stay listing for the shared slug.

### Scenario: Seeded stay appears in directory
- **WHEN** seed import completes
- **THEN** each current stay id exists as a provider record linked from the stays directory
- **Result:** PASS
- **Notes:** HTTP seed: 30 stay providers. `/alojamientos/` rendered 30 stay cards, including Amaike and the other current stay titles.

### Scenario: Unpublished card does not expose hidden content
- **WHEN** a visitor clicks a directory card whose listing is unpublished
- **THEN** they are not sent to a public listing URL that exposes unpublished content
- **Result:** PASS
- **Notes:** Disabled Clickar card stayed on `/servicios/#clickar`, `is-published=false`, no listing navigation. Direct `/prestadores/clickar/` showed unavailable. Guessing `/prestadores/prestador-adv/` also showed unavailable.

## portal-hosting

### Scenario: Production host is the new domain
- **WHEN** a visitor opens the production hostname
- **THEN** the site and microsites load over HTTPS on that hostname
- **Result:** BLOCKED
- **Notes:** No production domain. Review used `http://127.0.0.1:8080/` only. Domain remains TBD.

### Scenario: Preview deploy
- **WHEN** a preview build is published
- **THEN** reviewers can open the site on the Cloudflare preview URL with HTTPS
- **Result:** BLOCKED
- **Notes:** Task 8.1 open. No Cloudflare preview URL. `_redirects` and `CLOUDFLARE.md` are local notes only.

### Scenario: Portal path on production
- **WHEN** a provider opens `/portal/` on the production domain
- **THEN** they reach the sign-in screen
- **Result:** BLOCKED
- **Notes:** `/portal/` sign-in works on localhost. Production origin does not exist.

### Scenario: Launch without paid SaaS
- **WHEN** the municipality has not approved a USD subscription
- **THEN** the portal can still be deployed on the free/low-cost configuration documented in design.md
- **Result:** BLOCKED
- **Notes:** Design runtime is Cloudflare Pages free tier + Supabase free tier. Neither is provisioned. Local demo is not that configuration.

## Summary

| Spec | Scenarios | PASS | FAIL | BLOCKED |
|---|---:|---:|---:|---:|
| provider-auth | 7 | 7 | 0 | 0 |
| provider-admin | 4 | 4 | 0 | 0 |
| provider-microsite | 12 | 8 | 2 | 2 |
| listing-search | 7 | 5 | 2 | 0 |
| listing-taxonomy | 14 | 9 | 4 | 1 |
| stay-requests | 7 | 7 | 0 | 0 |
| provider-coupons | 8 | 7 | 1 | 0 |
| public-directory-bridge | 3 | 2 | 1 | 0 |
| portal-hosting | 4 | 0 | 0 | 4 |
| **Total** | **66** | **49** | **10** | **7** |

FAIL scenarios: hero secondary photos; amenities+offerings lists; guest-capacity filter; card opens listing (`listing-search`); capacity/beds visible; waterfront filter; icon picker; bedroom bed note; provider redeem; directory card opens listing (`public-directory-bridge`).

BLOCKED scenarios: kitchen sector UI; banner publish UI; uploaded Cocina space UI; four hosting scenarios.

Independent verdict remains **FAIL**. Archive is not allowed.
