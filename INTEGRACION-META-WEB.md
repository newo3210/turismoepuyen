# Integración Meta con la web de Turismo Epuyén

Documento técnico de referencia. Recoge cómo se integra Meta (píxel, catálogo y eventos) con el sitio actual y con los micrositios de prestadores, y qué falta construir para campañas de Instagram que vendan el destino completo: hospedaje, gastronomía y qué hacer.

Documentos hermanos:

- `REUNION-PRESTADORES-VISITA-EPUYEN.md` — explicación simple para la reunión con prestadores.
- `openspec/changes/visita-epuyen-marketing/` — contrato OpenSpec para implementar los cambios de la web.

Estado de este documento: planificación. Todavía no hay píxel, catálogo ni medición instalados en el repo.

---

## 1. Objetivo

Entrenar y enriquecer el algoritmo de Meta con señales reales de la web, para usarlas más adelante en campañas de Instagram y Facebook.

La meta de negocio de Turismo no es solo vender una cama. Es **Visita Epuyén**: que quien llega mire dónde dormir, dónde comer y qué hacer, y que los prestadores trabajen como equipo.

Hoy la web no envía esas señales. No hay Meta Pixel, catálogo, Google Analytics ni página de privacidad.

---

## 2. Qué hay hoy en el sitio

El sitio público es un espejo estático en `mirror/` (home, actividades, directorios). Encima corre el portal de prestadores y las fichas públicas en `portal/`, en estas rutas:

| Superficie | Ruta | Qué hace |
|---|---|---|
| Home y páginas institucionales | `/`, `/actividades/`, `/mapas/`, `/contacto/` | Contenido del destino |
| Directorios | `/alojamientos/`, `/gastronomia/`, `/servicios/`, `/guias/` | Índice con búsqueda y filtros |
| Micrositio / ficha | `/prestadores/<slug>/` | Ficha publicada del prestador |
| Portal y admin | `/portal/`, `/admin/` | Edición de fichas y gestión |

Inventario publicado en `mirror/data/listings-index.json`: **61 fichas** (30 alojamientos, 19 gastronómicos, 8 servicios, 4 guías). Todas tienen foto hero. Casi todas muestran precio aproximado; el cierre comercial de la web es consulta, cupón o WhatsApp. No hay pago online.

El identificador estable de cada ficha es el `slug` (por ejemplo `amaike`). Ese valor debe ser el mismo ID en el catálogo de Meta y en los eventos del píxel.

Atractivos con página propia, útiles como destinos del catálogo:

| ID de destino | Página |
|---|---|
| `dest-epuyen` | `/` (el pueblo como destino) |
| `dest-senderismo` | `/senderismo/` |
| `dest-pesca` | tarjeta Pesca en `/actividades/` (hoy no tiene página propia; el plan pide una URL estable) |
| `dest-laguna-las-mercedes` | `/laguna-las-mercedes/` |
| `dest-antu-quillen` | `/centro-cultural-antuquillen/` |
| `dest-stupa` | `/stupa-de-samantabhadra/` |
| `dest-molino` | tarjeta Molino Harinero en `/actividades/` (hoy no tiene página propia; el plan pide una URL estable) |
| `dest-piedra-pintada` | tarjeta Piedra Pintada en `/actividades/` (hoy no tiene página propia; el plan pide una URL estable) |

La home y varias páginas internas todavía citan `turismoepuyen.com.ar`. El cambio `provider-portal` deja el dominio de producción como decisión municipal. El catálogo y la verificación de dominio tienen que usar el dominio final, no un preview de GitHub Pages.

---

## 3. Las tres piezas de Meta

### 3.1 Meta Pixel

Script en el navegador. Registra que alguien abrió una página o hizo una acción.

Sirve para armar públicos: visitantes, quienes miraron una ficha, quienes consultaron.

Límite: se pierde tráfico de celular, bloqueadores y salidas a WhatsApp.

### 3.2 Conversions API

El servidor reenvía el mismo evento, con un `event_id` compartido para que Meta no lo cuente dos veces.

Hace falta cuando el portal esté en producción con backend. Hasta entonces el píxel en el navegador ya empieza a juntar audiencia. Los clics a WhatsApp se miden en el clic, porque después el visitante sale del sitio.

### 3.3 Catálogo

Inventario que Meta puede mostrar en anuncios dinámicos y etiquetar en posts o reels de Instagram.

Regla dura: el `content_ids` del evento tiene que coincidir con el ID del ítem en el catálogo. Si alguien mira Amaike, el anuncio posterior puede volver a mostrar Amaike, no un genérico del pueblo.

Si el Business Manager todavía no tiene catálogos de viaje habilitados, se arranca con un catálogo de productos estándar, con los mismos IDs. Cuando Meta habilite hoteles y destinos, se migra sin cambiar slugs.

---

## 4. Qué cuenta hay que usar

La dueña es la **Dirección de Turismo**:

