# Registro de fuentes — Piloto La Pintana

Espejo legible de `src/data/communes/la-pintana/sources.ts` (ese archivo es
la fuente de verdad que consume la aplicación). Reglas:

- Todo dato publicado del piloto referencia una fuente de este registro.
- La fuente, el estado y la fecha de consulta **se muestran al ciudadano**.
- Nada con estado distinto de `verificado` se presenta como vigente.
- No se completa información faltante con supuestos: si un dato (horario,
  teléfono, coordenada) no está verificado, no se publica.

**Totales del registro (2026-12-26):** 96 fuentes — 94 verificadas, 1 archivada y 1 pendiente (el informe de pasivos).

**Totales anteriores (2026-09-27):** 31 fuentes — 30 verificadas y 1 pendiente de clasificación (el informe de pasivos). (Al cierre de P2 el registro tenía 16 fuentes: 15 verificadas y 1 pendiente; la ficha de Transparencia Activa pasó a verificada con el enlace directo entregado desde pintana.cl. El 2026-09-20 se sumaron las tres fuentes nacionales que usa el orientador «¿A qué puedo postular?», y el 2026-09-27 la ejecución presupuestaria de junio, las dos páginas de salud de pintana.cl, las capas de equipamiento del geoportal, OpenStreetMap, SINIM y la matrícula de MINEDUC.)

**Método de verificación (desde 2026-09-27):** navegación directa a cada
sitio y revisión de su contenido (dirección, horarios, enlaces de pago y de
reserva). La primera verificación (2026-07-19) se hizo sobre contenido
indexado por buscadores porque el entorno no alcanzaba estos dominios; la
re-verificación directa confirmó todos los datos publicados sin cambios.
Vigencia: 3 meses para sitios municipales y 6 para nacionales.

La Bolsa Nacional de Empleo rechaza conexiones desde fuera de Chile:
conviene abrirla desde Chile en la próxima revisión. SmartDIDECO se retiró
el 2026-12-24 porque tampoco abre desde Chile; sus enlaces llevan ahora a
dideco.cl.

