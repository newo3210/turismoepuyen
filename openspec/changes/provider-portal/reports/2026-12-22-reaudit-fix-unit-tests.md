# Unit test report — re-audit fixes

**Change:** `provider-portal`  
**Branch:** `feature/provider-portal`  
**Date:** 2026-12-22  
**Command:** `cd portal && npx vitest run`  
**Runtime:** local demo (`serve.py` + stripped public seed). Live Supabase/Cloudflare were not used.

## Result

| Metric | Value |
|---|---|
| Test files | 11 passed / 11 |
| Tests | 53 passed / 53 |
| Failed | 0 |
| Duration | ~4.0s |

Previous fix suite was 42 tests. This pass added `tests/reaudit-fixes.test.ts` covering unauthenticated `set-password`, sidecar disable lockout, live description search, admin redeem, stay amenity filters, and hash-free browser snapshots.

## Live HTTP checks (`http://127.0.0.1:8080/`)

| Check | Result |
|---|---|
| Unauthenticated `POST /portal-data/set-password` with `profileId: usr_admin` | 401 `Admin session required` |
| Login `adv-reaudit-takeover@local` | 401 |
| Admin disable Clickar then `POST /portal-data/login` | 403 `Account disabled` |
| Admin enable Clickar then login | 200 `usr_service_clickar` |

Tasks 2.3 and 8.1 remain open.
