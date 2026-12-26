# Guiones aprobados (diciembre de 2026)

Actualización de la serie con lo publicado en diciembre. El video 6 ya está
hecho y su guion pasó a `guiones.json`; los demás pasan cuando se graban.

Cada escena dice qué se escucha y qué se ve. Marcas: **igual** (no cambia),
**cambia**, **nueva** y **nueva, reemplazable** (tiene información que vence y se
graba aparte, para rehacer solo ese bloque).

## Videos 2, 4 y 5: no hay que rehacerlos

Se comparó cada pantalla que aparece en ellos con el sitio de hoy (beneficios,
ficha de licencia, teléfonos, pobreza, balance y transparencia). Lo único
distinto es el pie de página, que no sale en los videos. Sus datos
(`benefits.ts`, `services.ts`, `phones.ts`, `indicators.ts`, `balance.ts`) no
cambiaron, y ninguna de sus fuentes está vencida.

## Video 6. Elegir colegio: más que un puntaje

Se rehace · 1:30 aproximado

- **igual** — Si un colegio tiene mejor puntaje... ¿es mejor colegio? No siempre.  
  *Se ve: Dos boletas de notas; el puntaje más alto se tacha.*
- **igual** — El puntaje del Simce depende mucho de la situación de las familias. Mirar solo el número te puede hacer descartar un buen colegio.  
  *Se ve: Una barra de puntaje y, detrás, lo que influye en ella.*
- **cambia** — En MiComuna360 están los 68 colegios de La Pintana. Y cuatro cosas que vale la pena mirar.  
  *Se ve: Los 68 puntos del mapa y la lista de cuatro.*
- **cambia** — Una: la comparación justa. ¿Le va mejor, parecido o peor que a colegios con familias similares?  
  *Se ve: Tres etiquetas del sitio: «más alto», «similar», «más bajo».*
- **cambia** — Dos: varios años. Un curso chico sube y baja mucho. Fíjate si se mantiene.  
  *Se ve: Una línea que salta y otra que se mantiene (rotuladas «ejemplo»).*
- **cambia** — Tres: cómo se vive. La convivencia, la asistencia, y cuántos estudiantes se quedan.  
  *Se ve: Une las antiguas razones tres y cuatro.*
- **nueva** — Cuatro: la categoría de la Agencia de Calidad. Alto, Medio, Medio-Bajo o Insuficiente. No es una nota: dice si el colegio logra lo esperado para su contexto.  
  *Se ve: Las cuatro palabras, del mismo tamaño y color, con lo que significa cada una.*
- **nueva** — En 2026, tres colegios tienen categoría Alto. En enseñanza básica: el Bicentenario Aprender, y la Escuela San José de la Familia. En enseñanza media: el Técnico Profesional Nocedal. Y ojo: Medio también es lograr lo esperado.  
  *Se ve: Los tres en orden alfabético por enseñanza, con la categoría de su otra enseñanza (los tres, Medio). En la nota: 48 de los 68 la tienen.*
- **nueva** — ¿Dudas entre dos? Ponlos lado a lado. Eliges el curso, y ves los cupos, la jornada y los talleres. Con «Mostrar solo las diferencias», queda lo que cambia.  
  *Se ve: Pantalla del comparador con dos colegios. Rótulo fijo: «Dos colegios de ejemplo». No se muestran puntajes.*
- **nueva** — Toca «Compartir», y toda la familia ve lo mismo.  
  *Se ve: El botón y un mensaje que llega a otro teléfono.*
- **cambia** — No vas a encontrar un ranking, y es a propósito.  
  *Se ve: La palabra «ranking», tachada.*
- **igual** — Elige dos o tres, anota tus preguntas y anda a conocerlos. El mejor colegio es el que le sirve a tu hijo o hija.  
  *Se ve: Cierre con la dirección del sitio.*

Para tener en cuenta:

