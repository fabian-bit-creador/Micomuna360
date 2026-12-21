# Escuelas deportivas 2027 y talleres de barrio — La Pintana (consulta del 2026-12-21)

Lo que muestra el buscador de `/deportes`: las escuelas 2027 de la
Corporación Municipal de Deportes y sus talleres de barrio.

## Fuente

- **Escuelas 2027** (`lp-deportes-escuelas-2027`): la ficha de inscripción
  de cada escuela en https://www.pintanadeportes.cl/tienda/ (fichas
  terminadas en `-2027`). Son 29 fichas: 26 escuelas y 3 cursos de enero.
- **Talleres de barrio** (`lp-deportes-talleres`): el listado «Escuelas y
  talleres deportivos» de la portada. El 2026-12-21 se volvió a capturar
  (con navegador, porque se carga con JavaScript) y, al pasarlo por el
  generador de septiembre, salió idéntico: los mismos 71 horarios.

## Qué se publica y qué no

- Escuelas: nombre, disciplina, recinto, dirección, días y horario de cada
  grupo. Una escuela puede tener varios horarios (sábado, bloques,
  categorías), así que las 26 escuelas son 43 horarios.
- Talleres: los 32 del listado de la portada, sin cambios.
- Las escuelas del listado de la portada (segundo semestre 2026) se
  reemplazan por las 2027.
- **No se cargan** la natación (Club de Campo y Polideportivo) ni la
  hidrogimnasia de enero: son cursos de un mes, con fechas «según
  selección», y no caben en un buscador de horarios semanales.
- No se publican los valores. Las fichas muestran $20.000 o un rango de
  $20.000 a $40.000 según la opción elegida, y la ficha no explica cada
  opción.
- Nunca se guarda ni se publica el nombre de los profesores. En la ficha de
  patinaje artístico se reemplazó por «[profesor omitido]».

## Cómo se transforma

1. Cada ficha se descarga con
   `curl -sS -L -A "Mozilla/5.0" https://www.pintanadeportes.cl/tienda/<ficha>/`.
   El bloque «Descripción» se guarda en `tienda/<ficha>.txt`.
2. Cada ficha escribe días y horas a su manera, así que `generar.py` las
   transcribe a mano en `ESCUELAS`, con nombres legibles. Antes de escribir
   nada, comprueba que cada hora transcrita aparezca en el texto de su
   ficha, y se detiene si una ficha queda sin transcribir.
3. Los talleres se toman de `../la-pintana-deportes-2026-09/programas.csv`
   (filas «taller»).
4. Los recintos de la Corporación se enlazan a su lugar del directorio.

## Diferencias y correcciones

- **Fútbol femenino juvenil**: la ficha dice «8:00 – 20:00 hrs». Se
  publica 18:00 a 20:00, que es su horario de 2026 en el mismo lugar y los
  mismos días; doce horas seguidas no es plausible. Conviene confirmarlo
  con la Corporación.
- **Complejo Las Rosas**: las fichas 2027 usan «Avenida Gabriela 3343»,
  igual que el directorio. La ficha del recinto dice «N° 03521» (ver
  `lp-deportes-recintos`).

## Validación

`data-integrity.ts` revisa al compilar los días, las horas, las fuentes y
los lugares de cada programa. La prueba «filtra judo los sábados y cita las
dos fuentes» recorre el buscador.

## Respaldo

- `tienda/*.txt`: el texto de las 29 fichas, sin nombres de profesores.
- `programas.csv`: lo publicado, con la ficha de origen de cada escuela.
- `SHA256SUMS.txt`: huella de los archivos anteriores.

## Vigencia

Vigente hasta el 2027-03-31, cuando parte el primer semestre. En marzo hay
que revisar si cambian los horarios y si la portada publica talleres
nuevos.
