# Architecture SDD

> **Language:** English (technical contract).  
> **Location:** repository root `ARCHITECTURE_SDD.md`.

**Last updated:** 2026-12-25  
**Related OpenSpec change:** `openspec/changes/provider-portal/` (implemented locally; live Supabase/Cloudflare not provisioned in this session)

---

## 1. System overview

Turismo Epuyén now has two cooperating surfaces:

1. The static public mirror under `mirror/` (home, activities, directories).
2. A provider portal and public listings under `portal/`, served on the same origin at `/portal/`, `/admin/`, and `/prestadores/<slug>/`.

Local demo does **not** require Supabase. Domain rules run in the browser against a seeded JSON snapshot persisted in `localStorage`. Production intent remains Cloudflare Pages + Supabase Auth/Postgres/Storage, with the final domain still TBD.

Payments, tourist login, outbound mail, and third-party scraping are out of scope.

## 2. Layer mapping (this project)

| Conceptual layer | Paths in this repo | Notes |
|---|---|---|
| Presentation / HTTP thin | `portal/public/**`, `portal/src/presentation/**` (`listing-view.ts` paints `/prestadores/<slug>/`), `mirror/**/*.html`, `mirror/assets/directorio*.js`, `guias-portal.js` | Thin UI; `serve.py` is local preview |
| Application / services | `portal/src/services/` | Auth, listing publish, search, inquiries, coupons, stays, admin |
| Infrastructure / repositories | `portal/src/repositories/` | Memory, JSON file, Supabase stub reading env vars |
| Contracts / schemas | `portal/src/contracts/` Zod + `portal/src/catalog/listing-taxonomy.ts` | First-party catalog; no scrape |

## 3. Data & control flow

```text
Visitor
  → mirror directory pages
    → directorio.js + listings-index.json
      → published card opens /prestadores/<slug>/
        → listing template reads portal state (local demo) or future Supabase

Provider / admin
  → /portal/ or /admin/
    → AuthService
      → Listing/Admin/Stay/Coupon services
        → repository adapter
```

Local preview:

```text
python serve.py
  → mirror/ for public pages
  → portal/public for /portal, /admin, /prestadores, /portal-data
```

## 4. API routes

There is no Node HTTP API in v1 local demo. Browser services act as the application boundary. Planned Supabase RPCs:

| RPC | Purpose |
|---|---|
| `use_coupon` | Unique email claim, stock--, issue code |
| `confirm_stay_inquiry` | Confirm stay and block nights |

Local paths:

| Path | Role |
|---|---|
| `/portal/` | Provider/admin sign-in and editor |
| `/admin/` | Admin console |
| `/prestadores/<slug>/` | Public listing |
| `/guia-prestadores/` | Provider-facing Spanish guide; source text also in `GUIA-PRESTADORES.md` |

## 5. Data schemas & models

Portal snapshot: `profiles`, `providers`, `listings`, `listing_photos`, `listing_sectors`, `listing_beds`, `stay_unavailable_dates`, `inquiries`, `coupons`, `coupon_claims`.

SQL: `portal/supabase/migrations/001_init.sql`, `002_rls_rpc.sql`. Unique coupon claim: `(coupon_id, email)`.

Seed: 30 stays, 19 food, 8 services, 4 guides from `mirror/data/*.json` and `mirror/guias/index.html`.

Catalog ids live in `portal/src/catalog/listing-taxonomy.ts` with Spanish labels and icon keys.

Caps: hero 5, sectors 8, 6 photos/sector, banners 3, avatar 1.

## 6. AI / LLM boundaries

Not applicable. No photo classification.

## 7. Error handling

- Disabled account cannot sign in; unpublished/disabled listing returns unavailable.
- Cross-provider writes rejected in services (and planned RLS).
- Stay overlap rejected; coupon reuse per email rejected.
- Missing live Supabase: stub adapter throws until `SUPABASE_URL` and `SUPABASE_ANON_KEY` exist.

## 8. Non-goals / out of scope

- Payments, deposits, tourist accounts
- Self-signup
- Outbound coupon email
- Choosing the production domain string
- Live Cloudflare/Supabase provisioning in this implementation session

## 9. Change log (architecture)

| Date | Change | OpenSpec change |
|---|---|---|
| 2026-11-27 | Initial archaeology after SDD bootstrap | _(bootstrap)_ |
| 2026-12-22 | Documented planned provider portal | `provider-portal` |
| 2026-12-22 | Implemented local portal, listings, seed, SQL, and directory bridge | `provider-portal` |
| 2026-12-25 | Restyled public listing microsites as a marketplace page | `provider-portal` |
