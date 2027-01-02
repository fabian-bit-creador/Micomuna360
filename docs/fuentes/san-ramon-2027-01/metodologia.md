# Carga de San Ramón (2 de enero de 2027)

Extractos de las bases nacionales para San Ramón (código 13131). Con ellos,
`python3 docs/fuentes/generadores/generar.py san-ramon` rehace los datasets de
`src/data/communes/san-ramon/` sin diferencias.

- Qué lee y qué escribe cada generador: [`../generadores/README.md`](../generadores/README.md).
- Dirección, edición y huella de cada original: `../generadores/nacionales.json`.
- Capturas por comuna: vitrina de admisión, capa de MINEDUC y mapa de JUNJI, el
  1 y 2 de enero de 2027; OpenStreetMap, el 2 de enero entre las 07:36 y las
  08:29 UTC.
- Contenido municipal (trámites, teléfonos, beneficios y oficinas): se escribió a
  mano en los datasets, con una fuente por página; las diferencias entre fuentes
  están en [`docs/comunas/san-ramon.md`](../../comunas/san-ramon.md).

## Qué se publica

37 colegios, 14 jardines, 8 centros de salud, 213 paraderos con 40 recorridos,
2 estaciones, 22 puntos de carga bip!, 21 plazas y parques, 17 locales y 25
unidades vecinales.

## Lo que se corrigió o quedó fuera

- **Jardines**: «Mis Primeros Pasitos» (131512) no tiene dirección en ninguna
  fuente pública y no se publica. Belén va sin número: el que dan las fuentes no
  existe en ese tramo de la calle.
- **Salud**: el SAPU San Ramón va en la ficha del CESFAM Dr. Salvador Allende.
  El Ministerio lo ubica a 590 m de su propia dirección, que es la del CESFAM.
- **Comercio**: 1 de 18 fuera, porque no es un supermercado.
- **Plazas**: 2 nombres con una errata corregida.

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

Los que terminan en `-nombres`, `-direcciones` o `-revision` y los que empiezan
con `ajustes` se revisaron fila por fila (Claude, 1 y 2 de enero de 2027); los
demás salen tal cual de la base.

## Vigencia

Las fuentes nacionales se revisan a los seis meses y las municipales a los tres
(`validUntil` en cada ficha). Las listas de Metro, de la CNE y del Ministerio de
Salud cambian cada semana o a diario: conviene renovarlas más seguido.

Las huellas de estos archivos están en `SHA256SUMS.txt`.
