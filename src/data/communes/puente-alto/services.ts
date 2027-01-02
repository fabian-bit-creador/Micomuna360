import type { CitizenService } from "@/types";

/**
 * Trámites y servicios de Puente Alto. Cada uno se resuelve en el sitio o la
 * oficina de la institución responsable: MiComuna360 no administra trámites
 * ni pide datos personales.
 *
 * Los requisitos, costos y horarios salen de la guía municipal de trámites y
 * de la página de cada unidad. Los costos se dicen en UTM, como los publica
 * la municipalidad: la UTM cambia todos los meses. Las diferencias entre
 * fuentes están en docs/comunas/puente-alto.md.
 */
export const services: CitizenService[] = [
  // ── Pagos ─────────────────────────────────────────────────────────────
  {
    id: "svc-permiso-circulacion",
    title: "Pagar el permiso de circulación",
    category: "pagos",
    description:
      "Paga en línea el permiso anual, completo o en cuotas, si el del año pasado lo sacaste en Puente Alto.",
    steps: [
      "Revisa que la revisión técnica y el seguro obligatorio (SOAP) estén vigentes.",
      "Paga tus multas de tránsito, si tienes.",
      "Ingresa la patente en la plataforma municipal y paga el total o la cuota.",
      "Descarga o imprime el comprobante.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl:
      "https://sertex1.stonline.cl/puente_alto/permisos_circulacion/asp/inicio.asp",
    icon: "FileText",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Dueños de autos, motos, camionetas y furgones particulares. En línea, solo si el permiso anterior es de Puente Alto; si es de otra comuna, el trámite se hace en persona.",
      cost: "Depende del vehículo, según la tabla de tasación que publica cada año el Servicio de Impuestos Internos.",
      where:
        "En línea o en la Dirección de Tránsito, en el edificio municipal.",
      deadline:
        "El pago en línea se abre en febrero y sigue disponible hasta el 31 de enero del año siguiente. El plazo de los autos particulares vence el 31 de marzo.",
      placeId: "pa-pl-municipalidad",
      hours: "Lunes a viernes de 8:30 a 13:45 y de 15:00 a 17:00",
      phone: "22 810 1951",
      documents: [
        "Permiso de circulación del año anterior, pagado completo.",
        "Seguro obligatorio (SOAP) vigente hasta el 31 de marzo del año siguiente.",
        "Revisión técnica y de gases vigentes, o certificado de homologación.",
        "Multas de tránsito pagadas, si tienes.",
      ],
      warnings: [
        "Si el vehículo estará guardado todo el año, puedes pedir gratis la exención con el padrón, tu cédula y una declaración jurada.",
        "Taxis, buses y transporte escolar pagan 1 UTM, entre el 1 y el 31 de mayo.",
      ],
    },
  },
  {
    id: "svc-derecho-aseo",
    title: "Pagar o rebajar el derecho de aseo",
    category: "pagos",
    description:
      "El cobro municipal por el retiro de la basura de las casas. Puedes pagarlo en línea o pedir una rebaja.",
    steps: [
      "Busca tu propiedad por el rol o por la dirección.",
      "Revisa las cuotas pendientes y paga en línea.",
      "Si no puedes pagarlo, pide la rebaja o exención de la Ordenanza 7.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://puentealtopagos.insico.cl/DerechoAseo",
    icon: "Trash2",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Quienes son dueños o usan una vivienda afecta a este cobro, según su avalúo fiscal.",
      cost: "$45.451 al año, según la guía municipal de 2025. Revisa el valor de este año al consultar tu propiedad.",
      where: "En línea o en el edificio municipal.",
      deadline: null,
      placeId: "pa-pl-municipalidad",
      hours: "Lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:00",
      phone: "22 810 1791",
      documents: [
        "El rol de la propiedad (manzana y predio) o su dirección.",
        "Para la rebaja o exención: cartola del Registro Social de Hogares, colilla de pensión y, si te lo piden, el certificado de avalúo fiscal.",
      ],
      warnings: [
        "La página de pago pide un correo electrónico para enviar el comprobante.",
      ],
    },
  },
  {
    id: "svc-patente-comercial",
    title: "Patentes comerciales",
    category: "pagos",
    description:
      "Paga la patente de tu negocio o revisa qué necesitas para abrir un local, una oficina o una microempresa en tu casa.",
    steps: [
      "Haz el inicio de actividades en el Servicio de Impuestos Internos.",
      "Pide en Rentas los requisitos para tu giro y tu dirección.",
      "Presenta los documentos.",
      "Paga la patente, en línea o en la caja municipal.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://puentealtopagos.insico.cl/PatenteMunicipal",
    icon: "Store",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Personas y empresas con un negocio, una oficina o una industria en la comuna.",
      cost: "Depende del capital que declares en Impuestos Internos.",
      where: "El pago, en línea. La apertura, en Rentas, en el edificio municipal.",
      deadline: "La patente dura de julio a junio del año siguiente.",
      placeId: "pa-pl-municipalidad",
      hours: "Lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:00",
      phone: "22 810 1716",
      documents: [
        "Inicio de actividades en Impuestos Internos.",
        "Contrato de arriendo, título de dominio o autorización para usar el local.",
        "Resolución sanitaria, si vendes o preparas alimentos.",
        "Constitución de la sociedad, si es una empresa.",
        "Para renovar: la patente anterior o el aviso de cobro.",
      ],
      warnings: ["No debes tener deudas con la municipalidad."],
    },
  },
  {
    id: "svc-multas-transito",
    title: "Multas y partes de tránsito",
    category: "pagos",
    description:
      "Paga un parte de Puente Alto en línea o revisa en qué va tu causa en el juzgado.",
    steps: [
      "Revisa en el parte a qué juzgado te citaron.",
      "Consulta tu causa en el sitio de los juzgados.",
      "Paga en línea o ve al juzgado el día de la citación.",
    ],
    institution: "Juzgados de Policía Local de Puente Alto",
    externalUrl: "https://puentealtopagos.insico.cl/Partes",
    icon: "Scale",
    sourceId: "pa-muni-juzgados",
    guide: {
      forWhom: "Quienes recibieron un parte o una citación en la comuna.",
      cost: null,
      where: "En línea o en los juzgados, a un costado del edificio municipal.",
      deadline: null,
      placeId: "pa-pl-juzgados",
      hours: "Lunes a viernes de 8:30 a 13:00",
      phone: "22 810 1660",
      documents: ["El parte o la citación.", "Tu cédula de identidad."],
      warnings: [
        "El 2.º Juzgado atiende en el 22 810 1703.",
        "Con multas de tránsito impagas no puedes sacar el permiso de circulación.",
      ],
    },
  },

  // ── Trámites ──────────────────────────────────────────────────────────
  {
    id: "svc-licencia-conducir",
    title: "Reservar hora para la licencia de conducir",
    category: "tramites",
    description:
      "Pide hora en línea para sacar o renovar la licencia. También hay horas los martes y miércoles en la tarde y los sábados.",
    steps: [
      "Crea tu cuenta en la agenda municipal y elige día y hora.",
      "Reúne los documentos de tu trámite.",
      "Ve a la Dirección de Tránsito el día de la reserva.",
      "Rinde los exámenes y paga.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://mpuentealto.reservandotuhora.cl/#/login",
    icon: "CalendarDays",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Quienes viven en Puente Alto. La clase B se saca desde los 18 años, o a los 17 con curso de una escuela de conductores y autorización notarial de ambos padres.",
      cost: "Clases B, C, D, E y F: 0,74 UTM. Clases A1 a A5: 0,54 UTM. Cambio de domicilio: 0,24 UTM. Duplicado: 0,40 UTM. Se suma el certificado de antecedentes.",
      where: "En la Dirección de Tránsito, en el edificio municipal.",
      deadline:
        "Las clases no profesionales duran seis años y las profesionales, cuatro.",
      placeId: "pa-pl-municipalidad",
      hours:
        "Lunes a viernes de 8:30 a 13:45 y de 15:00 a 17:00 · Solo con reserva: martes y miércoles de 18:00 a 21:00 y sábado de 9:00 a 14:00",
      phone: "22 810 1920",
      documents: [
        "Cédula de identidad vigente.",
        "Para renovar: la licencia anterior, o la constancia si la perdiste.",
        "Primera licencia: certificado de 8.º básico o superior y un comprobante de que vives en la comuna.",
        "A los 17 años: además, el curso de la escuela de conductores y los certificados de residencia y de nacimiento.",
      ],
      warnings: [
        "Los exámenes de la primera licencia son teórico, psicotécnico, sensométrico y práctico. Los mayores de 18 no necesitan escuela de conductores.",
        "Si vienes de otra comuna, el trámite espera tu expediente desde esa municipalidad.",
      ],
    },
  },
  {
    id: "svc-certificados-obras",
    title: "Certificados de la Dirección de Obras",
    category: "tramites",
    description:
      "Certificado de número, de informaciones previas, de vivienda social o de recepción final de tu propiedad.",
    steps: [
      "Ten a mano la dirección y el rol de la propiedad.",
      "Ingresa la solicitud en la plataforma de Obras.",
      "Paga los derechos cuando te avisen.",
      "Descarga el certificado o retíralo.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://puentealto.filedom.cl/",
    icon: "Landmark",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Propietarios y quienes van a comprar, arrendar, ampliar o regularizar una propiedad en la comuna.",
      cost: "Cada certificado tiene su derecho municipal. El monto te lo informan al ingresar la solicitud.",
      where:
        "En línea o en la Dirección de Obras Municipales, en el edificio municipal.",
      deadline: null,
      placeId: "pa-pl-municipalidad",
      hours: "Lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:18",
      phone: "22 810 1708",
      documents: ["Dirección de la propiedad.", "Rol de avalúo."],
      warnings: [],
    },
  },
  {
    id: "svc-alumbrado",
    title: "Avisar un farol apagado",
    category: "tramites",
    description:
      "Reporta una luminaria apagada o dañada en la calle, a cualquier hora y sin costo.",
    steps: [
      "Anota la dirección exacta y, si puedes, el número del poste.",
      "Llama a la línea de la empresa que atiende tu sector.",
      "Pide el número de tu reclamo.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://servicios.mpuentealto.cl/",
    icon: "Lightbulb",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom: "Cualquier persona que vea una luminaria pública con problemas.",
      cost: "Gratis.",
      where:
        "Por teléfono, las 24 horas: 800 800 969 (sector de CGE) o 22 595 8756 (sector de la Empresa Eléctrica de Puente Alto).",
      deadline: "La municipalidad informa un plazo de 48 horas hábiles.",
      placeId: null,
      hours:
        "Oficina municipal de alumbrado: lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:00",
      phone: "22 810 1942",
      documents: [],
      warnings: [
        "Si no hay luz en tu casa, llama a tu distribuidora: su número está en la boleta.",
      ],
    },
  },
  {
    id: "svc-poda-ramas",
    title: "Poda de árboles y retiro de ramas",
    category: "tramites",
    description:
      "Pide la poda de un árbol de la vereda o el retiro de las ramas de tu patio.",
    steps: [
      "Haz la solicitud por teléfono o en la oficina.",
      "Espera la visita del supervisor, que mide las ramas dentro de tu propiedad.",
      "Paga en la tesorería municipal con el formulario que te entregue.",
      "Recién entonces deja las ramas en el frontis, para el camión.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://servicios.mpuentealto.cl/",
    icon: "TreePine",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom: "Vecinas y vecinos de Puente Alto.",
      cost: "Los árboles de la vereda, gratis. Las ramas de tu patio, 0,08 UTM por metro cúbico.",
      where: "En Medio Ambiente, Aseo y Ornato, en Tocornal Grez 47.",
      deadline:
        "Hasta 60 días hábiles para un árbol de la vereda y 10 días hábiles para las ramas de tu patio.",
      placeId: "pa-pl-medio-ambiente",
      hours: "Lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:18",
      phone: "22 731 5384",
      documents: [],
      warnings: [
        "Las ramas deben medir hasta un metro y los trozos pesar hasta 20 kilos, sin clavos, metal ni escombros.",
      ],
    },
  },
  {
    id: "svc-reciclaje",
    title: "Reciclar en los puntos limpios",
    category: "tramites",
    description:
      "Lleva papel, cartón, vidrio, plástico, latas, aceite y pilas a un punto limpio, o pide que pasen a buscarlos a tu casa.",
    steps: [
      "Limpia y separa los materiales.",
      "Llama para saber cuál es el punto limpio más cercano.",
      "Si juntas tres bolsas medianas o más, pide el retiro a domicilio del Punto Limpio Móvil.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://servicios.mpuentealto.cl/",
    icon: "Recycle",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom: "Cualquier persona.",
      cost: "Gratis.",
      where:
        "En los puntos limpios municipales. El Centro de Extensión Santa Faustina tiene uno.",
      deadline: null,
      placeId: "pa-pl-extension-santa-faustina",
      hours:
        "Puntos limpios: lunes a viernes de 8:30 a 17:20 y sábado de 9:00 a 17:00",
      phone: "22 731 5454",
      documents: [
        "Para el retiro a domicilio: una foto de lo que vas a entregar, todo separado.",
      ],
      warnings: [
        "Reciben papel, cartón, tetra pak, chatarra, botellas de plástico y de vidrio, latas, aceite de cocina y pilas.",
      ],
    },
  },
  {
    id: "svc-veterinaria",
    title: "Veterinaria municipal",
    category: "tramites",
    description:
      "Consulta, esterilización y microchip para perros y gatos, con hora pedida por teléfono.",
    steps: [
      "Llama para pedir hora.",
      "Para esterilizar, llama el último lunes hábil del mes: ese día se abre la agenda.",
      "El día de la hora, saca un número en el tótem. Tu mascota debe estar sana y en ayunas.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://servicios.mpuentealto.cl/",
    icon: "HeartPulse",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Tutores mayores de edad que viven en Puente Alto. Cada tutor puede pedir una hora de esterilización por mes.",
      cost: "La consulta cuesta entre 0,15 y 0,4 UTM. La esterilización tiene el valor de la Ordenanza 3; con el Registro Social de Hogares puedes optar a beneficios.",
      where: "En la veterinaria municipal, Clavero 330.",
      deadline: null,
      placeId: "pa-pl-veterinaria",
      hours:
        "Para pedir hora: 8:30 a 17:00 · Esterilización: perros a las 8:30 y gatos a las 14:00",
      phone: "22 810 1600",
      documents: [
        "Tu cédula de identidad.",
        "Para el microchip: el calendario de vacunas al día.",
      ],
      warnings: [],
    },
  },
  {
    id: "svc-denuncias-ambientales",
    title: "Denunciar ruidos, escombros o basura en la calle",
    category: "tramites",
    description:
      "Avisa de ruidos molestos, basura o escombros botados, vehículos abandonados u otro daño ambiental. En línea puedes hacerlo sin dar tu nombre.",
    steps: [
      "Si está pasando ahora, llama al 1487, las 24 horas.",
      "Si se repite, denuncia en línea o por WhatsApp, con fotos y la dirección exacta.",
      "Guarda el número de la denuncia para seguirla.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://mpuentealto.cerofilas.gob.cl/categoria/18/procesos",
    icon: "Leaf",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom: "Cualquier persona.",
      cost: "Gratis.",
      where:
        "En línea, por WhatsApp al +56 9 9971 8961 o en Medio Ambiente, Aseo y Ornato, en Tocornal Grez 47.",
      deadline: null,
      placeId: "pa-pl-medio-ambiente",
      hours: "Oficina: lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:18",
      phone: "22 731 5382",
      documents: ["Fotos o videos y la dirección."],
      warnings: [],
    },
  },
  {
    id: "svc-organizaciones",
    title: "Crear o renovar una junta de vecinos o un club",
    category: "tramites",
    description:
      "Servicios en línea para formar una organización, pedir el ministro de fe o convocar a elecciones.",
    steps: [
      "Inscríbete en el «apresto»: una charla en línea de 45 minutos sobre qué se necesita.",
      "Elijan uno de los 30 estatutos tipo que entrega la municipalidad.",
      "Pidan un ministro de fe, con día y hora, para la constitución.",
      "Para renovar la directiva, avisen la elección en el servicio de convocatoria.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl:
      "https://www.mpuentealto.cl/organizaciones-comunitarias-oocc/",
    icon: "Users",
    sourceId: "pa-muni-organizaciones",
    guide: {
      forWhom:
        "Juntas de vecinos, clubes deportivos y de personas mayores, centros de madres y otras organizaciones de la comuna.",
      cost: null,
      where: "En línea o en la oficina de Organizaciones Comunitarias.",
      deadline: null,
      placeId: "pa-pl-municipalidad",
      hours: null,
      phone: "22 810 1669",
      documents: [],
      warnings: [],
    },
  },
  {
    id: "svc-tramites-en-linea",
    title: "Trámites municipales en línea",
    category: "tramites",
    description:
      "Solicitudes que puedes hacer por internet con ClaveÚnica y seguir desde tu casa.",
    steps: [],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://mpuentealto.cerofilas.gob.cl/",
    icon: "FileText",
    sourceId: "pa-muni-tramites-linea",
  },
  {
    id: "svc-tramites-municipales",
    title: "Ver todos los trámites municipales",
    category: "tramites",
    description:
      "La guía oficial, ordenada por dirección municipal: qué necesitas, cuánto cuesta y en qué horario.",
    steps: [],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://servicios.mpuentealto.cl/",
    icon: "Building2",
    sourceId: "pa-muni-servicios",
  },

  // ── Ayuda social ──────────────────────────────────────────────────────
  {
    id: "svc-registro-social",
    title: "Registro Social de Hogares",
    category: "social",
    description:
      "Ingresa o actualiza tu registro, o saca la cartola que piden casi todos los beneficios.",
    steps: [
      "Revisa o actualiza tu registro en línea, con ClaveÚnica.",
      "Si necesitas ayuda, pide hora por teléfono.",
      "También puedes sacar la cartola en Balmaceda 265 o en los centros de extensión.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://www.registrosocial.gob.cl/",
    icon: "Home",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom: "Todas las personas que viven en Puente Alto.",
      cost: "Gratis.",
      where:
        "En línea, en la Dirección Social con hora reservada o en los centros de extensión Bajos de Mena y Laurita Vicuña.",
      deadline: null,
      placeId: "pa-pl-social",
      hours:
        "Para pedir hora: lunes a jueves de 8:30 a 14:00 y de 15:00 a 17:00, viernes de 8:30 a 14:00",
      phone: "22 731 5474",
      documents: [
        "Cédula de identidad de quienes viven en el hogar.",
        "Algo que acredite tu domicilio, si cambias de dirección.",
      ],
      warnings: [
        "Confirma la dirección al reservar: la guía municipal dice Santa Elena 358 y el directorio telefónico, José Manuel Irarrázaval 0185.",
      ],
    },
  },
  {
    id: "svc-subsidios",
    title: "Subsidio familiar, de agua potable y pensiones",
    category: "social",
    description:
      "La municipalidad recibe las postulaciones al Subsidio Familiar, al subsidio de agua potable y a la Pensión Garantizada Universal.",
    steps: [
      "Revisa en «Beneficios» si cumples los requisitos.",
      "Pide hora por teléfono.",
      "Lleva los documentos el día de la cita.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://servicios.mpuentealto.cl/",
    icon: "HandHeart",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Familias y personas mayores de la comuna con Registro Social de Hogares.",
      cost: "Gratis.",
      where:
        "En la Dirección Social. En el Centro de Extensión Bajos de Mena atienden subsidios los martes y miércoles de 9:00 a 13:30.",
      deadline: null,
      placeId: "pa-pl-social",
      hours:
        "Con hora: lunes a viernes de 8:30 a 14:00 · Mesón de consultas: también de 15:00 a 17:00",
      phone: "22 731 5337",
      documents: [
        "Cédula de identidad y cartola del Registro Social de Hogares.",
        "Agua potable: la última boleta pagada.",
        "Subsidio Familiar: certificado de nacimiento para asignación familiar; control de niño sano si tiene menos de 6 años o certificado de estudios si tiene más.",
        "Subsidio Familiar: certificado de cotizaciones de la AFP de los últimos 12 meses.",
      ],
      warnings: [],
    },
  },
  {
    id: "svc-ayuda-social",
    title: "Ayuda social inmediata",
    category: "social",
    description:
      "Canasta de alimentos, vale de gas, pañales y otras ayudas para una urgencia, con evaluación de una trabajadora social.",
    steps: [
      "Ve al punto de atención más cercano.",
      "Pide un número: se atiende por orden de llegada.",
      "Conversa tu situación y entrega los documentos que tengas.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl:
      "https://www.mpuentealto.cl/nuestros-centros-de-extension-municipales/",
    icon: "HandHeart",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Familias que viven en Puente Alto hace seis meses o más y pasan por una emergencia o una necesidad urgente.",
      cost: "Gratis.",
      where:
        "En la Dirección Social (Santa Elena 358) y en los centros de extensión Santa Faustina, Bajos de Mena, Don Ramón y Laurita Vicuña.",
      deadline: null,
      placeId: "pa-pl-extension-bajos-de-mena",
      hours: "Lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:00",
      phone: "22 731 5316",
      documents: [
        "Cédula de identidad.",
        "Ingresos de quienes viven en el hogar.",
        "Boletas de cuentas, y certificados médicos si es por salud.",
        "Registro Social de Hogares.",
      ],
      warnings: [],
    },
  },
  {
    id: "svc-farmacia-solidaria",
    title: "Inscribirse en la Farmacia Solidaria",
    category: "social",
    description:
      "Farmacia municipal para quienes viven, trabajan o estudian en Puente Alto.",
    steps: [
      "Inscríbete con tu cédula y un comprobante.",
      "Lleva tu receta vigente.",
      "Consulta si tienen el medicamento y su precio.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://www.mpuentealto.cl/farmacia-solidaria/",
    icon: "Cross",
    sourceId: "pa-muni-farmacia",
    guide: {
      forWhom:
        "Personas que viven, trabajan o estudian en la comuna y se inscriben.",
      cost: null,
      where: "En la Farmacia Solidaria, José Manuel Balmaceda 265.",
      deadline: null,
      placeId: "pa-pl-farmacia-solidaria",
      hours:
        "Lunes a viernes de 8:30 a 14:00 y de 15:00 a 16:30 · Sábado de 9:00 a 13:00",
      phone: "600 006 0123",
      documents: [
        "Cédula de identidad.",
        "Comprobante de domicilio, de trabajo o de estudios en Puente Alto.",
        "Receta médica de hasta seis meses.",
      ],
      warnings: [],
    },
  },
  {
    id: "svc-vivienda",
    title: "Orientación para subsidios de vivienda",
    category: "social",
    description:
      "La oficina municipal de Vivienda orienta y recibe las postulaciones a los subsidios para comprar, construir en sitio propio, arrendar o mejorar tu casa.",
    steps: [
      "Revisa los llamados abiertos en el sitio del Ministerio de Vivienda.",
      "Llama a la oficina para saber qué documentos llevar.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://www.minvu.gob.cl/beneficio/vivienda/",
    icon: "Home",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom: "Familias de Puente Alto que buscan casa propia, arriendo o mejoras.",
      cost: "Gratis.",
      where:
        "En Desarrollo Comunitario. En el Centro de Extensión Bajos de Mena atienden los jueves de 9:00 a 13:30.",
      deadline: null,
      placeId: "pa-pl-dideco",
      hours: "Lunes a viernes de 8:30 a 13:00 y de 15:00 a 17:00",
      phone: "22 731 5317",
      documents: [
        "Fotocopia de la cédula de identidad de quienes tienen 18 años o más en el hogar.",
        "Fotocopia de la libreta de ahorro para la vivienda, con el mínimo de cada programa.",
        "Registro Social de Hogares vigente, salvo en el programa para la clase media.",
      ],
      warnings: [
        "Las fechas dependen de cada llamado del Ministerio de Vivienda.",
      ],
    },
  },
  {
    id: "svc-adulto-mayor",
    title: "Servicios para personas mayores",
    category: "social",
    description:
      "Talleres, podología, asistencia social y programas de cuidado de la oficina municipal Puente Mayor.",
    steps: [],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://www.mpuentealto.cl/oficina-del-adulto-mayor/",
    icon: "HeartHandshake",
    sourceId: "pa-muni-mayores",
    guide: {
      forWhom: "Personas mayores que viven en Puente Alto y sus cuidadores.",
      cost: null,
      where:
        "Talleres y podología, en la Casa del Adulto Mayor. Asistencia social, en José Manuel Irarrázaval 0185.",
      deadline: null,
      placeId: "pa-pl-casa-adulto-mayor",
      hours:
        "Casa del Adulto Mayor: lunes a viernes de 8:30 a 14:00 y de 15:00 a 17:00 · Asistencia social: lunes a viernes de 8:30 a 13:30",
      phone: "22 731 5355",
      documents: [
        "Para la asistencia social: cédula de identidad y comprobante de ingresos o de pensión.",
      ],
      warnings: [],
    },
  },
  {
    id: "svc-discapacidad",
    title: "Rehabilitación y apoyo por discapacidad",
    category: "social",
    description:
      "Kinesiología, nutrición, terapia ocupacional y fonoaudiología sin costo para personas adultas, y orientación para sacar la credencial de discapacidad.",
    steps: [
      "Llama para coordinar la primera atención.",
      "Lleva la indicación médica y un comprobante de domicilio.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://servicios.mpuentealto.cl/",
    icon: "Accessibility",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Personas adultas que viven en la comuna. Si tienen entre 18 y 59 años y dependencia moderada o severa, también hay atención en la casa.",
      cost: "Gratis.",
      where: "Con el Departamento de Discapacidad: pregunta la dirección al llamar.",
      deadline: null,
      placeId: null,
      hours: "Lunes a viernes de 8:30 a 17:18",
      phone: "22 731 5327",
      documents: [
        "Indicación médica actualizada.",
        "Cuenta de luz o agua, o certificado de residencia de la junta de vecinos.",
        "Para la orientación sobre la credencial: ninguno.",
      ],
      warnings: [],
    },
  },

  // ── Empleo ────────────────────────────────────────────────────────────
  {
    id: "svc-omil",
    title: "Buscar trabajo con la OMIL",
    category: "empleo",
    description:
      "La oficina municipal de empleo te inscribe en la Bolsa Nacional de Empleo y te orienta con el currículum, las ofertas y los cursos.",
    steps: [
      "Ve a la OMIL con tus documentos.",
      "Completa la ficha: te entregan una credencial que sirve en todo el país.",
      "Postula a los trabajos y cursos que te interesen.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://www.bne.cl/",
    icon: "Briefcase",
    sourceId: "pa-muni-guia",
    guide: {
      forWhom:
        "Personas de 18 años o más que viven en Puente Alto, o desde los 17 con permiso notarial.",
      cost: "Gratis.",
      where:
        "En Desarrollo Comunitario. En el Centro de Extensión Bajos de Mena atienden los miércoles de 9:00 a 13:30.",
      deadline: null,
      placeId: "pa-pl-dideco",
      hours: "Lunes a viernes de 9:00 a 14:00 y de 15:00 a 17:00",
      phone: "22 731 5353",
      documents: [
        "Cédula de identidad.",
        "Comprobante de domicilio, como una boleta de agua o luz.",
      ],
      warnings: [],
    },
  },

  // ── Deporte y cultura ─────────────────────────────────────────────────
  {
    id: "svc-deportes",
    title: "Talleres y recintos deportivos",
    category: "deporte_cultura",
    description:
      "Inscríbete en talleres y agenda canchas de la Corporación Municipal de Deportes. Los talleres se publican por temporada en su sitio.",
    steps: [],
    institution: "Corporación Municipal de Deportes de Puente Alto",
    externalUrl: "https://www.deportespuentealto.cl/",
    icon: "Dumbbell",
    sourceId: "pa-deportes",
  },
  {
    id: "svc-talleres-gratis",
    title: "Talleres gratis en Las Vizcachas",
    category: "deporte_cultura",
    description:
      "Yoga, zumba, taichí y acondicionamiento físico en el parque Pueblito de Las Vizcachas, sin inscripción.",
    steps: [
      "Elige el taller y el día.",
      "Llega unos minutos antes, con ropa cómoda y agua.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://pueblitodelasvizcachas.cl/talleres/",
    icon: "HeartPulse",
    sourceId: "pa-pueblito",
    guide: {
      forWhom: "Cualquier persona.",
      cost: "Gratis.",
      where:
        "En el Parque Pueblito de Las Vizcachas, camino a San José de Maipo 05109.",
      deadline: null,
      placeId: "pa-pl-pueblito",
      hours:
        "Yoga: martes y jueves a las 10:00, sábado a las 11:00 · Zumba: miércoles, sábado y domingo a las 10:00 · Taichí: martes y sábado a las 11:00 · Acondicionamiento físico: domingo a las 11:00",
      phone: "22 810 1656",
      documents: [],
      warnings: [
        "El parque también tiene un taller de tiro con arco los viernes, que es pagado y requiere inscripción.",
      ],
    },
  },
  {
    id: "svc-cultura",
    title: "Cartelera cultural",
    category: "deporte_cultura",
    description:
      "Exposiciones, conciertos y talleres de la Corporación Cultural y del Centro Cultural de Puente Alto.",
    steps: [],
    institution: "Corporación Cultural de Puente Alto",
    externalUrl: "https://www.culturapuentealto.cl/",
    icon: "Music",
    sourceId: "pa-cultura",
  },
  {
    id: "svc-bibliotecas",
    title: "Bibliotecas públicas",
    category: "deporte_cultura",
    description:
      "Préstamo de libros, computadores y wifi en la Biblioteca Central, Biblioniños, el Bibliotrén y los bibliobuses de barrio.",
    steps: [],
    institution: "Municipalidad de Puente Alto",
    externalUrl:
      "https://www.mpuentealto.cl/centro-bibliotecario-2/biblioteca-central/",
    icon: "BookOpen",
    sourceId: "pa-muni-bibliotecas",
    guide: {
      forWhom: "Cualquier persona.",
      cost: null,
      where:
        "En la Biblioteca Central. Los bibliobuses tienen 27 paradas a la semana: pregunta por la de tu barrio al 22 434 4769.",
      deadline: null,
      placeId: "pa-pl-biblioteca",
      hours: "Lunes a viernes de 9:00 a 17:45 · Sábado de 10:00 a 13:45",
      phone: "22 434 4760",
      documents: [],
      warnings: [
        "De enero a marzo también abre la Bibliopiscina, en el Balneario Municipal: lunes, miércoles, jueves y viernes de 9:00 a 13:00 y de 14:00 a 17:45.",
      ],
    },
  },

  // ── Transparencia ─────────────────────────────────────────────────────
  {
    id: "svc-transparencia",
    title: "Pedir información pública",
    category: "transparencia",
    description:
      "Revisa lo que la municipalidad publica por ley o pide un documento. Deben responderte en 20 días hábiles.",
    steps: [
      "Busca primero en Transparencia Activa: puede estar publicado.",
      "Si no está, ingresa una solicitud en el mismo sitio.",
      "Guarda el código para seguirla.",
    ],
    institution: "Municipalidad de Puente Alto",
    externalUrl: "https://transparencia.mpuentealto.cl/",
    icon: "Eye",
    sourceId: "pa-transparencia",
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
];
