# Cloudflare Pages — portal + static site

Domain string: **TBD** (municipality). Do not use `turismoepuyen.com.ar`.

## Wrangler-less static output

1. Copy `mirror/` contents to a publish folder (example: `_site/`).
2. Copy `portal/public/portal`, `portal/public/admin`, `portal/public/prestadores`, `portal/public/assets`, and `portal/public/data` into `_site/`.
3. Copy `portal/public/_redirects` to `_site/_redirects`.
4. In Cloudflare Pages: set the build output directory to `_site`. HTTPS is issued by Cloudflare.
5. Preview deploys use the `*.pages.dev` URL until DNS for the new domain is ready.

No Wrangler CLI is required for this static layout.

## Local preview

```powershell
cd portal
npm install
npm run seed
npm run build
cd ..
python serve.py
```

Open:

- http://127.0.0.1:8080/portal/
- http://127.0.0.1:8080/admin/
- http://127.0.0.1:8080/prestadores/amaike/
- http://127.0.0.1:8080/alojamientos/