| ID | Institución | Página/documento | Estado | Verificado | Vigencia | Observaciones |
|---|---|---|---|---|---|---|
| lp-muni-home | Municipalidad de La Pintana | [Sitio oficial](https://pintana.cl/) | verificado | 2027-01-02 | 2027-04-02 | — |
| lp-muni-direcciones | Municipalidad | [Direcciones Municipales](https://pintana.cl/?page_id=7033) | verificado | 2026-12-19 | 2027-03-19 | Dirección Santa Rosa 12.975 y horarios confirmados navegando directo el 2026-09-27. 2026-12-19: se retiró el teléfono del Juzgado de Policía Local, que ya no aparece en la página |
| lp-muni-tramites | Municipalidad | [Trámites](https://pintana.cl/?page_id=2460) | verificado | 2026-12-19 | 2027-03-19 | — |
| lp-muni-pagos | Municipalidad | [Pagos online](https://pintana.cl/?page_id=4122) | verificado | 2026-12-19 | 2027-03-19 | Pago permiso circulación con RUT + patente |
| lp-muni-permisos | Municipalidad | [Permisos de circulación](https://pintana.cl/?page_id=7910) | verificado | 2026-12-19 | 2027-03-19 | Ficha del trámite: requisitos, cálculo del valor, traslado en 48 horas, horario y teléfono. Indica Baldomero Lillo N°1666 (la página de licencias dice N°1966). Respaldo en `docs/fuentes/la-pintana-tramites-2026-10/` |
| lp-muni-licencias | Municipalidad | [Licencias de conducir](https://pintana.cl/?page_id=8115) | verificado | 2026-12-19 | 2027-03-19 | Reserva en plataforma externa; cupos el 1er día hábil del mes. Ficha del trámite: requisitos, horarios y advertencias; el valor no se publica. Respaldo en `docs/fuentes/la-pintana-tramites-2026-10/` |
| lp-dideco | DIDECO | [dideco.cl](https://www.dideco.cl/) | verificado | 2026-12-19 | 2027-03-19 | — |
| lp-deportes | Corp. de Deportes | [pintanadeportes.cl](https://www.pintanadeportes.cl/) | verificado | 2026-12-19 | 2027-03-19 | — |
| lp-deportes-recintos | Corp. de Deportes | Recintos (direcciones) | verificado | 2026-12-19 | 2027-03-19 | Direcciones de 4 recintos, revisadas en la ficha de cada uno el 2026-12-19. Las Rosas: el texto dice «Av. Gabriela N° 03521» y el mapa «Gabriela 3343»; se mantiene 3343, por confirmar |
| lp-deportes-talleres | Corp. de Deportes | [Talleres deportivos de barrio](https://www.pintanadeportes.cl/) | verificado | 2026-12-21 | 2027-03-31 | 32 talleres de barrio del listado de la portada, idéntico al de septiembre el 2026-12-21. Sin nombres de profesores |
| lp-deportes-escuelas-2027 | Corp. de Deportes | [Escuelas deportivas 2027](https://www.pintanadeportes.cl/tienda/) | verificado | 2026-12-21 | 2027-03-31 | 26 escuelas (43 horarios) desde su ficha de inscripción. Fútbol femenino juvenil: la ficha dice 8:00, se publica 18:00 (su horario 2026). Sin natación de enero ni valores. Respaldo en `docs/fuentes/la-pintana-deportes-2026-12/` |
| lp-deportes-inscripcion | Corp. de Deportes | [Inscripción a escuelas](https://www.pintanadeportes.cl/productos-categoria/inscripcion-escuelas/) | verificado | 2026-12-19 | 2027-03-19 | Inscripción por semestre; valor según escuela; RSH para acreditar residencia. Montos no publicados |
| lp-deportes-corrida | Corp. de Deportes | [Corrida Soy Más FIT 2026](https://www.pintanadeportes.cl/tienda/corrida-soy-mas-fit-la-pintana-2026/) | archivado | 2026-09-27 | 2026-11-08 | Domingo 8 de noviembre, Plaza Cívica, 8:00 a 13:00; inscripción pagada |
| lp-cultura-cartelera | Corp. Cultural | [Cartelera del Teatro Municipal](https://ticket.culturapintana.cl/cartelera/) | verificado | 2027-01-01 | 2027-01-31 | Funciones del 8, 12 y 15 de enero, leídas en la ficha de cada una; no hay otras publicadas. Revisar cada mes. Respaldo y generador en `docs/fuentes/la-pintana-agenda-2027-01/` |
| lp-cultura-instagram | Corp. Cultural | [@culturalapintana](https://www.instagram.com/culturalapintana/) | verificado | 2027-01-01 | 2027-01-31 | «La última escena», 7 de enero; no figura en la cartelera y el aviso no dice cómo se entra. Solo se leyeron los videos, no las imágenes |
| cl-teatro-a-mil | Fundación Teatro a Mil | [Festival Teatro a Mil 2027](https://teatroamil.cl/) | verificado | 2027-01-01 | 2027-01-31 | Exit (19 de enero, estadio) y Nacahue (21 de enero, teatro), gratis; acceso de público por informarse |
| lp-seguridad-humana | Municipalidad | [Dirección de Seguridad Humana](https://pintana.cl/?page_id=7825) | verificado | 2026-12-19 | 2027-03-19 | Seguridad pública comunal 1441 y orientación a víctimas. Sin nombres, correos personales ni celulares de programas especializados |
| lp-cultura | Corp. Cultural | [culturapintana.cl](https://www.culturapintana.cl/) | verificado | 2027-01-02 | 2027-04-02 | — |
| lp-geoportal | Municipalidad | [GeoPintana](https://geopintana-lapintana.hub.arcgis.com/) | verificado | 2026-12-19 | 2027-03-19 | Fuente candidata de coordenadas (etapa mapa) |
| lp-muni-salud | Municipalidad | [Centros de Salud Familiar](https://pintana.cl/?page_id=7115) | verificado | 2027-01-02 | 2027-04-02 | 7 CESFAM con dirección y teléfono (el de Santo Tomás cambió a 2 3327 4472); Juan Pablo II es de la Red Áncora UC. No se publican nombres ni correos de directivos |
| lp-muni-salud-servicios | Municipalidad | [Programas y servicios de salud](https://pintana.cl/?page_id=5229) | verificado | 2026-12-19 | 2027-03-19 | COSAM, CCR, UAPO, horarios de SAPU y SAR |
| lp-geo-equipamiento | Municipalidad | [GeoPintana — capas de equipamiento](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services) | verificado | 2026-12-19 | 2027-03-19 | Coordenadas de 23 lugares y límite comunal. Contrastado con OSM (1–125 m). Nunca se usan capas con datos personales o tributarios |
| osm-nominatim | OpenStreetMap | [Nominatim](https://nominatim.openstreetmap.org/) | verificado | 2026-12-19 | 2027-03-19 | Sector de 19 de las 22 direcciones de talleres de barrio (8 al número, 11 por calle). Solo se publica el sector. Respaldo en `docs/fuentes/la-pintana-deportes-2026-09/` |
| lp-geo-territorio | Municipalidad | [GeoPintana — sectores y unidades vecinales](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services) | verificado | 2026-12-19 | 2027-03-19 | 12 sectores y 24 unidades vecinales para el mapa. Respaldo en `docs/fuentes/la-pintana-territorio-2026-09/` |
| lp-geo-ferias | Municipalidad | [GeoPintana — ferias libres y persas](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/FERIAS_LIBRES/FeatureServer/1) | verificado | 2026-12-19 | 2027-03-19 | 16 ferias libres y 3 persas autorizadas (datos de la capa al 2022-12-19). No se publican ampliaciones de cachureo ni zonas no autorizadas. Respaldo en `docs/fuentes/la-pintana-ferias-2026-10/` |
| lp-geo-areas-verdes | Municipalidad | [GeoPintana — áreas verdes](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/AREAS_VERDES/FeatureServer/0) | verificado | 2026-12-24 | 2027-03-24 | 353 plazas, parques y áreas verdes, sin veredas ni bandejones. La superficie es la del polígono dibujado. Respaldo en `docs/fuentes/la-pintana-areas-verdes-2026-12/` |
| lp-geo-servicios | Municipalidad | [GeoPintana — comercio y servicios](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/EQUIPAMIENTO_SERVICIOS/FeatureServer/0) | verificado | 2026-12-24 | 2027-03-24 | 31 locales: supermercados, farmacias, bancos, bencineras, revisión técnica y servicios. Sin horarios ni teléfonos. Respaldo en `docs/fuentes/la-pintana-comercio-2026-12/` |
| lp-geo-patentes | Municipalidad | [GeoPintana — patentes municipales](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/PATENTES/FeatureServer) | verificado | 2026-12-24 | 2027-03-24 | 2.521 patentes, solo como conteo por actividad y sector: la capa trae RUT y nombres, que no se descargan. Respaldo en `docs/fuentes/la-pintana-comercio-2026-12/` |
| lp-geo-calles | Municipalidad | [GeoPintana — calles y poblaciones](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services) | verificado | 2026-12-24 | 2027-06-24 | 1.178 calles y pasajes en 138 barrios, con sus nombres anteriores. Los temas de los nombres son una lectura de MiComuna360. Respaldo en `docs/fuentes/la-pintana-historia-2026-12/` |
| osm-la-pintana | OpenStreetMap | [way 1036662021](https://www.openstreetmap.org/way/1036662021) | verificado | 2026-09-27 | 2027-03-27 | Solo coordenadas del Polideportivo (no está en el geoportal). ODbL |
| cl-sinim | SUBDERE — SINIM | [Datos municipales](https://datos.sinim.gov.cl/datos_municipales.php) | verificado | 2026-09-27 | 2027-03-27 | 6 variables para las 52 comunas de la RM, 2017–2025. Educación municipal descartada tras el traspaso al SLEP (ver `docs/fuentes/la-pintana-indicadores-2026-09/`) |
| cl-mineduc-matricula | MINEDUC — Datos Abiertos | [Resumen de matrícula por establecimiento](https://datosabiertos.mineduc.cl/resumen-de-matricula-por-establecimiento-educacional/) | verificado | 2026-12-24 | 2027-11-30 | Matrícula 2020–2026 por dependencia; desde 2025 los establecimientos públicos figuran bajo el SLEP Del Pino |
| cl-mineduc-directorio | Ministerio de Educación — Datos Abiertos | [Directorio oficial de establecimientos educacionales](https://datosabiertos.mineduc.cl/directorio-de-establecimientos-educacionales/) | verificado | 2026-12-24 | 2027-11-30 | Directorio 2026: 68 colegios de la comuna en funcionamiento y con estudiantes, con sus especialidades técnicas, convenio de integración (PIE) y participación en el PACE. No se publica el RUT del sostenedor. Respaldo en docs/fuentes/la-pintana-colegios-2026-12. |
| lp-geo-educacion | Municipalidad | [GeoPintana — equipamiento educacional](https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/EQUIPAMIENTO_EDUCACIONAL/FeatureServer/0) | verificado | 2026-12-24 | 2027-06-24 | Dirección y ubicación de los colegios, cruzadas con MINEDUC por RBD |
| cl-mineduc-parvularia | MINEDUC — Datos Abiertos | [Matrícula en educación parvularia 2025](https://datosabiertos.mineduc.cl/resumen-de-matricula-en-educacion-parvularia-por-establecimiento-educacional/) | verificado | 2026-12-24 | 2027-06-24 | 38 jardines (23 JUNJI y 15 Integra), con datos al 31-08-2025. Seis errores de comuna corregidos con el código y la capa municipal. Respaldo en `docs/fuentes/la-pintana-jardines-2026-12/` |
| dtpm-gtfs | DTPM — Red Movilidad | [Paraderos y recorridos (GTFS)](https://www.dtpm.cl/index.php/noticias/gtfs-vigente) | verificado | 2026-12-24 | **2027-01-31** | 391 paraderos y 59 recorridos. Versión que rige del 26-12-2026 al 31-01-2027. Sin horarios: cada paradero enlaza a «¿Cuándo llega?» de Red. Respaldo en `docs/fuentes/la-pintana-paraderos-2026-12/` |
| cl-agencia-simce | Agencia de Calidad de la Educación | [Resultados Simce e indicadores de desarrollo personal y social](https://informacionestadistica.agenciaeducacion.cl/) | verificado | 2026-12-24 | 2027-09-30 | Bases públicas por establecimiento 2023, 2024 y 2025 (4° básico, 8° básico y 2° medio). Solo promedios oficiales; sin resultados de estudiantes. El análisis del sitio es propio y no compromete a la Agencia. Respaldo en docs/fuentes/la-pintana-resultados-escolares-2026-12. |
| cl-mineduc-rendimiento | Ministerio de Educación — Datos Abiertos | [Rendimiento, asistencia, docentes y SNED por establecimiento](https://datosabiertos.mineduc.cl/resumen-de-rendimiento-por-unidad-educativa/) | verificado | 2026-12-24 | 2027-06-30 | Rendimiento y asistencia 2025, estudiantes prioritarios 2025, docentes de aula 2026 y SNED 2026-2027. Respaldo en docs/fuentes/la-pintana-resultados-escolares-2026-12. |
| cl-mineduc-paes | Ministerio de Educación — Datos Abiertos | [Pruebas de admisión a la educación superior (PAES 2026)](https://datosabiertos.mineduc.cl/pruebas-de-admision-a-la-educacion-superior/) | verificado | 2026-12-24 | 2027-08-31 | Aplicación regular. Promedio de Competencia Lectora y Matemática 1 de quienes egresaron en 2025, solo en colegios con 10 o más. Los datos por estudiante no se guardan ni se publican. Respaldo en docs/fuentes/la-pintana-egresados-2026-12. |
| cl-mineduc-egresados | Ministerio de Educación — Datos Abiertos | [Notas y egresados de enseñanza media](https://datosabiertos.mineduc.cl/notas-y-egresados-de-ensenanza-media/) | verificado | 2026-12-26 | 2027-06-30 | Egresados de 2022 a 2025 (archivos de mayo de 2026). Se une con la matrícula de educación superior por un identificador enmascarado; ninguna fila de estudiantes se guarda. Respaldo en docs/fuentes/la-pintana-egresados-2026-12. |
| cl-mineduc-matricula-superior | Ministerio de Educación — Datos Abiertos | [Matrícula en educación superior](https://datosabiertos.mineduc.cl/matricula-en-educacion-superior/) | verificado | 2026-12-26 | 2027-09-30 | Matrícula de pregrado de 2023 a 2026 (archivos de septiembre de 2026). Dice cuántos egresados siguieron estudiando al año siguiente, dónde, en qué área y si seguían un año después. INACAP informa su centro de formación técnica como instituto desde 2026: por eso ambos se muestran juntos. |
| cl-mineduc-titulados-tp | Ministerio de Educación — Datos Abiertos | [Practicantes y titulados técnico-profesional](https://datosabiertos.mineduc.cl/practicantes-y-titulados-tecnico-profesional/) | verificado | 2026-12-26 | 2027-06-30 | Titulados de 2024 y 2025. Para «Después de 4° medio» se cuentan los egresados técnicos que se titularon al año siguiente de salir del colegio (`docs/fuentes/la-pintana-egresados-2026-12/`). Para las prácticas, 1.776 titulados en 424 empresas e instituciones: se nombra solo a las que recibieron a tres estudiantes o más de un colegio, nunca a personas, y las prácticas en el propio colegio se cuentan aparte (`docs/fuentes/la-pintana-tecnicos-2026-12/`). |
| cl-mineduc-becas | Ministerio de Educación — Datos Abiertos | [Asignación de becas y créditos en educación superior](https://datosabiertos.mineduc.cl/asignaciones-de-becas-y-creditos-en-educacion-superior/) | verificado | 2026-12-26 | 2027-06-30 | Asignación 2025. Se usa solo para saber qué parte de quienes egresaron en 2024 y entraron en 2025 estudió con gratuidad. |
| cl-sies-acceso | Servicio de Información de Educación Superior (SIES), de la Subsecretaría de Educación Superior | [Informe de Acceso a la Educación Superior 2026](https://www.mifuturo.cl/informe-acceso-a-educacion-superior/) | verificado | 2026-12-26 | 2027-11-30 | Informe de octubre de 2026. No trae cifras por colegio ni por comuna: de aquí salen el método (acceso inmediato) y la cifra nacional con que se contrasta el cálculo. El sitio da 56,5 % para los jóvenes que egresaron en 2025 y el informe, 57,0 %. |
| cl-demre-calendario | DEMRE, Universidad de Chile | [Calendario del proceso de admisión 2027](https://demre.cl/calendario/calendario-proceso-2027) | verificado | 2026-12-26 | 2027-01-28 | Las horas son de Chile continental. Al pasar cada fecha deja de mostrarse. Hay que cargar el calendario 2028 cuando el DEMRE lo publique. |
| cl-mineduc-acceso | Ministerio de Educación (MINEDUC) | [Admisión centralizada a las universidades](https://acceso.mineduc.cl/postulacioncentralizada/) | verificado | 2026-12-26 | 2027-01-28 | Promedio de 458 puntos entre Competencia Lectora y Matemática 1, o notas en el 10 % superior de la promoción; una prueba electiva; y Matemática 2 en algunas carreras. La página del DEMRE para postular dice lo mismo (demre.cl, «Paso 1: Datos académicos»). |
| cl-chileatiende-gratuidad | ChileAtiende | [Gratuidad en la educación superior](https://www.chileatiende.gob.cl/fichas/43203-gratuidad-en-la-educacion-superior) | verificado | 2026-12-26 | 2027-03-23 | Preselección el 14 de enero y asignación el 9 de marzo de 2027, igual que en las fichas de la Beca Bicentenario y del Fondo Solidario. La prensa de octubre daba un día más (15 de enero y 10 de marzo): se usa la ficha oficial, que es posterior. No hay fechas oficiales del segundo período. |
| cl-chileatiende-pace | ChileAtiende | [Programa de Acceso a la Educación Superior (PACE)](https://www.chileatiende.gob.cl/fichas/36618-programa-de-acceso-a-la-educacion-superior-pace) | verificado | 2026-12-26 | 2027-06-30 | Describe los criterios de la admisión 2026 y 2027. Qué colegios participan sale del directorio de MINEDUC 2026. |
| cl-agencia-categoria | Agencia de Calidad de la Educación | [Categoría de Desempeño 2026](https://www.agenciaeducacion.cl/categoria_desempeno/) | verificado | 2027-01-02 | 2027-12-31 | Categorías de los 68 colegios, leídas una por una en el buscador público de la Agencia: 45 de enseñanza básica y 23 de media. 20 colegios no tienen categoría. No se usa la de 2020, que repite la de 2019 por la pandemia. Respaldo en `docs/fuentes/la-pintana-categoria-2026-12`. |
| cl-agencia-categoria-pais | Agencia de Calidad de la Educación | [Resultados nacionales de la Categoría de Desempeño 2026](https://www.agenciaeducacion.cl/mineduc-relanza-el-sistema-de-aseguramiento-de-la-calidad-y-presenta-resultados-de-la-categoria-de-desempeno-2026/) | verificado | 2026-12-26 | — | Cifras del país por enseñanza. Las de La Pintana las cuenta MiComuna360 con el mismo criterio: colegios con categoría en 2019 y en 2026. |
| cl-mineduc-sae | Ministerio de Educación — Datos Abiertos | [Sistema de Admisión Escolar (SAE)](https://datosabiertos.mineduc.cl/sistema-de-admision-escolar-sae/) | verificado | 2026-12-26 | 2027-04-30 | Postulación hecha en 2025 para el año escolar 2026, la última publicada; la de 2027 suele salir entre marzo y abril. Solo totales por colegio y curso: ninguna fila de estudiantes. No se restan los admitidos de los cupos, porque hay cupos reservados; se publica la oferta oficial del período complementario. Respaldo en `docs/fuentes/la-pintana-cupos-2026-12`. |
| cl-mineduc-anotate | Ministerio de Educación — Datos Abiertos | [Registro público digital: Anótate en la Lista](https://datosabiertos.mineduc.cl/registro-publico-digital-anotate-en-la-lista/) | verificado | 2026-12-26 | 2027-04-30 | Solicitudes para el año escolar 2025, el último publicado. «Consiguió cupo» es la familia que aceptó el que le ofrecieron. Un estudiante puede estar en la lista de varios colegios. Solo totales por colegio y curso. |
| cl-mineduc-matricula-cursos | Ministerio de Educación — Datos Abiertos | [Matrícula por estudiante 2026](https://datosabiertos.mineduc.cl/matricula-por-estudiante-2/) | verificado | 2026-12-26 | 2027-11-30 | Matrícula al 30 de abril de 2026; suma 31.849 estudiantes, igual que la publicada por colegio. La base viene sin nombres y aquí solo se guardan totales. La jornada coincide con la vitrina de admisión en 499 cursos y difiere en 32: se usa la de la matrícula. |
| cl-mineduc-vitrina | Ministerio de Educación | [Vitrina de establecimientos, admisión 2027](https://admision.mineduc.cl/vitrina-vue/) | verificado | 2026-12-26 | 2027-07-31 | 48 de los 68 colegios tienen ficha; el resto son escuelas especiales o de adultos. La información la entrega cada colegio. La vitrina no muestra los cupos de 2027. Los sitios web se publican solo si abren y son del colegio: tres de los declarados llevan hoy a páginas de apuestas. |
| cl-mineduc-anotate-2027 | Ministerio de Educación — Sistema de Admisión Escolar | [¿Qué es Anótate en la Lista?](https://www.sistemadeadmisionescolar.cl/que_es_anotate_en_la_lista.html) | verificado | 2026-12-26 | 2027-03-31 | Abierta en la Región Metropolitana desde el 18 de diciembre de 2026. Cuando se anuncie la admisión 2028 hay que reemplazar estos pasos por las fechas nuevas. |
| cl-inacap-articulacion | INACAP | [Articulación directa, admisión 2027](https://portal.inacap.cl/admision/articulacion/articulacion-directa) | verificado | 2026-12-26 | 2027-03-31 | 10 de los 14 colegios técnicos de la comuna están en la lista. Pide haber egresado en 2025 o 2026, notas de enseñanza media sobre 5,0 y no haber reprobado asignaturas de la especialidad, Lenguaje ni Matemática. |
| cl-duoc-articulacion | Duoc UC | [Acuerdo de articulación con el Ministerio de Educación, admisión 2027](https://www.duoc.cl/articulacion-acuerdo-articulacion-mineduc/) | verificado | 2026-12-26 | 2027-03-31 | 5 de los 14 colegios técnicos de la comuna. Pide haber egresado en 2025 o 2026, notas de enseñanza media sobre 5,0 y no haber reprobado módulos. |
| cl-slep-del-pino-dual | Servicio Local de Educación Pública Del Pino | [Avanzamos en educación técnico-profesional de calidad](https://slepdelpino.gob.cl/servicio-local-el-pino/servicio-local-del-pino/avanzamos-en-educacion-tecnico-profesional-de-calidad/) | verificado | 2026-12-26 | 2027-06-30 | Anuncia que la educación dual parte en 2026. La matrícula de abril de 2026 aún no registra cursos duales en el Mariano Latorre. |
| cl-beleneduca-caro | Colegio Cardenal José María Caro, Fundación Belén Educa | [Admisión](https://www.beleneduca.cl/colegiocardenalcaro/admision.php) | verificado | 2026-12-26 | 2027-06-30 | Página sin fecha. |
| cl-beleneduca-voluntariado | Fundación Belén Educa | [Voluntariado](https://www.beleneduca.cl/voluntariado.php) | verificado | 2026-12-26 | 2027-06-30 | Página sin fecha; las cifras que trae son de 2018 y no se publican. |
| cl-nocedal-memoria | Fundación Nocedal | [Memoria 2025](https://nocedal.cl/memoria/2025/) | verificado | 2026-12-26 | — | Las 47 prácticas en 25 empresas que cita la memoria son del Colegio PuenteMaipo, de Puente Alto: no se publican aquí. |
| cl-coreduc-ssb | Liceo Sergio Silva Bascuñán, COREDUC | [Especialidades](https://www.coreduc.cl/ssb/especialidades/) | verificado | 2026-12-26 | 2027-06-30 | Página sin fecha. La lista completa está en el sitio del liceo. |
| cl-maristas-practicas | Colegio Marista Marcelino Champagnat | [Prácticas profesionales](https://www.cmch.maristas.cl/especialidades/practicas) | verificado | 2026-12-26 | 2027-06-30 | Página sin fecha. |
| cl-ingles-reglamento | Colegio Polivalente Inglés | [Reglamento de práctica profesional y titulación](https://colegiopolivalenteingles.cl/wp-content/uploads/2021/08/Reglamento-de-Practic-Profesional-Colegio-Ingles-2019.1.pdf) | verificado | 2026-12-26 | 2027-06-30 | Reglamento de 2019, el último publicado en su sitio. |
| lp-plan-salud | Municipalidad de La Pintana | [Plan Comunal de Salud 2026-2028](https://pintana.cl/wp-content/uploads/2025/11/PCS-2026-2028-FINAL.pdf) | verificado | 2026-12-26 | 2027-06-30 | Tabla «Convenios asistenciales docentes vigentes en el año 2025»: nombra a los colegios Jorge Huneeus Zegers y Nueva Nazaret. |
| bcn-reporte-comunal | Biblioteca del Congreso Nacional | [Reporte comunal 2026](https://www.bcn.cl/siit/reportescomunales/comunas_v.html?anno=2026&idcom=13112) | verificado | 2026-12-24 | 2027-06-30 | Finanzas municipales 2023–2025 de las 52 comunas de la región (la BCN cita a SINIM) y población de los censos 2017 y 2024. Respaldo en docs/fuentes/la-pintana-balance-2026-12. |
| cl-mds-pobreza | Ministerio de Desarrollo Social y Familia | [Estimaciones comunales de pobreza 2024](https://observatorio.ministeriodesarrollosocial.gob.cl/pobreza-comunal) | verificado | 2026-12-24 | 2027-12-31 | Estimación de área pequeña (SAE) con su intervalo. El ministerio advierte que no es comparable entre años. Respaldo en docs/fuentes/la-pintana-balance-2026-12. |
| cl-sii-empresas | Servicio de Impuestos Internos | [Estadísticas de empresas por comuna](https://www.sii.cl/sobre_el_sii/estadisticas_de_empresas.html) | verificado | 2026-12-24 | 2027-10-31 | Año comercial 2025. Cada empresa cuenta en la comuna de su casa matriz, aunque trabaje en otra. Respaldo en docs/fuentes/la-pintana-balance-2026-12. |
| cl-ine-conmutacion | Instituto Nacional de Estadísticas | [Conmutación laboral, censos 2002 y 2024](https://conmutacion-laboral.ine.gob.cl) | verificado | 2026-12-24 | 2027-12-31 | Área Metropolitana de Santiago. Respaldo en docs/fuentes/la-pintana-balance-2026-12. |
| cl-ine-ene-rm | Instituto Nacional de Estadísticas | [Empleo en la Región Metropolitana, agosto-octubre 2026](https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/boletines/2026/rm/ene-rm-125.pdf) | verificado | 2026-12-24 | 2027-03-31 | Ocupación informal: 24,0 % en la región. No existe una cifra oficial por comuna. |
| cl-sii-territorial | Servicio de Impuestos Internos | [Minuta sobre el impuesto territorial (2025)](https://www.sii.cl/noticias/2025/minuta_impuesto_territorial.pdf) | verificado | 2026-12-24 | 2027-06-30 | El 77 % de las viviendas del país está exento de contribuciones (antes del reavalúo de 2026). No hay cifra oficial por comuna. |
| cl-chileatiende | ChileAtiende | [chileatiende.gob.cl](https://www.chileatiende.gob.cl/) | verificado | 2026-09-27 | 2027-03-27 | Sin logo hasta verificar condiciones de uso |
| cl-registro-social | MDSF | [registrosocial.gob.cl](https://www.registrosocial.gob.cl/) | verificado | 2026-09-27 | 2027-03-27 | — |
| cl-portal-transparencia | Consejo para la Transparencia | [portaltransparencia.cl](https://www.portaltransparencia.cl/) | verificado | 2026-09-27 | 2027-03-27 | Entrada a Transparencia Activa municipal |
| lp-ta-estados-financieros | Municipalidad de La Pintana | Estados financieros — Transparencia Activa (ficha MU124) | verificado | 2026-09-04 | 2027-03-16 | Índice CSV de 6 documentos del ejercicio 2025 (informe 16-03-2026) aportado por el responsable del proyecto; archivos alojados en cloud.pintana.cl |
| lp-ta-indice-ejecucion-2026 | Municipalidad de La Pintana | Balances de ejecución presupuestaria 2026 (28 enlaces) | verificado | 2026-09-04 | 2027-03-04 | 14 informes municipales + 14 de salud, enero–julio 2026. Las cifras se leyeron de los informes de junio (fila siguiente) |
| lp-ta-ejecucion-junio-2026 | Municipalidad de La Pintana | Balances presupuestarios de gastos e ingresos al 30 de junio de 2026 (municipal y salud) | verificado | 2026-09-27 | 2027-03-27 | 39 filas transcritas de PDF escaneados, en miles de pesos, conciliadas por código (ver `docs/fuentes/la-pintana-ejecucion-junio-2026/`) |
| lp-ta-balance-julio-2026 | Municipalidad de La Pintana | Balance de comprobación y saldos, julio 2026, área municipal | verificado | 2026-09-04 | 2027-03-04 | 109 cuentas; extracción conciliada contra los seis totales impresos |
| lp-ta-pasivos-julio-2026 | Municipalidad de La Pintana | Informe de pasivos, julio 2026, área municipal | **pendiente** | 2026-09-04 | — | 67 filas (58 con prefijo 215, 9 con 115). Falta confirmar la clasificación contable; las familias no se suman entre sí |
| cl-minsal-salud-responde | Ministerio de Salud | [Salud Responde](https://saludresponde.minsal.cl/) | verificado | 2027-01-02 | 2027-07-02 | 600 360 7777, en el pie del sitio oficial |
| cl-minsal-4141 | Ministerio de Salud | [Prevención del suicidio *4141](https://www.minsal.cl/prevencion-del-suicidio/) | verificado | 2026-09-27 | 2027-03-27 | Gratuita, confidencial, 24 horas |
| cl-emergencias | SAMU, Bomberos, Carabineros, PDI | Números 131, 132, 133 y 134 | verificado | 2026-10-03 | 2027-04-03 | Confirmados por el equipo desde Chile (los sitios oficiales no responden desde fuera del país) |
| cl-bne | Bolsa Nacional de Empleo | [bne.cl](https://www.bne.cl/) | verificado | 2026-09-20 | 2027-03-20 | Usada por el orientador de beneficios; enlazamos al catálogo, no a ofertas puntuales |
| cl-sence | SENCE | [sence.gob.cl/personas](https://www.sence.gob.cl/personas) | verificado | 2026-09-20 | 2027-03-20 | Usada por el orientador de beneficios; no se afirman requisitos ni cupos |
| cl-sercotec | SERCOTEC | [sercotec.cl](https://www.sercotec.cl/) | verificado | 2026-09-20 | 2027-03-20 | Usada por el orientador de beneficios; las convocatorias cambian, por eso solo enlazamos |
| cl-consejo-transparencia | Consejo para la Transparencia | [consejotransparencia.cl](https://www.consejotransparencia.cl/) | verificado | 2026-09-04 | 2027-03-04 | Fuente de los plazos del derecho de acceso (20 días hábiles, prórroga de 10, amparo en 15) |
| lp-transparencia-directa | Municipalidad | [Ficha La Pintana en Portal Transparencia](https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU124) | verificado | 2026-12-19 | 2027-03-19 | Enlace directo obtenido desde el acceso «Ley de Transparencia» de pintana.cl |
| lp-muni-historia | Municipalidad | [Nuestra comuna: historia](https://pintana.cl/?page_id=3557) | verificado | 2026-12-24 | 2027-06-24 | Reseña sin documentos citados. Ubica San Rafael en los años 40; el MINVU, en los 60: se muestran las dos |
| lp-muni-biblioteca | Municipalidad | [La biblioteca cumple 38 años](https://pintana.cl/?p=12468) | verificado | 2026-12-24 | — | Fundada el 14-09-1988 |
| cl-minvu-poblamiento | MINVU | [Memoria explicativa La Platina (MPRMS-117)](https://eae.mma.gob.cl/storage/documents/04_Anteproyecto_MPRMS-117_La_Platina.pdf.pdf) | verificado | 2026-12-24 | — | Junio de 2018. Historia del poblamiento y plano por etapas (Figura 4), del que se lee la etapa de cada barrio |
| cl-huertos-obreros | Revista Mundo Agrario | [Los huertos obreros, 1930-1945](https://doi.org/10.24215/15155994e095) | verificado | 2026-12-24 | — | Estudio académico (CC BY-NC-SA 4.0), resumido con palabras propias |
| cl-dfl-1981 | Biblioteca del Congreso | [DFL 1-3.260, crea la comuna](https://www.bcn.cl/leychile/navegar?idNorma=3396) | verificado | 2026-12-24 | — | Publicado el 17-03-1981 |
| cl-dfl-1984 | Biblioteca del Congreso | [DFL 1-18.294, establece la municipalidad](https://www.bcn.cl/leychile/navegar?idNorma=125937) | verificado | 2026-12-24 | — | Publicado el 17-10-1984. Sin fuente oficial para el día en que empezó a funcionar |
| cl-censos-1982-2002 | Memoria Chilena | [Población censada, 1952-2002](https://www.memoriachilena.gob.cl/archivos2/pdfs/MC0018840.PDF) | verificado | 2026-12-24 | — | Censos de 1982, 1992 y 2002. La BCN da otra cifra para 2002 (189.278); se usa la del INE (190.085) |
| cl-uchile-antumapu | Universidad de Chile | [50 años del Campus Antumapu](https://uchile.cl/noticias/156861/50-anos-del-campus-antumapu-de-la-u-de-chile-la-historia-en-imagenes) | verificado | 2026-12-24 | — | Celebró 50 años en 2019; el MINVU dice que el campus está desde 1965 |
| cl-prensa-violeta-parra | El Ciudadano | [La avenida Violeta Parra](https://www.elciudadano.com/?p=68376) | verificado | 2026-12-24 | — | Votación vecinal del 20-01-2013 y ratificación del concejo |
| cl-metro-linea-9 | Metro de Santiago | [Línea 9 en La Pintana](https://www.metro.cl/documentos/PCA_en_La_Pintana.pdf) | verificado | 2026-12-24 | 2027-03-24 | Tres estaciones proyectadas para 2030 y 2033. Los nombres no son definitivos |
| cl-prensa-linea-9 | BioBioChile | [Parten las obras de la Línea 9](https://www.biobiochile.cl/noticias/nacional/region-metropolitana/2025/08/19/comenzaria-a-operar-el-2030-en-la-pintana-parten-las-obras-de-la-futura-linea-9-del-metro.shtml) | verificado | 2026-12-24 | — | Obras inauguradas el 19-08-2025 |

## Datos pendientes de verificación (no publicados)

- Teléfono de la mesa central municipal (visto solo en sitios de terceros).
- Jardines infantiles de JUNJI e Integra (falta una fuente vigente).
- Bibliotecas, puntos limpios, ferias libres (el geoportal tiene una capa de ferias; falta contrastarla).
- Sectores/unidades territoriales con capa geográfica confiable.
- Organizaciones comunitarias (requieren autorización escrita).
- Horarios y teléfonos de los recintos deportivos.
- Teléfonos de cada SAPU (el geoportal los trae, pintana.cl no los confirma).
- Horario del CESFAM Juan Pablo II (no pertenece a la red municipal).

## Acceso directo a las fuentes (desde 2026-09-27)

Hasta septiembre, el proxy de red del entorno de desarrollo bloqueaba
`pintana.cl`, `portaltransparencia.cl`, `geopintana` y las teselas de
OpenStreetMap, así que varios insumos debían aportarse a mano. Desde el
2026-09-27 esos dominios responden y el trabajo se hace directo contra la
fuente:

1. **Ejecución presupuestaria** → hecho. Se descargaron los 28 informes y se
   publicaron las cifras acumuladas al 30 de junio, conciliadas por código
   (`transparency/budget-execution.ts` y
   `docs/fuentes/la-pintana-ejecucion-junio-2026/`).
2. **Coordenadas de lugares** → hecho. 24 lugares con coordenadas (23 del
   geoportal comunal, 1 de OpenStreetMap) y el límite comunal oficial. El
   validador exige fuente de las coordenadas y rechaza cualquier punto fuera
   del polígono comunal. `realMap` encendido.

3. **Indicadores con contexto** → hecho para comuna, salud, educación y
   finanzas (SINIM y MINEDUC, con reglas de validez escritas en
   `docs/fuentes/la-pintana-indicadores-2026-09/metodologia.md`).

Siguen fuera de alcance desde este entorno: la Bolsa Nacional de Empleo
(rechaza conexiones desde fuera de Chile) y el portal de
estadísticas delictuales del CEAD (no responde). Por eso **seguridad sigue
pendiente**: hace falta el archivo de casos policiales del CEAD descargado
desde Chile.

## Paquete de trabajo incorporado (julio 2026)

`docs/fuentes/la-pintana-transparencia-julio-2026/` guarda los CSV
normalizados, el informe de control de calidad, el diccionario de datos y el
manifiesto SHA-256 del paquete aportado por el responsable del proyecto. Los
PDF originales quedan en su poder como respaldo de auditoría.

Verificaciones reproducidas de forma independiente antes de publicar:

- Balance: 109 filas y las seis sumas de columna calzan exactamente con los
  totales impresos. La conciliación quedó escrita como código en
  `transparency/accounting-balance.ts`: si la extracción se altera, el build
  falla.
- Pasivos: 67 filas — 58 con prefijo 215 ($1.499.437.503) y 9 con prefijo 115
  ($31.279.639). Nunca se suman entre sí.
- Índice: 28 enlaces (14 municipales, 14 de salud), 7 meses × 2 tipos por área.
- El PDF rotulado "Estado de situación financiera" es una segunda generación
  del mismo balance: se excluye para no contarlo dos veces.
- El balance contiene montos negativos legítimos (asientos de reversa) y se
  conservan tal cual.

**Nota de arquitectura:** este registro (`sources.ts`) es la única fuente de
verdad de fuentes oficiales. La portada, el buscador, los servicios y los
futuros módulos consumen el mismo registro (las fuentes con `featured:
true` aparecen como sitios oficiales en la portada de la comuna). Una
verificación con `validUntil` vencida se muestra como «Revisión vencida»,
nunca como verificada vigente.

## Fotos

Las fotos publicadas se registran en `src/data/communes/la-pintana/photos.ts`
con autor, licencia y enlace de origen (criterios en `docs/imagenes.md`).

| Foto | Autor | Licencia | Origen |
|---|---|---|---|
| Cancha 2 del Estadio Municipal | Alexisaherven | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Cancha_2_Estadio_Municipal_de_La_Pintana_(1).jpg) |
| Estadio Municipal | Alexisaherven | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Estadio_Municipal_de_La_Pintana_(1).jpg) |
| Polideportivo | Alexisaherven | CC BY 4.0 | [Wikimedia Commons](https://commons.wikimedia.org/wiki/File:Polideportivo_Municipal_de_La_Pintana.jpg) |