- Salen «61 gratuitos» y «19 con excelencia académica»: siguen siendo correctos, pero no caben en 90 segundos.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 68 colegios | Directorio oficial de establecimientos, MINEDUC, 2026 | `schools.ts` |
| 48 con categoría, 20 sin ella | Categoría de Desempeño 2026, Agencia de Calidad (9 de diciembre de 2026). Los 20: 18 escuelas especiales y 2 de adultos | `school-categories.ts` |
| 3 en categoría Alto: 2 en básica y 1 en media | Categoría de Desempeño 2026, Agencia de Calidad | `school-categories.ts` |
| Los cuatro niveles y qué significan | Agencia de Calidad, 2026 | `src/lib/schools.ts` |
| Cupos, jornada y talleres del comparador | Sistema de Admisión Escolar para 2026, matrícula 2026 y vitrina 2027, MINEDUC | `school-profiles.ts` |

## Video 1. Lo que ya es tuyo

Se rehace · 1:23 aproximado

- **igual** — En La Pintana hay 16 ferias libres, 10 centros de salud y 75 horarios de deporte. ¿Cuántos estás usando?  
  *Se ve: Contadores sobre el contorno de la comuna.*
- **cambia** — Los talleres, los beneficios y las oportunidades existen. Pero la información está repartida: un papel en una oficina, una publicación perdida, una página que nadie te contó.  
  *Se ve: Papeles sueltos que se juntan.*
- **igual** — MiComuna360 es el punto de encuentro. Aquí se junta lo que la comuna ya tiene... con la persona que lo necesita: tú.  
  *Se ve: Foto real con su crédito y el isotipo.*
- **igual** — ¿Tienes que resolver algo? Están los trámites, los teléfonos y un orientador de beneficios.  
  *Se ve: Teléfono con Servicios y Beneficios.*
- **cambia** — ¿Quieres salir? Está el mapa, con las ferias, el comercio, las micros y el deporte de tu barrio.  
  *Se ve: Mapa con los grupos que se encienden.*
- **nueva** — ¿Buscas colegio? Puedes poner dos lado a lado, y ver qué cambia para tu hijo o hija.  
  *Se ve: Comparador, con el rótulo «ejemplo».*
- **cambia** — ¿Quieres entender? Está la plata del municipio y las cifras de la comuna, explicadas en simple.  
  *Se ve: Fichas de Balance y de La Pintana en cifras.*
- **nueva** — ¿Y tu calle? Está en la historia de la comuna, dibujada calle por calle.  
  *Se ve: El dibujo de las calles se traza en marfil sobre azul.*
- **igual** — Sin cuenta y sin clave. Y cada dato te dice de dónde salió y cuándo se revisó.  
  *Se ve: Sello de fuente y fecha.*
- **igual** — No es el sitio de la municipalidad: es un sitio ciudadano, independiente, para que uses lo que ya es tuyo.  
  *Se ve: Texto en placa azul.*
- **igual** — Entra hoy a MiComuna360. Y si te sirvió, mándaselo a un vecino.  
  *Se ve: Cierre con la dirección del sitio.*

Para tener en cuenta:

- En pantalla, la población pasa de 188.806 (proyección 2025) a 175.421 (Censo 2024), que es la cifra que muestra Historia. Las dos son oficiales y el sitio explica la diferencia.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 16 ferias libres | GeoPintana, Municipalidad de La Pintana (datos de 2022) | `street-markets.ts` |
| 10 centros de salud | Municipalidad de La Pintana, 2026 | `places.ts` |
| 75 horarios de deporte | Municipalidad de La Pintana, 2026 | `sports.ts` |
| 175.421 personas (solo en pantalla) | Censo 2024, en el Reporte comunal 2026 de la Biblioteca del Congreso | `indicators.ts`, `history.ts` |

## Video 3. Tu barrio, en el mapa

Se rehace · 1:13 aproximado

- **igual** — De martes a domingo hay feria en La Pintana. ¿Sabes cuál te queda más cerca?  
  *Se ve: Los días de la semana y los puestos.*
- **cambia** — Abre el mapa de MiComuna360. Hay 180 lugares: ferias, canchas, centros de salud, 68 colegios... y ahora también 38 jardines infantiles y 31 locales de comercio.  
  *Se ve: Los puntos se encienden por grupo hasta llegar a 180.*
