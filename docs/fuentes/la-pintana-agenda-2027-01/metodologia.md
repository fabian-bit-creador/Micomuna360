# Agenda cultural — La Pintana (consulta del 2027-01-01)

Actividades culturales de enero de 2027 que se muestran en la agenda
(`/actividades`) y en la portada. Las pasadas se ocultan solas.

## Fuentes

| Fuente | Actividades | Cómo se carga |
|---|---|---|
| `lp-cultura-cartelera`: [cartelera](https://ticket.culturapintana.cl/cartelera/) de la Corporación Cultural | 8, 12 y 15 de enero | `capturar.py` y `generar.py` |
| `lp-cultura-instagram`: [@culturalapintana](https://www.instagram.com/culturalapintana/) | 7 de enero | A mano en `events.ts`, desde `otras/` |
| `cl-teatro-a-mil`: [Fundación Teatro a Mil](https://teatroamil.cl/) | 19 y 21 de enero | A mano en `events.ts`, desde `otras/` |

La dirección oficial de la Corporación es culturapintana.cl
(«culturalapintana» es su cuenta de Instagram, enlazada desde ese sitio).

## Qué se publica y qué no

- Las tres funciones de la cartelera con fecha posterior a la consulta. Su
  forma de entrada, las horas y el aviso «Sin existencias» se leen igual que
  en `../la-pintana-agenda-2026-12/metodologia.md`. No se publica cuántas
  entradas quedan.
- «La última escena» (7 de enero) está anunciada en Instagram y no en la
  cartelera. El aviso no dice cómo se entra ni a qué hora termina: se
  publica así, sin suponer que la entrada es liberada.
- «Exit» (19 de enero) y «Nacahue» (21 de enero): las fichas del festival
  las marcan gratis y avisan que informarán después cómo acceder. La hora de
  término se calcula con la duración que da cada ficha (50 y 90 minutos).
- Las descripciones son propias y breves, sin nombres del elenco.
- Fuera: «El increíble viaje de Caperucita Galáctica», que teatroamil.cl
  muestra con un 7 de enero en La Pintana, es de la edición de 2023. Los
  talleres en barrios terminaron el 18 de diciembre.

## Límites de la revisión

- De Instagram se leyeron los textos de los 12 videos más recientes (15 al
  31 de diciembre). Las publicaciones de solo imagen y las historias no se
  pueden leer sin una cuenta, así que puede haber avisos que falten.
- De Teatro a Mil se revisaron las 59 fichas de obras enlazadas desde su
  programa, boletería y página del festival; dos tienen función en La Pintana.

## Respaldo

- `cartelera.txt`: primera página de la cartelera ordenada por fecha.
- `fichas/*.txt`: bloque de datos de cada ficha de la cartelera.
- `otras/*.txt`: datos leídos en Instagram y Teatro a Mil.
- `agenda.csv`: lo generado desde la cartelera, con el título original.
- `SHA256SUMS.txt`: huella de los archivos anteriores.

## Vigencia

Las tres fuentes se marcan vigentes hasta el 2027-01-31. Antes del 19 de
enero hay que revisar cómo se entra a «Exit» y «Nacahue», y antes del 7, a
«La última escena».
