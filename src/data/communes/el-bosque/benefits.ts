import { nationalBenefits } from "@/data/national/benefits";
import type { BenefitOrientation } from "@/types";

/**
 * Orientaciones del «¿a qué puedo postular?» de El Bosque: los beneficios del
 * Estado, comunes a todo el país, y los que entrega la municipalidad según su
 * sitio de trámites y su red de salud. La condonación de deudas de la Ley
 * 21.850 va en su versión local, con las oficinas de la comuna.
 */
export const benefits: BenefitOrientation[] = [
  ...nationalBenefits.filter((b) => b.id !== "ben-deudas-municipales"),
  {
    id: "ben-eb-ayuda-social",
    title: "Ayuda social de la municipalidad",
    summary:
      "Si tienes una urgencia o no sabes a qué puedes postular, parte aquí: informes sociales, apoyos de salud, matrícula y servicio funerario.",
    institution: "Municipalidad de El Bosque",
    triggers: [],
    always: true,
    scope: "municipal",
    requirements: [
      "Vivir en El Bosque.",
      "Mostrar la situación económica de tu hogar.",
    ],
    how:
      "Pides número de atención en Javiera Carrera 736, de lunes a viernes entre 8:45 y 13:45.",
    phone: "2 2829 6051",
    placeId: "eb-pl-municipalidad",
    url: "https://tramites.munielbosque.cl/tramite/informes-sociales/",
    searchHint: null,
    icon: "HeartHandshake",
    sourceId: "eb-muni-oficinas",
  },
  {
    id: "ben-eb-apoyos-medicos",
    title: "Apoyo para remedios, exámenes y procedimientos",
    summary:
      "Un aporte para comprar medicamentos o pagar exámenes caros que el sistema público no cubre.",
    institution: "Municipalidad de El Bosque",
    triggers: ["salud", "discapacidad", "adulto_mayor"],
    scope: "municipal",
    requirements: [
      "Vivir en El Bosque, con una situación de salud compleja y de necesidad.",
      "Derivación de la asistente social de tu CESFAM.",
      "Receta o certificado médico y tres cotizaciones.",
    ],
    how: "Se pide en persona en Javiera Carrera 736, durante todo el año.",
    phone: "2 2829 6051",
    placeId: "eb-pl-municipalidad",
    url: "https://tramites.munielbosque.cl/tramite/apoyos-medicos/",
    searchHint: null,
    icon: "HeartPulse",
    sourceId: "eb-tramite-apoyos-medicos",
  },
  {
    id: "ben-eb-farmacia",
    title: "Farmacia Municipal",
    summary:
      "Medicamentos a precio justo para todas las personas que viven en la comuna, con cualquier sistema de salud.",
    institution: "Municipalidad de El Bosque",
    triggers: ["salud", "adulto_mayor", "discapacidad"],
    scope: "municipal",
    requirements: [
      "Inscribirse como beneficiario.",
      "Comprobante de que vives en la comuna.",
      "Receta médica vigente.",
    ],
    how: "Te inscribes en línea con ClaveÚnica o en Luis Barros Borgoño 188.",
    phone: "2 2618 7060",
    placeId: "eb-pl-farmacia",
    url: "https://tramites.munielbosque.cl/tramite/farmacia-municipal/",
    searchHint: null,
    icon: "Cross",
    sourceId: "eb-tramite-farmacia-municipal",
  },
  {
    id: "ben-eb-gas",
    title: "Descuento en los cilindros de gas",
    summary:
      "Dos convenios para vecinos de la comuna: Gasco descuenta 15 % en cilindros de 5, 11 y 15 kilos, y Lipigas, entre $2.000 y $7.000 según el tamaño.",
    institution: "Municipalidad de El Bosque",
    triggers: ["vivienda_servicios", "adulto_mayor"],
    scope: "municipal",
    requirements: [
      "Vivir en El Bosque.",
      "Inscribirse con tu RUT: puedes usarlo dos veces al mes.",
    ],
    how:
      "Te inscribes en el formulario de cada empresa, que está en el sitio municipal, y después compras con tu RUT. Los formularios son externos y piden datos personales.",
    url: "https://tramites.munielbosque.cl/tramite/convenio-gas-gasco/",
    searchHint: null,
    icon: "Flame",
    sourceId: "eb-tramite-convenio-gas-gasco",
  },
  {
    id: "ben-eb-aseo",
    title: "Exención o convenio por el derecho de aseo",
    summary:
      "Pide que no te cobren el retiro de la basura o paga lo que debes en cuotas.",
    institution: "Municipalidad de El Bosque",
    triggers: ["vivienda_servicios", "adulto_mayor"],
    scope: "municipal",
    requirements: [
      "Rol de la propiedad o certificado de avalúo fiscal.",
      "Cédula de identidad.",
    ],
    how:
      "La solicitud se ingresa en la Ventanilla Única, con ClaveÚnica, o en Javiera Carrera 736.",
    phone: "2 2829 0862",
    placeId: "eb-pl-municipalidad",
    url: "https://tramites.munielbosque.cl/tramite/derechos-de-aseo/",
    searchHint: null,
    icon: "Trash2",
    sourceId: "eb-tramite-derechos-de-aseo",
  },
  {
    id: "ben-eb-deudas",
    title: "Deudas municipales sin intereses ni multas",
    summary:
      "Si debes aseo, patentes o permisos de circulación de 2023, 2024 o 2025, puedes pagar solo la deuda original con su reajuste (Ley 21.850).",
    institution: "Municipalidad de El Bosque",
    triggers: ["vivienda_servicios", "emprendimiento"],
    scope: "municipal",
    requirements: [
      "Presentar la solicitud por escrito, con las deudas y los años que quieres regularizar.",
      "Pagar dentro del plazo que te den, al contado o en cuotas.",
    ],
    how:
      "Vas con tu cédula: el aseo se ve en Javiera Carrera 736 y las patentes, en Capitán Ávalos 11581. Responden en 30 días hábiles.",
    phone: "2 2829 0862",
    placeId: "eb-pl-municipalidad",
    url:
      "https://tramites.munielbosque.cl/tramite/regularizacion-deudas-ley-21850/",
    searchHint: null,
    icon: "Scale",
    sourceId: "eb-tramite-regularizacion-deudas-ley-21850",
  },
  {
    id: "ben-eb-matricula",
    title: "Apoyo para pagar la matrícula",
    summary:
      "Un aporte para la matrícula de carreras técnicas y profesionales, que se entrega sobre todo entre diciembre y enero.",
    institution: "Municipalidad de El Bosque",
    triggers: ["estudiantes"],
    scope: "municipal",
    requirements: [
      "Estudiar una carrera reconocida por el Ministerio de Educación.",
      "Mostrar que tu situación económica es difícil.",
      "Certificado de alumno regular y presupuesto de la matrícula.",
    ],
    how:
      "Se pide en persona en Javiera Carrera 736. Hay cupos limitados, y la web municipal pide además Registro Social de Hogares: confírmalo.",
    phone: "2 2829 6051",
    placeId: "eb-pl-municipalidad",
    url: "https://tramites.munielbosque.cl/tramite/apoyo-pago-matriculas/",
    searchHint: null,
    icon: "GraduationCap",
    sourceId: "eb-tramite-apoyo-pago-matriculas",
  },
  {
    id: "ben-eb-beca",
    title: "Beca Municipal de educación superior",
    summary:
      "Un aporte en dinero, una vez al año, para estudiantes de la comuna que no tienen gratuidad ni otra beca del Estado.",
    institution: "Municipalidad de El Bosque",
    triggers: ["estudiantes"],
    scope: "municipal",
    requirements: [
      "Primer año: promedio 6,0 o más en 4.º medio. Desde segundo: promedio 5,5 o más el año anterior.",
      "Carrera de cuatro semestres o más.",
      "Registro Social de Hogares, o la solicitud en trámite.",
      "No tener gratuidad, Beca Presidente de la República, Beca Indígena ni Vocación de Profesor.",
    ],
    how:
      "La última ficha publicada es de 2023: pregunta por las fechas, el monto y los cupos de este año antes de juntar los papeles.",
    phone: "2 2829 6051",
    placeId: "eb-pl-municipalidad",
    url: "https://tramites.munielbosque.cl/tramite/beca-municipal/",
    searchHint: null,
    icon: "GraduationCap",
    sourceId: "eb-tramite-beca-municipal",
  },
  {
    id: "ben-eb-programa-4a7",
    title: "Programa 4 a 7: cuidado después de clases",
    summary:
      "Cuidado gratuito para niñas y niños de 6 a 13 años mientras su mamá o cuidadora trabaja, estudia o busca empleo.",
    institution: "Municipalidad de El Bosque",
    triggers: ["ninos", "empleo"],
    scope: "municipal",
    requirements: [
      "Ser mujer y tener a tu cargo a niñas, niños o adolescentes de 6 a 13 años.",
    ],
    how:
      "Funciona en el Colegio Bernardo Leighton Guzmán, Pedro Sancho de la Hoz 12630, de lunes a jueves de 15:00 a 19:00 y los viernes de 13:00 a 17:00.",
    phone: "2 2829 3333",
    placeId: "eb-pl-mujer",
    url: "https://tramites.munielbosque.cl/tramite/programa-4-a-7/",
    searchHint: null,
    icon: "Users",
    sourceId: "eb-tramite-programa-4-a-7",
  },
  {
    id: "ben-eb-remolino",
    title: "Remolino: terapias para niñas, niños y adolescentes",
    summary:
      "Terapia ocupacional, fonoaudiología, kinesiología y psicología hasta los 17 años, también por autismo y otras condiciones del desarrollo.",
    institution: "Municipalidad de El Bosque",
    triggers: ["ninos", "discapacidad"],
    scope: "municipal",
    requirements: [
      "Estar inscrito en un CESFAM o CECOSF de la comuna.",
      "Derivación del CESFAM, de Alter Joven, del COSAM o de la Oficina Local de la Niñez.",
    ],
    how: "Pide la derivación en tu CESFAM.",
    phone: "+56 9 7799 2325",
    placeId: "eb-pl-remolino",
    url: "https://saludelbosque.cl/remolino/",
    searchHint: null,
    icon: "Accessibility",
    sourceId: "eb-muni-salud",
  },
  {
    id: "ben-eb-alter-joven",
    title: "Alter Joven: salud para adolescentes",
    summary:
      "Atención médica, dental, sexual y de salud mental para jóvenes de 10 a 19 años.",
    institution: "Municipalidad de El Bosque",
    triggers: ["estudiantes", "salud"],
    scope: "municipal",
    requirements: ["Tener entre 10 y 19 años."],
    how:
      "Puedes llegar directamente, sin derivación, a El Pajar 10675, cerca del Metro Observatorio.",
    phone: "2 2618 7052",
    placeId: "eb-pl-alter-joven",
    url: "https://saludelbosque.cl/alter-joven/",
    searchHint: null,
    icon: "HeartPulse",
    sourceId: "eb-muni-salud",
  },
  {
    id: "ben-eb-rehabilitacion",
    title: "Rehabilitación para personas adultas",
    summary:
      "El Centro Comunitario de Rehabilitación hace visitas a domicilio y entrenamiento para la vida diaria.",
    institution: "Municipalidad de El Bosque",
    triggers: ["discapacidad"],
    scope: "municipal",
    requirements: [
      "Tener más de 18 años y una discapacidad.",
      "Vivir en la comuna y tener Registro Social de Hogares vigente.",
    ],
    how: "Llama o anda a Avenida Lo Blanco 550.",
    phone: "2 2829 3312",
    placeId: "eb-pl-rehabilitacion",
    url: "https://tramites.munielbosque.cl/tramite/centro-rehabilitacion/",
    searchHint: null,
    icon: "Accessibility",
    sourceId: "eb-tramite-centro-rehabilitacion",
  },
  {
    id: "ben-eb-universidad-mayor",
    title: "Universidad Abierta para Personas Mayores",
    summary:
      "Cursos de escritura, fotografía, inglés, serigrafía, cerámica, música, pintura y computación.",
    institution: "Municipalidad de El Bosque",
    triggers: ["adulto_mayor"],
    scope: "municipal",
    requirements: ["Cédula de identidad."],
    how:
      "Se dictan en el Centro Cívico Cultural y en el Centro Gerontológico: llama para saber qué cursos abren este año.",
    phone: "2 2829 3317",
    placeId: "eb-pl-gerontologico",
    url:
      "https://tramites.munielbosque.cl/tramite/universidad-personas-mayores/",
    searchHint: null,
    icon: "GraduationCap",
    sourceId: "eb-tramite-universidad-personas-mayores",
  },
  {
    id: "ben-eb-omil",
    title: "Oficina de empleo y cursos municipales",
    summary:
      "Ofertas de trabajo, ayuda con el currículum, inclusión laboral y cursos gratuitos del OTEC municipal.",
    institution: "Municipalidad de El Bosque",
    triggers: ["empleo"],
    scope: "municipal",
    requirements: [
      "Tener 18 años o más.",
      "Para los cursos: comprobante de domicilio en la comuna y la escolaridad que pida cada uno.",
    ],
    how:
      "En General Körner 286: la OMIL atiende en la mañana y el OTEC, en la tarde.",
    phone: "2 2482 3976",
    placeId: "eb-pl-empleo",
    url: "https://tramites.munielbosque.cl/tramite/omil/",
    searchHint: null,
    icon: "Briefcase",
    sourceId: "eb-tramite-omil",
  },
  {
    id: "ben-eb-fomento",
    title: "Asesoría para emprender",
    summary:
      "Talleres de administración, contabilidad y computación para mejorar o partir un negocio.",
    institution: "Municipalidad de El Bosque",
    triggers: ["emprendimiento"],
    scope: "municipal",
    requirements: ["Tener un negocio o estar por iniciarlo."],
    how: "Te inscribes en Fomento Productivo, General Körner 286.",
    phone: "2 2482 3974",
    placeId: "eb-pl-empleo",
    url: "https://tramites.munielbosque.cl/tramite/asesoria-microempresarios/",
    searchHint: null,
    icon: "Store",
    sourceId: "eb-tramite-asesoria-microempresarios",
  },
];
