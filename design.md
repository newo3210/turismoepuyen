# Diseño de los micrositios

Este documento define el diseño de las fichas públicas de Turismo Epuyén (`/prestadores/<slug>/`). Sirve para rediseñar esos micrositios. No describe el portal de carga ni la consola de Turismo, salvo donde la ficha depende de lo que el prestador guarda.

La referencia visual se tomó el 25 de diciembre de 2026 de una ficha pública de alojamiento en Epuyén: [Nómades, loft entero](https://www.airbnb.com.ar/rooms/40755147). De esa página se toma la estructura de lectura. No se copian marca, textos, fotos, iconografía, tipografía ni el flujo de reserva.

## Qué hace un micrositio

Un visitante abre la ficha de un prestador, entiende el lugar en pocos segundos, recorre fotos y datos, y manda una consulta. En alojamientos también elige fechas y puede recortar un cupón. El sitio no cobra, no reserva en el acto y no pide cuenta al turista.

La misma plantilla cubre los cuatro rubros: alojamiento, gastronomía, servicio y guía. El alojamiento muestra capacidad, ambientes, calendario y reglas. Los otros rubros ocultan esos bloques y dejan descripción, fotos, contacto y consulta.

## Qué se toma de la ficha observada

La ficha de Nómades ordena la decisión así:

1. Título y acciones secundarias arriba.
2. Mosaico de fotos con una imagen grande y cuatro menores.
3. Tipo de lugar, capacidad y una línea de datos.
4. Columna de lectura a la izquierda y tarjeta de acción fija a la derecha.
5. Destacados cortos con icono, título y una frase.
6. Descripción recortada, con un control para leer el resto.
7. Ambientes para dormir, cada uno con foto y camas.
8. Comodidades en grilla de dos columnas, con modal para el listado completo.
9. Calendario de disponibilidad dentro de la página.
10. Ubicación con texto y mapa.
11. Bloque de quien atiende.
12. Reglas y condiciones al final.

En escritorio la tarjeta de la derecha sigue visible al bajar. Pasado el mosaico aparece una barra interna con anclas: Fotos, Prestaciones, Evaluaciones, Ubicación. Más abajo esa barra suma precio y el botón principal.

En el teléfono la primera foto ocupa el ancho, con contador `1 / 41`. El título y los datos van debajo, sobre una hoja blanca de esquinas superiores redondeadas. Precio y botón quedan fijos abajo mientras se lee.

Esa jerarquía es la que conviene a Epuyén: primero la foto, después qué es y dónde está, después el detalle, y la consulta siempre a mano.

## Qué no entra en nuestros micrositios

- Logo, nombre, color magenta, tipografía Airbnb Cereal, estrellas, laureles y sellos de “favorito” o “porcentaje de los mejores”.
- Evaluaciones, histograma, comentarios de huéspedes y perfil social del anfitrión. Hoy no hay reseñas propias.
- Botón Reservar, cobro, “no se cobra todavía”, descuentos de último minuto y precio total de la estadía.
- Guardar en favoritos, denunciar anuncio, pie de marketplace y enlaces a otras ciudades.
- Traducción automática del texto del prestador.
- Textos, fotos o nombres de la ficha de referencia.

El botón principal dice **Enviar consulta**. El precio es aproximado y lo escribe el prestador. Debajo se lee que no se cobra online.

## Identidad visual

Los micrositios usan la misma identidad que el sitio de Turismo, no la de un marketplace externo.

| Token | Valor | Uso |
|---|---|---|
| Tinta | `#150E1F` | Títulos y texto principal |
| Texto suave | `#584D66` | Datos secundarios, notas |
| Fondo | `#F3F1F6` | Fondo de página |
| Papel | `#FFFFFF` | Superficie de la ficha y de la tarjeta |
| Verde | `#165506` | Botón principal, enlaces, precio |
| Lago | `#1688A3` | Cupón y acentos secundarios |
| Línea | `rgba(21, 14, 31, 0.12)` | Bordes y divisores |

Tipografía:

- Cuerpo y datos: Source Sans Pro.
- Título de la ficha: Playfair Display.
- El título no usa Anton ni un tamaño de portada. En la ficha observada el `h1` mide 26 px y peso medio; acá el título puede ser un poco mayor, pero tiene que caber en una o dos líneas.

Forma:

- Fondo de página lavanda gris, ficha sobre blanco, sin el recuadro grueso que hoy envuelve toda la plantilla.
- Fotos con esquinas redondeadas, cerca de 12 px en el mosaico.
- Botón principal verde, texto blanco, alto cómodo, radio 8 px como el resto del sitio. No se usa la pastilla magenta.
- Iconos de línea, un solo trazo, color tinta. Cada comodidad muestra icono y nombre.
- Separación entre bloques con aire y una línea fina, no con cajas anidadas.

## Escritorio

Ancho útil máximo: 1120 px, centrado, con margen lateral.

Orden de arriba hacia abajo:

1. Encabezado del sitio: logo de Turismo Epuyén y vuelta al directorio del rubro. El micrositio no inventa una navegación distinta.
2. Fila de título: nombre a la izquierda; a la derecha, Compartir y, si hace falta, un enlace al directorio. Compartir copia o usa el menú del sistema. No hay Guardar.
3. Mosaico de hasta 5 fotos hero.
4. Debajo del mosaico, a la izquierda: tipo de lugar y zona. En alojamiento: huéspedes, dormitorios, camas y baños, separados por punto medio.
5. Grilla de dos columnas. Izquierda cerca del 62 %. Derecha, tarjeta de consulta cerca del 34 %, fija bajo el encabezado mientras haya scroll.
6. La tarjeta muestra precio aproximado, nota de que no se cobra online, cupón si hay uno vigente, formulario y WhatsApp, teléfono y email.

La tarjeta no lleva borde pesado. Fondo blanco, sombra suave, radio 12 px, padding 24 px.

Cuando el visitante pasa el mosaico, una barra bajo el encabezado muestra anclas: Fotos, Comodidades, Ubicación, Consulta. En pantallas angostas esa barra no se muestra; el botón fijo de abajo alcanza.

## Mosaico y recorrido fotográfico

Con 5 fotos hero, el mosaico es una grilla de 2 filas:

- La foto principal ocupa la columna izquierda y las dos filas.
- Las otras cuatro ocupan un bloque de 2 por 2 a la derecha.
- Separación de 8 px.
- Alto total cercano a 420 px en escritorio.
- La última foto lleva el botón **Mostrar todas las fotos**.

Si hay menos de 5 fotos, la principal sigue siendo la más grande y las demás completan el costado. Con una sola foto, esa foto ocupa el ancho del mosaico. No se dejan huecos grises.

Al abrir el recorrido, la página pasa a una vista propia:

- Volver, título **Recorrido fotográfico**, Compartir.
- Arriba, miniaturas de cada ambiente con su nombre. Al tocar una, la vista baja a ese ambiente.
- Cada ambiente tiene nombre a la izquierda y fotos a la derecha, en una o dos columnas según la cantidad.
- Si el prestador cargó una nota de camas, aparece bajo el nombre.
- Los ambientes sin fotos no se muestran.
- Escape o Volver cierra el recorrido y devuelve el scroll de la ficha.

Límites vigentes: 5 fotos hero, 8 ambientes, 6 fotos por ambiente, 3 banners, 1 avatar.

## Columna de lectura

Después de los datos de capacidad, el orden es:

1. **Quién atiende.** Avatar redondo, nombre y la línea “Anfitrión en Epuyén”, o “Atiende en Epuyén” fuera de alojamiento. Idiomas si están cargados.
2. **Destacados.** Hasta cuatro ítems con icono. En alojamiento salen de los destacados de ubicación y de reglas que el prestador ya eligió, por ejemplo vista, mascotas o llegada autónoma. Cada uno tiene título corto y una frase. Si no hay datos, el bloque no aparece.
3. **Descripción.** Texto del prestador. Si supera unas 8 líneas, se corta y aparece **Mostrar más**.
4. **Dónde vas a dormir.** Solo alojamiento y solo si hay ambientes con foto o nota de camas. Tarjetas horizontales: foto, nombre del ambiente, camas.
5. **Qué ofrece este lugar.** Hasta 10 comodidades en dos columnas, icono y nombre. Si hay más, **Mostrar las N comodidades** abre un modal. El modal agrupa por categoría, permite buscar y lista aparte lo que el lugar no ofrece cuando ese dato exista. Cerrar con la cruz o Escape.
6. **Prestaciones.** Mismo patrón, para desayuno, traslados u otros servicios del catálogo. Si el rubro no tiene prestaciones, el bloque no aparece.
7. **Promociones.** Hasta 3 banners con foto y texto corto, después de las prestaciones.
8. **Disponibilidad.** Solo alojamiento. Calendario de dos meses. Las noches no disponibles se ven tachadas o apagadas y no se pueden elegir. Cambiar fechas en el calendario actualiza la tarjeta de consulta, y al revés.
9. **Dónde vas a estar.** Zona, dirección aproximada y mapa embebido si hay coordenadas. El pin puede ser aproximado. Debajo, enlace para abrir la ruta. Si no hay coordenadas, queda el texto y no se muestra un mapa vacío.
10. **Qué tenés que saber.** Reglas de estadía: mascotas, familias, cancelación, llegada. Solo lo que el prestador marcó. Sin datos, no hay bloque.

Las secciones vacías se omiten. Un título sin contenido no se muestra.

## Tarjeta de consulta

Campos, en este orden:

- Precio aproximado, o “Consultar precio” si el prestador no cargó uno.
- Nota: “Precio aproximado. No se cobra online.”
- Cupón vigente, si existe: título, condiciones cortas y **Recortar**. Recortar solo marca el cupón en esta visita. El stock baja al enviar la consulta, una vez por email.
- Nombre, email, mensaje.
- En alojamiento: llegada, salida y huéspedes. La salida tiene que ser posterior a la llegada. Un rango que pisa una noche ocupada no se envía y el error se lee junto al formulario.
- Botón **Enviar consulta**.
- Contacto directo: WhatsApp, teléfono y email, solo los que existan.

Al enviar bien, la tarjeta muestra “Consulta enviada.” Si había cupón, muestra el código y el QR en la misma tarjeta. El formulario no se borra hasta que la consulta quedó guardada.

## Teléfono

Hasta 800 px de ancho:

- El mosaico se reemplaza por la foto principal a ancho completo, alto cercano a 280 px, con contador `1 / N`. Deslizar cambia de foto. Tocar abre el recorrido.
- Compartir queda sobre la foto, arriba a la derecha.
- El contenido sube sobre la foto con esquinas superiores redondeadas.
- Título, tipo de lugar y datos van centrados o alineados a la izquierda, con la misma jerarquía que en escritorio.
- La tarjeta de consulta deja de ser columna. Precio y **Consultar** quedan en una barra fija abajo. Consultar lleva el foco al formulario, que está al final de la lectura o se abre en una hoja.
- La barra inferior no tapa el último bloque: la página reserva ese alto.
- Comodidades, ambientes y calendario pasan a una columna.

## Variantes por rubro

| Bloque | Alojamiento | Gastronomía | Servicio | Guía |
|---|---|---|---|---|
| Mosaico y recorrido | Sí | Sí | Sí | Sí |
| Huéspedes, camas, baños | Sí | No | No | No |
| Dónde vas a dormir | Sí | No | No | No |
| Calendario y fechas en la consulta | Sí | No | No | No |
| Reglas de estadía | Sí | No | No | No |
| Comodidades | Sí | Reducido | Reducido | Reducido |
| Precio aproximado | Sí | Si está cargado | Si está cargado | Si está cargado |
| Cupón | Si hay vigente | Si hay vigente | Si hay vigente | Si hay vigente |
| Consulta sin fechas | No | Sí | Sí | Sí |

El directorio de cada rubro sigue abriendo esta misma ficha cuando está publicada.

## Estados

- **Carga.** Se ve el encabezado y un esqueleto del mosaico. No aparece un formulario vacío.
- **No publicada o inexistente.** “Esta ficha no está disponible.” y un enlace para volver. No se filtran datos del prestador.
- **Sin fotos.** El título y los datos suben. No se muestra un mosaico gris.
- **Sin precio.** La tarjeta dice “Consultar precio”.
- **Cupón vencido o sin stock.** No se muestra.
- **Error de envío.** El mensaje queda en la tarjeta, en el color de error ya usado por el portal, y los datos escritos se conservan.
- **Consulta enviada.** Confirmación, y código con QR si se usó cupón.

## Datos que la ficha ya puede mostrar

La plantilla lee lo que el prestador guarda hoy: título, descripción, nombre y avatar, precio aproximado, zona, dirección, contacto, coordenadas, fotos hero, banners, ambientes, camas, comodidades, prestaciones, reglas, idiomas, destacados, noches no disponibles y cupones.

No hace falta un dato nuevo para aplicar este diseño. Reseñas, favoritos y pago quedan fuera mientras no existan en el producto.

## Estado actual de la ficha

La ficha publicada hoy ya tiene mosaico, datos de estadía, descripción, comodidades, recorrido, precio, cupón y consulta. Todavía se lee como un formulario dentro de un recuadro:

- El título y las fotos quedan dentro de una tarjeta con borde, sobre fondo lavanda.
- El mosaico es bajo y la foto principal no domina la primera pantalla.
- El recorrido fotográfico está al final de la columna, no en una vista propia abierta desde “Mostrar todas las fotos”.
- Las comodidades se listan enteras, sin vista previa de dos columnas ni modal.
- La descripción no se recorta.
- El mapa es un enlace, no un bloque de ubicación.
- En el teléfono el mosaico pasa a una columna y la consulta queda debajo, sin barra fija.
- No hay barra de anclas al hacer scroll.

El rediseño corrige esa lectura. No cambia el alta de prestadores, la publicación ni las reglas de consulta y cupón.

## Criterio de listo

Una ficha de alojamiento publicada, vista en escritorio y en teléfono, cumple este diseño cuando:

- La primera pantalla muestra título, mosaico y la tarjeta o la barra de consulta.
- “Mostrar todas las fotos” abre el recorrido por ambientes y se puede cerrar.
- Las comodidades se ven en dos columnas y el listado completo abre en un modal.
- El calendario y la tarjeta comparten las mismas fechas, y una noche ocupada no se puede consultar.
- Enviar la consulta muestra la confirmación; con cupón recortado, también el código y el QR.
- Una ficha de gastronomía no muestra fechas, camas ni calendario.
- Una ficha despublicada no muestra datos del prestador.
- Colores, tipografías y botón principal son los de Turismo Epuyén.
- No aparece ningún elemento de marca, reserva o reseña de la ficha usada como referencia.
