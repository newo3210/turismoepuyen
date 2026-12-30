# Turismo Epuyén

Copia estática de [turismoepuyen.com.ar](https://turismoepuyen.com.ar) (snapshot 2026-10-20).

## Vista previa para Turismo

GitHub muestra el HTML como código. Para ver el sitio (y mandárselo a la Dirección) usá:

**https://newo3210.github.io/turismoepuyen/**

El repo es público: con ese link alcanza, no hace falta cuenta de GitHub. Se actualiza solo con cada push a main.

La primera vez hay que activar Pages: *Settings → Pages → Build and deployment → Source: GitHub Actions*.

Para pasarle la actualización a quien hostea (FTP / raíz web): ver **`DESPLIEGUE.md`**.

## Contenido

- `mirror/` — HTML, CSS, JS e imágenes
- `DESPLIEGUE.md` — checklist para subir `mirror/` a producción
- `serve.py` — servidor local que reescribe URLs al localhost
- `scripts/fetch_instagram.py` — trae los 2 últimos posts de @turismoepuyen
- `urls.txt` / `failed-urls.txt` — sitemap y descargas fallidas
- `PEDIDOS-DIRECCION.md` — pedidos de la Dirección de Turismo (Drive, mapas, artesanos, prestadores)
- `portal/` — portal de prestadores, fichas públicas y demo local sin Supabase

## Vista local

```powershell
python serve.py
```

Abrir http://127.0.0.1:8080/

El espejo público sigue en http://127.0.0.1:8080/. El portal local (sin Supabase) se previsualiza así:

```powershell
cd portal
npm install
npm run seed
npm run build
cd ..
python serve.py
```

- Portal: http://127.0.0.1:8080/portal/
- Admin: http://127.0.0.1:8080/admin/
- Ficha de ejemplo: http://127.0.0.1:8080/prestadores/amaike/

Demo: `turismo@local` / `AdminDemo2026!`. Prestadores: email del padrón (o `slug@local`) / `CambioDemo2026!` (obliga a cambiar la clave).

## Destacados de la home

Las dos tarjetas del lago/playas son contenido estático (ya no se scrapea Instagram). El script `scripts/fetch_instagram.py` y el workflow quedan por si más adelante se vuelve a conectar un feed.

## Log de cambios

- mariano: 2026-12-30 — Las sugerencias de los micrositios pasan a mini tarjetas en pestañas, con motivo de recomendación y atributos de medición.
- mariano: 2026-12-30 — Los micrositios suman sugerencias de Dónde comer, Dónde dormir y Qué hacer, por cercanía o por parecido.
- mariano: 2026-12-29 — El cupón del home se rasga al hacer clic, se carga en el micrositio y se reclama al enviar la consulta.
- mariano: 2026-12-29 — Los banners de Qué hacer se elevan y la foto se mueve al pasar el mouse.
- mariano: 2026-12-29 — Los banners de Qué hacer usan la foto a pantalla completa, como las fichas, aunque la imagen se recorte.
- mariano: 2026-12-29 — El home muestra comida en Dónde comer, actividades en banners, itinerarios antes de los cupones y el cupón se achica al pasar el mouse.
- mariano: 2026-12-29 — El menú deja solo Contacto, las fichas se abren sin botón y los cupones muestran un corte al pasar el mouse.
- mariano: 2026-12-29 — Los itinerarios editoriales del home usan el mismo formato póster que Qué hacer.
- mariano: 2026-12-29 — Dónde dormir, dónde comer y qué hacer usan tarjetas distintas, con datos reales del catálogo.
- mariano: 2026-12-28 — El home quita el subtítulo del buscador y baja prestaciones y servicios por categoría hasta el bloque Servicios.
- mariano: 2026-12-28 — Las prestaciones favoritas quedan como ícono y título, con SVG delineados en el home.
- mariano: 2026-12-28 — El home suma cupones en banner, prestaciones favoritas, servicios por categoría y la búsqueda “Mi lugar”.
- mariano: 2026-12-28 — El home conserva header y video, y pasa a mapa, grillas, itinerarios, agenda y footer con “Registrá tu servicio”.
- mariano: 2026-12-27 — En GitHub Pages el catálogo V2 vuelve a cargar: el rewrite ya no rompe el JavaScript ni duplica la ruta de registro.
- mariano: 2026-12-27 — Arrancamos la V2: criterio unificado, buscador grande, tarjetas en grilla, cupones en el home y “Registrá tu alojamiento”.
- mariano: 2026-12-27 — Las fichas de alojamientos y demás prestadores abren en GitHub Pages, sin 404, y el preview ya no rompe el JavaScript del portal.
- mariano: 2026-12-25 — Cargamos fichas, fotos y actividad de prueba en todos los prestadores para ver el directorio y el orden.
- mariano: 2026-12-25 — El buscador de alojamientos queda del ancho del directorio, no de toda la página.
- mariano: 2026-12-25 — Reordenamos los filtros de alojamientos en una ficha con huéspedes, fechas y grupos como en el micrositio.
- mariano: 2026-12-25 — El buscador de alojamientos queda grande, a todo el ancho y con ícono de lupa.
- mariano: 2026-12-25 — Cortamos el desplazamiento horizontal de alojamientos que dejaba la ola decorativa de la portada.
- mariano: 2026-12-25 — Mejoramos el directorio de alojamientos: filtros avanzados plegados, tarjetas más claras, mapa alineado con la lista y mejor contraste.
- mariano: 2026-12-25 — Corregimos el orden de guías para que no use la ficha de servicio del mismo nombre, registramos los clics del panel de detalle y marcamos como actualización la confirmación de una estadía.
- mariano: 2026-12-25 — Los directorios se ordenan por actividad del micrositio: actualización, último ingreso y contactos, incluidos clics de WhatsApp, teléfono y email.
- mariano: 2026-12-25 — Aprobamos el plan de orden por actividad: los cuatro directorios, y los contactos suman consultas más clics de WhatsApp, teléfono y email.
- mariano: 2026-12-22 — Cerramos set-password sin sesión admin, el bloqueo HTTP de cuentas deshabilitadas, la búsqueda por descripción viva, el canje admin y los filtros de comodidades.
- mariano: 2026-12-22 — Corregimos slugs duplicados, la despublicación, hashes públicos, fichas/filtros/cupones y el QR real del portal local.
- mariano: 2026-12-22 — Implementamos el portal de prestadores y las fichas públicas en demo local, con seed del padrón y sin Supabase vivo.
- mariano: 2026-12-22 — Sectores de fotos opcionales; filtros y comodidades se eligen con iconos y alimentan ficha y búsqueda.
- mariano: 2026-12-22 — Sumamos al plan el catálogo propio de filtros, comodidades y recorrido fotográfico por sector (sin scrapear Airbnb).
- mariano: 2026-12-22 — Ajustamos el plan del portal: fichas tipo Airbnb con diseño propio, buscador, sectores, precio aprox. y cupón al lado del precio.
- mariano: 2026-12-22 — Plan OpenSpec del portal de prestadores (`openspec/changes/provider-portal/`) listo para aprobación; sin código todavía.
- mariano: 2026-12-22 — Enriquecimos el alcance del portal de prestadores (`tmp/provider-portal-enriched-us.md`); `tmp/` quedó fuera de git.
- mariano: 2026-11-27 — Bootstrap SDD/OpenSpec (`ai-specs/`, `openspec/`, `docs/base-standards.md`, `ARCHITECTURE_SDD.md`, bitácora).

- mariano: 2026-11-24 — Home: foto Antú junto al punto 01 de Por qué Epuyén (fade/parallax in-out).
- mariano: 2026-11-24 — Home: textos del módulo Por qué Epuyén (belleza, aventura, cultura, hospitalidad).
- mariano: 2026-11-24 — Home: módulos cortos (pocos beats) alargan el hold para no saltar al siguiente apenas cargan.
- mariano: 2026-11-24 — Home: sacamos el fade por centrado entre módulos; el pase sticky queda continuo y sin saltos.
- mariano: 2026-11-13 — Checklist de despliegue para el hosting (`DESPLIEGUE.md`).
- mariano: 2026-11-13 — Menú: Guías después de Actividades; página `/guias/` con tarjetones.
- mariano: 2026-11-12 — Actividades: video de YouTube (Primavera y Verano) arriba del listado.
- mariano: 2026-11-12 — Servicios: grilla de tarjetas, sin mapa.
- mariano: 2026-11-03 — Actividades: agregada tarjeta Piedra Pintada (07) con `/actividades/piedrapintada2.jpg`.
- mariano: 2026-11-03 — Actividades: agregada tarjeta Pesca (02) con `/actividades/pesca2.jpeg`.
- mariano: 2026-11-03 — Actividades: quitada la tarjeta La Condorera; renumeradas las demás.
- mariano: 2026-11-03 — Actividades: tarjetones con parallax (fotos→títulos) y sin botones.
- mariano: 2026-11-03 — Secciones: piso crema sigue el borde de las ondas (sin bordes transparentes del header).
- mariano: 2026-11-03 — Home: imagen nueva de Piedra Pintada (`/actividades/piedrapintada.jpg`).
- mariano: 2026-11-03 — Home: video de YouTube en Conocé Más de Epuyén (embed como artesanos).
- mariano: 2026-11-03 — Home: texto actualizado del módulo Conocé Más de Epuyén.
- mariano: 2026-11-03 — Secciones: parallax de header fijo que se esconde detrás de las ondulaciones (como el home).
- mariano: 2026-11-03 — Destacados: sticky pin directo (centra y frena) y sin hueco vacío antes del mapa.
- mariano: 2026-11-03 — Home: capa crema tras el contenido cuando el hero queda cubierto; video en pausa fuera de foco.
- mariano: 2026-11-03 — Home: quitado fondo crema del cover (conflicto !important) para que el recorte montañoso se vea sobre el video fijo.
- mariano: 2026-11-03 — Home: crema solo en panel+ondas (no en el cover) para que el recorte montañoso se vea sobre el video fijo.
- mariano: 2026-11-03 — Home parallax: video/poster realmente fijo (sin will-change); contenido + ondas lo tapán al subir.
- mariano: 2026-11-03 — Home: video fijo detrás; contenido sube tapándolo; ondas en el borde del primer bloque.
- mariano: 2026-11-03 — Ondas del header: recorte máscara correcto (rotate 180) y visibles también en el home.
- mariano: 2026-11-03 — Headers de secciones: sin título solapado y ondas mountains debajo (como el home).
- mariano: 2026-11-02 — Mapa: sticky más largo y transiciones más suaves (mapa → pins → CTA → hold).
- mariano: 2026-11-02 — Por qué elegir: dwell sticky real entre 01–04 (el siguiente no arranca hasta terminar la pausa).
- mariano: 2026-11-02 — Alojamientos queda sticky con hold largo; fade más suave en los 01–04 de Por qué elegir.
- mariano: 2026-11-02 — El video de cultura pasa a sticky con hold largo para que el delay se sienta antes de Conocé más.
- mariano: 2026-11-02 — Mapa en 3 beats (mapa → distancias/pines → guardar ruta) con hold; delay en video, Conocé más y Artesanos.
- mariano: 2026-11-02 — Suavizamos el reveal de stories, hold al final de cada módulo y restauramos las dos columnas de Conocé más.
- mariano: 2026-11-02 — Parallax por etapas en destacados, alojamientos, conoce, piedra y por qué elegir; sin scrap de Instagram en la home.
- mariano: 2026-11-02 — Sacamos el scroll con tensión del index; vuelve el scroll normal con fade de módulos.
- mariano: 2026-10-30 — Cada módulo se centra y frena; el scroll suave vuelve con tensión y solo uno fuerte o insistente pasa al siguiente.
- mariano: 2026-10-30 — Cada distancia bajo el mapa abre en Google Maps la ruta en auto desde Epuyén hasta ese destino.
- mariano: 2026-10-30 — Debajo del mapa fijo, el siguiente scroll trae las distancias a El Bolsón, Bariloche, Esquel y Los Alerces en fade.
- mariano: 2026-10-30 — El video del header se blanquea con el scroll hasta Donde alojarse; después entra el de cultura y se opaca igual hacia el blanco.
- mariano: 2026-10-30 — El index vuelve al scroll continuo: el fade y el flotado de cada módulo siguen el gesto, sin bloquear la rueda.
- mariano: 2026-10-30 — Al cargar el index, el primer scroll hacia abajo ya no se come módulos: se frenan alturas, inercia y el salto nativo hasta que cada slide se presenta.
- mariano: 2026-10-30 — Todos los módulos del index esperan a presentarse (~1,4 s) antes de que el siguiente scroll pueda pasar al próximo.
- mariano: 2026-10-30 — El video de cultura entra como slide a pantalla completa y se queda hasta el siguiente scroll; los módulos vuelven a fade suave y flotan desde abajo.
- mariano: 2026-10-30 — En el index: sin Nuestras redes ni Condorera ni Punto Web; mapa de alojamientos a pantalla completa; fades más cortos con pausa entre módulos; el video se blanquea hasta Donde alojarse y después sigue el de cultura.
- mariano: 2026-10-29 — El video del header arranca sin filtro y se oscurece a medida que los módulos se enciman para usarlo de fondo.
- mariano: 2026-10-29 — El fondo del index queda fijo (video del header) y los módulos se cruzan más lento, como diapositivas sobre el paisaje.
- mariano: 2026-10-29 — El index pasa a un módulo en foco por vez (pantalla completa); sacamos el parallax de fotos que corría el video del header.
- mariano: 2026-10-29 — El parallax del index queda siempre activo (Windows lo apagaba) y el fade al entrar/salir se nota más.
- mariano: 2026-10-29 — En el index, cada módulo se centra al scrollear con transiciones suaves, fade y parallax.
- mariano: 2026-10-29 — Preview público en GitHub Pages para que Turismo vea los avances sin abrir el HTML crudo.
- mariano: 2026-10-29 — Comprimimos cultura y header2; cultura reemplaza la tira de fotos bajo Donde Alojarse, y header2 va de fondo en Alojamientos y Servicios.
- mariano: 2026-10-29 — El MP4 web del header queda como `epuyen-header_opti_1.mp4` para reemplazo directo por FTP; el original pesado pasa a `-src`.
- mariano: 2026-10-29 — Comprimimos el video del header a `epuyen-header_opti_1-web.mp4` (720p, sin audio, ~1,5 MB) y un poster para carga rápida.
- mariano: 2026-10-29 — Sacamos el bloque de stats (opiniones y redes) que estaba debajo del header en Alojamientos, Gastronomía y Servicios.
- mariano: 2026-10-29 — En las fichas, WhatsApp lleva el ícono oficial, sacamos Llamar, Escribir pasa a Email y Cómo llegar lleva un pin.
- mariano: 2026-10-29 — Actualizamos los pines del mapa con la geolocalización del Excel (Alojamientos y Gastronomía); Gastronomía pasa a fichas + mapa como Alojamientos.
- mariano: 2026-10-27 — En Artesanos dejamos más espacio entre la foto grande de la izquierda y las tres de abajo.
- mariano: 2026-10-27 — En Artesanos las tres fotos van debajo de la imagen de la izquierda y el video de YouTube queda justo después del texto.
- mariano: 2026-10-27 — Piedra Pintada pasa al mismo formato grande con texto superpuesto; la foto vertical de Artesanos queda alineada arriba.
- mariano: 2026-10-27 — En Explora Epuyén sacamos el bloque de Senderismo y dejamos solo la foto al lado del texto.
- mariano: 2026-10-27 — En la home el carrusel de fotos queda debajo de Donde Alojarse, Piedra Pintada pasa después de Explora Epuyén, y La Condorera usa el mismo formato grande con texto superpuesto.
- mariano: 2026-10-27 — Bajamos el video del header (`epuyen-original-opti.mp4`) al espejo local para poder cortarlo y reutilizarlo.
- mariano: 2026-10-27 — Incorporamos el Drive de la Dirección: Encuentro de Artesanos 32° (fotos, YouTube y PDF), mapas nuevos, Excel de prestadores (Carelhue, Valle de Epuyen y rubros de Servicios) y texto/foto correctos de la Estupa Samantabhadra.
- mariano: 2026-10-27 — Alojamientos pasa de tabla Excel a fichas con mapa y contacto (WhatsApp/tel/mail); Servicios queda como sección propia en el menú; URLs sin barra corregidas para cuando esté online.
- mariano: 2026-10-27 — Documentamos el pedido de la Dirección de Turismo (artesanos 32°, mapas, URLs rotas, Carelhue y Servicios) en `PEDIDOS-DIRECCION.md`.
- mariano: 2026-10-27 — El demo de Instagram muestra fotos locales; el mapa pasa a 16:9 en escritorio y Dónde Alojarse queda como módulo con foto.
- mariano: 2026-10-23 — Reemplazamos las noticias tipo blog de la home por los 2 últimos posts de Instagram (@turismoepuyen), con “Conocer más” al post original.
- mariano: 2026-10-23 — El Instagram de Turismo pasa de @muniepuyen a @turismoepuyen.
- mariano: 2026-10-23 — Sacamos los módulos “Que Opina Los Turistas” y el formulario de suscripción del footer.
- mariano: 2026-10-23 — Sacamos el widget “El tiempo en Epuyén” (tutiempo.net), que no funcionaba.
- mariano: 2026-10-23 — Agregamos este log de cambios (autor `mariano:` + fecha) para ir registrando el trabajo.
- mariano: 2026-10-23 — Primera versión en GitHub: snapshot estático de turismoepuyen.com.ar y servidor local (`serve.py`).
