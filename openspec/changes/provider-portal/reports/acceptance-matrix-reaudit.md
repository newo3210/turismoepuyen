# Acceptance matrix re-audit — provider-portal

Independent execution on 2026-12-22 against `http://127.0.0.1:8080/`, live browser, HTTP, and service calls. Implementer Vitest results were not used as sole evidence. Previous matrix `reports/acceptance-matrix.md` was kept.

WHEN/THEN text is copied literally from `openspec/changes/provider-portal/specs/`.

## provider-auth

### Scenario: Admin creates a provider
- **WHEN** an authenticated admin creates a provider with email, display name, and rubro
- **THEN** the provider account exists and can sign in with the credentials handed over by Tourism
- **Result:** PASS
- **Notes:** Admin console listed `Prestador Reaudit / reaudit.adv@local / service / active / unpublished`. The creating browser stored that profile with `mustChangePassword=true`. Sidecar id mismatch for the new row is a Minor, not a failure of this scenario on the creating browser.

### Scenario: Visitor cannot self-register
- **WHEN** an unauthenticated visitor opens the portal login
- **THEN** the UI shows sign-in only and no registration form
- **Result:** PASS
- **Notes:** `/portal/` shows email, password, Ingresar, and “No hay registro público. Turismo entrega las cuentas.” No registration fields.

### Scenario: Provider cannot open admin screens
- **WHEN** a signed-in provider requests an admin route
- **THEN** the system denies access
- **Result:** PASS
- **Notes:** After Cabañas del Epuyen signed in and changed the temporary password, `/admin/` rendered “Esta pantalla es solo para Turismo.” Independent service: provider token `listProviders` threw `Admin access forbidden`. Separate Blocker: an unauthenticated caller can mint an admin `profileId` through `/portal-data/set-password`.

### Scenario: Cross-provider edit is rejected
- **WHEN** provider A submits an update for provider B's microsite
- **THEN** the system rejects the write
- **Result:** PASS
- **Notes:** Independent service: Amaike token saving Cabure’s `providerId` threw `Ownership forbidden`. Editor always loads the signed-in provider’s own listing.

### Scenario: First login forces password change
- **WHEN** a provider signs in with a temporary password
- **THEN** the system requires a new password before the editor is usable
- **Result:** PASS
- **Notes:** 3 Halcones first login with `CambioDemo2026!` landed on “Cambiá tu clave”. Cabañas del Epuyen after admin reset (`TempClave1!`) did the same.

### Scenario: Admin resets password
- **WHEN** an admin resets a provider password
- **THEN** the previous password stops working and the provider must use the new temporary password
- **Result:** PASS
- **Notes:** Live admin Reset clave on Cabañas del Epuyen. HTTP login with old `CambioDemo2026!` → 401. `TempClave1!` → 200 and the UI forced a password change.

### Scenario: Disabled provider is locked out
- **WHEN** admin disables a provider
- **THEN** that provider cannot sign in and visitors receive a not-found or unavailable response for the microsite
- **Result:** FAIL
- **Notes:** Same-browser login `clickar@local` showed `Account disabled`, and `/prestadores/clickar/` was unavailable. HTTP `POST /portal-data/login` with the same credentials still returned **200** `usr_service_clickar` because the sidecar row stayed `active`. Spec requires the disabled account not to sign in.

## provider-admin

### Scenario: Admin lists providers
- **WHEN** an authenticated admin opens the console
- **THEN** the system shows every provider with rubro, account status, and microsite publish status
- **Result:** PASS
- **Notes:** Consola de Turismo listed 62 rows (61 seed + created account) with rubro, `active|disabled`, and `published|unpublished`. Candi unpublished and Clickar disabled were visible.

### Scenario: Unpublished microsite is hidden
- **WHEN** admin unpublishes a live microsite
- **THEN** public visitors cannot view it and the provider still sees the saved content in the editor
- **Result:** PASS
- **Notes:** Candi public URL unavailable. Candi editor still showed `Candi ficha reaudit unpublished save`. Provider save did not republish. Directory click stayed on `/alojamientos/#candi`.

