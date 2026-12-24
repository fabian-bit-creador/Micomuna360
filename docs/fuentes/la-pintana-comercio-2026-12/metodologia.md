# Comercio de La Pintana (descarga del 2026-12-24)

Genera `src/data/communes/la-pintana/commerce.ts`: los principales locales
(mapa y página `/comercio`) y a qué se dedican los negocios de la comuna.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| GeoPintana, capa `EQUIPAMIENTO_SERVICIOS` (editada el 2025-12-04, 49 registros) | Nombre, dirección y ubicación de los locales | `geoportal-servicios.csv` |
| GeoPintana, capas de `PATENTES` (editadas el 2026-06-27) | Cuántas patentes hay por actividad y por sector | `patentes-por-rubro.csv`, `patentes-por-sector.csv` |

## Datos personales

La capa de patentes trae RUT, nombre y dirección de cada titular. **Nunca se
descargó fila por fila**: se consultaron solo conteos agrupados
(`groupByFieldsForStatistics` por `ACT_COMER` y por `SECTOR`). Tres textos de
actividad incluían nombres de personas, así que del texto se guarda
únicamente la palabra que define el rubro.

## Qué se publica y qué no

**Los principales: 31 locales** (4 supermercados y centros comerciales, 11
farmacias, 4 bancos y cajas, 5 bencineras, 3 plantas de revisión técnica y 4
servicios). Van en orden alfabético por grupo: es información, no publicidad
ni un ranking. «Principales» son los que el municipio registra en su capa de
servicios.

- **18 registros quedan fuera**: 17 oficinas municipales y centros
  comunitarios, y Telefónica, que comparte dirección con el Departamento de
  Salud y no consta que atienda público.
- **No se publican horarios ni teléfonos**: la capa no trae horarios, y sus
  teléfonos no se publican hasta confirmarlos con otra fuente.

**Patentes: 2.521** (994 comerciales, 1.163 de microempresa familiar, 299 de
alcoholes y 65 industriales).

- Los rubros se cuentan sobre las comerciales y las de microempresa (2.157).
  882 son almacenes: 41 %, «4 de cada 10».
- Un mismo local puede tener más de una patente, por eso se habla de patentes
  y no de negocios.
- El sector lo indica la capa en todas menos 30, que se suman aparte.

## Cómo se transforma

1. La actividad es un texto libre («ALMACÉN, BAZAR Y PAQUETERÍA»). Cada
   patente se cuenta una vez, en el rubro de la primera palabra reconocida;
   la lista está en `RUBROS`. Lo que no calza va a «Otros rubros».
2. «CENTRO CIVICO» y «SUBCENTRO DE EQUIPAMIENTO METROPOLITANO» se suman al
   sector Centro: toda la zona que ocupan cae dentro de ese sector.

## Diferencias entre fuentes

Se comparó con OpenStreetMap (2026-12-24):

- **Santa Rosa 10801**: el registro dice Petrobras; OpenStreetMap, Aramco. Se
  muestra como «Bencinera de Santa Rosa 10801», con las dos versiones.
- **Gabriela 03480**: el registro no indica la marca; OpenStreetMap la nombra
  Modena Combustibles.
- **Copec «Gabriela 13010»**: esa numeración es de Santa Rosa, donde también
  la ubica OpenStreetMap. Se corrige y se avisa.
- **Farmacia del Dr. Simi**: el registro repite la dirección de Farmacia
  Lanvar (Patagonia 12811) y OpenStreetMap la ubica en Santa Rosa 12830. Se
  publica sin dirección.
- OpenStreetMap tiene un supermercado Ekono que no está en el registro: no se
  publica.

## Validación

El generador se detiene si cambia el registro de servicios, la cantidad de
patentes de cada tipo o si aparece un sector desconocido.
`src/lib/data-integrity.ts` revisa en el build ids, ubicación y que los
rubros y los sectores sumen el total.

## Vigencia

Se revisa cada tres meses.
