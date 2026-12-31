# Guiones de los videos

Texto que se escucha, por escena. Se genera desde `guiones.json`. En los
videos con tabla, cada cifra lleva su fuente y el archivo de datos de donde
sale (`src/data/communes/la-pintana/`).

## 1. Lo que ya es tuyo

Sección del sitio: Presentación

- **gancho** — En La Pintana hay 16 ferias libres, 10 centros de salud y 75 horarios de deporte. ¿Cuántos estás usando?
- **problema** — Los talleres, los beneficios y las oportunidades existen. Pero la información está repartida: un papel en una oficina, una publicación perdida, una página que nadie te contó.
- **encuentro** — MiComuna360 es el punto de encuentro. Aquí se junta lo que la comuna ya tiene... con la persona que lo necesita: tú.
- **resolver** — ¿Tienes que resolver algo? Están los trámites, los teléfonos y un orientador de beneficios.
- **salir** — ¿Quieres salir? Está el mapa, con las ferias, el comercio, las micros y el deporte de tu barrio.
- **colegio** — ¿Buscas colegio? Puedes poner dos lado a lado, y ver qué cambia para tu hijo o hija.
- **entender** — ¿Quieres entender? Está la plata del municipio y las cifras de la comuna, explicadas en simple.
- **calle** — ¿Y tu calle? Está en la historia de la comuna, dibujada calle por calle.
- **confianza** — Sin cuenta y sin clave. Y cada dato te dice de dónde salió y cuándo se revisó.
- **independiente** — No es el sitio de la municipalidad: es un sitio ciudadano, independiente, para que uses lo que ya es tuyo.
- **cierre** — Entra hoy a MiComuna360. Y si te sirvió, mándaselo a un vecino.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 16 ferias libres, sin contar las 3 ferias persas | GeoPintana, Municipalidad de La Pintana (datos de 2022) | `street-markets.ts` |
| 10 centros de salud | Municipalidad de La Pintana, 2026 | `places.ts` |
| 75 horarios de deporte | Municipalidad de La Pintana, 2026 | `sports.ts` |
| 175.421 personas (solo en pantalla) | Censo 2024, en el Reporte comunal 2026 de la Biblioteca del Congreso | `indicators.ts`, `history.ts` |

## 2. Que no se te pase un beneficio

Sección del sitio: Beneficios, trámites y teléfonos

- **gancho** — ¿Cuántos beneficios se pierden solo porque nadie supo que existían?
- **orienta** — En MiComuna360 hay un orientador para eso. Marcas lo que pasa en tu casa: hay una persona mayor, alguien está estudiando, alguien busca trabajo, cuesta pagar las cuentas. Y te muestra qué conviene revisar, y dónde se pide.
- **privado** — No te pide RUT, ni clave, ni tu nombre. Lo que marcas se queda en tu teléfono.
- **limite** — Eso sí: orienta, no decide. La última palabra la tiene cada institución.
- **tramite** — ¿Tienes un trámite pendiente? Abre la ficha: para quién es, dónde se hace, qué plazo tiene y qué tienes que llevar. Y un botón te deja en el sitio oficial.
- **dato** — Anota este dato: las horas para la licencia de conducir se abren el primer día hábil de cada mes, y los cupos son limitados.
- **telefonos** — ¿Y si es urgente? Ambulancia, bomberos, seguridad municipal y tu centro de salud. Tocas el número, y llamas.
- **cierre** — Antes de ir a hacer la fila, revisa aquí. Y compártelo con quien lo necesite: a lo mejor le falta justo este dato.

| Dato | Fuente y año | Archivo |
|---|---|---|
| Horas de licencia: primer día hábil de cada mes, cupos limitados | Municipalidad de La Pintana, licencias de conducir. Revisado el 31 de diciembre de 2026 | `services.ts` |

## 3. Tu barrio, en el mapa

Sección del sitio: Mapa, ferias, micros y deporte

