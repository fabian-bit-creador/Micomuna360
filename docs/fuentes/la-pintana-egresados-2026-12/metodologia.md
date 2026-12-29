# Después de 4° medio (descarga del 2026-12-26)

Genera `src/data/communes/la-pintana/graduate-outcomes.ts`: cuántos egresados
siguen estudiando, la PAES y el título técnico, en la comuna y en cada
colegio. Lo usan `/la-pintana/colegios` y el CSV de colegios.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| MINEDUC, Egresados de enseñanza media 2022 a 2025 | Quién egresó, de qué colegio y con qué enseñanza | `territorios.csv`, `colegios.csv` |
| MINEDUC, Matrícula en educación superior 2023 a 2026 | Quién se matriculó en pregrado, dónde y en qué área | `territorios.csv`, `colegios.csv`, `areas.csv`, `indicadores.csv` |
| MINEDUC, Practicantes y titulados técnico-profesional 2024 y 2025 | Quién obtuvo su título técnico al año siguiente | `colegios.csv`, `indicadores.csv` |
| MINEDUC, PAES 2026 (inscritos y puntajes) | Quién la rindió, su promedio y si quedó habilitado para postular | `paes-colegios.csv`, `paes-territorios.csv`, `indicadores.csv` |
| MINEDUC, Asignación de becas y créditos 2025 | Quién estudia con gratuidad | `indicadores.csv` |
| Agencia de Calidad, Simce 2° medio 2023 a 2025 | Grupo socioeconómico de cada colegio | `similares-region.csv` |
| SIES (Servicio de Información de Educación Superior, Subsecretaría de Educación Superior), Informe de Acceso a la Educación Superior 2026 | El método y las cifras nacionales de contraste | constante `OFFICIAL` del generador |

Las bases de MINEDUC vienen por estudiante, con un identificador enmascarado
que permite unirlas. **Aquí solo se guardan totales**: ninguna fila de
estudiantes queda en el repositorio, ni siquiera como respaldo.

SHA-256 de los originales:

- `Egresados_EM_2022.rar`: `4770ed4b8261567e178621d11abd74b89691319a5518a3fa318a459df72602af`
- `Egresados_EM_2023.rar`: `b759e767d929ff8c77ca504d2ae8de848c79735166ab41a3ef8cebbe88067231`
- `Egresados_EM_2024.rar`: `fafac905f113384850dfbaa4d4467227dfb71f2a6cdaeedd55b726e2a45a6274`
- `Egresados_EM_2025.rar`: `e0f9aa9878f2e72ea7b3d2915e687ba04d6f8442c65565bc9ef612557f931755`
- `Matricula-Ed-Superior-2023.rar`: `29493daf313d557b9d25bcc9bfbfc88242de56e7889c512a10e3d28e8b778954`
- `Matricula-Ed-Superior-2024.rar`: `6e2279854f1f1ccf5ed006739fbbdfee2d85c2b1597fa8a010c59254bab7e80f`
- `Matricula-Ed-Superior-2025.rar`: `800ab8d1f7fd7073a22b7a5bc9659acb769b65a855349070bb19e170e5acc965`
- `Matricula-Ed-Superior-2026.rar`: `f3b1a496a8b96e0cf977a642fa7bfb4f477e7eb181e1568649b021455af19505`
- `Practicantes-y-Titulados-Tecnico-Profesional-2024.rar`: `fc88ef1e78b734154e1b917c514fa7120e8fd954104c454401091cbb65f56c19`
- `Practicantes-y-Titulados-TP-2025.rar`: `59c9a30553497ccd8701f062807566f966b3718635683db14a96732a13fa88db`
- `PAES-2026-Inscritos-Puntajes.rar`: `4106fc42a684a1b32ddcb99433deb896f7d90477248d53ccb13de916ad70073c`
- `Asignaciones-a-Becas-y-Creditos-2025.rar`: `2f6135d2a70f7c48a5e4f90637aea6f2a5a681dff69c117e9f7f4316108dcd1e`
- `simce2m2023_rbd…csv`: `a4f5a09da1e4e17ff57a7da315539aa41d6d4da6428a93d02c8dfa1e61e8cdd3`
- `simce2m2024_rbd…csv`: `4bd74e2afb066b15d5307789ed4383ac6b747530b49998f15ba5d453f6b252e5`
- `simce2m2025_rbd…csv`: `28605ea4ec1c903e9f64dc9a8c5ae0acb280a509cda6b2269b2f8b69402338ae`
- Informe del SIES (PDF): `63f0283d7e7a87d2e2154241b908419ccdbd7435c85c3f8e8343d135f5296afe`
- Libro de datos del SIES (Excel): `6414079c037a2eed350751e966f14d1c8ef160fc000d7176fb0c3d5ef15634f7`