- **igual** — Toca «Cerca de mí», y te muestra lo que tienes al lado. Tu ubicación no se guarda ni se envía.  
  *Se ve: Teléfono con el botón.*
- **igual** — Toca un lugar: ahí está la dirección, cómo llegar y, si está confirmado, el teléfono y el horario.  
  *Se ve: Ficha de un lugar.*
- **nueva** — ¿Vas en micro? Prende los paraderos: son 391, con las micros que pasan por cada uno y hacia dónde van.  
  *Se ve: Los 391 puntos y la ficha de un paradero. Sin horarios de llegada.*
- **nueva** — ¿Quieres aire libre? Prende las áreas verdes: hay 353.  
  *Se ve: Las 353 áreas se pintan en el mapa.*
- **nueva** — Y si te cuesta ubicarte, toca «3D»: los edificios se levantan, y reconoces tu cuadra.  
  *Se ve: El mapa plano se inclina y los edificios suben.*
- **cambia** — ¿Te quieres mover? Hay 75 horarios de 23 deportes: fútbol, boxeo, yoga, zumba... Elige por día o por sector.  
  *Se ve: Fichas de Deportes con filtros.*
- **igual** — Porque la feria, la cancha y la plaza son donde una comuna se encuentra. El mapa solo te acerca.  
  *Se ve: Fotos reales con su crédito.*
- **igual** — Elige un lugar que no conozcas, y anda esta semana. Está más cerca de lo que crees.  
  *Se ve: Cierre con la dirección del sitio.*

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 180 lugares | Suma de lo publicado: 24 servicios, 19 ferias y persas, 68 colegios, 38 jardines y 31 locales | `places.ts`, `street-markets.ts`, `schools.ts`, `nurseries.ts`, `commerce.ts` |
| 38 jardines infantiles | Matrícula en educación parvularia 2025, MINEDUC | `nurseries.ts` |
| 31 locales de comercio | GeoPintana, Municipalidad de La Pintana (4 de diciembre de 2025) | `commerce.ts` |
| 391 paraderos | Directorio de Transporte Público Metropolitano, 2026. Se revisa antes del 31 de enero de 2027 | `bus-network.ts` |
| 353 áreas verdes | GeoPintana, Municipalidad de La Pintana (23 de noviembre de 2026) | `green-areas.ts` |
| 75 horarios, 23 deportes | Municipalidad de La Pintana, 2026 | `sports.ts` |
| Martes a domingo | GeoPintana, Municipalidad de La Pintana (datos de 2022) | `street-markets.ts` |

## Video 7. ¿Cómo consigo un cupo?

Nuevo · 1:23 aproximado

- **nueva** — ¿Vas a poner un solo colegio en la postulación? Mira esto antes.  
  *Se ve: Una lista con cinco líneas y una sola escrita.*
- **nueva** — De quienes pidieron prekínder en La Pintana para 2026, 93 de cada 100 entraron al colegio que pusieron primero.  
  *Se ve: 100 puntos, 93 llenos. «758 de 814».*
- **nueva** — ¿Y en 1° medio? 44 de cada 100. Menos de la mitad.  
  *Se ve: Los mismos 100 puntos, 44 llenos. «304 de 698».*
- **nueva** — Por eso: pon varias opciones, y anda a ver más de un colegio.  
  *Se ve: La lista se completa.*
- **nueva** — ¿Cuáles? En MiComuna360, cada ficha muestra cuántos cupos tuvo cada curso en esa postulación, y cuántos lo pidieron.  
  *Se ve: Ficha de un colegio de ejemplo, con la tabla de cupos «para 2026».*
- **nueva, reemplazable** — ¿No quedaste, o se te pasó la fecha? Queda una puerta: «Anótate en la Lista». Los cupos que quedan se entregan por orden de llegada.  
  *Se ve: Aviso en pantalla: «Pasos para 2027, vigentes hasta el 31 de marzo de 2027».*
- **nueva, reemplazable** — Uno: mira dónde quedan cupos, en el buscador del ministerio. Se actualiza cada día.  
  *Se ve: Botón «Ver los cupos de hoy» y la dirección vacantes.mineduc.cl.*
