# Portal de prestadores (v1 local)

Local demo without Supabase, or production mode when `public/assets/portal-config.js` has the project URL and publishable key.

Apply `supabase/migrations/001_init.sql` then `002_rls_rpc.sql`. Deploy `supabase/functions/admin-accounts`. Seed with the service role; never commit that key.

```powershell
npm install
npm run seed
npm run build
npm test
```

Then from the repo root: `python serve.py`.

Env template: `.env.example` (`SUPABASE_URL`, `SUPABASE_ANON_KEY`). Do not commit `.env`.