### Scenario: Admin exports leads
- **WHEN** admin requests an export
- **THEN** the file includes email, provider, source (coupon or stay request), and timestamp
- **Result:** PASS
- **Notes:** Live download `leads-turismo (2).csv` header `email,provider,source,timestamp` with stay-request and coupon rows. Guide inquiry used source `inquiry` (Minor).

### Scenario: Provider sees own leads only
- **WHEN** a provider opens their leads
- **THEN** they see emails captured on their microsite and do not see other providers' emails
- **Result:** PASS
- **Notes:** Amaike editor Consultas showed only Amaike `@example.com` leads, not the Rossi guide inquiry.

## provider-microsite

### Scenario: Stay and gastronomy share layout
- **WHEN** a visitor opens a stay listing and a gastronomy listing
- **THEN** both use the same layout regions: title, hero photos, host, amenities, offerings, sector photo tour, description, banners, map, coupons, and inquiry/contact rail
- **Result:** PASS
- **Notes:** Amaike/Paty/Dulces stay and 3 Halcones/Dulces food share title, host, amenities, offerings, photo tour, description, map, price, and inquiry rail. Banners/coupons render when data exists. Food listings omit stay dates.

### Scenario: Save publishes immediately
- **WHEN** a provider saves a valid listing
- **THEN** the public listing shows those changes without an admin approval step
- **Result:** PASS
- **Notes:** `/prestadores/cabanas-paty/` showed saved description `Cabanas Paty ficha reaudit`, price `Desde 52000`, Wifi + Cocina completa, and banner `Promo Paty reaudit` with no admin approval. Unpublished Candi save did not republish (admin safety valve).

### Scenario: Visitor browses hero photos
- **WHEN** a visitor opens a published listing with hero photos
- **THEN** they can view the primary photo and the secondary hero photos
- **Result:** PASS
- **Notes:** Paty listing CDP: two hero `<img>` sources (placeholder + uploaded JPEG) plus host avatar.

### Scenario: Social avatar URL
- **WHEN** a provider saves a social-network photo URL as host avatar
- **THEN** the public listing shows that image in the host block
- **Result:** PASS
- **Notes:** Paty host avatar `src` was `https://upload.wikimedia.org/wikipedia/commons/8/89/HD_transparent_picture.png`.

### Scenario: Visitor reads what the place offers
- **WHEN** a visitor opens a published listing with selected amenities and offerings
- **THEN** both lists are visible as distinct grouped sections
- **Result:** PASS
- **Notes:** Paty showed Comodidades (Wifi; Cocina completa) and Prestaciones (Desayuno incluido) as separate grouped sections. Amaike likewise showed Wifi and Desayuno incluido.

### Scenario: Visitor opens the kitchen sector
- **WHEN** a visitor opens a listing that has Cocina / Comedor photos
- **THEN** those photos appear under that sector
- **Result:** PASS
- **Notes:** Paty photo tour listed `Cocina / Comedor` with an uploaded image. Seed listings without kitchen photos still omit the sector.

### Scenario: Missing sector is omitted
- **WHEN** a listing has no Exteriores / Vistas photos
- **THEN** the public photo tour does not show that sector
- **Result:** PASS
- **Notes:** Paty tour listed Cocina / Comedor and Dormitorio 1 only. Amaike/3 Halcones empty tours showed “Todavía no hay fotos de ambientes.”

### Scenario: Price is visible and not payable online
- **WHEN** a visitor opens a listing with an approximate price
- **THEN** the price is shown and no checkout or payment form appears
- **Result:** PASS
- **Notes:** Paty rail `Desde 52000` and “Precio aproximado. No se cobra online.” Amaike `Desde Consultar tarifa`. No payment form.

### Scenario: Banner is visible on the listing
- **WHEN** a provider publishes a banner
- **THEN** visitors see that promotion on the listing
- **Result:** PASS
- **Notes:** Paty listing showed banner text `Promo Paty reaudit`.

