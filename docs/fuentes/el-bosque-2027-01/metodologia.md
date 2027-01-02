# Carga de El Bosque (2 de enero de 2027)

Extractos de las bases nacionales para El Bosque (código 13105). Con ellos,
`python3 docs/fuentes/generadores/generar.py el-bosque` rehace los datasets de
`src/data/communes/el-bosque/` sin diferencias.

- Qué lee y qué escribe cada generador: [`../generadores/README.md`](../generadores/README.md).
- Dirección, edición y huella de cada original: `../generadores/nacionales.json`.
- Capturas por comuna: vitrina de admisión, capa de MINEDUC y mapa de JUNJI, el
  1 y 2 de enero de 2027; OpenStreetMap, el 2 de enero entre las 07:36 y las
  08:29 UTC.
- Contenido municipal (trámites, teléfonos, beneficios y oficinas): se escribió a
  mano en los datasets, con una fuente por página; las diferencias entre fuentes
  están en [`docs/comunas/el-bosque.md`](../../comunas/el-bosque.md).

## Qué se publica

89 colegios, 32 jardines, 14 centros de salud, 259 paraderos con 51 recorridos,
5 estaciones, 27 puntos de carga bip!, 43 plazas y parques, 45 locales, 63
unidades vecinales y 6 sectores.

## Lo que se corrigió o quedó fuera

- **Sectores**: salen del mapa público de la Dirección de Salud
  (`https://www.google.com/maps/d/kml?mid=1Y3UNhYIq-BBieXyiedPjQQ47-EHcDwZ0&forcekml=1`).
  Dejan sin cubrir el 18,3 % de la comuna, que es la base aérea.
- **Salud**: direcciones, teléfonos y horarios según la Dirección de Salud. El
  listado del Ministerio está desactualizado en varios: el CESFAM del sector 2
  funciona en Los Raulíes 11530 y el CECOSF Villa 4 de Septiembre se cambió a
  Picton 871, que va sin punto hasta confirmarlo.
- **Jardines**: 2 van sin número, porque el que dan las fuentes queda fuera de la
  numeración de la calle; en 5 se eligió el punto más cercano a su dirección.
- **Comercio**: 8 de 53 fuera: repetidos, sin cambios desde 2021 o de otro rubro.
- **Plazas**: 3 nombres con una errata corregida.

## Archivos

| Tema | Archivos |
|---|---|
| Territorio | `limite.geojson`, `unidades-vecinales.geojson` y `.csv`; `sectores.kml` y `sectores.csv` (Dirección de Salud) |
| Transporte | `paraderos.csv`, `recorridos.csv`, `estaciones.csv`, `carga-bip.csv`, `carga-bip-direcciones.csv` |
| Salud | `salud.csv` (Ministerio), `ajustes-salud.csv` (lo corregido, con su fuente) |
| Jardines | `jardines.csv`, `jardines-ubicacion.csv`, `jardines-nombres.csv` |
| Colegios | `colegios-directorio.csv`, `colegios-direcciones.csv`, `colegios-nombres.csv`, `colegios.csv`, `colegios-sitios.csv`, `matricula.csv`, `matricula-anual.csv` |
| Resultados | `colegios-2025-2026.csv`, `rendimiento-2025.csv`, `simce-colegios.csv`, `simce-referencias.csv`, `idps-colegios-2025.csv`, `categorias.csv` |
| Cupos | `cupos-2026.csv`, `cursos-2026.csv`, `lista-2025.csv`, `vitrina-2027.csv` |
| Después de 4° medio | `egresados-*.csv`, `paes-*.csv`, `practicas-*.csv`, `cursos-duales.csv`, `convenios.csv` |
| Lugares | `areas-verdes.geojson`, `ajustes-areas-verdes.csv`, `comercio.csv`, `comercio-revision.csv` |
| Trabajo | `censo-destinos.csv` |

Los que terminan en `-nombres`, `-direcciones` o `-revision` y los que empiezan
con `ajustes` se revisaron fila por fila (Claude, 1 y 2 de enero de 2027); los
demás salen tal cual de la base.

## Vigencia

Las fuentes nacionales se revisan a los seis meses y las municipales a los tres
(`validUntil` en cada ficha). Las listas de Metro, de la CNE y del Ministerio de
Salud cambian cada semana o a diario: conviene renovarlas más seguido.

Las huellas de estos archivos están en `SHA256SUMS.txt`.
