# Estudiantes y resultados de los colegios (descarga del 2026-12-24)

Genera `src/data/communes/la-pintana/school-results.ts`, que alimenta
`/la-pintana/colegios`, el CSV de colegios y los enlaces del mapa.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| Agencia de Calidad, Simce 2023, 2024 y 2025 (bases públicas por establecimiento, comuna y región) | Promedio de lectura y matemática en 4° básico, 8° básico (2025) y 2° medio; comparación con colegios del mismo grupo socioeconómico y con la evaluación anterior | `simce-colegios.csv`, `simce-referencias.csv` |
| Agencia de Calidad, indicadores de desarrollo personal y social 2025 | Autoestima y motivación, convivencia, participación y vida saludable (0 a 100) | `idps-colegios-2025.csv` |
| MINEDUC, Resumen de Matrícula 2025 y 2026 | Estudiantes por colegio al 30 de abril | `colegios-2025-2026.csv` |
| MINEDUC, SEP 2025; Docentes 2026; SNED 2026-2027 | Estudiantes prioritarios, docentes de aula, excelencia académica | `colegios-2025-2026.csv` |
| MINEDUC, Rendimiento por unidad educativa 2025 | Aprobación, reprobación, retiro y asistencia | `rendimiento-2025.csv` |
| MINEDUC, PAES proceso 2026 | Promedio por colegio, comuna, región y país | `paes-2026.csv` |

SHA-256 de los originales (no se guardan por tamaño; el de la PAES además
trae una fila por estudiante):

- `simce2023.rar`: `217dfbe03274f30ba396391144c11a897335a5230dc7cd3584bb6c042d33ab3b`
- `simce2024.rar`: `39ae843e885fd92c483b952892c617fa1b1726d30bf6f41cc55fc2df14d02158`
- `simce2025.rar`: `2bf6723eb7a6334734ba9b28d96a77e22b8f35f4206a9a225ea2b330c4eb9b03`
- `idps2025.rar`: `4aff7902576bc6659fbaeef8dfb7b1ad5b0a6751daec09b3f4c57436d4d9a207`
- `SNED-2026-2027.rar`: `dd2f6b1139a196d6d012f4af37002a6d75971ee55fe2e510f9936e2cadbcf50d`
- `Resumen-Rendimiento-UE-2025.rar`: `058c0a4f773e21f8ec7ae919691a7dc1fe67a24fc901faed43abd5e8d144a8d7`
- `Resumen-SEP-2025.rar`: `dddbc35dfa0fc74ecbc7790abbd0f8a95a53bb4797180e95a93b9fec7e870990`
- `Resumen-Docentes-por-EE-2026.rar`: `3387d5e9c62e6115f1cd8fd6e05ecc7ff670facb5ab151edafcf3747ec31582c`
- `PAES-2026-Inscritos-Puntajes.rar`: `4106fc42a684a1b32ddcb99433deb896f7d90477248d53ccb13de916ad70073c`

## Reglas

- **Sin ranking.** Los colegios van en orden alfabético y no se pueden
  ordenar por puntaje. Junto a cada puntaje va la comparación oficial con
  colegios del mismo grupo socioeconómico.
- **Puntajes sin publicar.** Si la Agencia no informa el promedio o le pone
  una marca (muy pocos estudiantes, no representativo), no se publica, ni
  siquiera en la historia. En 2025 son 10. Quedan en el respaldo con su marca.
- **Asistencia, aprobación y retiro**: se suman todas las enseñanzas del
  colegio. La asistencia se pondera por estudiantes; aprobación y retiro son
  sobre aprobados + reprobados + retirados (no incluye trasladados).
- **Estudiantes prioritarios**: los de 2025 sobre la matrícula de 2025.
- **PAES**: egresados de 2025 de enseñanza media de jóvenes que rindieron
  Competencia Lectora y Matemática 1 en la aplicación regular; promedio de
  ambas. Solo colegios con 10 o más. Ninguna fila de estudiante entra al
  repositorio.
- **Excelencia académica**: SNED seleccionado al 25 % o al 35 %.

## Qué no se publica

- **Simce 2022**: su archivo trae condiciones de uso pensadas para bases
  restringidas. No se usa; las de 2023 a 2025 son las versiones públicas.
- **Categoría de desempeño**: no hay archivo abierto posterior a 2019.
- Resultados por curso, por estudiante o nombres de personas.

El análisis es de MiComuna360 y no compromete a la Agencia de Calidad.

## Validación

- El generador se detiene si un colegio del mapa no tiene matrícula 2026.
- El build revisa que haya un resultado por colegio, que los puntajes y
  porcentajes sean posibles y que la suma de estudiantes (31.849) sea la
  matrícula publicada en Datos.

## Vigencia

Simce: sale cada año. Matrícula, docentes y PAES: segundo semestre de 2027.
Rendimiento 2026: marzo de 2027.
