# Colegios técnicos: prácticas, cursos duales y convenios (2026-12-26)

Genera `src/data/communes/la-pintana/technical-links.ts` para los 14 colegios
con especialidad. Lo que publican los colegios y sus fundaciones está en
`technical-notes.ts`, escrito a mano con su fuente.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| MINEDUC, Practicantes y titulados técnico-profesional 2024 y 2025 | Dónde hicieron su práctica quienes la aprobaron | `practicas-resumen.csv`, `practicas-organizaciones.csv` |
| MINEDUC, Matrícula por estudiante 2026 | Cursos duales registrados | `cursos-duales.csv` |
| INACAP, Articulación directa, admisión 2027 | Colegios y especialidades con convenio | `convenios.csv` (transcrito) |
| Duoc UC, Acuerdo de articulación con MINEDUC, admisión 2027 | Colegios y especialidades con convenio | `convenios.csv` (transcrito) |
| Sitios de colegios, fundaciones, SLEP Del Pino y plan de salud municipal | Lo que cuentan de sus vínculos | `technical-notes.ts` |

La base de titulados viene por estudiante, con un identificador enmascarado.
**Aquí solo se guardan totales.** Las huellas de los originales están en
`docs/fuentes/la-pintana-egresados-2026-12/metodologia.md` (titulados) y
`docs/fuentes/la-pintana-cupos-2026-12/metodologia.md` (matrícula).

## Qué se publica y qué no

- 1.776 titulados con práctica aprobada, en 424 empresas e instituciones.
- **Se nombra solo a empresas, fundaciones y organismos** (RUT desde
  50.000.000) que recibieron a tres o más estudiantes del colegio, o a diez
  o más de la comuna. Nunca a personas: las prácticas con el RUT de una
  persona cuentan en el total de titulados, sin nombre.
- Cuatro RUT quedan sin nombrar: dos llevan el nombre de una persona y dos
  aparecen con varios nombres distintos (`UNNAMED`).
- Las prácticas en el propio colegio, o en quien lo administra, se cuentan
  aparte.
- La misma regla vale para los 14 colegios y para todas las fundaciones. Si
  no se encontró nada publicado, el sitio lo dice sin suponer que no existe.
- **La memoria 2025 de la Fundación Nocedal** habla de 47 prácticas en 25
  empresas, pero son del Colegio PuenteMaipo, de Puente Alto: no se publican.
- El Mariano Latorre fue anunciado como liceo dual desde 2026 y la matrícula
  de abril aún no registra cursos duales: el sitio dice las dos cosas.
- Sin nombres de profesores, directivos ni estudiantes, aunque las páginas
  los traigan.

## Cómo se transforma

- El nombre de cada organización sale del RUT, con un diccionario explícito
  (`NAMES`): los colegios lo escriben a mano y hay muchas variantes. El
  generador se detiene si una organización con tres estudiantes o más no está
  en el diccionario.
- Tres filas traían el RUT de otra organización y vale el nombre escrito
  (`FIXES`).
- Curso dual: la matrícula lo marca en «descripción del curso».
- Los convenios se revisaron por comuna y especialidad: hay colegios con
  nombres parecidos en otras regiones.

## Validación

- El generador se detiene si un convenio nombra una especialidad que el
  colegio no imparte.
- El build comprueba que haya una ficha por colegio técnico, que nadie se
  nombre con menos de tres estudiantes y que cada nota tenga su fuente.

## Vigencia

Titulados y matrícula se renuevan una vez al año. Los convenios valen para la
admisión 2027: revisar en marzo de 2027. Las páginas de los colegios, a mitad
de año.
