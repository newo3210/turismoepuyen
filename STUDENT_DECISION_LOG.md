# Bitácora de decisiones del estudiante

> **Idioma:** Español (pedagógico).  
> **Ubicación:** raíz del repo `STUDENT_DECISION_LOG.md`.

**Última actualización:** 2026-12-30  
**Change relacionado:** `openspec/changes/microsite-suggestions/` (sugerencias cercanas y similares al pie de cada micrositio)

---

## 1. Resumen de la decisión

Se implementó el portal de prestadores y las fichas públicas **en local**, sin inventar un backend pago. El espejo `mirror/` sigue siendo el sitio público. El portal vive en `portal/` con capas separadas. Como no hay proyecto Supabase ni cuenta Cloudflare en esta sesión, la demo usa JSON sembrado + `localStorage`, y el adaptador Supabase queda como stub que lee variables de entorno.

En V2 el home conserva solo el header y el video de llegada. Debajo, el sitio se lee como catálogo: buscador grande con “Mi lugar” y sin subtítulo, mapa de prestadores, tarjetas de dormir y comer, banners altos de actividades, prestaciones favoritas, servicios por categoría, itinerarios editoriales, cupones en banner angosto, agenda en serie y comarcal, y un footer con redes y “Registrá tu servicio”. La grilla Servicios sale del home. Las tarjetas de dormir y comer ya no comparten la misma ficha: dormir se lee como estadía y comer como ficha rápida. Qué hacer muestra las actividades publicadas en banners horizontales altos, no guías ni servicios. Cada banner es una ficha a sangre: la foto ocupa todo el banner aunque se recorte, y el título y el extracto quedan encima de la fotografía. Al pasar el mouse o enfocar el banner, la ficha se eleva un poco y la foto se agranda dentro del recorte. Si el visitante pide menos movimiento, el banner queda quieto. Las fichas y micrositios de Dónde comer usan fotos de comida de demostración, con crédito y licencia. Ninguna tarjeta lleva botón: el clic en cualquier parte de la ficha abre el destino, salvo los puntos del carrusel de fotos. Los itinerarios editoriales usan el póster de experiencia, sin “Ver ruta sugerida”, y quedan antes de los cupones. El menú superior conserva “Contacto” y ya no muestra el botón “Contactenos”. El header sigue diciendo “Registrá tu alojamiento”. El cupón muestra título y vencimiento sobre la foto; al pasar el mouse o enfocar el banner se achica un poco y aparece un corte vertical punteado con muescas a los costados. Al hacer clic, el banner se rasga y abre el micrositio con el id del cupón. Debajo de las fotografías, en lugar del botón de recortar, aparece una tira más angosta con el título, el rubro de la ficha, la etiqueta CUPON APLICADO y la foto de fondo. El cupón no tiene un campo de tipo propio, así que la tira muestra el rubro publicado de la ficha. Cargar el cupón no baja el stock; el cupón se reclama recién al enviar la consulta. Los micrositios muestran “Ver mapa” con la coordenada de esa ficha. Al pie suman una sección de sugerencias con fondo crema y pestañas, como “Para combinar con tu estadía”. Las sugerencias usan mini tarjetas horizontales, más livianas que las del home, con una etiqueta que explica por qué se recomiendan. Primero van los otros rubros, elegidos por cercanía, y al final el mismo rubro, elegido por parecido. La búsqueda arranca en 600 m y se amplía si no hay tres opciones, porque la mitad de los alojamientos no tiene dónde comer a esa distancia. Las banderas de las fichas quedan dentro de la fotografía. Las prestaciones favoritas son ícono más título, sin fondo ni borde de botón, y los atajos usan SVG delineados.

## 2. Mapa de flujo de datos

```text
Visitante
  → home: header y video, después buscador, mapa, grillas de dormir y comer, banners de actividades, prestaciones, servicios por categoría, itinerarios, cupones, agenda y footer
  → “Mi lugar” pide la ubicación recién al hacer clic y abre el directorio ordenado por distancia
  → directorios en mirror/ (alojamientos, gastronomía, servicios, guías)
    → el orden usa la actividad del micrositio, no el nombre
    → un clic en WhatsApp, teléfono o email de la ficha o del panel de detalle cuenta como contacto
    → si la ficha está publicada, abre /prestadores/<slug>/
      → plantilla única: hero, cupón cargado debajo de las fotos, anfitrión, comodidades, recorrido, precio aprox., consulta
      → el cupón se carga al abrir la ficha y se reclama al enviar la consulta
      → al pie, suggestion-service elige hasta tres sugerencias por rubro
        → otros rubros: por distancia en línea recta desde la ficha
        → mismo rubro: por características en común
      → cada mini tarjeta lleva data-category, data-id, data-source="cross_sell" y data-preference-match

Prestador / Turismo
  → /portal/ o /admin/
    → login (sin auto-registro)
      → servicios de aplicación
        → repositorio memoria/JSON local (demo) o stub Supabase
```

