## Context

Public directories render `mirror/data/*.json` and guide cards in payload order. Gastronomy and services files are alphabetical by name. `directorio.js` does not sort. `SearchService.searchDirectory` filters published listings and returns them unsorted. The local portal snapshot has inquiries with `createdAt`, but profiles have no `lastConnectedAt` and listings have no `contentUpdatedAt`. SQL already has `listings.updated_at`, which is not enough by itself: a sign-in must not look like a content update, and the local demo does not use Postgres.

There are no ratings. WhatsApp, phone, and email clicks are not stored yet; this change records them in the local demo snapshot.

## Goals / Non-Goals

**Goals:**
- Rank the four public directories by microsite activity
- Keep the ranking formula in an application service, not in HTML
- Work in the local demo, including a reorder after a provider saves in the same browser
- Avoid publishing private activity counters

**Non-Goals:**
- Visitor ratings or reviews
- Publishing raw click logs or visitor keys
- Taxonomy priority flags over photos
- Paid placement
- Changing publish, filter, or listing-template rules except where ranking needs timestamps

## Decisions

### 1. Score formula

Compute one score per provider at read time. Do not store the score as source of truth.

```text
score =
  50 * contentFreshness
+ 25 * loginFreshness
+ 15 * contactSignal
+ 10 * completeness
```

Freshness uses whole days between the timestamp and `now`:

- `contentFreshness` = 1 when age ≤ 7 days, 0 when age ≥ 30 days or timestamp is missing, otherwise `(30 - age) / 23`
- `loginFreshness` = 1 when age ≤ 3 days, 0 when age ≥ 21 days or timestamp is missing, otherwise `(21 - age) / 18`

`contactSignal` = `log1p(countedContacts) / log1p(maxCountedContactsInThisRubro)`. If the rubro maximum is 0, the signal is 0. Counted contacts are inquiries plus WhatsApp, phone, and email clicks from the last 90 days. The same inquiry email on the same UTC day counts once. The same visitor key, provider, and channel on the same UTC day counts once. Directions clicks are ignored.

`completeness` is the share of these four checks that pass: a hero photo, a description of at least 40 characters, a non-empty approximate price, and at least one of phone, WhatsApp, or email.

Sort key: score descending, then title ascending, then slug ascending.

Weights are fixed in code for this change so the competition stays explainable. They are not admin-editable yet.

### 2. What stamps activity

- `AuthService.signIn` and `openSession` set `lastConnectedAt` only for role `provider`.
- Owning-provider mutations that change stored microsite content set `contentUpdatedAt` on the listing: listing save with a real diff, photo add/replace/promo text, sector add/note, avatar, coupon upsert, stay availability replace, and a stay confirm that blocks nights which were still free.
- Admin publish, unpublish, disable, and admin sign-in do not stamp provider activity.
- A save whose compared public fields are unchanged does not stamp `contentUpdatedAt`.

### 3. Conceptual layers and concrete paths

| Conceptual layer | Paths in this change |
|---|---|
| Presentation | `mirror/assets/directorio.js`, `mirror/assets/directorio-portal.js`, `mirror/assets/guias-portal.js`, `portal/src/presentation/boot.ts` — reorder and show the note only |
| Application / services | `portal/src/services/ranking-service.ts`, plus timestamp writes in auth, listing, coupon, and stay services; `search-service.ts` returns ranked rows |
| Infrastructure / repositories | `portal/src/repositories/*`, seed writers, `portal/supabase/migrations/003_activity_rank.sql` |
| Contracts | `portal/src/contracts/types.ts`, `portal/src/contracts/ranking.ts` |

The public index MAY include `rankScore` so static pages can sort without receiving login times or inquiry counts. The local demo MUST recompute `rankScore` from the in-browser portal state after overlay, using the same ranking module built into a public script. Directory pages must not reimplement the weights. Guide cards MUST match the guide row by guide slug or legacy id, and only then by title among `rubro === "guide"`. A same-titled service row MUST NOT supply the guide score. Directory contact clicks MUST resolve from the card or from the detail sheet opened for that card.

### 4. Contracts

- `Profile.lastConnectedAt: string | null`
- `Listing.contentUpdatedAt: string | null`
- `ContactClick`: provider id, channel (`whatsapp` | `phone` | `email`), visitor key, created at
- `rankingInputSchema` for the pure scorer inputs used in tests
- Public index item adds `rankScore: number` and does not add `lastConnectedAt`, `contentUpdatedAt`, contact counts, or visitor keys

### 5. Surfaces

Apply the order on `/alojamientos/`, `/gastronomia/`, `/servicios/`, and `/guias/`, and on `SearchService.searchDirectory`. Existing cards, filters, and unpublished contact-only behavior stay.

### 6. Local demo versus static hosting

Seeded providers start with null activity timestamps, so the first order is completeness, then title. After a provider saves in the local demo, the directory overlay recomputes rank from `localStorage`. A static production deploy without a live backend keeps the last built index order until the next index build.

## Risks / Trade-offs

- Inquiry and click counts can be inflated. Same-day dedupe reduces repeats; it does not stop many different visitors.
- The local demo stores clicks in the browser snapshot. A static deploy without that snapshot keeps the last built `rankScore` until the next index build.
- Providers who never received a portal account stay at the bottom of the activity signals and compete only on completeness and title.
- Completeness can move a fuller stale listing above an empty one when nobody has activity yet. The weight stays small so a real update still wins.
- Taxonomy flags remain a later change, so photo cards do not gain priority badges here.
