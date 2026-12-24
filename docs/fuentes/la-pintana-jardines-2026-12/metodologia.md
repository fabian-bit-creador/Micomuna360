# Jardines infantiles y salas cuna de La Pintana (descarga del 2026-12-24)

Genera `src/data/communes/la-pintana/nurseries.ts`. Se muestran en el mapa
como categoría «Jardines infantiles».

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| MINEDUC, Resumen de Matrícula en Educación Parvularia 2025 (datos al 31 de agosto de 2025) | Qué jardines JUNJI e Integra funcionan, sus niveles y cuántos niños y niñas tienen | `mineduc-parvularia-2025.csv` |
| GeoPintana, capa EQUIPAMIENTO_EDUCACIONAL (editada el 2025-11-24, 118 puntos) | Dirección, ubicación y quién lo administra | `geoportal-jardines.csv` |

Huellas SHA-256 de los originales, que no se guardan completos:

- `Resumen-Educacion-Parvularia-2025.rar`: `5c62342d656e71eca8e7acd66ddf268694d0f9a5b8156d187dbda236ef0067c9`
- CSV que contiene: `dca9d0d6ca47f0688dfbd4bf7aecc14a847f11ad3cffb261ec817d35df435910`
- Capa del geoportal (GeoJSON): `804456e44d49cac1a09b0bea4b9cf9835c0b17fd812cb197bed8fbc38be8da43`

## Qué se publica y qué no

- **38 jardines**: 23 de JUNJI y 15 de Integra. Son los que están en las dos
  fuentes a la vez.
- **Niveles**: sala cuna, nivel medio y transición, si tienen al menos un
  niño o niña inscrito.
- **Matrícula**: solo el total, y desde 10 niños (Caviahue tiene menos y no
  se muestra). El desglose por sexo y edad no se guarda ni se publica.
- **Quién lo administra**: solo cuando la capa nombra a una institución
  distinta de JUNJI o Integra. En cuatro (Cedin, El Roble, Mundo Activo y
  San Daniel) la capa dice Municipalidad, pero la educación municipal pasó
  al Servicio Local Del Pino en 2025: se deja sin publicar hasta confirmarlo.
- **No se publican** cuatro puntos de la capa municipal que no están en la
  lista del ministerio ni indican quién los administra: Duende Travieso, La
  Esperanza del Ombú, Matilde Ulloa y Santo Tomás de Sofía Eastman 10735.
- Horarios y teléfonos: ninguna de las dos fuentes los trae.

## Diferencias entre fuentes

La columna de comuna de la tabla del ministerio tiene errores en Integra:

- **Santiago Bueras, San Gregorio y Yungay** figuran en La Pintana, pero su
  código es de la serie de La Granja (1316) y no están en la capa municipal.
  Se dejan fuera.
- **Villa Las Américas** (figura en La Reina), **Kumelén** y **Semillita de
  Esperanza** (figuran en Las Condes) tienen código de La Pintana (1317) y
  están en la capa municipal con dirección en la comuna. Se incluyen.

La capa repite el jardín San Rafael y escribe «Munto Activo» por Mundo
Activo; se corrige.

## Validación

El generador se detiene si no son 38, si cambia la lista de casos con otra
comuna o si uno no está en la capa. `src/lib/data-integrity.ts` revisa en el
build ids, fuentes, niveles y que cada punto caiga dentro de la comuna.

## Vigencia

El ministerio publica esta tabla una vez al año, a comienzos del siguiente.
