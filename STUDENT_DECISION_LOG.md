# Bitácora de decisiones del estudiante

> **Idioma:** Español (pedagógico).  
> **Ubicación:** raíz del repo `STUDENT_DECISION_LOG.md`.

**Última actualización:** 2026-12-27  
**Changes relacionados:** `openspec/changes/provider-portal/`, `openspec/changes/provider-activity-rank/`, `openspec/changes/visita-epuyen-marketing/`

---

## 1. Resumen de la decisión

Se implementó el portal de prestadores y las fichas públicas **en local**, sin inventar un backend pago. El espejo `mirror/` sigue siendo el sitio público. El portal vive en `portal/` con capas separadas. Como no hay proyecto Supabase ni cuenta Cloudflare en esta sesión, la demo usa JSON sembrado + `localStorage`, y el adaptador Supabase queda como stub que lee variables de entorno.

## 2. Mapa de flujo de datos

```text
Visitante
  → directorios en mirror/ (alojamientos, gastronomía, servicios, guías)
    → el orden usa la actividad del micrositio, no el nombre
    → un clic en WhatsApp, teléfono o email cuenta como contacto
    → si la ficha está publicada, abre /prestadores/<slug>/
      → plantilla única: mosaico de fotos, anfitrión, comodidades con icono, recorrido, mapa, precio aprox., cupón, consulta

Prestador / Turismo
  → /portal/ o /admin/
    → login (sin auto-registro)
      → servicios de aplicación
        → repositorio memoria/JSON local (demo) o stub Supabase
```

El guardado publica al instante. Un admin puede despublicar o deshabilitar. Una cuenta deshabilitada no entra y su ficha no es pública.

## 3. Justificación de Clean Architecture

Antes, filtros y tarjetas vivían juntos en `directorio.js`. El portal no puede mezclar reglas de dueño, cupones y calendario en el HTML:

- Presentación: `portal/src/presentation` y páginas públicas
- Servicios: `portal/src/services`
- Repositorios: memoria, archivo JSON, stub Supabase
- Contratos: Zod + catálogo propio en `listing-taxonomy.ts`

Así se pueden testear dueño, topes de fotos, cupón único por email, solape de fechas, filtros de dos niveles y el orden por actividad **sin red**. La fórmula vive en `ranking-service`; las páginas públicas solo reordenan tarjetas y registran clics. En `/guias/` la tarjeta se asocia a la cuenta de guía, aunque el mismo nombre exista como servicio. El panel de detalle del directorio también registra el clic de contacto. Confirmar una estadía que ocupa noches cuenta como actualización de disponibilidad.

## 4. Control de salida (anti-alucinación)

- El catálogo de filtros/comodidades/sectores está en el repo; no se scrapea Airbnb.
- El cupón se muestra en pantalla (código + QR); no hay mailer.
- El precio es aproximado; no hay checkout.
- El dominio de producción sigue TBD; no se usa `turismoepuyen.com.ar`.
- El visitante no ve el puntaje, la última conexión ni la cantidad de contactos. El índice público solo lleva `rankScore` para ordenar.
- No hay puntaje de reseñas. El orden usa datos que el sistema puede registrar: actualización de ficha, último ingreso y contactos.

## 5. Glosario técnico (contexto de este proyecto)

| Concepto | Qué significa aquí | Dónde aparece |
|---|---|---|
| Ficha / listing | Página pública de un prestador | `/prestadores/<slug>/` |
| Rubro | stay / food / service / guide | providers.rubro |
| Recorte de cupón | Estado de UI; no baja stock | ficha, al lado del precio |
| Uso de cupón | Se consume al enviar consulta con email | inquiry + claim único |
| Demo local | Sin Supabase; seed + localStorage | `python serve.py` |
| Orden por actividad | Puntaje por actualización, ingreso y contactos | directorios públicos |
| Contacto contado | Consulta o clic de WhatsApp, teléfono o email | ficha y tarjeta |

## 6. Auditoría de modularidad (implementación v1)

| Severidad | Hallazgo | Comentario |
|---|---|---|
| Major (ops) | Sin proyecto Supabase vivo | Demo local funciona; RLS/RPC reales pendientes de provisionar |
| Major (ops) | Dominio Cloudflare TBD | Hay `_redirects` y notas; falta DNS municipal |
| Minor | Hash de demo local es SHA-256 | Suficiente para demo; Auth de Supabase reemplaza esto en prod |
| Suggestion | GitHub Pages sigue publicando sobre todo `mirror/` | El merge Cloudflare debe copiar también `portal/public` |

## 7. Historial de entradas

| Fecha | Change | Qué se agregó |
|---|---|---|
| 2026-11-27 | bootstrap SDD | Arqueología, capas reales, hallazgos de modularidad |
| 2026-12-22 | enriquecimiento portal | Decisiones de roles, alta de cuentas, micrositio, publicación inmediata |
| 2026-12-22 | provider-portal (plan) | Alcance cerrado |
| 2026-12-22 | provider-portal (implementación local) | Portal, fichas, seed 61, tests, demo sin Supabase |
| 2026-12-25 | fichas públicas | Las micrositios de prestadores pasan a una página tipo marketplace: mosaico, columna de consulta, comodidades con icono, mapa y anfitrión, con marca de Turismo Epuyén |
| 2026-12-25 | guía de prestadores | Se publicó una guía en español, sin tecnicismos, que explica el sitio público y las herramientas del prestador. El texto está en `GUIA-PRESTADORES.md` y se lee en `/guia-prestadores/`. |
| 2026-12-25 | provider-activity-rank | Los directorios se ordenan por uso del micrositio, ingreso y contactos |
| 2026-12-27 | integración | Se unieron las ramas abiertas: portal Supabase, fichas, guía, ranking, directorio, demo local y docs de marketing |