- **nueva, reemplazable** — Dos: entra al sitio de admisión con tu cuenta. No es la misma con que postulaste.  
  *Se ve: sistemadeadmisionescolar.cl*
- **nueva, reemplazable** — Tres: anótate en todos los que quieras, y toca «Pedir número». Si solo lo guardas, no tienes lugar.  
  *Se ve: El número en un papelito, como en la farmacia.*
- **nueva, reemplazable** — Cuatro: sigue tu lugar. Si hay muchas familias antes, anótate en otros.  
  *Se ve: La fila que avanza.*
- **nueva, reemplazable** — Cinco: responde a tiempo. Tienes 2 días hábiles para aceptar. Si no, el cupo pasa a la familia siguiente.  
  *Se ve: Calendario con dos días marcados y el teléfono 600 600 2626.*
- **nueva** — Los pasos y los enlaces oficiales están en MiComuna360, en «Colegios». Mándaselo a quien esté buscando.  
  *Se ve: Cierre con la dirección del sitio.*

Para tener en cuenta:

- Las escenas marcadas «reemplazable» van juntas y con su propia grabación de voz: cuando cambien los pasos se rehace solo ese bloque.
- No se mencionan cupos de 2027 ni se restan admitidos.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 93 %: 758 de 814, prekínder | Sistema de Admisión Escolar, postulación para 2026, MINEDUC | `school-profiles.ts` |
| 44 %: 304 de 698, 1° medio | Sistema de Admisión Escolar, postulación para 2026, MINEDUC | `school-profiles.ts` |
| Los cinco pasos, 2 días hábiles y teléfono | Sistema de Admisión Escolar, «¿Qué es Anótate en la Lista?», revisado el 26 de diciembre de 2026 | `enrollment-guide.ts` |

## Video 8. ¿Y después de 4° medio?

Nuevo · 1:22 aproximado

- **nueva** — Se termina 4° medio. ¿Y ahora qué? Hay más de un camino.  
  *Se ve: Una esquina con tres flechas.*
- **nueva** — De cada 100 jóvenes que egresaron en La Pintana en 2025, 56 siguieron estudiando al año siguiente. En la región fueron 55.  
  *Se ve: 100 figuras; se marcan 56 y, al lado, 55.*
- **nueva** — De los que egresaron en 2022, habían sido 50.  
  *Se ve: La línea de 50 a 56, con sus cuatro años.*
- **nueva** — De esos 56, la mitad entró a la universidad. La otra mitad, a un instituto o a un centro de formación técnica.  
  *Se ve: 28 y 28. En pantalla: «En la región: 38 y 17».*
- **nueva** — Otro camino parte en el colegio. 14 colegios de la comuna enseñan una especialidad: enfermería, electrónica, gastronomía, mecánica, programación...  
  *Se ve: Pictogramas de cada especialidad.*
- **nueva** — Para titularse, hacen una práctica. En 2024 y 2025 se titularon 1.776 jóvenes. Practicaron en 424 empresas e instituciones.  
  *Se ve: Contadores y puntos que se conectan. Sin nombres de empresas.*
- **nueva, reemplazable** — ¿Y seguir estudiando después? 10 de esos colegios tienen convenio con INACAP, y 5 con Duoc UC: con buen promedio, entras a una carrera afín con ramos ya aprobados.  
  *Se ve: «Admisión 2027. Promedio 5,0 o más y sin reprobar la especialidad».*
- **nueva** — En MiComuna360, cada colegio muestra qué enseña, dónde practican sus estudiantes y cuántos siguen estudiando.  
  *Se ve: Ficha de un colegio técnico de ejemplo.*
- **nueva** — ¿Y trabajar, prepararse o entrar más tarde? También son caminos. Ningún porcentaje decide por ti.  
  *Se ve: Las tres flechas, del mismo tamaño.*
- **nueva** — Conversen en la casa, miren más de una opción, y pregunten en el colegio. Hay tiempo para elegir bien.  
  *Se ve: Cierre con la dirección del sitio.*

Para tener en cuenta:

