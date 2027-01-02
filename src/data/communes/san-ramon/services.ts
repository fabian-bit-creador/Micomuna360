import type { CitizenService } from "@/types";

/**
 * Trámites y servicios de San Ramón, escritos a mano desde el sitio municipal.
 * Varias páginas de ese sitio no tienen fecha y citan valores antiguos: ahí la
 * ficha pide confirmar en vez de repetir el dato. Los identificadores
 * (`svc-…`) son los mismos en todas las comunas cuando el trámite es
 * equivalente.
 */
export const services: CitizenService[] = [
  // ── Pagos ─────────────────────────────────────────────────────────────────
  {
    id: "svc-permiso-circulacion",
    title: "Pagar el permiso de circulación",
    category: "pagos",
    description:
      "Renueva el permiso de tu auto, camioneta o moto en línea o en la municipalidad.",
    steps: [
      "Reúne los documentos del vehículo.",
      "Entra a la página municipal y elige «Pague Permiso de Circulación en línea».",
      "Si te descuentan la plata y el permiso no llega, escribe al departamento con el comprobante: la confirmación puede tardar de 48 a 72 horas.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/transito/permiso-de-circulacion/",
    icon: "Car",
    sourceId: "sr-muni-permisos",
    guide: {
      forWhom: "Dueños de vehículos.",
      cost: null,
      where:
        "En línea o en la municipalidad, Avenida Ossa 1771, a dos cuadras del Metro San Ramón.",
      deadline:
        "Particulares: del 1 al 31 de marzo, con segunda cuota hasta el 31 de agosto. Transporte público: mayo. Carga: septiembre.",
      placeId: "sr-pl-municipalidad",
      hours: null,
      phone: "2 2390 9180",
      documents: [
        "Permiso de circulación del año anterior.",
        "Revisión técnica y certificado de gases vigentes.",
        "Seguro obligatorio (SOAP).",
        "Padrón, si cambió el dueño o algo del vehículo.",
      ],
      warnings: [
        "Para traer tu permiso desde otra comuna, pide el traslado hasta el 31 de marzo.",
        "Si el vehículo no va a circular en el año, avísalo con un formulario hasta el último día hábil de noviembre.",
      ],
    },
  },
  {
    id: "svc-derecho-aseo",
    title: "Pagar o rebajar el derecho de aseo",
    category: "pagos",
    description:
      "El cobro municipal por el retiro de la basura, y quiénes pueden quedar exentos.",
    steps: [
      "Pregunta en la oficina de cobranzas cuánto debes y qué cuotas están pendientes.",
      "Si crees que te corresponde la exención, pide que revisen tu caso.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/oficinas-municipales/derechos-aseo-domiciliario/",
    icon: "Trash2",
    sourceId: "sr-muni-aseo",
    guide: {
      forWhom: "Viviendas que no lo pagan junto con las contribuciones.",
      cost: null,
      where: "Oficina de cobranzas de la municipalidad.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: "L–V 8:45–13:55",
      phone: "2 2390 9040",
      documents: [],
      warnings: [
        "Están exentas las personas con pensiones mínimas y las viviendas de avalúo fiscal bajo. El tope que anota la web municipal parece antiguo: pregunta el vigente.",
        "La web publica $45.893 al año, en cuatro cuotas, sin decir de qué año es: confirma el valor.",
      ],
    },
  },
  {
    id: "svc-patente-comercial",
    title: "Patente comercial: pagar o pedir una nueva",
    category: "pagos",
    description:
      "El permiso que necesita un negocio, una consulta o un taller para funcionar en la comuna.",
    steps: [
      "Pide en la Dirección de Obras el informe técnico del local.",
      "Haz la iniciación de actividades en el Servicio de Impuestos Internos.",
      "Presenta los documentos en Patentes Comerciales.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/oficinas-municipales/patentes-comerciales/",
    icon: "Store",
    sourceId: "sr-muni-patentes",
    guide: {
      forWhom:
        "Quienes tienen o van a abrir un negocio, una consulta o una industria.",
      cost: null,
      where: "Patentes Comerciales, en la municipalidad.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: "L–J 7:30–17:00 · V 7:30–13:30",
      phone: "2 2390 9171",
      documents: [
        "Informe técnico del local, de la Dirección de Obras.",
        "Certificado de antecedentes.",
        "Fotocopia del RUT.",
        "Contrato de arriendo notarial.",
        "Iniciación de actividades del SII.",
        "Boleta de la luz o contribuciones.",
      ],
      warnings: [
        "Si vas a manipular alimentos o es una industria, piden además una resolución sanitaria.",
        "La lista publicada es antigua: confírmala antes de juntar los papeles.",
      ],
    },
  },
  {
    id: "svc-multas-transito",
    title: "Pagar una multa o responder un parte",
    category: "pagos",
    description:
      "Consultas y descargos en el Juzgado de Policía Local de San Ramón.",
    steps: [
      "Revisa en el parte qué juzgado te citó: solo ve infracciones cometidas en la comuna.",
      "Ve con el parte y tu cédula, o llama antes.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/oficinas-municipales/juzgado-policia-local/",
    icon: "Scale",
    sourceId: "sr-muni-juzgado",
    guide: {
      forWhom: "Personas citadas a este juzgado.",
      cost: null,
      where: "Vicuña Mackenna 1787.",
      deadline: null,
      placeId: "sr-pl-juzgado",
      hours: "L–V 8:30–13:00",
      phone: "2 2390 9034",
      documents: [],
      warnings: [],
    },
  },

  // ── Trámites ──────────────────────────────────────────────────────────────
  {
    id: "svc-licencia-conducir",
    title: "Licencia de conducir: requisitos y pasos",
    category: "tramites",
    description:
      "Obtén o renueva tu licencia. Se hace en persona y en dos días distintos.",
    steps: [
      "Primer día: llega a Tránsito a las 8:30, entrega tus documentos, llena el formulario, paga y rinde el examen psicotécnico.",
      "Ese día te fijan la fecha del examen médico.",
      "Segundo día: examen médico y, si es tu primera licencia, el teórico y el práctico.",
      "Si apruebas, te entregan la licencia.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/transito/licencia-de-conducir/",
    icon: "FileText",
    sourceId: "sr-muni-licencias",
    guide: {
      forWhom:
        "Quienes viven en San Ramón, según el domicilio que figura en el Registro Civil.",
      cost: null,
      where:
        "Dirección de Tránsito, Avenida Ossa 1771. No se puede hacer en línea.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: "L–V desde las 8:30",
      phone: "2 2390 9013",
      documents: [
        "Cédula de identidad vigente, con fotocopia por ambos lados.",
        "Para renovar: licencia anterior, con fotocopia por ambos lados.",
        "Primera licencia B o C: certificado de estudios, con 8.º básico aprobado.",
      ],
      warnings: [
        "La primera licencia es desde los 18 años. La clase B puede ser desde los 17, con autorización de ambos padres y certificado de una escuela de conductores.",
      ],
    },
  },
  {
    id: "svc-certificados-obras",
    title: "Permisos y certificados de la Dirección de Obras",
    category: "tramites",
    description:
      "Permisos de edificación, recepciones y otros documentos de una propiedad.",
    steps: [
      "Llama para preguntar qué documentos pide tu trámite y el valor.",
      "Presenta la solicitud en la Dirección de Obras.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/oficinas-municipales/direccion-de-obras-municipales/",
    icon: "Building2",
    sourceId: "sr-muni-obras",
    guide: {
      forWhom: "Dueños de una propiedad o quienes van a construir o ampliar.",
      cost: null,
      where: "Dirección de Obras Municipales.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: null,
      phone: "2 2390 9138",
      documents: [],
      warnings: [
        "La página municipal no publica el horario ni los requisitos: llama antes de ir.",
      ],
    },
  },
  {
    id: "svc-alumbrado",
    title: "Avisar un farol apagado",
    category: "tramites",
    description:
      "Informa una luminaria apagada, un poste dañado o un cable robado, y sigue el caso con un código.",
    steps: [
      "Entra al Portal Ciudadano y elige «Reportar una falla».",
      "Escribe la dirección y describe el problema.",
      "Guarda el código: con él revisas el avance.",
    ],
    institution: "EPREL, alumbrado público de San Ramón",
    externalUrl: "https://reportes.eprel.cl/sanramon",
    icon: "Lightbulb",
    sourceId: "sr-alumbrado",
    guide: {
      forWhom: "Cualquier persona que vea una falla en la comuna.",
      cost: null,
      where: "En línea.",
      deadline: null,
      placeId: null,
      hours: null,
      phone: null,
      documents: [],
      warnings: [
        "Un cable caído es una emergencia: no lo toques y llama a tu empresa eléctrica.",
      ],
    },
  },
  {
    id: "svc-poda-ramas",
    title: "Retiro de escombros, poda y corte de árboles",
    category: "tramites",
    description: "Pide que retiren escombros o que poden o corten un árbol.",
    steps: [
      "Ve a la oficina de Medio Ambiente, en el patio central de la municipalidad, o escribe por WhatsApp.",
      "Da la dirección exacta y explica qué necesitas.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/oficinas-municipales/direccion-de-medio-ambiente-aseo-y-ornato/",
    icon: "TreePine",
    sourceId: "sr-muni-medio-ambiente",
    guide: {
      forWhom: "Quienes viven en la comuna.",
      cost: null,
      where:
        "Medio Ambiente, Aseo y Ornato: Avenida Ossa 1771, segunda mampara al lado izquierdo del patio central.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: "L–J 8:00–14:00 y 15:00–18:00 · V 8:00–14:00",
      phone: "2 2390 9189",
      documents: [],
      warnings: ["Por WhatsApp atienden en el +56 9 9005 9569."],
    },
  },
  {
    id: "svc-organizaciones",
    title: "Juntas de vecinos y organizaciones",
    category: "tramites",
    description:
      "Apoyo a juntas de vecinos, clubes y otras organizaciones de la comuna.",
    steps: [
      "Llama para pedir orientación sobre cómo formar una organización o renovar su directiva.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl: "https://municipalidadsanramon.cl/dideco/",
    icon: "Users",
    sourceId: "sr-muni-dideco",
    guide: {
      forWhom: "Vecinos organizados o que quieren organizarse.",
      cost: null,
      where: "Organizaciones Comunitarias, en la municipalidad.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: null,
      phone: "2 2390 9158",
      documents: [],
      warnings: [],
    },
  },
  {
    id: "svc-chileatiende",
    title: "Trámites del Estado en ChileAtiende",
    category: "tramites",
    description:
      "Certificados, pensiones, bonos y otros trámites del Estado, en línea o llamando al 101.",
    steps: [],
    institution: "ChileAtiende (Gobierno de Chile)",
    externalUrl: "https://www.chileatiende.gob.cl/",
    icon: "Landmark",
    sourceId: "cl-chileatiende",
  },

  // ── Apoyo social ──────────────────────────────────────────────────────────
  {
    id: "svc-registro-social",
    title: "Registro Social de Hogares",
    category: "social",
    description:
      "Ingresa o actualiza el registro que piden casi todos los beneficios del Estado, o saca tu cartola.",
    steps: [
      "Entra con tu ClaveÚnica y revisa tus datos.",
      "Si cambió tu domicilio, tu familia o tus ingresos, pide la actualización.",
      "Si necesitas ayuda, llama a Desarrollo Social.",
    ],
    institution: "Ministerio de Desarrollo Social y Familia",
    externalUrl: "https://www.registrosocial.gob.cl/",
    icon: "Home",
    sourceId: "cl-registro-social",
    guide: {
      forWhom: "Todos los hogares de la comuna.",
      cost: "Gratis.",
      where: "En línea, con ClaveÚnica.",
      deadline: null,
      placeId: null,
      hours: null,
      phone: "2 2390 9063",
      documents: [],
      warnings: [],
    },
  },
  {
    id: "svc-ayuda-social",
    title: "Hablar con una asistente social",
    category: "social",
    description:
      "Si pasas por una urgencia o no sabes a qué puedes postular, parte por aquí.",
    steps: [
      "Ve a la municipalidad o llama al Departamento de Desarrollo Social.",
      "Explica tu caso: te dirán qué apoyos existen y qué papeles piden.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl: "https://municipalidadsanramon.cl/dideco/",
    icon: "HeartHandshake",
    sourceId: "sr-muni-dideco",
    guide: {
      forWhom: "Personas y familias que viven en San Ramón.",
      cost: null,
      where: "Departamento de Desarrollo Social, en la municipalidad.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: "L–J 8:30–17:30 · V 8:30–14:00",
      phone: "2 2390 9150",
      documents: [],
      warnings: [],
    },
  },
  {
    id: "svc-orientacion-legal",
    title: "Asesoría legal: Defensoría Comunal",
    category: "social",
    description:
      "Orientación legal y abogado para juicios de familia y civiles, para vecinos con bajos ingresos.",
    steps: [
      "Llama o ve a la Defensoría Comunal y explica tu caso.",
      "Lleva tu cartola del Registro Social de Hogares y los papeles que tengas del asunto.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://municipalidadsanramon.cl/servicios/defensoria-comunal/",
    icon: "Scale",
    sourceId: "sr-muni-defensoria",
    guide: {
      forWhom:
        "Vecinos de San Ramón con Registro Social de Hogares de hasta 70 % de vulnerabilidad.",
      cost: null,
      where: "Avenida Ossa 1771.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: null,
      phone: "2 2390 9284",
      documents: [],
      warnings: [
        "No ve causas laborales, penales ni del Juzgado de Policía Local.",
      ],
    },
  },

  // ── Empleo ────────────────────────────────────────────────────────────────
  {
    id: "svc-omil",
    title: "Buscar trabajo en la OMIL",
    category: "empleo",
    description:
      "Ofertas de trabajo, seguro y subsidio de cesantía, orientación laboral y cursos.",
    steps: [
      "Ve en la mañana o llama para inscribirte.",
      "Te registran en la Bolsa Nacional de Empleo y revisan tu currículum.",
      "Si quieres capacitarte, pide que te inscriban para los cursos.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl: "https://municipalidadsanramon.cl/dideco/omil/",
    icon: "Briefcase",
    sourceId: "sr-muni-omil",
    guide: {
      forWhom:
        "Personas desde los 18 años que buscan trabajo, también con discapacidad, mayores o migrantes.",
      cost: null,
      where: "Avenida Ossa 1771.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: "L–V 8:30–14:00. En la tarde atienden solo a personas citadas",
      phone: "2 2390 9191",
      documents: [],
      warnings: [
        "Cursos: 2 2390 9192. Orientación laboral: 2 2390 9193. Inclusión laboral: 2 2390 9194.",
      ],
    },
  },

  // ── Deporte y cultura ─────────────────────────────────────────────────────
  {
    id: "svc-deportes",
    title: "Usar un recinto deportivo municipal",
    category: "deporte_cultura",
    description:
      "Estadio Municipal, gimnasios Doñihue y La Bandera, y la piscina. También apoyan a deportistas con la Beca Deportiva Municipal.",
    steps: [
      "Llama o escribe a la Oficina de Deportes y pregunta por horarios, actividades o la beca.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl: "https://municipalidadsanramon.cl/dideco/oficina-de-deporte/",
    icon: "Dumbbell",
    sourceId: "sr-muni-deportes",
    guide: {
      forWhom: "Vecinos, clubes y organizaciones de la comuna.",
      cost: null,
      where: "Oficina de Deportes, Avenida Ossa 1771.",
      deadline: null,
      placeId: "sr-pl-municipalidad",
      hours: null,
      phone: "2 2390 9003",
      documents: [],
      warnings: ["Por WhatsApp atienden en el +56 9 7772 5893."],
    },
  },
  {
    id: "svc-cultura",
    title: "Centro Cultural San Ramón",
    category: "deporte_cultura",
    description:
      "El espacio municipal para las artes y la cultura de la comuna.",
    steps: [
      "Llama o escribe para saber qué actividades hay y cómo inscribirte.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl: "https://municipalidadsanramon.cl/centro-cutural-san-ramon/",
    icon: "Music",
    sourceId: "sr-muni-cultura",
    guide: {
      forWhom: "Toda la comunidad.",
      cost: null,
      where: "Avenida Santa Rosa 9441.",
      deadline: null,
      placeId: "sr-pl-centro-cultural",
      hours: null,
      phone: "2 2390 9285",
      documents: [],
      warnings: ["Por WhatsApp atienden en el +56 9 7772 6297."],
    },
  },

  // ── Transparencia ─────────────────────────────────────────────────────────
  {
    id: "svc-transparencia",
    title: "Pedir información pública",
    category: "transparencia",
    description:
      "Revisa lo que la municipalidad publica por ley o pide un documento. Deben responderte en 20 días hábiles.",
    steps: [
      "Busca primero en Transparencia Activa: puede estar publicado.",
      "Si no está, ingresa una solicitud en el mismo portal.",
      "Guarda el código para seguirla.",
    ],
    institution: "Municipalidad de San Ramón",
    externalUrl:
      "https://www.portaltransparencia.cl/PortalPdT/directorio-de-organismos-regulados/?org=MU301",
    icon: "Eye",
    sourceId: "sr-muni-home",
  },
];