El guardado publica al instante. Un admin puede despublicar o deshabilitar. Una cuenta deshabilitada no entra y su ficha no es pública.

## 3. Justificación de Clean Architecture

Antes, filtros y tarjetas vivían juntos en `directorio.js`. El portal no puede mezclar reglas de dueño, cupones y calendario en el HTML:

- Presentación: `portal/src/presentation`, páginas públicas, `v2-home.js` y `site-chrome.js`
- Servicios: `portal/src/services`, incluidos `v2-catalog-service` y `suggestion-service`
- Repositorios: memoria, archivo JSON, stub Supabase
- Contratos: Zod + catálogo propio en `listing-taxonomy.ts`, `activities.ts`, `v2-catalog.ts` y `suggestions.ts`

Así se pueden testear dueño, topes de fotos, cupón único por email, solape de fechas, filtros de dos niveles y el orden por actividad **sin red**. La fórmula vive en `ranking-service`; las páginas públicas solo reordenan tarjetas y registran clics. En `/guias/` la tarjeta se asocia a la cuenta de guía, aunque el mismo nombre exista como servicio. El panel de detalle del directorio también registra el clic de contacto. Confirmar una estadía que ocupa noches cuenta como actualización de disponibilidad. Las reglas de cercanía y parecido viven en `suggestion-service`; `suggestions-view.ts` arma las pestañas y las mini tarjetas.

## 4. Control de salida (anti-alucinación)

- El catálogo de filtros/comodidades/sectores está en el repo; no se scrapea Airbnb.
- El cupón se muestra en pantalla (código + QR); no hay mailer.
- El precio es aproximado; no hay checkout.
- El dominio de producción sigue TBD; no se usa `turismoepuyen.com.ar`.
- El visitante no ve el puntaje, la última conexión ni la cantidad de contactos. El índice público solo lleva `rankScore` para ordenar.
- No hay puntaje de reseñas. El orden usa datos que el sistema puede registrar: actualización de ficha, último ingreso y contactos.
- Las tarjetas no inventan calificación, “Abierto ahora”, plato sugerido, duración ni dificultad. Si el catálogo no tiene el dato, la tarjeta lo omite. El precio publicado se muestra como “Desde …”, sin agregar “por noche”.
- Las sugerencias salen de reglas fijas sobre datos de la ficha. Solo entran fichas publicadas de cuentas activas. Las distancias se aclaran como aproximadas y en línea recta, y si la ficha no tiene coordenadas no se muestra distancia.
- Cada coordenada de actividad guarda su fuente. Pesca, Senderismo y Piedra Pintada usan puntos de referencia en Puerto Bonito o Laguna Las Mercedes.
- Las mini tarjetas no muestran “Abierto”, puntajes ni minutos de viaje porque el catálogo no tiene esos datos. La duración aparece solo cuando la página de la actividad la publica.

## 5. Glosario técnico (contexto de este proyecto)

| Concepto | Qué significa aquí | Dónde aparece |
|---|---|---|
| Ficha / listing | Página pública de un prestador | `/prestadores/<slug>/` |
| Rubro | stay / food / service / guide | providers.rubro |
| Cupón cargado | Estado de UI; no baja stock | tira debajo de las fotos del micrositio |
| Uso de cupón | Se consume al enviar consulta con email | inquiry + claim único |
| Demo local | Sin Supabase; seed + localStorage | `python serve.py` |
| Orden por actividad | Puntaje por actualización, ingreso y contactos | directorios públicos |
| Contacto contado | Consulta o clic de WhatsApp, teléfono o email | ficha y tarjeta |
| Registrá tu alojamiento | Invitación pública al portal del prestador | header de las páginas principales |
| Grilla V2 | Tarjetas del mismo tamaño, con foto y metadata | home y directorios |
| data-category / data-id | Atributos de la tarjeta y del botón para un futuro evento de catálogo | tarjetas de dormir, comer y qué hacer |
| Radio ampliable | Distancia de búsqueda que empieza en 600 m y crece hasta encontrar tres opciones | sugerencias del micrositio |
| Similitud | Puntaje interno por características compartidas entre dos fichas del mismo rubro | `suggestion-service.ts` |
| data-source / data-preference-match | Marcan el clic como cruce interno y guardan el motivo, por ejemplo `pet-friendly`, para un futuro Meta Pixel | mini tarjetas de sugerencias |