- El total es casi igual al de la región, pero la mezcla no: a la universidad entran 28 de cada 100 aquí y 38 en la región. Propongo mostrarlo en pantalla, para no contar solo la parte favorable.
- El convenio va en una escena reemplazable: vence el 31 de marzo de 2027.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 56 y 55 de cada 100 (55,9 % y 55,3 %); 50 en 2022 (49,8 %) | Egresados 2022 a 2025 y matrícula en educación superior 2023 a 2026, MINEDUC. Cálculo de MiComuna360 con el método del SIES. No incluye educación de adultos | `graduate-outcomes.ts` |
| 28 universidad y 28 instituto o CFT | La misma: 473 y 477 de 1.700 egresados de 2025 | `graduate-outcomes.ts` |
| 14 colegios con especialidad | Directorio oficial de establecimientos, MINEDUC, 2026 | `schools.ts` |
| 1.776 titulados y 424 empresas e instituciones | Practicantes y titulados técnico-profesional 2024 y 2025, MINEDUC. 76 practicaron en su mismo colegio | `technical-links.ts` |
| 10 con INACAP y 5 con Duoc UC | Articulación INACAP y acuerdo Duoc UC con MINEDUC, admisión 2027 | `technical-links.ts` |

## Video 9. La Pintana, calle por calle

Nuevo · 1:15 aproximado

- **nueva** — ¿Reconoces este dibujo? Son las 1.178 calles y pasajes de La Pintana. La tuya está ahí.  
  *Se ve: El dibujo se traza solo, en marfil sobre azul.*
- **nueva** — A mediados de los años 40 nacen los huertos: parcelas con casa y tierra para cultivar. Por eso, ahí las calles van tan separadas.  
  *Se ve: Se encienden en amarillo los huertos.*
- **nueva** — En los 60, pobladores toman terrenos del fundo San Rafael. Y aparece la primera zona de calles y pasajes.  
  *Se ve: Se enciende San Rafael. Nota: «El municipio cuenta que empezó a formarse en los años 40».*
- **nueva** — El 17 de marzo de 1981 nace la comuna, con la parte sur de La Granja.  
  *Se ve: El contorno se separa de La Granja en la calle Venancia Leiva.*
- **nueva** — Desde 1983 llegan miles de familias, trasladadas desde campamentos del sector oriente. Entre un censo y el siguiente, se pasa de 74 mil a casi 170 mil personas.  
  *Se ve: Las columnas de 1982 (73.932) y 1992 (169.640), y El Castillo encendido.*
- **nueva** — En los 90 se ocupan los últimos terrenos. El Roble, El Castillo y Santo Tomás se completan.  
  *Se ve: Se enciende la etapa 1990 a 2006.*
- **nueva** — Y las calles también cambian de nombre. En 2013, los vecinos de una avenida votaron cómo llamarla. Ganó Violeta Parra: 149 votos contra 68.  
  *Se ve: Placa de calle azul: «Violeta Parra. Antes: General Francisco Franco».*
- **nueva** — ¿Y la tuya? Búscala en MiComuna360. Te dice en qué barrio está, cuándo se pobló, y si antes tuvo otro nombre.  
  *Se ve: Pantalla «Tu calle» del sitio.*
- **nueva** — Después, pregunta en tu casa quién llegó primero. Esa parte de la historia la tienen ustedes.  
  *Se ve: Cierre con la dirección del sitio.*

Para tener en cuenta:

- Fuera, porque no está en history.ts: el origen del nombre «La Pintana» y los temas de los nombres de calles.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 1.178 calles y pasajes | GeoPintana, Municipalidad de La Pintana (18 de diciembre de 2026) | `street-map.ts` |
| Huertos, San Rafael, traslados desde 1983 y años 90 | Memoria explicativa La Platina, Ministerio de Vivienda (2018); huertos, además, Revista Mundo Agrario | `history.ts` |
| 17 de marzo de 1981 | DFL 1-3.260 de 1981, Biblioteca del Congreso | `history.ts` |
| 73.932 y 169.640 personas | Censos de 1982 y 1992, INE, en Memoria Chilena | `history.ts` |
| 149 votos contra 68 | El Ciudadano, 21 de mayo de 2013 | `history.ts` |