### Scenario: Seventh sector photo is rejected
- **WHEN** a sector already has 6 photos and the provider tries to add another
- **THEN** the system rejects the upload and keeps the existing 6
- **Result:** PASS
- **Notes:** Independent service clone: seventh kitchen photo threw `Sector photo cap reached`. UI file-input path was not re-run with seven files.

### Scenario: Hero photos do not consume sector slots
- **WHEN** a provider replaces a hero photo
- **THEN** sector photo counts stay unchanged
- **Result:** PASS
- **Notes:** Stay/gastro editors expose separate hero, replace-hero, and space file inputs. Paty held 2 hero photos and 2 sector photos independently. Live replace click was not repeated in this re-audit.

### Scenario: Non-stay inquiry without calendar
- **WHEN** a visitor opens a gastronomy, service, or guide listing
- **THEN** they can send a contact inquiry and do not see a stay availability calendar
- **Result:** PASS
- **Notes:** 3 Halcones, Dulces food, Chofer Pablo, and Rossi guide had Nombre/Email/Consulta and no date fields.

## listing-search

### Scenario: Search by name
- **WHEN** a visitor types a published listing title in the directory search
- **THEN** the results include that listing and hide non-matching listings
- **Result:** PASS
- **Notes:** `/alojamientos/` search `Amaike` left only Amaike. `/gastronomia/` search `3 Halcones` left only 3 Halcones. `/guias/` search `Rossi` left only Rossi Paola Andrea. Post-save description search is a separate Major, not this named scenario.

### Scenario: Filter by property type
- **WHEN** a visitor filters stays by Cabaña
- **THEN** only published stays with property type Cabaña remain visible
- **Result:** PASS
- **Notes:** Tipo=Cabaña left 18 cards, all labeled `Cabaña`. Departamento is present in the Tipo dropdown.

### Scenario: Filter stays by amenity
- **WHEN** a visitor filters stays by an amenity that only some listings have
- **THEN** only matching published listings remain visible
- **Result:** PASS
- **Notes:** Wifi checkbox left Amaike and Cabañas Paty. Broader amenity filters are missing (Major vs the two-level requirement, not this Wifi scenario).

### Scenario: Filter stays by available dates
- **WHEN** a visitor selects a date range on the stays directory
- **THEN** listings with overlapping unavailable or confirmed nights are hidden
- **Result:** PASS
- **Notes:** Amaike had unavailable `2027-08-15`. Range 2027-08-15..2027-08-17 hid Amaike (29 cards remained).

### Scenario: Filter by guest capacity
- **WHEN** a visitor sets minimum guests to 4
- **THEN** stays with max guests below 4 are hidden
- **Result:** PASS
- **Notes:** Huéspedes=4 left all 30 stays, including Dulces Momentos and Miradas del Lago with stay meta. Huéspedes=5 left 0. Seed still uses `maxGuests=4` for every stay (Minor).

### Scenario: Food directory has no bedroom filter
- **WHEN** a visitor opens the gastronomy directory filters
- **THEN** bedroom and bed filters are not shown
- **Result:** PASS
- **Notes:** `/gastronomia/` portal filters were Zona + Wifi + Estacionamiento. No bedroom/bed controls.

### Scenario: Card opens listing
- **WHEN** a visitor clicks a published result card
- **THEN** they land on `/prestadores/<slug>/`
- **Result:** PASS
- **Notes:** Stay Dulces Momentos → `/prestadores/dulces-momentos/`. Gastronomy Dulces Momentos → `/prestadores/dulces-momentos-food/`. Chofer Pablo and guide Rossi also opened their listings.

## listing-taxonomy

### Scenario: Catalog is local
- **WHEN** the portal or a public listing loads filter or amenity options
- **THEN** the options come from the repository catalog, not from a live third-party fetch
- **Result:** PASS
- **Notes:** Editor options come from `portal/src/catalog/listing-taxonomy.ts`. Stay editor listed the local Spanish labels. No Airbnb fetch was observed.

### Scenario: Stay editor requires property type
- **WHEN** a stay provider saves a listing without a property type
- **THEN** the system rejects the save
- **Result:** PASS
- **Notes:** Independent service save `{ title, rubro: stay }` threw `Stay listings require a property type` and place type. UI always submits the Tipo select.

