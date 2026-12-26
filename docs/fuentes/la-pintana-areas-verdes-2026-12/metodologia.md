# Áreas verdes de La Pintana (descarga del 2026-12-24)

Genera `src/data/communes/la-pintana/green-areas.ts`. Se muestran en el mapa
como capa «Áreas verdes», con su contorno y su superficie.

## Fuente

GeoPintana (Municipalidad de La Pintana), capa `AREAS_VERDES`, editada el
2026-11-23, con 486 polígonos:
https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/AREAS_VERDES/FeatureServer/0

## Qué se publica y qué no

- **353 áreas verdes** (406 polígonos, 733.990 m²), con nombre, sector y
  superficie. No hay tamaño mínimo: la más chica tiene 60 m².
- **Quedan fuera 80 polígonos**:
  - 53 franjas de la calle (veredas, bandejones y ciclovías): el municipio
    las riega, pero no son un lugar al que se va;
  - 17 jardines de edificios y sedes, que ya están en el mapa como lugar o
    no son públicos;
  - 10 polígonos sin nombre de «La Platina III».
- **No se publica** la empresa que las mantiene ni el estado de sus juegos.

## Cómo se transforma

1. Las partes con el mismo nombre a menos de 150 metros se unen en una sola
   área. Si están más lejos son plazas distintas: hay 7 nombres repetidos.
2. La **superficie** es la del polígono dibujado, redondeada a 10 m². La que
   declara la capa (`SUPERFICIE`) falta en 5 polígonos y en otros 54 difiere
   más de 50 %.
3. El marcador va en un punto interior del polígono más grande.
4. Los nombres se escriben con tildes (`docs/fuentes/ortografia.py`), y los
   que describen en vez de nombrar se acortan en `READABLE`. El original
   queda en el CSV. «José Edwards Bello» está así en el registro.
5. Se dibuja solo el borde exterior; los espacios interiores ya están
   descontados de la superficie.

## Validación

El generador se detiene si cambia la cantidad de polígonos o de exclusiones.
`src/lib/data-integrity.ts` revisa en el build ids, superficies, contornos y
que cada punto caiga en la comuna.

## Respaldo

- `areas-verdes.geojson`: los 486 polígonos de la capa con los campos que se
  usan (nombre, sector y superficies).
- `areas-verdes.csv`: cada polígono con su nombre original, su superficie
  declarada y medida, y por qué se incluye o queda fuera.

## Vigencia

El municipio edita la capa sin fecha fija. Se revisa cada tres meses.
