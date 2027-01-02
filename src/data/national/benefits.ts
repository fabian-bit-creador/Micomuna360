import type { BenefitOrientation } from "@/types";

/**
 * Beneficios del Estado, iguales en todo el país: se escriben y se renuevan
 * una sola vez, aquí. Los de cada municipalidad van en `benefits.ts` de su
 * comuna, con `scope: "municipal"`, y nunca se mezclan requisitos de unos y
 * otros.
 *
 * REGLAS:
 * - Orienta, no resuelve: cada tarjeta dice qué revisar y dónde, y la
 *   decisión siempre la toma la institución responsable.
 * - Los requisitos son los de la ficha oficial citada en `sourceId`. No se
 *   publican montos que se reajustan: están en la ficha.
 * - Las fechas van en `notices` y se ocultan solas al pasar.
 * - Cuando el enlace lleva a un catálogo y no a la ficha exacta,
 *   `searchHint` indica qué buscar allí.
 * - Nada aquí pide RUT, clave ni datos personales.
 */
export const nationalBenefits: BenefitOrientation[] = [
  {
    id: "ben-rsh",
    title: "Registro Social de Hogares",
    summary:
      "Es la puerta de entrada a la mayoría de los beneficios del Estado. Si no estás inscrito o tus datos cambiaron, parte por aquí.",
    institution: "Ministerio de Desarrollo Social y Familia",
    triggers: [],
    always: true,
    scope: "nacional",
    url: "https://www.registrosocial.gob.cl/",
    searchHint: null,
    icon: "Home",
    sourceId: "cl-registro-social",
  },

  // ── Personas mayores ──────────────────────────────────────────────────
  {
    id: "ben-pgu",
    title: "Pensión Garantizada Universal (PGU)",
    summary:
      "Aporte mensual para personas de 65 años o más, aunque sigas trabajando o ya recibas una pensión.",
    institution: "Instituto de Previsión Social",
    triggers: ["adulto_mayor"],
    scope: "nacional",
    requirements: [
      "Tener 65 años. Puedes pedirla desde los 64 años y 9 meses.",
      "No estar en el 10 % de la población con más ingresos.",
      "Haber vivido en Chile 20 años desde que cumpliste 20, y 4 de los últimos 5.",
      "Que tu pensión base no supere el tope vigente, que aparece en la ficha.",
    ],
    how: "En línea con ClaveÚnica, llamando al 101, en una sucursal ChileAtiende o en tu AFP.",
    url: "https://www.chileatiende.gob.cl/fichas/102077-pension-garantizada-universal-pgu",
    searchHint: null,
    icon: "HeartHandshake",
    sourceId: "cl-ca-pgu",
  },
  {
    id: "ben-pension-mayor",
    title: "Pensiones y beneficios para personas mayores",
    summary:
      "Aportes del Estado a las pensiones y beneficios asociados a la edad. Revisa cuáles aplican a tu caso y cómo se solicitan.",
    institution: "ChileAtiende (Gobierno de Chile)",
    triggers: ["adulto_mayor"],
    scope: "nacional",
    url: "https://www.chileatiende.gob.cl/",
    searchHint: "Busca «personas mayores» y «bono por años cotizados».",
    icon: "HeartHandshake",
    sourceId: "cl-chileatiende",
  },
  {
    id: "ben-contribuciones-mayor",
    title: "No pagar contribuciones por la casa donde vives",
    summary:
      "Desde 2027, las personas de 65 años o más pueden pedir la exención completa de las contribuciones de su vivienda principal, con su estacionamiento y bodega.",
    institution: "Servicio de Impuestos Internos",
    triggers: ["adulto_mayor"],
    scope: "nacional",
    requirements: [
      "Tener 65 años o más. Si los cumples durante 2027, cuenta desde enero.",
      "Estar al día en las contribuciones del año anterior y en el derecho de aseo.",
      "Ser dueño de al menos la mitad de la propiedad, o de un 25 % si la heredaste de tu cónyuge o conviviente civil.",
      "Que al menos la mitad de la propiedad se use como vivienda.",
    ],
    how: "Con una declaración jurada en el sitio del SII o en una de sus oficinas. Se presenta una sola vez.",
    notices: [
      {
        text: "La declaración se presenta hasta el 30 de junio de 2027",
        until: "2027-06-30",
      },
    ],
    url: "https://www.chileatiende.gob.cl/fichas/148767-exencion-de-contribuciones-para-la-vivienda-principal-de-personas-de-65-anos-o-mas",
    searchHint: null,
    icon: "Home",
    sourceId: "cl-ca-contribuciones",
  },

  // ── Niños y niñas a cargo ─────────────────────────────────────────────
  {
    id: "ben-suf",
    title: "Subsidio Familiar (SUF)",
    summary:
      "Pago mensual por cada niña, niño o adolescente a tu cargo cuando no tienes previsión social. Para el 40 % más vulnerable puede ser automático.",
    institution: "Tu municipalidad y el Instituto de Previsión Social",
    triggers: ["ninos"],
    scope: "nacional",
    requirements: [
      "Estar en el 60 % más vulnerable, según el Registro Social de Hogares.",
      "Menores de 8 años: participar en los controles de salud. Mayores de 6: certificado de alumno regular.",
      "En un embarazo, el Subsidio Maternal se puede pedir desde el quinto mes.",
    ],
    how: "En la municipalidad de la comuna donde vives. Si ya lo tienes automático, lo ves con tu RUN en sufautomatico.gob.cl.",
    url: "https://www.chileatiende.gob.cl/fichas/33112-subsidio-familiar-suf",
    searchHint: null,
    icon: "Users",
    sourceId: "cl-ca-suf",
  },
  {
    id: "ben-bono-ninez",
    title: "Bono Extraordinario de Apoyo a la Niñez",
    summary:
      "Pago único de $50.000 o $100.000 por cada hija o hijo de hasta 16 años. Es automático: no se postula ni se entregan documentos.",
    institution: "Ministerio de Desarrollo Social y Familia",
    triggers: ["ninos"],
    scope: "nacional",
    requirements: [
      "Estar en el 80 % más vulnerable del Registro Social de Hogares al 1 de diciembre de 2026.",
      "Los $100.000 son para madres o padres que estuvieron cesantes entre junio y octubre de 2026.",
    ],
    how: null,
    notices: [
      { text: "Se paga desde el 13 de enero de 2027", until: "2027-03-31" },
    ],
    hideAfter: "2027-09-30",
    url: "https://www.chileatiende.gob.cl/fichas/149907-bono-extraordinario-de-apoyo-a-la-ninez",
    searchHint: null,
    icon: "HandHeart",
    sourceId: "cl-ca-bono-ninez",
  },
  {
    id: "ben-aporte-familiar",
    title: "Aporte Familiar Permanente (ex Bono Marzo)",
    summary:
      "Pago una vez al año para familias con Subsidio Familiar, Asignación Familiar o del programa Seguridades y Oportunidades. No se postula.",
    institution: "Instituto de Previsión Social",
    triggers: ["ninos"],
    scope: "nacional",
    requirements: [
      "Tener la carga familiar reconocida y con sus pagos al día al 31 de diciembre del año anterior.",
      "En 2026 se consultó desde el 16 de febrero, el 2 de marzo o el 16 de marzo, según el grupo.",
    ],
    how: "Con tu RUN y fecha de nacimiento ves si te corresponde. Hay 9 meses para cobrarlo.",
    url: "https://www.chileatiende.gob.cl/fichas/38913-aporte-familiar-permanente-ex-bono-marzo",
    searchHint: null,
    icon: "Users",
    sourceId: "cl-ca-aporte-familiar",
  },

  // ── Estudiantes ───────────────────────────────────────────────────────
  {
    id: "ben-tne",
    title: "Tarjeta Nacional Estudiantil (TNE)",
    summary:
      "Pasaje rebajado en el transporte público, las 24 horas, desde 5.º básico. En enseñanza básica y media es gratis.",
    institution: "JUNAEB",
    triggers: ["estudiantes"],
    scope: "nacional",
    requirements: [
      "Estudiar entre 5.º básico y 4.º medio en un colegio público o subvencionado, o en la educación superior.",
      "En un colegio particular pagado hay que acreditar la situación económica.",
    ],
    how: "Con una foto en una oficina o módulo TNE. Se repite al pasar de básica a media y de media a la educación superior.",
    url: "https://www.chileatiende.gob.cl/fichas/10314-tarjeta-nacional-estudiantil-tne",
    searchHint: null,
    icon: "GraduationCap",
    sourceId: "cl-ca-tne",
  },
  {
    id: "ben-beca-presidente",
    title: "Beca Presidente de la República",
    summary:
      "Aporte en dinero para estudiantes de enseñanza media con buenas notas, que se puede renovar en la educación superior.",
    institution: "JUNAEB",
    triggers: ["estudiantes"],
    scope: "nacional",
    requirements: [
      "Haber pasado de curso con promedio 6,0 o más.",
      "Estar en el 40 % más vulnerable del Registro Social de Hogares.",
      "Se postula solo desde la enseñanza media.",
    ],
    how: "En línea, en el sitio de JUNAEB.",
    notices: [
      {
        text: "Postulación abierta hasta el 29 de enero de 2027 a las 12:00",
        until: "2027-01-29",
      },
    ],
    url: "https://www.chileatiende.gob.cl/fichas/2086-beca-presidente-de-la-republica-bpr",
    searchHint: null,
    icon: "GraduationCap",
    sourceId: "cl-ca-beca-presidente",
  },
  {
    id: "ben-gratuidad",
    title: "Gratuidad en la educación superior",
    summary:
      "Financia la matrícula y el arancel mientras dura la carrera, en las instituciones adscritas.",
    institution: "Ministerio de Educación",
    triggers: ["estudiantes"],
    scope: "nacional",
    requirements: [
      "Estar en el 60 % de estudiantes con menores ingresos.",
      "Matricularse en una carrera de pregrado presencial de una institución adscrita.",
      "No tener un título profesional ni una licenciatura.",
    ],
    how: null,
    notices: [
      {
        text: "Resultados de preselección: 14 de enero de 2027",
        until: "2027-01-14",
      },
      { text: "Resultados de asignación: 9 de marzo de 2027", until: "2027-03-09" },
      { text: "Apelación: hasta el 23 de marzo de 2027", until: "2027-03-23" },
    ],
    url: "https://www.chileatiende.gob.cl/fichas/43203-gratuidad-en-la-educacion-superior",
    searchHint: null,
    icon: "GraduationCap",
    sourceId: "cl-chileatiende-gratuidad",
  },
  {
    id: "ben-escolar",
    title: "Becas y beneficios escolares",
    summary:
      "Alimentación, útiles, salud escolar y becas para estudiantes. Muchos se asignan automáticamente, pero otros hay que solicitarlos.",
    institution: "ChileAtiende (Gobierno de Chile)",
    triggers: ["estudiantes"],
    scope: "nacional",
    url: "https://www.chileatiende.gob.cl/",
    searchHint: "Busca «beneficios estudiantiles» y «becas JUNAEB».",
    icon: "GraduationCap",
    sourceId: "cl-chileatiende",
  },

  // ── Empleo y emprendimiento ───────────────────────────────────────────
  {
    id: "ben-empleo-bne",
    title: "Bolsa Nacional de Empleo",
    summary:
      "Ofertas de trabajo publicadas en la plataforma pública de empleo del Estado.",
    institution: "Bolsa Nacional de Empleo",
    triggers: ["empleo"],
    scope: "nacional",
    url: "https://www.bne.cl/",
    searchHint: null,
    icon: "Briefcase",
    sourceId: "cl-bne",
  },
  {
    id: "ben-capacitacion",
    title: "Cursos y capacitación gratuita",
    summary:
      "Cursos financiados por el Estado para aprender un oficio o mejorar tus posibilidades de empleo.",
    institution: "SENCE",
    triggers: ["empleo"],
    scope: "nacional",
    url: "https://www.sence.gob.cl/personas",
    searchHint: null,
    icon: "BookOpen",
    sourceId: "cl-sence",
  },
  {
    id: "ben-seguro-cesantia",
    title: "Seguro de Cesantía",
    summary:
      "Si perdiste un trabajo con contrato, puedes retirar cada mes lo ahorrado en tu cuenta de cesantía.",
    institution: "Administradora de Fondos de Cesantía (AFC)",
    triggers: ["empleo"],
    scope: "nacional",
    requirements: [
      "Haber tenido contrato por el Código del Trabajo, de casa particular o de asistentes de la educación pública.",
      "Acreditar la cesantía con el finiquito, la carta de despido u otro documento.",
      "Si tu cuenta no tiene fondos, existe el Fondo de Cesantía Solidario, con un mínimo de cotizaciones.",
    ],
    how: "En línea, en la sucursal virtual de la AFC, o en una sucursal con tu cédula.",
    url: "https://www.chileatiende.gob.cl/fichas/62932-seguro-de-cesantia",
    searchHint: null,
    icon: "Briefcase",
    sourceId: "cl-ca-seguro-cesantia",
  },
  {
    id: "ben-sue",
    title: "Subsidio Unificado al Empleo (SUE)",
    summary:
      "Aporte mensual para quienes consiguen trabajo con sueldos bajos. Desde octubre de 2026 reemplaza al Bono al Trabajo de la Mujer y al Subsidio al Empleo Joven.",
    institution: "SENCE",
    triggers: ["empleo"],
    scope: "nacional",
    requirements: [
      "Tener entre 18 y 24 años, ser mujer de 25 a 54, tener 55 o más, o una discapacidad inscrita.",
      "Estar en el 40 % más vulnerable del Registro Social de Hogares (no se exige con discapacidad inscrita).",
      "Con contrato: haber estado sin trabajo 6 meses seguidos u 8 salteados en los últimos 18.",
    ],
    how: "En línea, en la Ventanilla Única Social.",
    url: "https://www.chileatiende.gob.cl/fichas/147323-subsidio-unificado-al-empleo-sue",
    searchHint: null,
    icon: "Briefcase",
    sourceId: "cl-ca-sue",
  },
  {
    id: "ben-emprendimiento",
    title: "Apoyo para emprender",
    summary:
      "Fondos, asesorías y capacitación para quienes tienen o quieren iniciar un negocio.",
    institution: "SERCOTEC",
    triggers: ["emprendimiento"],
    scope: "nacional",
    url: "https://www.sercotec.cl/",
    searchHint: null,
    icon: "Store",
    sourceId: "cl-sercotec",
  },
  {
    id: "ben-fosis",
    title: "Emprendamos Semilla (FOSIS)",
    summary:
      "Capacitación, asesoría y financiamiento para partir con un negocio pequeño o fortalecerlo.",
    institution: "FOSIS",
    triggers: ["emprendimiento"],
    scope: "nacional",
    requirements: [
      "Ser mayor de 18 años y estar en los tramos más vulnerables del Registro Social de Hogares.",
      "Estar sin trabajo o con un empleo precario, y tener una idea de negocio o uno funcionando.",
      "Vivir en una comuna donde se haga el programa ese año.",
    ],
    how: "Se postula cuando se abre la convocatoria. La última cerró el 30 de abril de 2026.",
    url: "https://www.chileatiende.gob.cl/fichas/9341-programa-emprendamos-semilla",
    searchHint: null,
    icon: "Sprout",
    sourceId: "cl-ca-fosis",
  },

  // ── Servicios básicos y vivienda ──────────────────────────────────────
  {
    id: "ben-agua",
    title: "Subsidio al agua potable",
    summary:
      "El Estado paga entre 25 % y 85 % de tu cuenta del agua, hasta 13 m³ al mes. Dura tres años y se puede renovar.",
    institution: "Tu municipalidad",
    triggers: ["vivienda_servicios"],
    scope: "nacional",
    requirements: [
      "Que el agua se lleve 5 % o más de los ingresos del hogar.",
      "Estar al día en los pagos con la empresa sanitaria.",
      "Tener Registro Social de Hogares en la comuna donde lo pides.",
    ],
    how: "En el departamento social de tu municipalidad, todo el año, con una boleta del agua. No tiene costo.",
    url: "https://www.chileatiende.gob.cl/fichas/51314-subsidio-al-pago-del-consumo-de-agua-potable-y-servicio-de-alcantarillado",
    searchHint: null,
    icon: "Droplets",
    sourceId: "cl-ca-agua",
  },
  {
    id: "ben-luz",
    title: "Subsidio Eléctrico",
    summary:
      "Descuento en la cuenta de la luz para los hogares más vulnerables. Se pide por convocatorias, cada semestre.",
    institution: "Ministerio de Energía",
    triggers: ["vivienda_servicios"],
    scope: "nacional",
    requirements: [
      "Estar en el 40 % más vulnerable del Registro Social de Hogares, o tener en casa a una persona electrodependiente.",
      "Ser cliente de la distribuidora y estar al día con la cuenta de la luz.",
    ],
    how: "En línea, cuando se abre cada convocatoria. La última cerró el 23 de diciembre de 2026.",
    notices: [
      {
        text: "Los resultados de la última postulación salen el 1 de marzo de 2027",
        until: "2027-03-01",
      },
    ],
    url: "https://www.chileatiende.gob.cl/fichas/124375-subsidio-electrico",
    searchHint: null,
    icon: "Lightbulb",
    sourceId: "cl-ca-luz",
  },
  {
    id: "ben-arriendo",
    title: "Subsidio de arriendo",
    summary:
      "Aporte mensual para arrendar, que se usa en un plazo de hasta ocho años. Hay un llamado especial para personas mayores o con discapacidad.",
    institution: "Ministerio de Vivienda y Urbanismo",
    triggers: ["vivienda_servicios"],
    scope: "nacional",
    requirements: [
      "Estar en el 70 % más vulnerable del Registro Social de Hogares.",
      "Llamado regular: ahorro de 4 UF y un ingreso familiar de 7 a 25 UF. El especial no pide ahorro.",
      "Postular con tu pareja o un hijo; las personas mayores pueden hacerlo solas.",
    ],
    how: "Se postula cuando se abre un llamado. En 2026 cerraron el 7 de agosto y, el especial, el 8 de octubre.",
    url: "https://www.chileatiende.gob.cl/fichas/29888-subsidio-de-arriendo-de-vivienda",
    searchHint: null,
    icon: "Home",
    sourceId: "cl-ca-arriendo",
  },
  {
    id: "ben-vivienda",
    title: "Subsidios para comprar, construir o mejorar tu vivienda",
    summary:
      "Los programas del Ministerio de Vivienda, con sus requisitos y las fechas de cada llamado.",
    institution: "Ministerio de Vivienda y Urbanismo",
    triggers: ["vivienda_servicios"],
    scope: "nacional",
    url: "https://www.minvu.gob.cl/beneficio/vivienda/",
    searchHint: null,
    icon: "Home",
    sourceId: "cl-minvu-vivienda",
  },
  {
    id: "ben-deudas-municipales",
    title: "Deudas municipales sin intereses ni multas",
    summary:
      "Si debes aseo, patentes o permisos de circulación de 2023, 2024 o 2025, una ley te permite pagar solo la deuda original con su reajuste.",
    institution: "Tu municipalidad",
    triggers: ["vivienda_servicios", "emprendimiento"],
    scope: "nacional",
    requirements: [
      "Presentar una solicitud escrita en la municipalidad donde está la deuda, que diga qué quieres regularizar.",
      "Pagar dentro de 12 meses desde que te la aprueben, o de 36 si es aseo. Puedes pedir cuotas.",
      "Si no pagas a tiempo, vuelven los intereses y las multas.",
    ],
    how: "Pregunta en tu municipalidad cómo ingresar la solicitud y qué papeles piden. Responden en 30 días hábiles.",
    notices: [
      {
        text: "Se puede pedir hasta el 30 de noviembre de 2027",
        until: "2027-11-30",
      },
    ],
    hideAfter: "2027-11-30",
    url: "https://www.bcn.cl/leychile/navegar?idNorma=1229250",
    searchHint: "Está en el artículo décimo transitorio de la ley.",
    icon: "Scale",
    sourceId: "bcn-ley-21850",
  },

  // ── Salud ─────────────────────────────────────────────────────────────
  {
    id: "ben-copago-cero",
    title: "Atención gratuita en la red pública (Copago Cero)",
    summary:
      "Si estás en Fonasa, la atención en consultorios y hospitales públicos es gratuita, también en los tramos C y D.",
    institution: "Fonasa",
    triggers: ["salud"],
    scope: "nacional",
    requirements: [
      "Atenderte en la red pública de salud. No cubre la libre elección, como los bonos o el pensionado.",
    ],
    how: "Es automático: no hay que hacer ningún trámite.",
    url: "https://www.chileatiende.gob.cl/fichas/9793-copago-cero-de-fonasa",
    searchHint: null,
    icon: "Cross",
    sourceId: "cl-ca-copago-cero",
  },
  {
    id: "ben-salud",
    title: "Atención de salud y medicamentos",
    summary:
      "Inscripción en el centro de salud que te corresponde, tramo de FONASA y beneficios asociados.",
    institution: "ChileAtiende (Gobierno de Chile)",
    triggers: ["salud"],
    scope: "nacional",
    url: "https://www.chileatiende.gob.cl/",
    searchHint: "Busca «FONASA» e «inscripción en CESFAM».",
    icon: "Cross",
    sourceId: "cl-chileatiende",
  },

  // ── Discapacidad y cuidados ───────────────────────────────────────────
  {
    id: "ben-discapacidad",
    title: "Credencial y apoyos por discapacidad",
    summary:
      "El Registro Nacional de la Discapacidad y su credencial abren la puerta a ayudas técnicas, subsidios, becas y estacionamientos exclusivos.",
    institution: "Registro Civil y COMPIN",
    triggers: ["discapacidad"],
    scope: "nacional",
    requirements: [
      "Tener la discapacidad certificada por la COMPIN.",
      "Tu médico llena tres informes: biomédico funcional, social y de redes de apoyo, y de desempeño en comunidad.",
    ],
    how: "Sube los informes al sitio de la COMPIN. Si los aprueba, los envía al Registro Civil, que te inscribe y entrega la credencial.",
    url: "https://www.chileatiende.gob.cl/fichas/3349-registro-nacional-de-la-discapacidad-rnd",
    searchHint: null,
    icon: "Accessibility",
    sourceId: "cl-ca-discapacidad",
  },
  {
    id: "ben-ayudas-tecnicas",
    title: "Ayudas técnicas de SENADIS",
    summary:
      "Financiamiento de hasta dos ayudas técnicas o tecnologías de apoyo para personas con discapacidad.",
    institution: "Servicio Nacional de la Discapacidad",
    triggers: ["discapacidad"],
    scope: "nacional",
    requirements: [
      "Tener 10 años o más y estar en el Registro Nacional de la Discapacidad.",
      "Estar en el 70 % más vulnerable del Registro Social de Hogares.",
      "No haber recibido ayudas en la convocatoria 2026.",
    ],
    how: "En línea, en el sitio de SENADIS.",
    notices: [
      {
        text: "Postulación 2027: del 5 de enero al 9 de febrero",
        until: "2027-02-09",
      },
    ],
    url: "https://www.chileatiende.gob.cl/fichas/140696-programa-de-ayudas-tecnicas-regular",
    searchHint: null,
    icon: "Accessibility",
    sourceId: "cl-ca-ayudas-tecnicas",
  },
  {
    id: "ben-pbsi",
    title: "Pensión Básica Solidaria de Invalidez",
    summary:
      "Pago mensual para personas de 18 a 64 años que no pueden trabajar por su salud y no tienen derecho a otra pensión.",
    institution: "Instituto de Previsión Social",
    triggers: ["discapacidad"],
    scope: "nacional",
    requirements: [
      "Estar en el 80 % más vulnerable, según el puntaje de focalización previsional.",
      "Haber vivido en Chile 5 de los últimos 6 años.",
      "No necesitas tener la invalidez declarada: el IPS envía tu caso a la comisión médica.",
    ],
    how: "En línea, por videoatención o en una sucursal ChileAtiende.",
    url: "https://www.chileatiende.gob.cl/fichas/5178-pension-basica-solidaria-de-invalidez-pbsi",
    searchHint: null,
    icon: "HandHeart",
    sourceId: "cl-ca-pbsi",
  },
  {
    id: "ben-discapacidad-menores",
    title: "Subsidio de discapacidad para menores de 18 años",
    summary:
      "Pago mensual para niñas, niños y adolescentes con una discapacidad severa.",
    institution: "Instituto de Previsión Social",
    triggers: ["discapacidad"],
    scope: "nacional",
    requirements: [
      "Estar en el 60 % más vulnerable del Registro Social de Hogares.",
      "Discapacidad de 50 % o más, certificada por la COMPIN o con la credencial.",
      "Haber vivido en Chile los últimos tres años.",
    ],
    how: "En línea, por videoatención, en una sucursal ChileAtiende o en municipalidades en convenio con el IPS.",
    url: "https://www.chileatiende.gob.cl/fichas/43187-subsidio-de-discapacidad-para-menores-de-18-anos",
    searchHint: null,
    icon: "HandHeart",
    sourceId: "cl-ca-discapacidad-menores",
  },
  {
    id: "ben-cuidadora",
    title: "Credencial de persona cuidadora",
    summary:
      "Acredita a quien cuida, sin pago, a alguien con discapacidad o dependencia, y da atención preferente en servicios públicos.",
    institution: "Ministerio de Desarrollo Social y Familia",
    triggers: ["discapacidad", "adulto_mayor"],
    scope: "nacional",
    requirements: [
      "Declarar en el Registro Social de Hogares que cuidas a esa persona.",
    ],
    how: "Con ClaveÚnica en el sitio del Registro Social de Hogares, en ChileAtiende o en tu municipalidad, donde también se retira.",
    url: "https://www.chileatiende.gob.cl/fichas/112779-persona-cuidadora",
    searchHint: null,
    icon: "HeartHandshake",
    sourceId: "cl-ca-cuidadora",
  },
];