### Scenario: Capacity is visible on the listing
- **WHEN** a visitor opens a published stay listing
- **THEN** they see max guests, bedrooms, beds, and bathrooms
- **Result:** PASS
- **Notes:** Amaike and Paty showed `4 huéspedes · 1 dorm. · 1 matrimonial · 1 baños · Cabaña`. Dulces stay showed Apart hotel capacity.

### Scenario: Pet filter
- **WHEN** a visitor filters stays by Acepta mascotas
- **THEN** only published stays with that flag remain visible
- **Result:** PASS
- **Notes:** Pets checkbox left only Cabañas Paty after that listing was saved with `pets=true`.

### Scenario: Waterfront filter
- **WHEN** a visitor filters stays by Frente al lago/río
- **THEN** only published stays tagged with that highlight remain visible
- **Result:** PASS
- **Notes:** Destacado=Frente al lago/río left only Cabañas Paty.

### Scenario: Provider selects amenities with icons
- **WHEN** a stay provider opens the listing editor
- **THEN** amenities and offerings appear as selectable icon options grouped by catalog category
- **Result:** PASS
- **Notes:** Candi/Amaike stay editor CDP: 43 `.icon-chip` nodes, 43 with SVG. Groups include Esenciales, Cocina, Exterior, Accesibilidad, Seguridad, Prestaciones.

### Scenario: Selected items feed search
- **WHEN** a provider selects Wifi and the listing is published
- **THEN** the public listing shows Wifi and the stays directory can filter by Wifi
- **Result:** PASS
- **Notes:** Amaike and Paty listings showed Wifi. Wifi directory filter left those two stays.

### Scenario: Grouped display
- **WHEN** a visitor opens a stay listing with amenities from more than one group
- **THEN** the amenities appear under their group headings
- **Result:** PASS
- **Notes:** Paty listing showed headings `Esenciales / Conectividad` and `Cocina y comedor`.

### Scenario: Gastronomy editor hides bedroom counts
- **WHEN** a gastronomy provider opens the editor
- **THEN** bedroom, bed, and bathroom capacity fields are not shown
- **Result:** PASS
- **Notes:** 3 Halcones editor had no Huéspedes/Dormitorios/Baños/Camas/Tipo/Reglas. Photo-space label “Dormitorio” remains as an optional tour prompt, not a capacity field.

### Scenario: Search card uses primary hero photo
- **WHEN** a published listing has a primary hero photo
- **THEN** the directory card shows that photo
- **Result:** PASS
- **Notes:** Overlay still applies `heroPhoto` as card `backgroundImage`. Amaike/Paty cards rendered with photos on `/alojamientos/`.

### Scenario: Sixth hero photo is rejected
- **WHEN** a provider already has 5 hero photos and tries to add another hero photo
- **THEN** the system rejects the upload
- **Result:** PASS
- **Notes:** Independent service clone: sixth hero threw `Hero photo cap reached`. UI advertises “Fotos hero (máx. 5)”.

### Scenario: Empty space is hidden
- **WHEN** a published listing has no Baño photos
- **THEN** the public photo tour does not list a Baño group
- **Result:** PASS
- **Notes:** Paty tour did not list Baño. Empty tours omitted all spaces.

### Scenario: Uploaded space is catalogued
- **WHEN** a provider uploads photos requested for Cocina / Comedor
- **THEN** the public listing shows those photos under Cocina / Comedor
- **Result:** PASS
- **Notes:** Paty public tour showed `Cocina / Comedor` with the uploaded photo.

### Scenario: Bedroom tour shows bed note
- **WHEN** a visitor opens the photo tour for Dormitorio 1 that has a bed note
- **THEN** the sector shows the photos and the bed note
- **Result:** PASS
- **Notes:** Paty tour showed `Dormitorio 1` and `1 cama matrimonial`. Editor now has a Nota de camas field after a bedroom sector exists.

## stay-requests

### Scenario: Non-stay editor hides calendar
- **WHEN** a gastronomy provider opens the editor
- **THEN** no availability calendar controls are shown
- **Result:** PASS
- **Notes:** 3 Halcones editor had no Calendario / Marcar no disponible.

