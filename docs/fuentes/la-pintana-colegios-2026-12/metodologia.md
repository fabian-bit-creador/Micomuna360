# Colegios de La Pintana (descarga del 2026-12-24)

Genera `src/data/communes/la-pintana/schools.ts` y respalda la fila 2026 de
la matrícula en `indicators.ts`.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| MINEDUC, Directorio Oficial de Establecimientos 2026 (archivo del 2026-10-13, datos al 30 de abril) | Nombre, dependencia, niveles con estudiantes, mensualidad, ubicación, especialidades técnicas, integración (PIE) y PACE | `mineduc-directorio-2026.csv` |
| MINEDUC, Resumen de Matrícula 2026 (archivo del 2026-10-16, datos al 30 de abril) | Matrícula por dependencia, en la comuna y la región | `mineduc-matricula-2026.csv` |
| GeoPintana, capa EQUIPAMIENTO_EDUCACIONAL (editada el 2025-11-24, 118 puntos) | Dirección y ubicación, cruzadas por RBD | `geoportal-educacion.csv` |

Huellas SHA-256 de los originales (no se guardan completos, por tamaño y
porque traen el RUT de los sostenedores):

- `Directorio-EE-oficial-2026.rar`: `bec6f93fefe1301523962033d6a1d05fa03672484755fa810bb5163a00bd9cb1`
- `Resumen-de-Matricula-EE-2026.rar`: `9195788b8611cc274a2de2d855d9369cd865ef84465fd27cab59bf04cf203146`
- Capa del geoportal (GeoJSON): `5cfe1ff9163b59ab89e37a604470a36ff7a8d80c027f36aea5d6b8c70365de90`

## Qué se publica y qué no

- **68 colegios**: los que están en funcionamiento y tienen estudiantes en
  2026. De los 84 del directorio quedan fuera 10 cerrados, 4 en receso y 2
  en funcionamiento pero sin matrícula. (La cifra de 70 establecimientos de
  «La comuna en datos» cuenta los que están en funcionamiento, como en los
  años anteriores.)
- **Niveles**: los que tienen al menos un estudiante en 2026.
- **Mensualidad**: tal como la informa MINEDUC. «Sin información» queda en
  `null` y no se muestra.
- **Especialidades**: las técnicas que el colegio imparte en 2026, con el
  nombre del diccionario de la enseñanza técnico-profesional (`SPECIALTIES`
  en el generador): 14 especialidades en 14 colegios.
- **PIE y PACE**: si el colegio tiene convenio de integración escolar (44) y
  si participa en el programa de acceso a la educación superior (2).
- **No se publican** el RUT del sostenedor, correos, teléfonos (la capa trae
  celulares y no dice de quién son).
- **Resultados** (Simce, asistencia, convivencia): se cargan aparte, en
  `../la-pintana-resultados-escolares-2026-12/`. La PAES y lo que pasa
  después de 4° medio, en `../la-pintana-egresados-2026-12/`.
- **Jardines infantiles** (JUNJI e Integra): se cargan aparte, en
  `../la-pintana-jardines-2026-12/`.

## Cómo se transforma

- Nombres y direcciones: ortografía normal, sin abreviaturas ni mayúsculas
  sostenidas, en el diccionario `READABLE` del generador.
- Ubicación: la del geoportal, igual que el resto de los lugares del mapa.

## Diferencias entre fuentes

- **Escuela Especial Vivan los Niños (RBD 26410)**: el punto de MINEDUC está
  a 3,3 km de su dirección, Los Nogales N° 02599. Se usa el del geoportal.
- **The Almond School III (RBD 26323)**: no está en la capa municipal. Se
  publica con la ubicación de MINEDUC y sin dirección.
- **Colegio Polivalente Cardenal José María Caro (RBD 25779)**: la capa lo
  trae dos veces; se usa el punto más cercano al de MINEDUC (11 m).
- En el resto, las dos fuentes difieren entre 3 y 157 metros.

## Validación

El generador se detiene si no son 68, si falta un nombre o si una ubicación
difiere más de 200 m. `src/lib/data-integrity.ts` revisa en el build ids,
fuentes, niveles y que cada colegio caiga en un sector de la comuna.

## Vigencia

El directorio sale una vez al año. Renovar a fines de 2027.