- **gancho** — De martes a domingo hay feria en La Pintana. ¿Sabes cuál te queda más cerca?
- **mapa** — Abre el mapa de MiComuna360. Hay 180 lugares: ferias, canchas, centros de salud, 68 colegios... y ahora también 38 jardines infantiles y 31 locales de comercio.
- **cerca** — Toca «Cerca de mí», y te muestra lo que tienes al lado. Tu ubicación no se guarda ni se envía.
- **ficha** — Toca un lugar: ahí está la dirección, cómo llegar y, si está confirmado, el teléfono y el horario.
- **paraderos** — ¿Vas en micro? Prende los paraderos: son 391, con las micros que pasan por cada uno y hacia dónde van.
- **verdes** — ¿Quieres aire libre? Prende las áreas verdes: hay 353.
- **relieve** — Y si te cuesta ubicarte, toca «3D»: los edificios se levantan, y reconoces tu cuadra.
- **deporte** — ¿Te quieres mover? Hay 75 horarios de 23 deportes: fútbol, boxeo, yoga, zumba... Elige por día o por sector.
- **encuentro** — Porque la feria, la cancha y la plaza son donde una comuna se encuentra. El mapa solo te acerca.
- **cierre** — Elige un lugar que no conozcas, y anda esta semana. Está más cerca de lo que crees.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 180 lugares | Suma de lo publicado: 24 servicios (10 de salud, 4 de deporte, 10 del municipio y seguridad), 19 ferias y persas, 68 colegios, 38 jardines y 31 locales. La leyenda en pantalla suma lo mismo | `places.ts`, `street-markets.ts`, `schools.ts`, `nurseries.ts`, `commerce.ts` |
| 38 jardines infantiles | Matrícula en educación parvularia 2025, MINEDUC | `nurseries.ts` |
| 31 locales de comercio | GeoPintana, Municipalidad de La Pintana (4 de diciembre de 2025) | `commerce.ts` |
| 391 paraderos | Directorio de Transporte Público Metropolitano, 2026. Se revisa antes del 31 de enero de 2027 | `bus-network.ts` |
| 353 áreas verdes | GeoPintana, Municipalidad de La Pintana (23 de noviembre de 2026) | `green-areas.ts` |
| 75 horarios, 23 deportes | Municipalidad de La Pintana, 2026 | `sports.ts` |
| Martes a domingo | GeoPintana, Municipalidad de La Pintana (datos de 2022) | `street-markets.ts` |

## 4. Cómo leer un dato en 4 pasos

Sección del sitio: La Pintana en cifras

- **gancho** — 81 %. ¿Es bueno o es malo? Con el número solo, nadie puede saberlo.
- **intro** — Te enseño a leer cualquier indicador de tu comuna en 4 pasos.
- **paso1** — Uno: qué pregunta responde. Este dice cuánto depende el municipio del Fondo Común: plata que se reparte entre todas las comunas del país. En 2025 fue el 81 % de sus ingresos propios.
- **paso2** — Dos: compáralo. El promedio de la región es 41 %. Aquí es casi el doble.
- **paso3** — Tres: mira su historia. En 2020 llegó a 86, y desde entonces ha ido bajando, de a poco.
- **paso4** — Cuatro: lee lo que NO dice. No mide si el municipio trabaja bien o mal. Muestra cuánto se puede recaudar en la comuna.
- **repaso** — Pregunta, comparación, historia y límite. Eso es todo.
- **practica** — Ahora practica tú. Pobreza por ingresos, 2024: 23,3 %. ¿Subió o bajó? No se puede saber: ese año cambió la forma de medirla. Por eso cada dato trae su «Cómo leer este dato».
- **sirve** — ¿Y para qué te sirve? Para una tarea del colegio, para postular un proyecto de tu junta de vecinos, o para llegar a una reunión con algo más que una opinión.
- **cierre** — Un dato bien leído es una mejor pregunta. Búscalos en MiComuna360, en «La Pintana en cifras».

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 81 %, y 86 % en 2020 | Dependencia del Fondo Común Municipal: aporte del Fondo sobre los ingresos propios, contando el mismo Fondo. SINIM (SUBDERE), 2017 a 2025 | `indicators.ts` |
| 41 % en la región | Promedio simple de las 52 comunas de la Región Metropolitana (40,7 %). SINIM, 2025 | `indicators.ts` |
| 23,3 % de pobreza por ingresos | Estimación comunal CASEN 2024, Ministerio de Desarrollo Social. Con alta probabilidad está entre 18,6 % y 28,0 %. Desde 2024 se mide de otra forma y no se compara con años anteriores | `indicators.ts` |

