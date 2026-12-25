# Backend Standards — Turismo Epuyén

## Status

**No backend exists in this repository today.** The live delivery model is static files under `mirror/` plus optional GitHub Actions for Pages / Instagram refresh scripts.

## When a backend is introduced (provider portal)

Any OpenSpec change that adds login, uploads, or coupons MUST declare in `design.md`:

| Topic | Expectation |
|---|---|
| Runtime | Explicit choice (e.g. Node/Next API, Python, Supabase, etc.) — do not assume |
| Auth | Prestador accounts; roles if Dirección moderates content |
| Storage | Images and coupon media (object storage vs local disk) |
| Persistence | Provider profiles, descriptions, coupons, audit fields |
| Contracts | Zod (or equivalent) at every HTTP and LLM boundary |
| Layers | Presentation thin → application services → repositories → DB/blob |
| Deploy | How it coexists with static `mirror/` FTP deploy and domain |

## Security baselines (mandatory once API exists)

- No secrets in git; use env vars / host secrets
- Authn/z on every mutating route
- Validate and size-limit uploads; serve via controlled URLs
- Rate-limit login and upload endpoints
- Prefer server-side ownership checks (prestador A cannot edit prestador B)

## Testing

When backend lands: TDD for auth, ownership, and coupon/content publish rules before implementation.