### Scenario: Non-stay visitor can still inquire
- **WHEN** a visitor opens a guide listing
- **THEN** they can send an inquiry with name, email, and message
- **Result:** PASS
- **Notes:** `/prestadores/guia-rossi-paola-andrea/` showed Nombre, Email, Consulta, Enviar consulta, and no stay dates. Prior guide inquiry `reaudit.guide@example.com` stored pending.

### Scenario: Visitor requests available dates
- **WHEN** a visitor submits a stay inquiry for available dates
- **THEN** the inquiry is stored as pending and the stay provider can see it
- **Result:** PASS
- **Notes:** Amaike inquiry 2027-11-01..03 stored pending. Amaike editor showed `Visitante Reaudit3 · reaudit.live3@example.com · pending`.

### Scenario: Provider confirms inquiry
- **WHEN** the stay provider confirms a pending inquiry
- **THEN** the inquiry status becomes confirmed and those dates are no longer offered as available
- **Result:** PASS
- **Notes:** Prior confirm of `reaudit.amaike@example.com` left Amaike rail nights `2027-03-10, 2027-03-11`. Editor still listed that inquiry as `confirmed`.

### Scenario: Provider declines inquiry
- **WHEN** the stay provider declines a pending inquiry
- **THEN** the inquiry status becomes declined and the dates remain available
- **Result:** PASS
- **Notes:** Amaike editor listed `reaudit.amaike2@example.com · declined`. Public unavailable nights did not add the declined April range.

### Scenario: Overlap rejected
- **WHEN** a visitor requests dates that include an unavailable night
- **THEN** the system rejects the inquiry and does not create a pending record
- **Result:** PASS
- **Notes:** Live Amaike inquiry covering `2027-03-10` showed `Stay dates overlap unavailable nights` and created 0 rows for `reaudit.overlap3@example.com`.

### Scenario: Rail shows price and inquiry
- **WHEN** a visitor opens a stay listing with a saved approximate price
- **THEN** the rail shows that price, available coupons, calendar, and inquiry action
- **Result:** PASS
- **Notes:** Amaike rail showed `Desde Consultar tarifa`, coupon clip buttons, date inputs, unavailable nights, and Enviar consulta. Calendar is date inputs rather than a month grid (Minor).

## provider-coupons

### Scenario: Visitor clips a coupon
- **WHEN** a visitor clicks a visible coupon beside the price
- **THEN** the coupon is marked as clipped in the inquiry rail and stock stays unchanged
- **Result:** PASS
- **Notes:** Fresh Amaike page: clip added `is-clipped`. Demo coupon stock stayed 5 until inquiry use.

### Scenario: Save coupon publishes it
- **WHEN** a provider saves a valid coupon with remaining stock and a future expiry
- **THEN** visitors can see and clip the coupon on the listing
- **Result:** PASS
- **Notes:** Amaike listing showed `Promo Amaike reaudit · recortar` and the demo coupon beside the price after those coupons existed with future expiry and remaining stock.

### Scenario: First inquiry with clipped coupon succeeds
- **WHEN** a visitor submits an inquiry with a valid unused email and a clipped coupon that has stock
- **THEN** the inquiry stores the coupon use, the visitor sees the unique code and QR, and stock decrements
- **Result:** PASS
- **Notes:** Fresh Amaike inquiry `reaudit.live3@example.com` issued `EPY-LNEYHHAN`, rendered QR SVG 25×25 / 326 rects / payload `EPYEN-COUPON:EPY-LNEYHHAN`, stock 5→4, claim stored.

### Scenario: Same email cannot use the same coupon twice
- **WHEN** the same email submits another inquiry using the same coupon
- **THEN** the system rejects the coupon use and does not decrement stock again
- **Result:** PASS
- **Notes:** Second Amaike inquiry with `reaudit.live3@example.com` showed `Coupon already used by this email`. Stock stayed 4; claim count stayed 1.