## 5. ¿Cómo está la plata de la comuna?

Sección del sitio: Balance y transparencia

- **gancho** — En 2025, por cada 100 pesos que recibió el municipio, gastó 105. ¿Hay que alarmarse?
- **contexto** — Primero, el contexto: les pasó a 42 de las 52 comunas de la región. Un número solo no alcanza.
- **senales** — Por eso el Balance de MiComuna360 mira 6 señales, con la misma regla para todas. Si la comuna está en el cuarto más expuesto de la región, la señal queda en alto.
- **alto** — Aquí hay tres en alto: se depende mucho del Fondo Común, el gasto crece más rápido que los ingresos, y la salud pide cada vez más aporte municipal.
- **favor** — Dos están en el medio. Y una juega a favor: lo que se recauda en la comuna creció 31 % en dos años.
- **resultado** — ¿El resultado? Riesgo medio-alto. No es una crisis: es una comuna con poco margen.
- **limite** — Es una lectura nuestra, con datos oficiales. No evalúa a personas.
- **sirve** — ¿Y para qué te sirve? Para preguntar mejor. Por ejemplo: ¿cuánta plata quedó en caja, y cuánto se debe a proveedores?
- **derecho** — Pedir esa información es gratis, no tienes que explicar para qué, y tienen 20 días hábiles para responderte.
- **cierre** — La página te muestra cómo hacerlo. Es la plata de tu comuna: pregunta.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| $105 gastados por cada $100 recibidos | Gastos sobre ingresos: 104,9 %. SINIM (SUBDERE), 2025 | `balance.ts` |
| 42 de 52 comunas gastaron más de lo que recibieron | SINIM, 2025, comunas de la Región Metropolitana | `balance.ts` |
| 3 señales en alto, 2 en medio y 1 a favor; riesgo medio-alto | Evaluación propia de MiComuna360 con datos de SINIM: así se rotula en pantalla | `balance.ts` |
| +31 % de recaudación propia en dos años | SINIM, 2023 y 2025 | `balance.ts` |
| 20 días hábiles | Ley de Transparencia. Se puede extender 10 días hábiles más, avisando | `sources.ts` |

## 6. ¿En qué destaca cada colegio?

Sección del sitio: Colegios

- **gancho** — ¿En qué destaca cada colegio de La Pintana? Revisamos los 68. Y casi la mitad destaca en algo.
- **regla** — La regla es la misma para todos: datos oficiales, y en orden alfabético.
- **alto** — Categoría Alto de la Agencia de Calidad, en 2026. En básica: Bicentenario Aprender, y San José de la Familia. En media: Técnico Profesional Nocedal.
- **simce** — Lectura y matemática. Cuatro superan a los colegios similares en todas las pruebas Simce que rindieron: Bicentenario Aprender, Almendral, San José de la Familia, y Presidente José Joaquín Prieto.
- **convivencia** — Convivencia. Aquí destacan otros cuatro, en todos los cursos medidos: San Martín de Porres, Hueñecito, San Marcelo, y Víctor Jara.
- **despues** — Después de 4° medio. En once, el promedio de la PAES es más alto que en colegios similares. En diez, más egresados siguen estudiando. Y en seis, más jóvenes sacan su título técnico.
- **avance** — También hay que reconocer el avance: siete subieron de categoría desde 2019, y hoy logran lo esperado.
- **excelencia** — Y 19 tienen la excelencia académica del ministerio. Cinco son escuelas especiales.
- **ojo** — ¿No está el tuyo? No significa que sea malo. A algunos no se les mide todo, y hay trabajo que un dato no muestra.
- **cierre** — Búscalo en MiComuna360, en «Colegios». Y si tu colegio destaca, felicita a su equipo.

