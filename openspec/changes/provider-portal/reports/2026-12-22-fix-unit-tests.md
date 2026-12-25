# Unit test report — adversarial-review fixes

**Change:** `provider-portal`  
**Branch:** `feature/provider-portal`  
**Date:** 2026-12-22  
**Command:** `cd portal && npx vitest run`  
**Runtime:** local demo (`serve.py` + stripped public seed). Live Supabase/Cloudflare were not used.

## Result

| Metric | Value |
|---|---|
| Test files | 10 passed / 10 |
| Tests | 42 passed / 42 |
| Failed | 0 |
| Duration | ~1.6s (second run) |

Previous implementer suite was 22 tests. This pass added `tests/adversarial-fixes.test.ts` covering unique slugs, unpublish persistence, public seed credential stripping, zero double beds, catalog SVG icons, description search, coupon listing bind, expiry hide, redeem, real QR, inverted stay dates, and hero replace.

## Suites

| File | Focus |
|---|---|
| `tests/taxonomy.test.ts` | Catalog and stay-only fields |
| `tests/seed.test.ts` | 61-provider inventory import |
| `tests/ownership.test.ts` | Roles, ownership, disable |
| `tests/search-filters.test.ts` | Two-level stay filters |
| `tests/stay-overlap.test.ts` | Unavailable nights |
| `tests/coupon-uniqueness.test.ts` | Clip without stock change; one use per email |
| `tests/icon-catalog.test.ts` | Catalog ids on listing and search |
| `tests/photo-spaces.test.ts` | Empty sectors omitted |
| `tests/photo-caps.test.ts` | Hero/sector/banner/avatar caps |
| `tests/adversarial-fixes.test.ts` | Blocker/Major regressions from the 2026-12-22 review |

## Notes

- Unit tests still use `MemoryPortalRepository`. They do not claim live Supabase RLS.
- Public `portal/public/data/seed.json` is written without `passwordHash` / `passwordSalt`. Demo hashes live in non-served `portal/private/credentials.json`.
- Tasks 2.3 and 8.1 remain open.
