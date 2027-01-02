# Puente Alto

Estado editorial: **borrador** (se ve solo en la vista previa). Código 13201.
Fuentes de la comuna en `src/data/communes/puente-alto/sources.ts`; respaldos
en `docs/fuentes/puente-alto-2027-01/`.

## Qué tiene

28 trámites, 39 teléfonos (33 propios), 78 lugares (18 de salud y 5 estaciones
incluidos), 12 beneficios municipales y los 29 del Estado, 193 colegios, 64
jardines infantiles, 999 paraderos con 72 recorridos, 110 puntos de carga bip!,
132 áreas verdes, 127 locales, 97 unidades vecinales, indicadores, balance y 9
fotos. Es la única de las tres con página de transparencia: presupuesto, gasto
hasta noviembre de 2026 y 22 informes. Sin deportes, agenda ni
historia.

## Decisiones y correcciones

- **Dirección Social del Hogar**: la guía de trámites dice Santa Elena 358 y el
  directorio telefónico José Manuel Irarrázaval 0185. Se publican ambos
  lugares con lo que cada página afirma; conviene confirmarlo por teléfono.
- **Alumbrado público**: dos páginas municipales dan números distintos
  (2 2731 5942 y 2 2810 1942). Se publica 2 2810 1942.
- **Pensión Garantizada Universal**: la guía municipal todavía cita el 60 % más
  vulnerable. Se usa la ficha vigente de ChileAtiende.
- **Certificados de Obras**: los montos publicados son ambiguos; no se muestran.
- **Centros de Bajos de Mena y El Encuentro, y Bibliotrén**: publican solo
  celulares que pueden ser de una persona; no se copiaron.
- **Canchas**: se cargaron los recintos que tienen punto en OpenStreetMap. Los
  horarios del sistema de reservas parecen valores por omisión y no se
  publican.
- **Puntos calculados entre dos números de la misma cuadra**: Santa Elena 358,
  Clavero 330, Irarrázaval 0185, La Lechería 3162, Valle Central 1037, Luis
  Matte Larraín 02472, Eduardo Cordero 0101 y Rada de Iquique 1245.

## Pendiente

- **Sectores de gestión territorial** (18): la municipalidad publica solo un
  dibujo. Pedir la capa a SECPLA por Transparencia. Mientras tanto el mapa usa
  las 97 unidades vecinales del Ministerio de Desarrollo Social.
- **Deportes**: 131 de los 139 talleres terminaron el 2026-12-31, así que la
  sección sigue apagada. Cuando publiquen la temporada 2027, los datos salen de
  `https://api.vitalmoveglobal.com/td-pte-alto/obtener-talleres-publicos` y
  `.../cd-pte-alto/complejos-deportivos`.
- **Portal de datos abiertos** (`datos.mpuentealto.cl`): las fichas responden
  error 500 (265770, 265756, 265751, 265750, 265749, 265755 y 110360). Volver a
  intentar.
- **Traspaso de colegios** al Servicio Local «Los Viñedos»: postergado al
  1-1-2028; revisar los nombres de sostenedor ese año.
- **Ferias libres**: en OpenStreetMap hay tres sin confirmar (w1291608049,
  w836568214 y w1299849744). Falta una fuente municipal con días y calles.
- **Canchas sin punto**: Hornito, Luis Matte, Humberto Díaz Casanueva, El
  Mediero, Pedro Aguirre Cerda, Cerro Morado, Villa Independencia, San
  Gerónimo, Nonato Coo y Geo Park.
- **Horarios de los CESFAM**: revisar en `cmpuentealto.cl`.
- **Historia**: la plataforma municipal «Patrimonio Puente» es un buen punto de
  partida para la sección.
- **Certificados incompletos**: `mpuentealto.reservandotuhora.cl` (hora para
  licencias; vence el 2027-01-28) y `portal2.insico.cl` (exención del aseo) no
  entregan la cadena completa. Algunos teléfonos antiguos pueden mostrar un
  aviso; conviene contárselo a la municipalidad.

## Qué se hizo con el trabajo de Diego Quintana

Lo común a las tres comunas está en `procedencia.md`.

| Parte | Reutilizado | Corregido | Descartado | Pendiente |
|---|---|---|---|---|
| Trámites | Sus 4 accesos: catálogo, hora para la licencia, certificados de Obras y contacto | 28 fichas con para quién es, qué llevar, dónde y enlace directo | Tres accesos distintos que abrían la misma portada | Montos de los certificados de Obras |
| Teléfonos | Mesa central, Oficina de Informaciones y CESFAM Villaseca, comprobados | 33 números propios. El 133 pasa a la lista nacional de emergencias | — | Centro de Extensión de Bajos de Mena y Bibliotrén no publican uno propio |
| Lugares | Los 9, con la misma dirección y teléfono | 78 lugares. Seis de sus siete CESFAM indican además que son SAPU, y el Villaseca, SAR | — | Horarios de los CESFAM |
| Puntos del mapa | La municipalidad | La Dirección de Desarrollo Comunitario (Irarrázaval 0185) estaba junto al N.º 991, a 1,2 km | Los de salud: coincidían (a menos de 50 m), pero ahora citan al Ministerio de Salud | 9 lugares sin punto confirmado |
| Fotos | Plaza de Armas y Pueblito de Las Vizcachas | La del Pueblito aparece en la ficha del parque. Se suman 7 | — | Fotos de los CESFAM y de los centros comunitarios |
| Finanzas | Presupuesto 2026: $153.761 millones | La fuente pasa a ser el decreto que lo aprobó (N.º 3100, del 18-12-2025). Se distinguen los 568.086 habitantes del Censo 2024 de los 671.142 de la proyección 2025 | — | Presupuesto 2027: no estaba publicado el 2027-01-02 |