La regla es la misma para los 68 colegios y está en `motor/destacados.mjs`, que
arma las listas desde los datos del sitio. Van en orden alfabético y con el
nombre oficial. Que un colegio no aparezca no significa que le vaya mal: 20 de
los 68, entre escuelas especiales y de adultos, no tienen Simce ni categoría.

| Cifra | Regla, fuente y año | Archivo |
|---|---|---|
| 68 colegios | Directorio oficial de establecimientos, MINEDUC, 2026 | `schools.ts` |
| 33 destacan en algo | Aparecen en al menos una de las listas de abajo. Cálculo de MiComuna360 | `destacados.mjs` |
| 3 en categoría Alto: 2 en básica y 1 en media | Categoría de Desempeño 2026, Agencia de Calidad | `school-categories.ts` |
| 4 en lectura y matemática | «Más alto» que los colegios de grupo socioeconómico similar en sus 6 resultados: 4° básico, 8° básico y 2° medio. Simce 2025, Agencia de Calidad | `school-results.ts` |
| 4 en convivencia | «Más alto» que los similares en el clima de convivencia escolar de todos los cursos medidos. Indicadores de desarrollo personal y social 2025, Agencia de Calidad | `idps-colegios-2025.csv` (respaldo) |
| 11 en PAES | Promedio más alto que en colegios similares, admisión 2026. MINEDUC; comparación de MiComuna360 | `graduate-outcomes.ts` |
| 10 en seguir estudiando | Más egresados de 2023 a 2025 siguen estudiando que en colegios similares, en la enseñanza que se indica. MINEDUC; comparación de MiComuna360 | `graduate-outcomes.ts` |
| 6 en título técnico | Más egresados de 2023 y 2024 se titulan al año siguiente que en colegios similares. MINEDUC; comparación de MiComuna360 | `graduate-outcomes.ts` |
| 7 subieron de categoría | Subieron entre 2019 y 2026, hoy están en Medio y no bajaron en su otra enseñanza. Agencia de Calidad | `school-categories.ts` |
| 19 con excelencia académica, 5 de ellas especiales | SNED 2026-2027, MINEDUC | `school-results.ts` |

## 7. ¿Cómo consigo un cupo?

Sección del sitio: Postular a un colegio

De «lista» a «cinco» van los pasos de «Anótate en la Lista» para 2027: vencen el 31 de marzo de 2027.
Tienen su propia grabación (`audio/partes/07-cupo.2.mp3`).

- **gancho** — ¿Vas a poner un solo colegio en la postulación? Mira esto antes.
- **prekinder** — De quienes pidieron prekínder en La Pintana para 2026, 93 de cada 100 entraron al colegio que pusieron primero.
- **primero** — ¿Y en 1° medio? 44 de cada 100. Menos de la mitad.
- **varias** — Por eso: pon varias opciones, y anda a ver más de un colegio.
- **ficha** — ¿Cuáles? En MiComuna360, cada ficha muestra cuántos cupos tuvo cada curso en esa postulación, y cuántos lo pidieron.
- **lista** — ¿No quedaste, o se te pasó la fecha? Queda una puerta: «Anótate en la Lista». Los cupos que quedan se entregan por orden de llegada.
- **uno** — Uno: mira dónde quedan cupos, en el buscador del ministerio. Se actualiza cada día.
- **dos** — Dos: entra al sitio de admisión con tu cuenta. No es la misma con que postulaste.
- **tres** — Tres: anótate en todos los que quieras, y toca «Pedir número». Si solo lo guardas, no tienes lugar.
- **cuatro** — Cuatro: sigue tu lugar. Si hay muchas familias antes, anótate en otros.
- **cinco** — Cinco: responde a tiempo. Tienes 2 días hábiles para aceptar. Si no, el cupo pasa a la familia siguiente.
- **cierre** — Los pasos y los enlaces oficiales están en MiComuna360, en «Colegios». Mándaselo a quien esté buscando.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 93 %: 758 de 814, prekínder | Sistema de Admisión Escolar, postulación para 2026, MINEDUC | `school-profiles.ts` |
| 44 %: 304 de 698, 1° medio | Sistema de Admisión Escolar, postulación para 2026, MINEDUC | `school-profiles.ts` |
| Los cinco pasos, 2 días hábiles y teléfono | Sistema de Admisión Escolar, «¿Qué es Anótate en la Lista?», revisado el 26 de diciembre de 2026 | `enrollment-guide.ts` |

