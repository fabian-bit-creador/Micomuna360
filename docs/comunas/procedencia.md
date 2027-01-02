# Qué se tomó del trabajo de Diego Quintana

Diego Quintana desarrolló una versión del sitio con Puente Alto, San Ramón y El
Bosque a partir de este mismo repositorio (commit `2f97e66`). Fabián entregó el
respaldo y pidió integrar lo valioso. Este documento deja constancia de qué
partes vienen de ahí, qué se corrigió y qué no se usó. El detalle por comuna
está al final de `puente-alto.md`, `san-ramon.md` y `el-bosque.md`.

Material revisado: el árbol `4a12968b6b0e3e64a60bc509781ea946520d44ea`, con 66
archivos distintos del punto de partida. Se leyó aparte y como dato: no se
ejecutaron sus scripts, no se fusionó su rama y no se copiaron su
configuración, sus dependencias ni sus instrucciones.

## Lo común a las tres comunas

| Parte | Reutilizado | Corregido o mejorado | Descartado |
|---|---|---|---|
| Estructura | La idea de una fábrica con valores vacíos para no repetir campos | `emptyCommuneData()` entrega valores nuevos en cada llamada y sirve a todas las comunas, también a La Pintana | Las copias por comuna de fuentes y textos nacionales |
| Visibilidad | Mostrar las comunas en el portal y en el selector | El estado editorial va aparte: un borrador no existe en producción, ni por su URL, ni en el buscador, el sitemap, las descargas o el comparador | Publicarlas junto con el código |
| Portal | Las comunas en tarjetas y un acceso al comparador | Cada tarjeta lleva a la portada de su comuna y muestra su contorno oficial, como la de La Pintana. Los textos salen de lo que de verdad tiene cada una | Las tarjetas que llevaban a `/finanzas#…` |
| Beneficios | Separar lo nacional de lo municipal, y los cinco temas: Registro Social de Hogares, personas mayores, empleo, emprendimiento y vivienda | 29 beneficios del Estado, cada uno con requisitos, fechas y enlace a su ficha | Los enlaces a la portada de ChileAtiende |
| Límites | La misma fuente oficial: División Político Administrativa 2023 | Se generan desde la descarga nacional, con su huella, para cualquier comuna. Se suman las unidades vecinales | Un archivo de límites por grupo de comunas |
| Puntos del mapa | La regla de dejar sin marcador un lugar sin punto confiable, y el botón «Buscar la dirección en Maps» para esos casos | Los centros de salud usan las coordenadas del Ministerio de Salud; el resto, OpenStreetMap revisado a mano | Las respuestas de Nominatim: un punto quedaba a 1,2 km |
| Indicadores | La descarga de SINIM de la región y la regla de no mostrar la cobertura de salud si la comuna dejó de informarla | Se compararon año por año: las cifras coinciden todas. Se suman población del Censo 2024 y pobreza CASEN 2024 | — |
| Comparador de finanzas | La página `/finanzas`, las vistas total y por habitante, la tabla de cifras exactas, el documento y la fecha de cada monto | Se suma lo que entró y lo que se gastó en 2023, 2024 y 2025, aparte del presupuesto. Años y escalas salen de los datos, no divide por cero, funciona con cualquier número de comunas y nombra a la que no tiene el dato | El orden por monto, las escalas fijas y San Ramón 2017 junto a cifras de 2026 |
| Fotos | Las seis, con su autor, licencia y enlace | Vueltas a bajar del original, en WebP y con su lugar en el mapa. Se suman 13 | — |
| Teléfonos | Los siete números municipales y de salud | Un solo formato en todo el sitio; los nacionales se escriben una vez | — |
| Pruebas | Las dos que agregó (portal y mapas de las tres comunas) | Recorren cualquier comuna del registro, en los dos modos | Los textos fijos de tres comunas |
| Dominio y configuración | — | — | La dirección de su copia, sus ajustes de Playwright y del sitio |

## Licencias

- **Fotos**: Wikimedia Commons, con la licencia leída en la página de cada
  archivo. El crédito aparece bajo la foto.
- **OpenStreetMap**: licencia ODbL; se cita en el mapa, en las fichas y en las
  descargas.
- **Datos públicos**: cada uno con la institución, el enlace y la fecha de
  revisión en `sources.ts`.
