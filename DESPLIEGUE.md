# Checklist de despliegue — Turismo Epuyén

Para quien administra el hosting. Este repo **no es un tema/plugin de WordPress**: es el sitio en HTML estático más el portal de prestadores.

## Hosting previsto (Cloudflare) — dominio TBD

El dominio `turismoepuyen.com.ar` ya no está disponible. El string del dominio nuevo lo define el municipio (**TBD**).

Plan v1:

- Cloudflare Pages (HTTPS con certificado de Cloudflare, sin SSL de pago)
- Mismo origen para sitio, `/portal/`, `/admin/` y `/prestadores/<slug>/`
- Supabase (Auth, Postgres, Storage) con las migraciones de `portal/supabase/migrations/` y la función `admin-accounts`
- Copiar `mirror/` + `portal/public/` a la carpeta de salida y publicar `_redirects` (`portal/public/_redirects`)
- En GitHub Pages, secretos `PORTAL_SUPABASE_URL` y `PORTAL_SUPABASE_ANON_KEY` (clave publicable, nunca la service role)
- No hace falta Wrangler para este layout estático; ver `portal/CLOUDFLARE.md`

Hasta tener dominio y proyecto Pages, usar preview local con `python serve.py`.

La carpeta histórica a publicar por FTP sigue siendo `mirror/` para el espejo. El portal agrega rutas nuevas; no alcanza con subir solo el HTML viejo si se quiere login y fichas.

## Referencias

| Qué | Dónde |
|---|---|
| Repositorio | https://github.com/newo3210/turismoepuyen |
| Branch | `main` |
| Preview (cómo tiene que verse) | https://newo3210.github.io/turismoepuyen/ |
| Contenido a subir | carpeta `mirror/` (raíz del sitio) |

---

## Antes de tocar producción

- [ ] Clonar o descargar ZIP de `main` desde GitHub
- [ ] Abrir la preview y recorrer Home, Actividades, Guías, Alojamientos, Gastronomía, Servicios, Mapas, Contacto
- [ ] Hacer **backup** completo del sitio actual (archivos + base WordPress, por si hay que volver atrás)
- [ ] Confirmar que el dominio `turismoepuyen.com.ar` va a apuntar a esta carpeta estática (o a un document root que la sirva)

---

## Qué subir

Subir **todo el contenido de `mirror/`** a la raíz web del dominio (donde hoy está WordPress o el `public_html` / `www`).

Carpetas críticas (no omitir):

- [ ] `index.html` (home)
- [ ] `actividades/`
- [ ] `guias/` ← página nueva
- [ ] `alojamientos/`
- [ ] `gastronomia/`
- [ ] `servicios/`
- [ ] `mapas/`
- [ ] `contacto/`
- [ ] `assets/` (CSS/JS: directorio, parallax, tarjetas, heroes, etc.)
- [ ] `data/` (`alojamientos.json`, `gastronomia.json`, `servicios.json`)
- [ ] `media/` (mapas, artesanos, Instagram demo, stupa, etc.)
- [ ] `wp-content/uploads/` (imágenes y videos que el HTML sigue referenciando)
- [ ] Resto de páginas internas del espejo (`epuyen/`, `senderismo/`, fichas, etc.)

### Cómo sacar los archivos

**Opción A — ZIP desde GitHub**

1. Abrir el repo → botón **Code** → **Download ZIP**
2. Descomprimir
3. Entrar a la carpeta `mirror/`
4. Subir **el interior** de `mirror/` a la raíz del hosting (no subir la carpeta padre del repo)

**Opción B — Git en el servidor**

```bash
git clone https://github.com/newo3210/turismoepuyen.git
# El document root debe apuntar a:
#   .../turismoepuyen/mirror
```

---

## Configuración del servidor

- [ ] Document root = contenido de `mirror/` (o copia de ese contenido)
- [ ] Que las URLs sin barra funcionen (`/guias` y `/guias/` → `guias/index.html`)
- [ ] HTTPS activo (certificado vigente)
- [ ] No dejar un `index.php` de WordPress viejo tapando el `index.html` nuevo
- [ ] Si usan CDN/cache (Cloudflare, LiteSpeed, etc.): **purgar cache** después de subir

Ejemplo mínimo de rewrite (Apache), si hace falta:

```apache
DirectoryIndex index.html
FallbackResource /index.html
```

(Preferible: servir cada carpeta con su `index.html`; el espejo ya viene armado así.)

---

## Después de subir — prueba rápida

Abrir el dominio real y marcar:

- [ ] Home carga y el menú muestra: Home · Mapas · Actividades · **Guías** · Alojamientos · Gastronomía · Servicios · Contacto
- [ ] `/guias/` muestra las 4 tarjetas de guías
- [ ] `/actividades/` muestra tarjetones + video de YouTube arriba
- [ ] `/servicios/` es grilla de tarjetas **sin mapa**
- [ ] `/alojamientos/` y `/gastronomia/` cargan fichas (JSON desde `/data/…`)
- [ ] Mapa de la home / alojamientos pinta pines
- [ ] WhatsApp / Email / Cómo llegar abren bien
- [ ] Imágenes de `/media/` y `/actividades/` no dan 404
- [ ] Mobile: menú hamburguesa incluye Guías

Comparar siempre contra: https://newo3210.github.io/turismoepuyen/

---

## Si siguen usando WordPress (no recomendado para este diseño)

El repo **no se “enchufa”** al admin de WP. Tendrían que:

- [ ] Recrear menú Guías y páginas a mano en Elementor/WP
- [ ] Copiar CSS/JS de `mirror/assets/` al tema hijo o a HTML widgets
- [ ] Servir los JSON de `mirror/data/` desde una URL pública
- [ ] Aceptar que varias pantallas (parallax, tarjetones, directorio) no van a quedar iguales sin portar el JS

Para esta actualización, el camino correcto es **publicar `mirror/` como sitio estático**.

---

## Rollback

- [ ] Guardar el backup previo con fecha
- [ ] Si algo falla: restaurar el backup y avisar
- [ ] No mezclar a medias WordPress viejo + HTML nuevo en la misma raíz

---

## Contacto de la entrega

Cualquier duda de estructura: mirar `README.md` del repo y la preview de GitHub Pages antes de tocar producción.