## 8. ¿Y después de 4° medio?

Sección del sitio: Estudiar o trabajar

En «convenio» van los convenios de la admisión 2027: vencen el 31 de marzo de 2027.
Tienen su propia grabación (`audio/partes/08-despues.2.mp3`).

- **gancho** — Se termina 4° medio. ¿Y ahora qué? Hay más de un camino.
- **siguen** — De cada 100 jóvenes que egresaron en La Pintana en 2025, 56 siguieron estudiando al año siguiente. En la región fueron 55.
- **antes** — De los que egresaron en 2022, habían sido 50.
- **donde** — De esos 56, la mitad entró a la universidad. La otra mitad, a un instituto o a un centro de formación técnica.
- **especialidad** — Otro camino parte en el colegio. 14 colegios de la comuna enseñan una especialidad: enfermería, electrónica, gastronomía, mecánica, programación...
- **practica** — Para titularse, hacen una práctica. En 2024 y 2025 se titularon 1.776 jóvenes. Practicaron en 424 empresas e instituciones.
- **convenio** — ¿Y seguir estudiando después? 10 de esos colegios tienen convenio con INACAP, y 5 con Duoc UC.
- **sitio** — En MiComuna360, cada colegio muestra qué enseña, dónde practican sus estudiantes y cuántos siguen estudiando.
- **caminos** — ¿Y trabajar, prepararse o entrar más tarde? También son caminos. Ningún porcentaje decide por ti.
- **cierre** — Conversen en la casa, miren más de una opción, y pregunten en el colegio. Hay tiempo para elegir bien.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 56 y 55 de cada 100 (55,9 % y 55,3 %); 50 en 2022 (49,8 %) | Egresados 2022 a 2025 y matrícula en educación superior 2023 a 2026, MINEDUC. Cálculo de MiComuna360 con el método del SIES. No incluye educación de adultos | `graduate-outcomes.ts` |
| 28 universidad y 28 instituto o CFT | La misma: 473 y 477 de 1.700 egresados de 2025 | `graduate-outcomes.ts` |
| 14 colegios con especialidad | Directorio oficial de establecimientos, MINEDUC, 2026 | `schools.ts` |
| 1.776 titulados y 424 empresas e instituciones | Practicantes y titulados técnico-profesional 2024 y 2025, MINEDUC. 76 practicaron en su mismo colegio | `technical-links.ts` |
| 10 con INACAP y 5 con Duoc UC | Articulación INACAP y acuerdo Duoc UC con MINEDUC, admisión 2027. Revisado el 31 de diciembre de 2026 | `technical-links.ts` |
| Condiciones (solo en pantalla): promedio 5,0 o más y sin reprobar la especialidad; en INACAP, tampoco Lenguaje ni Matemática | Las mismas páginas. Son para quienes egresaron en 2025 o 2026. No es automático: depende de la especialidad, la carrera y el convenio, y por eso dice «podrías» | `sources.ts` |

## 9. La Pintana, calle por calle

Sección del sitio: Historia de la comuna

