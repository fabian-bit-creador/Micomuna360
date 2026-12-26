# Cupos, cursos y vida de los colegios (descarga del 2026-12-26)

Genera `src/data/communes/la-pintana/school-profiles.ts`: cuántos cupos hubo
en cada curso, cuántos postularon, la jornada, y los talleres y apoyos que
declara cada colegio. Lo usan `/la-pintana/colegios`, el comparador y el CSV
de cupos.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| MINEDUC, Sistema de Admisión Escolar 2025 (admisión 2026) | Cupos, postulantes, primera preferencia y resultados | `cupos-2026.csv` |
| MINEDUC, Registro público digital «Anótate en la Lista» 2025 | Quiénes pidieron cupo fuera de plazo y quiénes lo tomaron | `lista-2025.csv` |
| MINEDUC, Matrícula por estudiante 2026 (al 30 de abril) | Cursos, estudiantes y jornada | `cursos-2026.csv` |
| MINEDUC, vitrina de establecimientos, admisión 2027 | Lo que declara cada colegio | `vitrina-2027.csv` |

Las tres primeras bases vienen por estudiante, con un identificador
enmascarado. **Aquí solo se guardan totales**: ninguna fila de estudiantes
queda en el repositorio.

SHA-256 de los originales:

- `SAE_2025.rar`: `2975f1041677d1fd648e5c88c44b9d2b0f42bd8864240636910af0527790bb15`
- `Registro-Publico-Digital-2025.rar`: `dffda4c24d70f07be04821dc0a90eb10d635f014b916a8d735cb0f285e0395f7`
- `Matricula-Oficial-2026.rar`: `825ba93e125a68e8fc7c0743c8882672b8665d0d88512a95946a0aa04f497d95`

## Qué se publica y qué no

- 48 de los 68 colegios participan de la admisión: 536 cursos. Las escuelas
  especiales y de adultos reciben estudiantes por otra vía.
- **Los cupos de 2027 no se publican**: la vitrina del ministerio los oculta
  y la base suele salir entre marzo y abril. El sitio dice siempre de qué
  proceso es cada número y enlaza el buscador oficial con los cupos del día.
- **No se restan los admitidos de los cupos**: hay cupos reservados para
  apoyos y para estudiantes prioritarios, así que la resta no da los que
  quedan. Se publica la oferta oficial del período complementario.
- No se publica cuántos postularon por el programa de integración: son
  pocos y describe a estudiantes.
- De la vitrina no se usan los indicadores (son antiguos) ni los nombres,
  correos y teléfonos. Tampoco los programas que declaran casi todos.
- Los sitios web se abrieron uno por uno. Quedan fuera los que no responden
  y tres dominios declarados que hoy llevan a páginas de apuestas.

## Cómo se transforma

- **Postularon**: estudiantes distintos que pusieron ese curso en su lista,
  sin contar la continuidad que agrega el sistema.
- **Lo pusieron primero y entraron**: primera preferencia, y admitidos en el
  período principal.
- **Quedaron para el segundo período**: cupos ofrecidos en el
  complementario. Puede ser mayor que la oferta inicial, porque los colegios
  la actualizan.
- **Consiguió cupo por la lista**: la familia aceptó el que le ofrecieron.
  Un estudiante puede aparecer en varios colegios.
- **Cursos paralelos**: letra, enseñanza y especialidad distintas.
- **Jornada**: la de la matrícula real. Coincide con la vitrina en 499
  cursos y difiere en 32 (la vitrina declara la del año siguiente).
- Los textos libres de la vitrina pasan por el diccionario `READABLE` del
  generador, que se detiene si aparece uno nuevo.

## Validación

- Los totales de cupos y de la lista se calcularon dos veces, con guiones
  distintos, y coinciden en todas las filas.
- La matrícula suma 31.849 estudiantes, igual que la publicada por colegio.
- El build comprueba que haya un perfil por colegio, que no entren más
  estudiantes de los que postulan y que los cursos no sumen más que el
  colegio.

## Vigencia

Renovar cuando MINEDUC publique la admisión 2027 (marzo o abril de 2027).
Los pasos de `enrollment-guide.ts` valen hasta que se anuncie la admisión
2028.
