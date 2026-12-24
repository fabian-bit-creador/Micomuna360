# Paraderos y micros de La Pintana (descarga del 2026-12-24)

Genera `src/data/communes/la-pintana/bus-network.ts`. Se muestran en el mapa
como capa «Paraderos», y de ahí sale el dato «Micros a menos de 300 m» de los
demás lugares.

## Fuente

Programa oficial del transporte público de Santiago en formato GTFS, del
Directorio de Transporte Público Metropolitano (DTPM):

- Página: https://www.dtpm.cl/index.php/noticias/gtfs-vigente
- Archivo: https://www.dtpm.cl/descargas/gtfs/GTFS_20261226.zip
- Versión V173.20261226, que rige del 2026-12-26 al 2027-01-31.
- SHA-256: `2f048eb316028264232afb4f7caef5b9585907b472ebd9181736d03726b7ecae`

El archivo completo no se guarda en el repositorio por su tamaño; quedan los
extractos con lo que cae dentro de la comuna.

## Qué se publica y qué no

- **391 paraderos** dentro del límite comunal, con su código, su nombre, el
  sector y la unidad vecinal.
- **59 recorridos** y sus destinos (88 pares de recorrido y destino). Cada
  paradero muestra los que se detienen ahí: la mitad tiene hasta 3 y el que
  más tiene, 15.
- **Días de servicio**: 13 pares pasan solo de lunes a viernes y se avisa.
- **Sufijos del nombre**: N es nocturno (0:00 a 5:30), «c» es un recorrido
  corto o circular y «e» es expreso.
- **No se publican horarios.** Las frecuencias del archivo son un programa y
  no la hora en que pasa la micro. Cada paradero enlaza a «¿Cuándo llega?»
  de Red (`https://www.red.cl/planifica-tu-viaje/cuando-llega/?codsimt=<código>`).
- **No se publica accesibilidad**: el campo `wheelchair_boarding` viene en 0
  («sin información») en todos los paraderos.

## Cómo se transforma

1. Se toman los paraderos cuyo punto cae dentro de `boundary.ts`.
2. Se cruzan viajes, horarios y calendarios para saber qué recorridos se
   detienen en cada uno, hacia dónde y qué días.
3. El letrero del archivo pasa a un nombre legible definido en
   `DESTINATIONS` («(M)» es una estación de Metro).
4. «Micros a menos de 300 m» se calcula en línea recta desde cada lugar
   (`src/lib/buses.ts`): caminando puede ser un poco más.

## Validación

El generador se detiene si cambia la cantidad de paraderos o de recorridos,
si un paradero queda sin micros o si aparece un destino sin nombre legible.
`src/lib/data-integrity.ts` revisa en el build códigos repetidos, recorridos
inexistentes y que cada punto caiga en la comuna.

## Respaldo

- `paraderos.csv`: código, nombre y ubicación de cada paradero.
- `recorridos.csv`: qué recorridos paran en cada uno, con su letrero y sus
  días.

## Vigencia

La versión vence el **2027-01-31**; DTPM publica la siguiente en la misma
página. Para renovar: descargar el archivo y correr
`python3 docs/fuentes/la-pintana-paraderos-2026-12/generar.py <archivo.zip>`.