## 6. Auditoría de modularidad (implementación v1)

| Severidad | Hallazgo | Comentario |
|---|---|---|
| Major (ops) | Sin proyecto Supabase vivo | Demo local funciona; RLS/RPC reales pendientes de provisionar |
| Major (ops) | Dominio Cloudflare TBD | Hay `_redirects` y notas; falta DNS municipal |
| Minor | Hash de demo local es SHA-256 | Suficiente para demo; Auth de Supabase reemplaza esto en prod |
| Suggestion | GitHub Pages sigue publicando sobre todo `mirror/` | El merge Cloudflare debe copiar también `portal/public` |
| Fixed | En Pages, pulsar un alojamiento iba a `/prestadores/<slug>/` y devolvía 404 | El preview ahora publica un HTML estático por slug y el seed público en `mirror/data/portal-seed.json` |
| Fixed | En Pages, el rewrite convertía `.replace(/"/g` en una regex inválida y el catálogo V2 no cargaba | `prepare_pages.py` deja intactos los flags de regex y el botón de registro no duplica `/turismoepuyen` |

## 7. Historial de entradas

| Fecha | Change | Qué se agregó |
|---|---|---|
| 2026-11-27 | bootstrap SDD | Arqueología, capas reales, hallazgos de modularidad |
| 2026-12-22 | enriquecimiento portal | Decisiones de roles, alta de cuentas, micrositio, publicación inmediata |
| 2026-12-22 | provider-portal (plan) | Alcance cerrado |
| 2026-12-22 | provider-portal (implementación local) | Portal, fichas, seed 61, tests, demo sin Supabase |
| 2026-12-25 | provider-activity-rank | Los directorios se ordenan por uso del micrositio, ingreso y contactos |
| 2026-12-27 | preview GitHub Pages | Fichas estáticas `/prestadores/<slug>/` para que el directorio no dé 404 |
| 2026-12-27 | turismo-v2-design | Criterio V2 cerrado e implementado el primer corte: buscador, grilla, cupones y registro |
| 2026-12-27 | turismo-v2-design | El preview de Pages conserva el JavaScript del catálogo y el enlace de registro |
| 2026-12-28 | home-v2-catalog-turn | El home deja los módulos viejos y adopta mapa, grillas, itinerarios, agenda y footer institucional |
| 2026-12-28 | home-v2-discovery | Cupones en banner, prestaciones favoritas, servicios por categoría y búsqueda geolocalizada |
| 2026-12-28 | home-v2-outline-icons | Los atajos del home usan SVG delineados y las prestaciones favoritas dejan de verse como botones |
| 2026-12-29 | home-v2-card-variants | Dormir, comer y qué hacer usan tarjetas distintas, solo con datos publicados |
| 2026-12-29 | home-v2-itinerary-posters | Los itinerarios editoriales pasan al formato póster de qué hacer |
| 2026-12-29 | home-v2-card-click | El header deja Contacto, las fichas se abren enteras y el cupón muestra el corte al pasar el mouse |
| 2026-12-29 | home-v2-food-activity | Fotos de comida, banners de actividades, itinerarios antes de los cupones y el cupón que se achica |
| 2026-12-29 | home-v2-banner-hover | Los banners de Qué hacer se elevan y la foto se mueve al pasar el mouse |
| 2026-12-29 | home-v2-coupon-claim | El cupón del home se rasga, se carga en el micrositio y se reclama al enviar la consulta |
| 2026-12-30 | microsite-suggestions | Los micrositios sugieren lugares cercanos de otros rubros y opciones parecidas del mismo rubro |
| 2026-12-30 | microsite-suggestions | Las sugerencias pasan a mini tarjetas en pestañas, con motivo visible y atributos de medición |