## Cómo se calcula

- **Siguió estudiando** (el SIES lo llama acceso inmediato): egresó de una
  enseñanza de jóvenes y al año siguiente está matriculado en una carrera de
  pregrado. Quien aparece en una universidad y en un instituto cuenta como
  universidad.
- **Instituto o CFT van juntos**: INACAP informa su centro de formación
  técnica como instituto desde 2026, así que separarlos mostraría un cambio
  que no ocurrió.
- **Por colegio** se suman las generaciones 2023, 2024 y 2025. La cifra se
  publica desde 30 egresados. Un colegio con dos enseñanzas tiene dos cifras.
- **Título técnico**: egresó de una especialidad en 2023 o 2024 y se tituló
  al año siguiente. Desde 30 egresados.
- **PAES**: cuántos rindieron lectura y matemática en la prueba regular sale
  de unir ambas bases. El promedio usa los datos de egreso de la propia PAES,
  como ya se publicaba. Desde 10 egresados.
- **Pudo postular a la universidad**: la PAES marca a quienes tienen 458
  puntos de promedio, o están en el 10 % de mejores notas de su colegio, y
  además rindieron ciencias o historia. Sobre todos los que egresaron.
- **Gratuidad** y **sigue estudiando un año después**: sobre quienes
  egresaron en 2024 y entraron en 2025.
- **Colegios similares**: los de la Región Metropolitana con la misma
  enseñanza y el mismo grupo socioeconómico (Agencia de Calidad), sumando a
  todos sus egresados. Dice «Más alto» o «Más bajo» solo si lo esperable
  queda fuera del margen de error de 95 % del colegio (intervalo de Wilson;
  en el promedio PAES, 1,96 errores estándar). Con pocos egresados una
  diferencia grande puede ser azar y dice «Similar».

## Qué se publica y qué no

- 24 resultados de 22 colegios: 11 similares, 10 más altos y 3 más bajos.
- Quedan fuera la Escuela Celestin Freinet (10 egresados en tres años) y la
  Escuela Básica Misionero de Agostini (todavía sin egresados). La ficha lo
  dice. También el título técnico del Didascalio (23 egresados).
- La lista va en orden alfabético; el orden por porcentaje está en
  `/colegios/ranking`, por tipo de enseñanza y con la misma comparación.
- No se dice por qué alguien no siguió estudiando: las bases no lo traen.
- La educación de adultos va aparte (21 % en la comuna, 23 % en la región).
- No se nombran las instituciones a las que entran, para no hacer publicidad.
- Cuántos pudieron postular se publica solo por comuna.

## Validación

- El generador compara el país con el informe del SIES y se detiene si se
  aleja más de un punto:

  | Egresaron en | Este cálculo | SIES | Entraron (este cálculo / SIES) |
  |---|---|---|---|
  | 2022 | 54,0 % | 54,6 % | 114.536 / 114.527 |
  | 2023 | 54,0 % | 54,7 % | 115.697 / 115.685 |
  | 2024 | 55,6 % | 56,2 % | 121.070 / 121.060 |
  | 2025 | 56,5 % | 57,0 % | 128.572 / 128.596 |

  La diferencia está en el número de egresados: la base pública trae cerca de
  un 1 % más que el informe (227.532 frente a 225.692 en 2025). La misma
  regla se aplica a la comuna, la región y los colegios similares.
- También se detiene si aparece un tipo de institución desconocido o si un
  colegio con egresados no está publicado en el sitio.
- Los titulados de cada año suman lo mismo que el diccionario oficial (57.655
  en 2024 y 56.757 en 2025).
- `src/lib/data-integrity.ts` revisa en el build los mínimos, que las partes
  quepan en su total y que cada colegio y cada fuente existan.

## Fechas de admisión

`src/data/communes/la-pintana/admission.ts` se escribe a mano con el
calendario del DEMRE, la ficha de gratuidad de ChileAtiende y la página de
admisión del ministerio. Cada fecha se oculta sola al pasar.

## Vigencia

Egresados de 2026: mayo de 2027. PAES 2027: julio. Matrícula 2027:
septiembre. Informe del SIES: octubre. El calendario 2028 sale en el sitio
del DEMRE durante 2027.