### Scenario: Empty stock blocks use
- **WHEN** stock is 0
- **THEN** the coupon cannot be clipped for use
- **Result:** PASS
- **Notes:** Amaike editor published `Cupon stock cero` with stock 0. Public listing listed only the two in-stock coupons; the zero-stock coupon was not clippable.

### Scenario: Inquiry without clipping a coupon
- **WHEN** a visitor submits an inquiry without a clipped coupon
- **THEN** the inquiry is stored and no coupon stock changes
- **Result:** PASS
- **Notes:** Fresh Amaike page, no clip: `reaudit.noclip3@example.com` stored pending with `couponClaimId=null`. Stock stayed 4. A sticky clip after confirmation remains a Minor.

### Scenario: Provider redeems code
- **WHEN** the provider marks a used unused-for-redeem code as redeemed
- **THEN** the code status becomes redeemed
- **Result:** PASS
- **Notes:** Amaike editor Canjear `EPY-LNEYHHAN` set status `canjeado`. Second redeem left `redeemedAt` unchanged. Admin redeem UI is still missing (Major vs the Redeem requirement, not this provider scenario).

### Scenario: Use works if outbound mail is unavailable
- **WHEN** a visitor successfully uses a clipped coupon on an inquiry
- **THEN** they still receive the code and QR on the confirmation screen
- **Result:** PASS
- **Notes:** Confirmation showed `Consulta enviada.` plus `Código: EPY-LNEYHHAN` and the QR SVG. No mailer is configured.

## public-directory-bridge

### Scenario: Directory card opens listing
- **WHEN** a visitor clicks a published provider on `/alojamientos/`, `/gastronomia/`, `/servicios/`, or `/guias/`
- **THEN** they land on that provider's listing
- **Result:** PASS
- **Notes:** Stay Dulces → `/prestadores/dulces-momentos/`. Food Dulces → `/prestadores/dulces-momentos-food/`. Chofer Pablo → `/prestadores/chofer-pablo/`. Rossi guide → `/prestadores/guia-rossi-paola-andrea/`.

### Scenario: Seeded stay appears in directory
- **WHEN** seed import completes
- **THEN** each current stay id exists as a provider record linked from the stays directory
- **Result:** PASS
- **Notes:** HTTP seed: 30 stay providers. `/alojamientos/` rendered 30 stay cards, including Amaike, Dulces Momentos, and Miradas del Lago.

### Scenario: Unpublished card does not expose hidden content
- **WHEN** a visitor clicks a directory card whose listing is unpublished
- **THEN** they are not sent to a public listing URL that exposes unpublished content
- **Result:** PASS
- **Notes:** Unpublished Candi click stayed on `/alojamientos/#candi`. Disabled Clickar click stayed on `/servicios/#clickar`. Direct listing URLs showed unavailable.

## portal-hosting

### Scenario: Production host is the new domain
- **WHEN** a visitor opens the production hostname
- **THEN** the site and microsites load over HTTPS on that hostname
- **Result:** BLOCKED
- **Notes:** No production domain. Review used `http://127.0.0.1:8080/` only. Domain remains TBD. Missing municipality hostname / Cloudflare account is the blocker for this scenario.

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
| provider-auth | 7 | 6 | 1 | 0 |
| provider-admin | 4 | 4 | 0 | 0 |
| provider-microsite | 12 | 12 | 0 | 0 |
| listing-search | 7 | 7 | 0 | 0 |
| listing-taxonomy | 14 | 14 | 0 | 0 |
| stay-requests | 7 | 7 | 0 | 0 |
| provider-coupons | 8 | 8 | 0 | 0 |
| public-directory-bridge | 3 | 3 | 0 | 0 |
| portal-hosting | 4 | 0 | 0 | 4 |
| **Total** | **66** | **61** | **1** | **4** |

FAIL scenarios: Disabled provider is locked out.

BLOCKED scenarios: four hosting scenarios.

Open SHALL gaps that are not named FAIL rows: unauthenticated `set-password` takeover; post-save description search; stay amenity filters beyond Wifi; admin redeem UI; Cloudflare/Supabase undeployed.

Independent verdict remains **FAIL**. Archive is not allowed.
