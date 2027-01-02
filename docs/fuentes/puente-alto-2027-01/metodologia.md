# Carga de Puente Alto (2 de enero de 2027)

Extractos de las bases nacionales para Puente Alto (código 13201). Con ellos,
`python3 docs/fuentes/generadores/generar.py puente-alto` rehace los datasets de
`src/data/communes/puente-alto/` sin diferencias.

- Qué lee y qué escribe cada generador: [`../generadores/README.md`](../generadores/README.md).
- Dirección, edición y huella de cada original: `../generadores/nacionales.json`.
- Capturas por comuna: vitrina de admisión, capa de MINEDUC y mapa de JUNJI, el
  1 y 2 de enero de 2027; OpenStreetMap, el 2 de enero entre las 07:36 y las
  08:29 UTC.
- Contenido municipal (trámites, teléfonos, beneficios y oficinas): se escribió a
  mano en los datasets, con una fuente por página; las diferencias entre fuentes
  están en [`docs/comunas/puente-alto.md`](../../comunas/puente-alto.md).

## Qué se publica

193 colegios, 64 jardines, 17 centros de salud, 999 paraderos con 72 recorridos,
5 estaciones, 110 puntos de carga bip!, 132 plazas y parques, 127 locales, 97
unidades vecinales y la ejecución presupuestaria a noviembre de 2026.

## Lo que se corrigió o quedó fuera

- **Jardines**: la tabla de MINEDUC pone en Puente Alto dos jardines de Natales
  (120101 y 120102); quedan fuera. En 11 el punto se eligió a mano, porque el de
  una de las fuentes caía lejos de su dirección, hasta a 5 km («0865» leído como
  865, o una calle con el mismo nombre). Dos van con el punto de OpenStreetMap.
- **Salud**: nombres, direcciones y teléfonos según la corporación municipal.
  MINSAL mantiene nombres antiguos de calles en dos centros. El COSAM CEIF Centro
  va sin punto: el del Ministerio queda a 800 m de su dirección. Tocornal 152 no
  está en el listado municipal y no se publica.
- **Carga bip!**: 2 puntos fuera, porque su dirección no calza con su ubicación.
- **Comercio**: 30 de 157 fuera: 24 sin cambios en OpenStreetMap desde antes de
  2022, 3 repetidos en el mismo centro comercial y 3 que no son del rubro.
- **Plazas**: 6 fuera (un bandejón, recintos privados o un nombre sin confirmar)
  y 13 con el nombre corregido.
- **Presupuesto**: cada cuenta es la suma exacta de sus partes y los gastos y los
  ingresos parten del mismo monto. Las cifras son del área municipal, sin salud
  ni educación.

## Archivos

| Tema | Archivos |
|---|---|
| Territorio | `limite.geojson`, `unidades-vecinales.geojson` y `.csv` |
| Transporte | `paraderos.csv`, `recorridos.csv`, `estaciones.csv`, `carga-bip.csv`, `carga-bip-direcciones.csv` |
| Salud | `salud.csv` (Ministerio), `ajustes-salud.csv` (lo corregido, con su fuente) |
| Jardines | `jardines.csv`, `jardines-ubicacion.csv`, `jardines-nombres.csv` |
| Colegios | `colegios-directorio.csv`, `colegios-direcciones.csv`, `colegios-nombres.csv`, `colegios.csv`, `colegios-sitios.csv`, `matricula.csv`, `matricula-anual.csv` |
| Resultados | `colegios-2025-2026.csv`, `rendimiento-2025.csv`, `simce-colegios.csv`, `simce-referencias.csv`, `idps-colegios-2025.csv`, `categorias.csv` |
| Cupos | `cupos-2026.csv`, `cursos-2026.csv`, `lista-2025.csv`, `vitrina-2027.csv` |
| Después de 4° medio | `egresados-*.csv`, `paes-*.csv`, `practicas-*.csv`, `cursos-duales.csv`, `convenios.csv` |
| Lugares | `areas-verdes.geojson`, `ajustes-areas-verdes.csv`, `comercio.csv`, `comercio-revision.csv` |
| Trabajo | `censo-destinos.csv` |
| Presupuesto | `presupuesto-ejecucion.csv`, `presupuesto-informes.csv` |

Los que terminan en `-nombres`, `-direcciones` o `-revision` y los que empiezan
con `ajustes` se revisaron fila por fila (Claude, 1 y 2 de enero de 2027); los
demás salen tal cual de la base.

## Vigencia

Las fuentes nacionales se revisan a los seis meses y las municipales a los tres
(`validUntil` en cada ficha). Las listas de Metro, de la CNE y del Ministerio de
Salud cambian cada semana o a diario: conviene renovarlas más seguido.

Las huellas de estos archivos están en `SHA256SUMS.txt`.
