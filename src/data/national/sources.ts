import type { DataSource } from "@/types";

/**
 * Fuentes nacionales que sirven para cualquier comuna: se registran y se
 * renuevan una sola vez, aquí. Cada comuna elige las que usa con
 * `nationalSource` en su `sources.ts` y agrega las municipales.
 *
 * Vigencia: 6 meses, o hasta la próxima entrega de la base. `notes` es
 * documentación interna (método, advertencias): no se muestra en el sitio.
 */
const registry = {
  /* Finanzas, pobreza y economía */
  "cl-sinim": {
    institution: "SUBDERE — Sistema Nacional de Información Municipal (SINIM)",
    pageName: "SINIM — Datos municipales",
    description:
      "Indicadores oficiales de todos los municipios del país: salud, educación, finanzas y caracterización comunal.",
    featured: false,
    url: "https://datos.sinim.gov.cl/datos_municipales.php",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes:
      "Descarga del 2026-09-27, Región Metropolitana completa (52 comunas), años 2017–2025. Variables: ITPC, ISOC001, ISAL005, ISAL23, IADM75 e IADM74; los montos con el factor de actualización de SINIM (pesos de diciembre de 2025). Si una comuna no informó un año, su serie queda con ese año vacío.",
  },
  "bcn-reporte-comunal": {
    institution: "Biblioteca del Congreso Nacional",
    pageName: "Reporte comunal 2026",
    description:
      "Resumen oficial de cada comuna: Censo 2024, pobreza, educación y finanzas municipales de SINIM.",
    featured: false,
    url: "https://www.bcn.cl/siit/reportescomunales/",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Finanzas municipales 2023–2025 de las 52 comunas de la región (la BCN cita a SINIM) y población de los censos 2017 y 2024. Respaldo en docs/fuentes/la-pintana-balance-2026-12 (toda la región).",
  },
  "cl-mds-pobreza": {
    institution: "Ministerio de Desarrollo Social y Familia",
    pageName: "Estimaciones comunales de pobreza 2024",
    description:
      "Pobreza por ingresos y multidimensional de cada comuna, estimada con la CASEN 2024.",
    featured: false,
    url:
      "https://observatorio.ministeriodesarrollosocial.gob.cl/pobreza-comunal",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-12-31",
    notes:
      "Estimación de área pequeña (SAE) con su intervalo. El ministerio advierte que no es comparable entre años. Respaldo en docs/fuentes/la-pintana-balance-2026-12 (toda la región).",
  },
  "cl-sii-empresas": {
    institution: "Servicio de Impuestos Internos",
    pageName: "Estadísticas de empresas por comuna",
    description: "Empresas, ventas y trabajadores dependientes por comuna.",
    featured: false,
    url: "https://www.sii.cl/sobre_el_sii/estadisticas_de_empresas.html",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-10-31",
    notes:
      "Año comercial 2025. Cada empresa cuenta en la comuna de su casa matriz, aunque trabaje en otra. Respaldo en docs/fuentes/la-pintana-balance-2026-12 (toda la región).",
  },
  "cl-sii-territorial": {
    institution: "Servicio de Impuestos Internos",
    pageName: "Minuta sobre el impuesto territorial (2025)",
    description:
      "Cuántas propiedades del país pagan contribuciones y cuántas están exentas.",
    featured: false,
    url: "https://www.sii.cl/noticias/2025/minuta_impuesto_territorial.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "El 77 % de las viviendas del país está exento de contribuciones (antes del reavalúo de 2026). No hay cifra oficial por comuna.",
  },
  "cl-ine-proyecciones": {
    institution: "Instituto Nacional de Estadísticas",
    pageName: "Estimaciones y proyecciones de población base 2024, nivel regional",
    description:
      "Cuántas personas viven en cada región y cuántas no alcanzó a contar el Censo 2024.",
    featured: false,
    url:
      "https://www.ine.gob.cl/docs/default-source/proyecciones-de-poblacion/publicaciones-y-anuarios/proyecci%C3%B3n-base-2024/estimaciones-y-proyecciones-de-poblaci%C3%B3n-2002-2050_base-2024_nivel_regional_informe-de-resultados.pdf",
    publishedAt: "2026-11-30",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-30",
    notes:
      "Informe de resultados: omisión del Censo 2024 de 7,0 % en el país y 7,7 % en la Región Metropolitana (anexo 2). Anuncia las proyecciones por comuna para abril de 2027 (nota 2, página 5): al publicarse hay que renovar la población de los balances y del comparador.",
  },
  "cl-ine-conmutacion": {
    institution: "Instituto Nacional de Estadísticas",
    pageName: "Conmutación laboral, censos 2002 y 2024",
    description:
      "Cuántas personas trabajan en una comuna distinta de la que viven.",
    featured: false,
    url: "https://conmutacion-laboral.ine.gob.cl",
    publishedAt: "2026-11-16",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-12-31",
    notes:
      "Área Metropolitana de Santiago. Respaldo en docs/fuentes/la-pintana-balance-2026-12 (toda la región).",
  },
  "cl-ine-ene-rm": {
    institution: "Instituto Nacional de Estadísticas",
    pageName: "Empleo en la Región Metropolitana, agosto-octubre 2026",
    description:
      "Boletín regional de empleo, con la tasa de ocupación informal.",
    featured: false,
    url:
      "https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/boletines/2026/rm/ene-rm-125.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "Ocupación informal: 24,0 % en la región. No existe una cifra oficial por comuna.",
  },
  /* Colegios y jardines */
  "cl-mineduc-directorio": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Directorio oficial de establecimientos educacionales",
    description:
      "Lista oficial de colegios del país, con su dependencia, niveles y mensualidad, al 30 de abril de cada año.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/directorio-de-establecimientos-educacionales/",
    publishedAt: "2026-10-13",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Directorio 2026: colegios en funcionamiento y con estudiantes, con sus especialidades técnicas, convenio de integración (PIE) y participación en el PACE. No se publica el RUT del sostenedor. Las direcciones salen de la vitrina de admisión y, si no están ahí, de la capa de establecimientos 2021 de MINEDUC.",
  },
  "cl-mineduc-matricula": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Resumen de matrícula por establecimiento educacional",
    description:
      "Matrícula oficial de cada colegio del país, con su dependencia, al 30 de abril de cada año.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/resumen-de-matricula-por-establecimiento-educacional/",
    publishedAt: "2026-10-16",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Archivos 2020 a 2026. Se suman solo establecimientos en funcionamiento. El archivo sale una vez al año.",
  },
  "cl-mineduc-matricula-cursos": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Matrícula por estudiante 2026",
    description:
      "Cursos, estudiantes por curso, jornada y cursos duales de cada colegio.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/matricula-por-estudiante-2/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Matrícula al 30 de abril de 2026; suma los mismos estudiantes que la publicada por colegio. La base viene sin nombres y aquí solo se guardan totales. Si la jornada difiere de la vitrina de admisión, se usa la de la matrícula.",
  },
  "cl-mineduc-rendimiento": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Rendimiento, asistencia, docentes y SNED por establecimiento",
    description:
      "Aprobación, retiro y asistencia de cada colegio, sus docentes, estudiantes prioritarios y reconocimiento SNED.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/resumen-de-rendimiento-por-unidad-educativa/",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Rendimiento y asistencia 2025, estudiantes prioritarios 2025, docentes de aula 2026 y SNED 2026-2027.",
  },
  "cl-mineduc-vitrina": {
    institution: "Ministerio de Educación",
    pageName: "Vitrina de establecimientos, admisión 2027",
    description:
      "Lo que cada colegio declara de sí mismo: deportes, talleres, idiomas, apoyos, instalaciones y orientación religiosa.",
    featured: false,
    url: "https://admision.mineduc.cl/vitrina-vue/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-07-31",
    notes:
      "La información la entrega cada colegio; las escuelas especiales y de adultos no suelen tener ficha. La vitrina no muestra los cupos de 2027. Los sitios web se publican solo si abren y son del colegio.",
  },
  "cl-mineduc-sae": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Sistema de Admisión Escolar (SAE)",
    description:
      "Cupos que ofreció cada colegio, cuántos estudiantes postularon y cuántos entraron.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/sistema-de-admision-escolar-sae/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-04-30",
    notes:
      "Postulación hecha en 2025 para el año escolar 2026, la última publicada; la de 2027 suele salir entre marzo y abril. Solo totales por colegio y curso: ninguna fila de estudiantes. No se restan los admitidos de los cupos, porque hay cupos reservados; se publica la oferta oficial del período complementario.",
  },
  "cl-mineduc-anotate": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Registro público digital: Anótate en la Lista",
    description:
      "Cuántos estudiantes pidieron cupo fuera de plazo en cada colegio y cuántos lo consiguieron.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/registro-publico-digital-anotate-en-la-lista/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-04-30",
    notes:
      "Solicitudes para el año escolar 2025, el último publicado. «Consiguió cupo» es la familia que aceptó el que le ofrecieron. Un estudiante puede estar en la lista de varios colegios. Solo totales por colegio y curso.",
  },
  "cl-mineduc-anotate-2027": {
    institution: "Ministerio de Educación — Sistema de Admisión Escolar",
    pageName: "¿Qué es Anótate en la Lista?",
    description: "Cómo pedir un cupo para 2027 una vez cerrada la postulación.",
    featured: false,
    url:
      "https://www.sistemadeadmisionescolar.cl/que_es_anotate_en_la_lista.html",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "Abierta en la Región Metropolitana desde el 18 de diciembre de 2026. Cuando se anuncie la admisión 2028 hay que reemplazar estos pasos por las fechas nuevas.",
  },
  "cl-mineduc-parvularia": {
    institution: "Ministerio de Educación",
    pageName: "Matrícula en educación parvularia 2025",
    description:
      "Datos abiertos con los jardines infantiles y salas cuna de todo el país y cuántos niños y niñas atienden.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/resumen-de-matricula-en-educacion-parvularia-por-establecimiento-educacional/",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-24",
    notes:
      "Archivo de febrero de 2026, con datos al 31 de agosto de 2025. Jardines de JUNJI e Integra. La columna de comuna trae errores en Integra: se corrigen con el código del jardín y su ubicación.",
  },
  "cl-mineduc-capa-parvularia": {
    institution: "Ministerio de Educación",
    pageName: "Capa de establecimientos de educación parvularia 2021",
    description: "Dirección y ubicación de los jardines infantiles del país.",
    featured: false,
    url:
      "https://ideserver.sma.gob.cl/arcgis/rest/services/IDE/Infraestructura_rural_urbana/MapServer/4",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Capa de MINEDUC publicada en el servidor de mapas de la Superintendencia del Medio Ambiente. Cada punto se contrasta con el mapa de JUNJI y con la calle de la dirección; los que no calzan se corrigen y quedan anotados en el respaldo.",
  },
  "cl-junji-mapa": {
    institution: "Junta Nacional de Jardines Infantiles (JUNJI)",
    pageName: "Mapa de jardines infantiles",
    description:
      "Mapa público para buscar jardines infantiles y salas cuna por dirección.",
    featured: false,
    url: "https://simmultipostulador.junji.gob.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Ubicación de los jardines que la capa de MINEDUC no trae o trae mal.",
  },
  "cl-agencia-simce": {
    institution: "Agencia de Calidad de la Educación",
    pageName: "Resultados Simce e indicadores de desarrollo personal y social",
    description:
      "Resultados Simce por colegio, comuna y región, con su comparación oficial entre colegios de alumnado similar.",
    featured: false,
    url: "https://informacionestadistica.agenciaeducacion.cl/",
    publishedAt: "2026-09-02",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-09-30",
    notes:
      "Bases públicas por establecimiento 2023, 2024 y 2025 (4° básico, 8° básico y 2° medio). Solo promedios oficiales; sin resultados de estudiantes. El análisis del sitio es propio y no compromete a la Agencia.",
  },
  "cl-agencia-categoria": {
    institution: "Agencia de Calidad de la Educación",
    pageName: "Categoría de Desempeño 2026",
    description:
      "Cómo evalúa la Agencia a cada colegio: Alto, Medio, Medio-Bajo o Insuficiente, según lo esperado para su contexto.",
    featured: false,
    url: "https://www.agenciaeducacion.cl/categoria_desempeno/",
    publishedAt: "2026-12-09",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-12-31",
    notes:
      "Bases públicas de enseñanza básica y media (2016 a 2019 y 2026). Los colegios sin categoría se publican como tales. No se usa la de 2020, que repite la de 2019 por la pandemia. Revisada el 2027-01-02: la página cambió el 2026-12-28; las definiciones y las bases son las mismas.",
  },
  "cl-agencia-categoria-pais": {
    institution: "Agencia de Calidad de la Educación",
    pageName: "Resultados nacionales de la Categoría de Desempeño 2026",
    description:
      "Cuántos establecimientos del país subieron, se mantuvieron o bajaron de categoría entre 2019 y 2026.",
    featured: false,
    url:
      "https://www.agenciaeducacion.cl/mineduc-relanza-el-sistema-de-aseguramiento-de-la-calidad-y-presenta-resultados-de-la-categoria-de-desempeno-2026/",
    publishedAt: "2026-12-09",
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: null,
    notes:
      "Cifras del país por enseñanza. Las de la comuna las cuenta MiComuna360 con el mismo criterio: colegios con categoría en 2019 y en 2026.",
  },
  /* Después de 4° medio */
  "cl-mineduc-egresados": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Notas y egresados de enseñanza media",
    description:
      "Registro oficial de quienes egresan cada año de 4° medio, con su colegio y tipo de enseñanza.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/notas-y-egresados-de-ensenanza-media/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Egresados de 2022 a 2025 (archivos de mayo de 2026). Se une con la matrícula de educación superior por un identificador enmascarado; ninguna fila de estudiantes se guarda.",
  },
  "cl-mineduc-paes": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Pruebas de admisión a la educación superior (PAES 2026)",
    description:
      "Puntajes de la PAES del proceso de admisión 2026 y quiénes quedaron habilitados para postular.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/pruebas-de-admision-a-la-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-08-31",
    notes:
      "Aplicación regular. Promedio de Competencia Lectora y Matemática 1 de quienes egresaron en 2025, solo en colegios con 10 o más. Los datos por estudiante no se guardan ni se publican.",
  },
  "cl-mineduc-matricula-superior": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Matrícula en educación superior",
    description:
      "Estudiantes de universidades, institutos profesionales y centros de formación técnica de cada año.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/matricula-en-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-09-30",
    notes:
      "Matrícula de pregrado de 2023 a 2026 (archivos de septiembre de 2026). Dice cuántos egresados siguieron estudiando al año siguiente, dónde, en qué área y si seguían un año después. INACAP informa su centro de formación técnica como instituto desde 2026: por eso ambos se muestran juntos.",
  },
  "cl-mineduc-titulados-tp": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Practicantes y titulados técnico-profesional",
    description:
      "Quiénes obtienen cada año su título de técnico de nivel medio y dónde hicieron su práctica.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/practicantes-y-titulados-tecnico-profesional/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Titulados de 2024 y 2025. Para «Después de 4° medio» se cuentan los egresados técnicos que se titularon al año siguiente de salir del colegio. En las prácticas se nombra solo a las empresas e instituciones que recibieron a tres estudiantes o más de un colegio, nunca a personas, y las prácticas en el propio colegio se cuentan aparte.",
  },
  "cl-mineduc-becas": {
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Asignación de becas y créditos en educación superior",
    description: "Quiénes estudian con gratuidad, becas o créditos del Estado.",
    featured: false,
    url:
      "https://datosabiertos.mineduc.cl/asignaciones-de-becas-y-creditos-en-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Asignación 2025. Se usa solo para saber qué parte de quienes egresaron en 2024 y entraron en 2025 estudió con gratuidad.",
  },
  "cl-sies-acceso": {
    institution:
      "Servicio de Información de Educación Superior (SIES), de la Subsecretaría de Educación Superior",
    pageName: "Informe de Acceso a la Educación Superior 2026",
    description:
      "Informe oficial con la proporción de egresados que entra a la educación superior al año siguiente.",
    featured: false,
    url: "https://www.mifuturo.cl/informe-acceso-a-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Informe de octubre de 2026. No trae cifras por colegio ni por comuna: de aquí salen el método (acceso inmediato) y la cifra nacional con que se contrasta el cálculo. El sitio da 56,5 % para los jóvenes que egresaron en 2025 y el informe, 57,0 %.",
  },
  "cl-demre-calendario": {
    institution: "DEMRE, Universidad de Chile",
    pageName: "Calendario del proceso de admisión 2027",
    description:
      "Fechas oficiales de resultados de la PAES, postulación, selección y matrícula en las universidades.",
    featured: false,
    url: "https://demre.cl/calendario/calendario-proceso-2027",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-01-28",
    notes:
      "Las horas son de Chile continental. Al pasar cada fecha deja de mostrarse. Hay que cargar el calendario 2028 cuando el DEMRE lo publique.",
  },
  "cl-mineduc-acceso": {
    institution: "Ministerio de Educación (MINEDUC)",
    pageName: "Admisión centralizada a las universidades",
    description:
      "Qué se necesita para postular a las universidades del sistema centralizado en la admisión 2027.",
    featured: false,
    url: "https://acceso.mineduc.cl/postulacioncentralizada/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-01-28",
    notes:
      "Promedio de 458 puntos entre Competencia Lectora y Matemática 1, o notas en el 10 % superior de la promoción; una prueba electiva; y Matemática 2 en algunas carreras. La página del DEMRE para postular dice lo mismo (demre.cl, «Paso 1: Datos académicos»).",
  },
  "cl-chileatiende-gratuidad": {
    institution: "ChileAtiende",
    pageName: "Gratuidad en la educación superior",
    description:
      "Requisitos de la gratuidad y fechas de sus resultados para la admisión 2027.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/43203-gratuidad-en-la-educacion-superior",
    publishedAt: "2026-12-17",
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-23",
    notes:
      "Preselección el 14 de enero y asignación el 9 de marzo de 2027, igual que en las fichas de la Beca Bicentenario y del Fondo Solidario. La prensa de octubre daba un día más (15 de enero y 10 de marzo): se usa la ficha oficial, que es posterior. No hay fechas oficiales del segundo período.",
  },
  "cl-chileatiende-pace": {
    institution: "ChileAtiende",
    pageName: "Programa de Acceso a la Educación Superior (PACE)",
    description:
      "Cómo funciona el programa que acompaña a estudiantes de liceos públicos y les reserva cupos.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/36618-programa-de-acceso-a-la-educacion-superior-pace",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Describe los criterios de la admisión 2026 y 2027. Qué colegios participan sale del directorio de MINEDUC 2026.",
  },
  "cl-inacap-articulacion": {
    institution: "INACAP",
    pageName: "Articulación directa, admisión 2027",
    description:
      "Colegios técnicos cuyos egresados entran a carreras afines con ramos reconocidos.",
    featured: false,
    url: "https://portal.inacap.cl/admision/articulacion/articulacion-directa",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "Pide haber egresado en 2025 o 2026, notas de enseñanza media sobre 5,0 y no haber reprobado asignaturas de la especialidad, Lenguaje ni Matemática.",
  },
  "cl-duoc-articulacion": {
    institution: "Duoc UC",
    pageName:
      "Acuerdo de articulación con el Ministerio de Educación, admisión 2027",
    description:
      "Colegios técnicos cuyos egresados pueden reconocer tres ramos en carreras afines.",
    featured: false,
    url: "https://www.duoc.cl/articulacion-acuerdo-articulacion-mineduc/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "Pide haber egresado en 2025 o 2026, notas de enseñanza media sobre 5,0 y no haber reprobado módulos.",
  },
  /* Salud */
  "cl-minsal-establecimientos": {
    institution: "Ministerio de Salud",
    pageName: "Establecimientos de salud",
    description:
      "Listado oficial de hospitales, CESFAM, urgencias y otros centros de salud del país, con dirección y teléfono.",
    featured: false,
    url: "https://datos.gob.cl/dataset/3bf4cf7c-f638-4735-9a01-f65faae4beca",
    publishedAt: "2026-12-29",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Archivo del 2026-12-29 (se actualiza cada semana, licencia CC0). Se publican los establecimientos públicos vigentes. Los puntos y teléfonos que no calzan con la dirección o con la página municipal se corrigen y quedan anotados en el respaldo. Los horarios no se publican: el listado no los trae.",
  },
  "cl-minsal-salud-responde": {
    institution: "Ministerio de Salud",
    pageName: "Salud Responde",
    description: "Línea de orientación en salud del Ministerio de Salud.",
    featured: false,
    url: "https://saludresponde.minsal.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: "Número 600 360 7777 publicado en el pie del sitio oficial.",
  },
  "cl-minsal-4141": {
    institution: "Ministerio de Salud",
    pageName: "Línea de Prevención del Suicidio *4141",
    description: "Apoyo profesional gratuito y confidencial, 24 horas.",
    featured: false,
    url: "https://www.minsal.cl/prevencion-del-suicidio/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes:
      "Nota oficial del Día Mundial para la Prevención del Suicidio: gratuita, confidencial, 24 horas, todos los días.",
  },
  /* Territorio y transporte */
  "cl-ide-limites": {
    institution: "IDE Chile",
    pageName: "División Político Administrativa 2023",
    description: "Límites oficiales de las comunas del país.",
    featured: false,
    url: "https://www.ide.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: null,
    notes:
      "Límite simplificado para el mapa: es una referencia y no sirve para resolver dudas de deslinde.",
  },
  "cl-mds-unidades-vecinales": {
    institution: "Ministerio de Desarrollo Social y Familia",
    pageName: "Unidades vecinales del Registro Social de Hogares",
    description:
      "Mapa nacional de unidades vecinales, el territorio de cada junta de vecinos.",
    featured: false,
    url:
      "https://bid-ckan.ministeriodesarrollosocial.gob.cl/dataset/shape-de-unidades-vecinales-del-registro-social-de-hogares",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Versión de junio de 2026 (licencia CC BY). Es una capa referencial que arma el ministerio con lo que informa cada municipalidad.",
  },
  "dtpm-gtfs": {
    institution: "Directorio de Transporte Público Metropolitano",
    pageName: "Paraderos y recorridos de Red Movilidad",
    description:
      "Programa oficial del transporte público de Santiago (GTFS), con los paraderos y los recorridos que se detienen en cada uno.",
    featured: false,
    url: "https://www.dtpm.cl/index.php/noticias/gtfs-vigente",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-01-31",
    notes:
      "Versión que rige desde el 2026-12-26 hasta el 2027-01-31. Los horarios no se publican: cada paradero enlaza a «¿Cuándo llega?» de Red. El archivo no informa accesibilidad de los paraderos.",
  },
  "osm-lugares": {
    institution: "OpenStreetMap",
    pageName: "Lugares públicos en OpenStreetMap",
    description:
      "Mapa abierto y colaborativo. De aquí sale el punto de algunos lugares cuando ninguna fuente oficial lo publica.",
    featured: false,
    url: "https://www.openstreetmap.org/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Datos © colaboradores de OpenStreetMap, licencia ODbL, consulta del 2027-01-02. Cada lugar cita su objeto en el respaldo y se contrastó con la dirección que publica la institución.",
  },
  "osm-areas-verdes": {
    institution: "OpenStreetMap",
    pageName: "Plazas y parques en OpenStreetMap",
    description:
      "Plazas y parques con nombre que han dibujado los voluntarios de este mapa abierto.",
    featured: false,
    url: "https://www.openstreetmap.org/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Datos © colaboradores de OpenStreetMap, licencia ODbL, copia del 2027-01-02. Solo áreas con nombre y de uso público; no es un catastro municipal: puede faltar una plaza o llamarse distinto en el barrio.",
  },
  "osm-comercio": {
    institution: "OpenStreetMap",
    pageName: "Comercio y servicios en OpenStreetMap",
    description:
      "Farmacias, bancos, supermercados y correos que han anotado los voluntarios de este mapa abierto.",
    featured: false,
    url: "https://www.openstreetmap.org/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Datos © colaboradores de OpenStreetMap, licencia ODbL, copia del 2027-01-02. Se usa solo donde no hay un registro oficial que se pueda consultar. No se publica lo que nadie ha modificado ahí desde antes de 2022. Las direcciones de Jumbo y de Santa Isabel de Plazuela Independencia son las del buscador de locales de cada cadena.",
  },
  "cl-metro-bip": {
    institution: "Metro de Santiago",
    pageName: "Puntos de carga de la tarjeta bip!",
    description:
      "Listas oficiales de dónde se carga la tarjeta bip!: estaciones, Centros bip!, supermercados y negocios de barrio.",
    featured: false,
    url: "https://datos.gob.cl/dataset/90791ab0-5a62-4a07-8bb9-251df7b1d858",
    publishedAt: "2026-12-30",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Cinco listas del 2026-12-30 (licencia CC0). La comuna se decide por el punto y no por la columna del archivo, que trae errores. No se publica el nombre de los almacenes, que suele ser el de su dueño. Las direcciones que no calzan con su punto quedan fuera y anotadas en el respaldo.",
  },
  "cl-cne-bencinas": {
    institution: "Comisión Nacional de Energía",
    pageName: "Bencina en Línea",
    description:
      "Lista oficial de las bencineras del país, con los precios que informa cada una.",
    featured: false,
    url: "https://www.bencinaenlinea.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Se usa solo la lista de estaciones. Los precios cambian todas las semanas: no se copian, se enlaza a la página. La ficha de cada estación trae datos personales de sus representantes y no se consulta.",
  },
  "cl-minsal-farmacias": {
    institution: "Ministerio de Salud",
    pageName: "Busca tu farmacia",
    description:
      "Buscador oficial de farmacias de turno, de urgencia, móviles y municipales de cada comuna.",
    featured: false,
    url: "https://seremienlinea.minsal.cl/asdigital/index.php?mfarmacias",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Solo se enlaza: los turnos cambian todos los días. Las páginas «Farmacias de turno» de minsal.cl y de Salud Responde abren, pero sin la lista.",
  },
  "cl-mtt-revision": {
    institution: "Ministerio de Transportes y Telecomunicaciones",
    pageName: "Plantas de revisión técnica",
    description:
      "Plantas autorizadas para la revisión técnica, con su dirección y teléfono.",
    featured: false,
    url: "https://www.prt.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  /* Beneficios, empleo y transparencia */
  "cl-chileatiende": {
    institution: "ChileAtiende (Gobierno de Chile)",
    pageName: "ChileAtiende",
    description: "Trámites y beneficios del Estado de Chile.",
    featured: true,
    url: "https://www.chileatiende.gob.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes: null,
  },
  "cl-registro-social": {
    institution: "Ministerio de Desarrollo Social y Familia",
    pageName: "Registro Social de Hogares",
    description:
      "Registro Social de Hogares: puerta de entrada a los beneficios del Estado.",
    featured: false,
    url: "https://www.registrosocial.gob.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes: null,
  },
  "cl-bne": {
    institution: "Bolsa Nacional de Empleo",
    pageName: "Bolsa Nacional de Empleo",
    description: "Plataforma pública de ofertas de trabajo del Estado.",
    featured: false,
    url: "https://www.bne.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-20",
    status: "verificado",
    validUntil: "2027-03-20",
    notes: null,
  },
  "cl-sence": {
    institution: "SENCE",
    pageName: "SENCE — Personas",
    description: "Cursos y capacitación gratuita financiada por el Estado.",
    featured: false,
    url: "https://www.sence.gob.cl/personas",
    publishedAt: null,
    verifiedAt: "2026-09-20",
    status: "verificado",
    validUntil: "2027-03-20",
    notes: null,
  },
  "cl-sercotec": {
    institution: "SERCOTEC",
    pageName: "SERCOTEC",
    description: "Fondos y asesorías para emprendedores y pequeñas empresas.",
    featured: false,
    url: "https://www.sercotec.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-20",
    status: "verificado",
    validUntil: "2027-03-20",
    notes: null,
  },
  /* Fichas de beneficios del Estado (src/data/national/benefits.ts) */
  "cl-ca-pgu": {
    institution: "ChileAtiende",
    pageName: "Pensión Garantizada Universal (PGU)",
    description:
      "Requisitos y forma de pedir la pensión que se entrega desde los 65 años.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/102077-pension-garantizada-universal-pgu",
    publishedAt: "2026-09-24",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "El tope de la pensión base y el monto se reajustan en febrero: no se copian, se enlaza a la ficha.",
  },
  "cl-ca-suf": {
    institution: "ChileAtiende",
    pageName: "Subsidio Familiar (SUF)",
    description:
      "Requisitos y documentos del subsidio mensual por niñas, niños y adolescentes a cargo.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf",
    publishedAt: "2026-10-19",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-bono-ninez": {
    institution: "ChileAtiende",
    pageName: "Bono Extraordinario de Apoyo a la Niñez",
    description: "Quiénes reciben el bono por una vez y desde cuándo se paga.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/149907-bono-extraordinario-de-apoyo-a-la-ninez",
    publishedAt: "2026-12-29",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "Pago único, desde el 13 de enero de 2027. También por quienes nazcan hasta el 15 de septiembre de 2027: por eso la tarjeta se oculta recién después.",
  },
  "cl-ca-aporte-familiar": {
    institution: "ChileAtiende",
    pageName: "Aporte Familiar Permanente (ex Bono Marzo)",
    description: "Quiénes reciben el aporte anual y cómo consultarlo.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente-ex-bono-marzo",
    publishedAt: "2026-02-16",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-02-28",
    notes:
      "La ficha aún describe el pago de 2026. Revisar en febrero, cuando publiquen el de 2027.",
  },
  "cl-ca-tne": {
    institution: "ChileAtiende",
    pageName: "Tarjeta Nacional Estudiantil (TNE)",
    description: "Quiénes pueden pedir la tarjeta y cómo se obtiene.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/10314-tarjeta-nacional-estudiantil-tne",
    publishedAt: "2026-12-07",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-beca-presidente": {
    institution: "ChileAtiende",
    pageName: "Beca Presidente de la República (BPR)",
    description:
      "Requisitos y plazos de la beca para estudiantes de enseñanza media.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/2086-beca-presidente-de-la-republica-bpr",
    publishedAt: "2026-11-30",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-01-29",
    notes:
      "Postulación y renovación 2027: del 1 de diciembre de 2026 al 29 de enero de 2027, 12:00.",
  },
  "cl-ca-seguro-cesantia": {
    institution: "ChileAtiende",
    pageName: "Seguro de Cesantía",
    description: "Quiénes están cubiertos y cómo se cobra el seguro.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia",
    publishedAt: "2026-06-22",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-sue": {
    institution: "ChileAtiende",
    pageName: "Subsidio Unificado al Empleo (SUE)",
    description:
      "Requisitos del subsidio que reemplaza al Bono al Trabajo de la Mujer y al Subsidio al Empleo Joven.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/147323-subsidio-unificado-al-empleo-sue",
    publishedAt: "2026-10-05",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: "Ley 21.808. Rige desde el 1 de octubre de 2026.",
  },
  "cl-ca-fosis": {
    institution: "ChileAtiende",
    pageName: "Programa Emprendamos Semilla",
    description:
      "Requisitos y plazos del programa de FOSIS para negocios pequeños.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/9341-programa-emprendamos-semilla",
    publishedAt: "2026-07-30",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Revisar cuando abra la convocatoria 2027 (la de 2026 cerró el 30 de abril).",
  },
  "cl-ca-agua": {
    institution: "ChileAtiende",
    pageName: "Subsidio al pago del agua potable y alcantarillado",
    description:
      "Requisitos y cobertura del subsidio que se pide en la municipalidad.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/51314-subsidio-al-pago-del-consumo-de-agua-potable-y-servicio-de-alcantarillado",
    publishedAt: "2026-01-06",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-luz": {
    institution: "ChileAtiende",
    pageName: "Subsidio Eléctrico",
    description: "Requisitos y fechas del descuento en la cuenta de la luz.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico",
    publishedAt: "2026-12-23",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-03-01",
    notes:
      "Sexta convocatoria: cerró el 23 de diciembre de 2026; resultados el 1 de marzo de 2027.",
  },
  "cl-ca-arriendo": {
    institution: "ChileAtiende",
    pageName: "Subsidio de arriendo de vivienda",
    description:
      "Requisitos del aporte mensual para arrendar y fechas de sus llamados.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/29888-subsidio-de-arriendo-de-vivienda",
    publishedAt: "2026-12-03",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes:
      "Las fechas y condiciones del llamado para personas mayores o con discapacidad salen de la ficha 53223, del 9 de octubre de 2026.",
  },
  "cl-ca-copago-cero": {
    institution: "ChileAtiende",
    pageName: "Copago Cero de Fonasa",
    description: "Qué atenciones son gratuitas en la red pública de salud.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/9793-copago-cero-de-fonasa",
    publishedAt: "2026-07-13",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-discapacidad": {
    institution: "ChileAtiende",
    pageName: "Registro Nacional de la Discapacidad (RND)",
    description: "Cómo inscribirse y a qué beneficios da acceso.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/3349-registro-nacional-de-la-discapacidad-rnd",
    publishedAt: "2026-05-07",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-ayudas-tecnicas": {
    institution: "ChileAtiende",
    pageName: "Programa de Ayudas Técnicas Regular",
    description: "Requisitos y plazos del financiamiento de SENADIS.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/140696-programa-de-ayudas-tecnicas-regular",
    publishedAt: "2026-12-09",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-02-09",
    notes: "Convocatoria 2027: del 5 de enero al 9 de febrero.",
  },
  "cl-ca-pbsi": {
    institution: "ChileAtiende",
    pageName: "Pensión Básica Solidaria de Invalidez (PBSI)",
    description: "Requisitos y forma de pedir la pensión de invalidez.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/5178-pension-basica-solidaria-de-invalidez-pbsi",
    publishedAt: "2026-07-21",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-discapacidad-menores": {
    institution: "ChileAtiende",
    pageName: "Subsidio de Discapacidad para menores de 18 años",
    description:
      "Requisitos del pago mensual para niñas, niños y adolescentes con discapacidad severa.",
    featured: false,
    url:
      "https://www.chileatiende.gob.cl/fichas/43187-subsidio-de-discapacidad-para-menores-de-18-anos",
    publishedAt: "2026-03-18",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-cuidadora": {
    institution: "ChileAtiende",
    pageName: "Persona cuidadora",
    description: "Cómo obtener la credencial y en qué instituciones sirve.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/112779-persona-cuidadora",
    publishedAt: "2026-01-15",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-ca-contribuciones": {
    institution: "ChileAtiende",
    pageName: "Exención de contribuciones para la vivienda principal",
    description:
      "Requisitos y plazos para las personas de 65 años o más, según el Servicio de Impuestos Internos.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/148767-exencion-de-contribuciones-para-la-vivienda-principal-de-personas-de-65-anos-o-mas",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "bcn-ley-21850": {
    institution: "Biblioteca del Congreso Nacional",
    pageName: "Ley 21.850, artículo décimo transitorio",
    description:
      "Permite regularizar deudas municipales de 2023 a 2025 sin intereses ni multas.",
    featured: false,
    url: "https://www.bcn.cl/leychile/navegar?idNorma=1229250",
    publishedAt: "2026-10-17",
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: null,
    notes:
      "El plazo para pedirlo corre doce meses desde el 1 de diciembre de 2026 (primer día del mes subsiguiente a la publicación).",
  },
  "cl-minvu-vivienda": {
    institution: "Ministerio de Vivienda y Urbanismo",
    pageName: "Beneficios de vivienda",
    description:
      "Programas para comprar, construir, arrendar o mejorar una vivienda.",
    featured: false,
    url: "https://www.minvu.gob.cl/beneficio/vivienda/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-07-02",
    notes: null,
  },
  "cl-portal-transparencia": {
    institution: "Consejo para la Transparencia",
    pageName: "Portal de Transparencia del Estado",
    description: "Portal general de Transparencia del Estado.",
    featured: false,
    url: "https://www.portaltransparencia.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes: "Punto de entrada a la Transparencia Activa municipal.",
  },
  "cl-consejo-transparencia": {
    institution: "Consejo para la Transparencia",
    pageName: "Consejo para la Transparencia",
    description:
      "Organismo que fiscaliza la Ley de Transparencia y resuelve los reclamos (amparos) de los ciudadanos.",
    featured: false,
    url: "https://www.consejotransparencia.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-04",
    status: "verificado",
    validUntil: "2027-03-04",
    notes:
      "Fuente de los plazos del derecho de acceso a la información (Ley 20.285): respuesta en 20 días hábiles, prórroga excepcional de 10 y amparo dentro de 15 días hábiles.",
  },
  "cl-emergencias": {
    institution: "SAMU, Bomberos, Carabineros y PDI",
    pageName: "Números de emergencia 131, 132, 133 y 134",
    description: "Números nacionales de emergencia.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/",
    publishedAt: null,
    verifiedAt: "2026-10-03",
    status: "verificado",
    validUntil: "2027-04-03",
    notes:
      "Números nacionales de uso general. Confirmados el 2026-10-03 por el equipo de MiComuna360 desde Chile: carabineros.cl, bomberos.cl y chileatiende.gob.cl rechazan conexiones desde fuera del país, así que no se pueden revisar de forma automática.",
  },
} satisfies Record<string, Omit<DataSource, "id">>;

export type NationalSourceId = keyof typeof registry;

/**
 * Una fuente nacional, lista para el registro de una comuna. `local` cambia
 * solo lo propio de esa comuna (p. ej. la nota con sus cifras).
 */
export function nationalSource(
  id: NationalSourceId,
  local: Partial<Pick<DataSource, "url" | "notes">> = {},
): DataSource {
  return { id, ...registry[id], ...local };
}

/** Las fuentes que citan los beneficios del Estado (`nationalBenefits`). */
export function benefitSources(): DataSource[] {
  return nationalSources(
    "cl-ca-pgu",
    "cl-ca-suf",
    "cl-ca-bono-ninez",
    "cl-ca-aporte-familiar",
    "cl-ca-tne",
    "cl-ca-beca-presidente",
    "cl-ca-seguro-cesantia",
    "cl-ca-sue",
    "cl-ca-fosis",
    "cl-ca-agua",
    "cl-ca-luz",
    "cl-ca-arriendo",
    "cl-ca-copago-cero",
    "cl-ca-discapacidad",
    "cl-ca-ayudas-tecnicas",
    "cl-ca-pbsi",
    "cl-ca-discapacidad-menores",
    "cl-ca-cuidadora",
    "cl-ca-contribuciones",
    "bcn-ley-21850",
    "cl-minvu-vivienda",
  );
}

/**
 * Las fuentes de los archivos que escriben los generadores (territorio,
 * transporte, salud, colegios, indicadores y balance) y del contenido
 * nacional compartido. Toda comuna nueva parte con estas.
 */
export function baseSources(communeCode: string): DataSource[] {
  return [
    ...nationalSources(
      "cl-ide-limites",
      "cl-mds-unidades-vecinales",
      "dtpm-gtfs",
      "cl-metro-bip",
      "osm-lugares",
      "osm-areas-verdes",
      "osm-comercio",
      "cl-cne-bencinas",
      "cl-mtt-revision",
      "cl-minsal-establecimientos",
      "cl-mineduc-directorio",
      "cl-mineduc-matricula",
      "cl-mineduc-matricula-cursos",
      "cl-mineduc-rendimiento",
      "cl-mineduc-vitrina",
      "cl-mineduc-sae",
      "cl-mineduc-anotate",
      "cl-mineduc-anotate-2027",
      "cl-mineduc-parvularia",
      "cl-mineduc-capa-parvularia",
      "cl-junji-mapa",
      "cl-agencia-simce",
      "cl-agencia-categoria",
      "cl-agencia-categoria-pais",
      "cl-mineduc-egresados",
      "cl-mineduc-paes",
      "cl-mineduc-matricula-superior",
      "cl-mineduc-titulados-tp",
      "cl-mineduc-becas",
      "cl-sies-acceso",
      "cl-demre-calendario",
      "cl-mineduc-acceso",
      "cl-chileatiende-gratuidad",
      "cl-chileatiende-pace",
      "cl-inacap-articulacion",
      "cl-duoc-articulacion",
      "cl-sinim",
    ),
    communeReportSource(communeCode),
    ...nationalSources(
      "cl-mds-pobreza",
      "cl-sii-empresas",
      "cl-sii-territorial",
      "cl-ine-conmutacion",
      "cl-ine-ene-rm",
      "cl-emergencias",
      "cl-minsal-salud-responde",
      "cl-minsal-4141",
      "cl-chileatiende",
      "cl-registro-social",
      "cl-bne",
      "cl-sence",
      "cl-sercotec",
    ),
    ...benefitSources(),
  ];
}

/** Varias fuentes nacionales sin cambios, en el orden pedido. */
export function nationalSources(...ids: NationalSourceId[]): DataSource[] {
  return ids.map((id) => nationalSource(id));
}

/** Reporte comunal de la BCN: la dirección lleva el código de la comuna. */
export function communeReportSource(communeCode: string): DataSource {
  return nationalSource("bcn-reporte-comunal", {
    url: `https://www.bcn.cl/siit/reportescomunales/comunas_v.html?anno=2026&idcom=${communeCode}`,
  });
}