1. Business Manager de Turismo.
2. Dominio de producción verificado.
3. Cuenta publicitaria.
4. Instagram profesional de Turismo conectado.
5. Un solo píxel y un solo catálogo del destino.

Los prestadores no instalan su propio píxel en el micrositio municipal. Si cada uno mide por su lado, se parte la audiencia del pueblo y se mezclan políticas de datos. El prestador sigue recibiendo la consulta. Turismo se queda con la señal agregada para campañas de Visita Epuyén.

---

## 5. Catálogos recomendados

Conviene trabajar con tres inventarios, o con un catálogo de productos etiquetado si el de viaje aún no está disponible.

### 5.1 Hoteles / alojamientos

Los 30 stays. Campos mínimos del feed:

| Campo | Origen en la web |
|---|---|
| `hotel_id` | `slug` de la ficha |
| `name` | título de la ficha |
| `description` | descripción pública |
| `url` | `https://<dominio>/prestadores/<slug>/` |
| `image` | foto hero principal, URL absoluta |
| `address` / zona | dirección y zona (`El Pedregoso`, etc.) |
| `neighborhood` | zona |
| `latitude` / `longitude` | pin de la ficha o del padrón |
| precio | precio aproximado cuando exista; si no, omitir |

### 5.2 Destinos y qué hacer

Epuyén más los atractivos de la tabla de la sección 2.

Campos mínimos: `destination_id`, nombre, dirección resoluble (`Epuyén`, `Chubut`, `Argentina`), al menos una imagen, URL de la página, y `type` (`nature`, `hiking`, `culture`, `city`, etc.).

### 5.3 Gastronomía, servicios y guías

No entran bien en el catálogo de hoteles. Van en catálogo de productos o de actividades, con el mismo `slug` y la URL del micrositio.

Así se puede remarcar: “miró cabañas, mostrale dónde comer y qué hacer”.

### 5.4 Calidad del feed

El anuncio dinámico muestra lo que está en la ficha. El seed actual todavía usa en varios casos la foto genérica de alojamientos y textos cortos del tipo “Amaike en Epuyén.” Para campañas, cada ficha publicada necesita:

- foto hero propia
- descripción real
- zona
- contacto (WhatsApp, teléfono o mail)
- precio aproximado cuando el prestador lo tenga

---

## 6. Eventos para entrenar el algoritmo

La conversión de esta web es **consulta o contacto**, no compra.

| Dónde | Evento | Para qué |
|---|---|---|
| Cualquier página pública | `PageView` | Quién llega, incluso desde Instagram |
| Directorio con búsqueda o filtro | `Search` | Interés por rubro, fechas o zona |
| Micrositio `/prestadores/<slug>/` | `ViewContent` | Qué ficha concreta miró |
| Página de atractivo | `ViewContent` con ID de destino | Interés por qué hacer |
| Página Visita Epuyén o itinerario | `ViewContent` del destino | Interés por el viaje completo |
| Empieza la consulta o recorta un cupón | `InitiateCheckout` | Intención de contacto |
| Envía la consulta | `Lead` | Conversión real |
| Clic en WhatsApp, teléfono o mail | `Contact` | Salida a contacto directo |
| Clic en una recomendación cruzada | evento propio `CrossOfferClick` | Trabajo en equipo entre rubros |

`Purchase` queda fuera mientras no haya reserva confirmada con valor.

Parámetros de viaje, cuando existan:

- `content_ids`: slug o ID de destino
- `content_type`: `hotel`, `destination` o `product`, según el catálogo
- `city`: `Epuyen`
- `region`: `Chubut`
- `country`: `Argentina`
- `checkin_date` / `checkout_date` o `travel_start` / `travel_end` si el visitante eligió fechas
- `num_adults` si informó cantidad de huéspedes

En búsquedas de alojamiento, Meta pide ciudad, región y país sin abreviaturas.

Ejemplo de vista de ficha (el ID del píxel se configura; no se inventa en el código):

```javascript
fbq("track", "ViewContent", {
  content_ids: ["amaike"],
  content_type: "hotel",
  content_name: "Amaike",
  city: "Epuyen",
  region: "Chubut",
  country: "Argentina"
});
```

---

## 7. Cómo se integra en esta web

Un solo módulo de medición, compartido por el espejo y las fichas.

Capas:

| Capa | Dónde | Responsabilidad |
|---|---|---|
| Presentación | páginas de `mirror/`, plantilla de `/prestadores/<slug>/`, hub Visita Epuyén | Disparar eventos; no armar el feed |
| Aplicación | servicios de medición, feed y recomendaciones | Decidir qué evento y qué ítems mostrar |
| Infraestructura | `listings-index.json`, JSON de directorios, archivo de configuración pública | Leer inventario y escribir el feed |
| Contratos | esquemas del evento, del ítem de catálogo y de la recomendación | IDs, tipos y campos obligatorios |

Configuración pública, sin secretos en el repo:

- ID del píxel
- dominio canónico
- interruptor de medición (apagado en local si no hay consentimiento de prueba)