- **gancho** — ¿Reconoces este dibujo? Son las 1.178 calles y pasajes de La Pintana. La tuya está ahí.
- **huertos** — A mediados de los años 40 nacen los huertos: parcelas con casa y tierra para cultivar. Por eso, ahí las calles van tan separadas.
- **rafael** — En los 60, pobladores toman terrenos del fundo San Rafael. Y aparece la primera zona de calles y pasajes.
- **nace** — El 17 de marzo de 1981 nace la comuna, con la parte sur de La Granja.
- **llegan** — Desde 1983 llegan miles de familias, trasladadas desde campamentos del sector oriente. Entre un censo y el siguiente, se pasa de 74 mil a casi 170 mil personas.
- **noventa** — En los 90 se ocupan los últimos terrenos. El Roble, El Castillo y Santo Tomás se completan.
- **nombres** — Y las calles también cambian de nombre. En 2013, los vecinos de una avenida votaron cómo llamarla. Ganó Violeta Parra: 149 votos contra 68.
- **tuya** — ¿Y la tuya? Búscala en MiComuna360. Te dice en qué barrio está, cuándo se pobló, y si antes tuvo otro nombre.
- **cierre** — Después, pregunta en tu casa quién llegó primero. Esa parte de la historia la tienen ustedes.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 1.178 calles y pasajes | GeoPintana, Municipalidad de La Pintana (18 de diciembre de 2026) | `street-map.ts` |
| Huertos, San Rafael, traslados desde 1983 y años 90 | Memoria explicativa La Platina, Ministerio de Vivienda (2018); huertos, además, Revista Mundo Agrario | `history.ts` |
| 17 de marzo de 1981 | DFL 1-3.260 de 1981, Biblioteca del Congreso | `history.ts` |
| 73.932 y 169.640 personas | Censos de 1982 y 1992, INE, en Memoria Chilena | `history.ts` |
| 149 votos contra 68 | El Ciudadano, 21 de mayo de 2013 | `history.ts` |

## 10. ¿Qué colegio va primero?

Sección del sitio: Ranking de colegios

- **gancho** — ¿Qué colegio de La Pintana va primero? Depende de qué mires. Hay 22 listas, y 12 colegios distintos que van primero en alguna.
- **matematica** — Matemática, en 2° medio: Nocedal, San José de la Familia, y Bicentenario Aprender.
- **lectura** — Lectura, en 4° básico: Jorge Huneeus Zegers, Almendral, y Presidente José Joaquín Prieto.
- **convivencia** — Convivencia, en 8° básico: Hueñecito y Pablo de Rokha empatan en el primer lugar. Les sigue San Marcelo.
- **despues** — Y seguir estudiando después de un liceo científico-humanista: Alto Gabriela, San José de la Familia, y Presidente José Joaquín Prieto.
- **orden** — ¿Ves? Cambia el dato, y cambia el orden. Por eso no hay un puntaje total.
- **tuyo** — Ahora te toca a ti. Entra al ranking, elige qué te importa y el curso, y busca tu colegio: te dice en qué lugar está en cada lista.
- **consejo** — Un consejo: mira también si dice «Más alto». Lo compara con colegios de familias parecidas. Y unos pocos puntos no son diferencia.
- **falta** — ¿No aparece el tuyo? No quiere decir que le vaya mal: a algunos no se les mide ese dato.
- **cierre** — Está en MiComuna360, en «Colegios». ¿En qué lugar quedó el tuyo? Cuéntalo, y mándaselo a otra familia.

| Cifra | Fuente y año | Archivo |
|---|---|---|
| 22 listas y 12 colegios que van primero en alguna, con empates | Cálculo de MiComuna360 (diciembre de 2026) | `rankings.mjs`, `school-ranking.ts` |
| Matemática 2° medio: Nocedal 355, San José de la Familia 293, Bicentenario Aprender 284 (23 colegios) | Simce 2025, Agencia de Calidad de la Educación | `school-results.ts` |
| Lectura 4° básico: Jorge Huneeus Zegers 288, Almendral 286, Presidente José Joaquín Prieto 285 (43 colegios) | Simce 2025, Agencia de Calidad de la Educación | `school-results.ts` |
| Convivencia 8° básico: Hueñecito 86, Pablo de Rokha 86, San Marcelo 85 (45 colegios) | Clima de convivencia 2025, Agencia de Calidad de la Educación | `school-results.ts` |
| Siguen estudiando, científico-humanista: Alto Gabriela 71 %, San José de la Familia 67 %, Presidente José Joaquín Prieto 64 % (10 colegios) | Egresados de 2023 a 2025, cálculo de MiComuna360 con datos del MINEDUC | `graduate-outcomes.ts` |
| 48 de 68 colegios tienen dato en al menos una lista | Cálculo de MiComuna360 (diciembre de 2026) | `rankings.mjs` |

Las cuatro listas son ejemplos y lo dicen en pantalla; las tarjetas son iguales
para los tres lugares. El colegio del teléfono también es un ejemplo: va arriba
en unas listas y al medio en otras.
