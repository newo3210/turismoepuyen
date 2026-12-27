## Context

The public site is a static `mirror/` plus local provider listings at `/prestadores/<slug>/`. There are 61 published listings (30 stay, 19 food, 8 service, 4 guide) and no Meta pixel, catalog, analytics, or privacy page. Conversion is inquiry, coupon, or WhatsApp. There is no online payment.

Stakeholders: Dirección de Turismo (pixel, catalog, campaigns, destination story), providers (complete listings and answer inquiries), visitors (assemble a visit).

Human docs already written for this plan:

- `INTEGRACION-META-WEB.md`
- `REUNION-PRESTADORES-VISITA-EPUYEN.md`

Production domain, pixel ID, and Instagram account remain Tourism inputs. Code must run without those values.

Activity pages that already exist: `/senderismo/`, `/laguna-las-mercedes/`, `/centro-cultural-antuquillen/`, `/stupa-de-samantabhadra/`, `/la-condorera/`. Pesca, Molino Harinero, and Piedra Pintada are cards on `/actividades/` without their own folder today.

## Goals / Non-Goals

**Goals:**

- Consent-gated measurement owned by Turismo
- Catalog feeds whose IDs match event `content_ids`
- Visita Epuyén hub, itineraries, and cross-offer blocks
- Stable activity URLs for catalog and measurement
- Clean Architecture split for measurement, feeds, and recommendations

**Non-Goals:**

- Paid ads launch or Business Manager setup inside this repo
- Per-provider pixels on municipal microsites
- Payments, packaged checkout, or tourist accounts
- Sending raw inquiry PII to Meta
- Choosing the final domain string
- Rewriting the provider-portal auth or coupon rules

## Decisions

### 1. One Tourism measurement layer

A single browser module loads on public pages after consent. Listing and directory scripts call that module; they do not embed Meta snippets.

Alternative considered: paste the Meta base code into every HTML file. Rejected because the mirror has many pages and consent would drift.

### 2. Browser pixel first, Conversions API later

v1 ships the pixel path and a server-event contract. Conversions API sending is implemented only when a production backend and secret token exist. Until then, WhatsApp `Contact` is recorded on click.

Alternative considered: block the whole change until Cloudflare/Supabase are live. Rejected because organic traffic can start building audiences on the static site.

### 3. Catalog IDs are existing slugs

Stay `hotel_id` / item ID = listing slug. Other listing feeds use the same slug. Destination IDs are the `dest-*` values in `INTEGRACION-META-WEB.md`.

Alternative considered: numeric Meta IDs. Rejected because slugs already uniquely identify public URLs.

### 4. Three feeds, with a product-catalog fallback

Generate stay, destination, and complementary-offer feeds. If Travel catalogs are unavailable, the same files can be uploaded as a standard product catalog by mapping ID/title/link/image columns. Do not change IDs during that fallback.

### 5. Cross-offer is destination-owned

A recommendation service ranks complementary published offers: pinned seasonal set if present, else same zone, else other published offers, max three per group. Providers do not edit neighbors off another listing.

Alternative considered: each provider picks partners. Rejected for v1 because the meeting goal is team selling, and empty partner lists would recreate isolated microsites.

### 6. Hub and itineraries are editorial pages

`/visita-epuyen/` is a public page with three blocks and at least two itineraries stored as first-party JSON. No booking engine.

### 7. Card-only activities get static pages

Add public pages for Pesca, Molino Harinero, and Piedra Pintada, and link the activity cards to those URLs. Existing activity pages stay canonical.

### 8. Conceptual layers and paths

| Conceptual layer | Paths in this change |
|---|---|
| Presentation | `mirror/**/*.html`, `mirror/assets/` measurement and consent UI, listing template in `portal/src/presentation/boot.ts`, hub and activity pages |
| Application / services | `portal/src/services/measurement-service.ts`, `catalog-feed-service.ts`, `cross-offer-service.ts` |
| Infrastructure / repositories | feed writer, `mirror/data/*.json`, destination JSON, public config file without secrets |
| Contracts | Zod schemas for consent state, measurement events, catalog items, destination records, recommendation results |

Public config example fields: `pixelId`, `canonicalOrigin`, `measurementEnabled`. Server CAPI token stays in environment, never in `mirror/`.

### 9. Event contract

Measurement events use a Zod schema before `fbq` is called. Required internal fields: `name`, `contentIds`, optional travel dates, optional UTM, source/target IDs for `CrossOfferClick`. The adapter maps those fields to Meta parameter names.

## Risks / Trade-offs

- Missing pixel ID or domain → Ship the site with measurement disabled; document the Tourism checklist.
- Weak listing copy and generic photos → Feed still generates; hub and meeting doc ask providers to complete fichas. Do not block measurement on perfect copy.
- Consent drop-off → Keep the notice short and the site usable after refusal.
- Cross-offers distracting from the host inquiry → Cap each group at three and keep the inquiry rail visible.
- Static hosting cannot send CAPI → Accept browser-only measurement until backend exists.
- Old activity cards without links → Add pages and index links as part of this change.

## Migration Plan

1. Land privacy, consent, and measurement disabled by default.
2. Generate feeds locally and review IDs against listing slugs.
3. Publish hub, itineraries, activity URLs, and cross-offer blocks.
4. Tourism sets pixel ID and canonical domain in hosting config.
5. Verify events in Meta Events Manager.
6. Enable CAPI after production backend exists.

Rollback: remove the pixel ID from config and hide hub links. Feeds are generated artifacts and can be unpublished from Commerce Manager without changing listing slugs.

## Open Questions

- Final production domain string.
- Whether Tourism already has a Meta Business Manager and pixel.
- Final privacy legal text.
- Seasonal pinned recommendations for the first itineraries.