La Conversions API, cuando exista backend, usa un token de servidor fuera del repositorio.

Consentimiento:

1. Página de privacidad en español.
2. Aviso de cookies antes de cargar el píxel.
3. Si el visitante rechaza, no se envían eventos.
4. Nombre y email del formulario no viajan a Meta en claro. La coincidencia avanzada, si se usa, hashea y solo con consentimiento.
5. Aplica la Ley 25.326.

UTM: los anuncios aterrizan en la ficha o en Visita Epuyén con `utm_source=instagram` y `utm_campaign` de la temporada. La web conserva esos parámetros durante la visita para saber qué campaña trajo la consulta.

---

## 8. Marketing cruzado: Visita Epuyén

El píxel y el catálogo rinden si la web produce señales de destino, no solo de una cama.

### 8.1 Hub Visita Epuyén

Una página pública, por ejemplo `/visita-epuyen/`, que presente el viaje en tres bloques:

1. Dónde dormir
2. Dónde comer
3. Qué hacer

Cada bloque enlaza fichas publicadas y páginas de atractivos. Es la landing natural de campañas de destino.

### 8.2 Recomendaciones en cada micrositio

Quien abre un alojamiento ve, en la misma ficha:

- gastronomía cercana o destacada
- qué hacer en Epuyén
- si aplica, un guía o servicio útil

Quien abre un gastronómico ve alojamientos y actividades. Quien abre una guía ve actividades y dónde comer o dormir.

Criterio v1, determinístico y auditable:

1. Misma zona, si hay datos.
2. Si no, destacados publicados del rubro complementario.
3. Nunca recomendar la ficha propia ni una ficha despublicada.
4. Tope corto, por ejemplo 3 por rubro, para no tapar la consulta del prestador anfitrión.

Turismo puede fijar recomendaciones de equipo (por ejemplo un circuito de temporada). El prestador no elige borrar al vecino de su ficha en v1: la recomendación es del destino.

### 8.3 Itinerarios simples

Dos o tres recorridos editoriales, sin reserva empaquetada ni pago:

- Fin de semana en el lago
- Cultura y sabores
- Día de sendero y mesa

Cada itinerario combina al menos un stay o un “dónde dormir”, un gastronómico y un qué hacer. Sirve de contenido para Instagram y de landing con varios `ViewContent`.

### 8.4 Señales de equipo

Además de ver la ficha, la web registra:

- clic en una recomendación cruzada
- clic desde Visita Epuyén hacia una ficha
- consulta enviada después de haber mirado más de un rubro en la misma visita

Eso permite públicos del tipo “miró cabañas y no consultó” y campañas que muestren gastronomía o actividades, no solo la misma cabaña.

### 8.5 Instagram orgánico

Con el catálogo vinculado a la cuenta de Turismo se pueden etiquetar fichas en posts y reels. Ese tráfico también entrena el píxel si aterriza en el micrositio o en Visita Epuyén.

---

## 9. Públicos para usar después

Con 2 a 4 semanas de tráfico (orgánico y, si hace falta, alcance) se pueden crear:

- visitantes de 30 días
- quienes vieron un micrositio y no consultaron
- quienes enviaron `Lead` o hicieron `Contact`
- quienes miraron qué hacer
- quienes recorrieron más de un rubro
- similares de quienes consultaron

Recién entonces conviene optimizar campañas a `Lead`. Antes, el algoritmo tiene pocas conversiones reales.

---

## 10. Orden de implementación

1. Business Manager, dominio, píxel, Instagram y textos de privacidad.
2. Consentimiento y píxel en todo el sitio público y en las fichas, con `ViewContent`, `Lead` y `Contact`.
3. Feed automático desde las fichas publicadas y los atractivos.
4. Hub Visita Epuyén, recomendaciones cruzadas e itinerarios.
5. Eventos de búsqueda, fechas, cupón, WhatsApp y clic cruzado.
6. Conversions API cuando el portal esté en el dominio de producción.
7. Campañas de remarketing y de catálogo en Instagram.

El detalle de requisitos, diseño y tareas está en `openspec/changes/visita-epuyen-marketing/`. Este documento no autoriza a codear: el plan OpenSpec espera aprobación.

---

## 11. Qué queda fuera de esta etapa

- Cobrar reservas o armar paquetes pagos.
- Píxeles distintos por prestador en el micrositio municipal.
- Mandar a Meta el texto libre de la consulta.
- Elegir el string final del dominio (sigue siendo decisión municipal).
- Lanzar gasto publicitario antes de tener eventos de consulta estables.

---

## 12. Datos que Turismo tiene que aportar para implementar

- ID del píxel (o autorización para crearlo en el Business Manager).
- Dominio de producción.
- Confirmación de la cuenta de Instagram profesional.
- Lista corta de recomendaciones de temporada, si Turismo quiere fijar circuitos a mano.
- Texto legal de privacidad, o visto bueno para publicar un borrador.
