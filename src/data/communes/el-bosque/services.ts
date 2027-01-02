import type { CitizenService } from "@/types";

/**
 * Trámites y servicios de El Bosque, escritos a mano desde el sitio de trámites
 * municipal. Cada uno cita su ficha; las advertencias recogen lo que la misma
 * ficha pide confirmar. Los identificadores (`svc-…`) son los mismos en todas
 * las comunas cuando el trámite es equivalente.
 */
export const services: CitizenService[] = [
  // ── Pagos ─────────────────────────────────────────────────────────────────
  {
    id: "svc-permiso-circulacion",
    title: "Pagar el permiso de circulación",
    category: "pagos",
    description:
      "Renueva en línea el permiso de tu auto, moto o camioneta. Se paga en marzo, en una o dos cuotas.",
    steps: [
      "Junta el permiso anterior, la revisión técnica, los gases y el seguro obligatorio (SOAP) vigentes.",
      "Paga en línea con la patente y el RUT, o anda a Capitán Ávalos 11581.",
      "Si pagas en dos cuotas, la segunda vence en agosto.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://ww14.e-com.cl/Pagos/PermisoCirculacion/renovacion/ECOMv5/?id=21",
    icon: "Car",
    sourceId: "eb-tramite-permiso-circulacion-particular",
    guide: {
      forWhom:
        "Dueños de autos, camionetas, motos y otros vehículos particulares.",
      cost: "Depende de la tasación del vehículo que publica el SII.",
      where: "En línea o en Permisos de Circulación, Capitán Ávalos 11581.",
      deadline:
        "En marzo; la segunda cuota, en agosto. El primer permiso y los atrasados, todo el año.",
      placeId: "eb-pl-transito",
      hours: "L–V 8:45–13:45",
      phone: "2 2829 6273",
      documents: [
        "Permiso de circulación anterior.",
        "Padrón del vehículo (certificado de inscripción).",
        "SOAP vigente.",
        "Revisión técnica u homologación vigente.",
        "Certificado de emisiones contaminantes vigente.",
        "Factura de compra, si es nuevo.",
      ],
      warnings: [
        "Si aparece «placa no corresponde al RUT», la oficina te pedirá una foto del padrón o el certificado de anotaciones vigentes.",
        "Si pagaste en otra comuna y figuras con deuda, pide el traslado.",
        "La ficha municipal todavía describe el proceso de 2025: confirma las fechas de este año.",
      ],
    },
  },
  {
    id: "svc-derecho-aseo",
    title: "Derecho de aseo: pagar, pedir exención o convenio",
    category: "pagos",
    description:
      "Paga el retiro de la basura, revisa cuánto debes o pide que te rebajen el cobro.",
    steps: [
      "Busca el rol de la propiedad: sale en el certificado de avalúo fiscal.",
      "Paga en línea, o pide número en el mesón de informaciones de la municipalidad.",
      "El estado de deuda, la exención y el convenio también se piden en la Ventanilla Única, con ClaveÚnica.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://ww14.e-com.cl/Pagos/DerechodeAseo/onlinev4/inicio.asp?codmunic=21",
    icon: "Trash2",
    sourceId: "eb-tramite-derechos-de-aseo",
    guide: {
      forWhom:
        "Cualquier persona puede pagar; la deuda se consulta con el rol de la propiedad.",
      cost: null,
      where:
        "En línea o en la Oficina de Derechos de Aseo, Javiera Carrera 736.",
      deadline: "Todo el año.",
      placeId: "eb-pl-municipalidad",
      hours: "L–V 8:45–13:45",
      phone: "2 2829 0862",
      documents: [
        "Certificado de avalúo fiscal simple o número de rol.",
        "Cédula de identidad.",
        "Si va otra persona: poder simple y copia de la cédula de la dueña o el dueño.",
      ],
      warnings: [
        "Hasta el 30 de noviembre de 2027 puedes pedir que te perdonen los intereses y las multas de las deudas de 2023 a 2025.",
      ],
    },
  },
  {
    id: "svc-deudas-municipales",
    title: "Ponerte al día sin intereses ni multas",
    category: "pagos",
    description:
      "La Ley 21.850 perdona los intereses y las multas de las deudas municipales de 2023, 2024 y 2025. Pagas la deuda original con su reajuste.",
    steps: [
      "Revisa con tu RUT si debes aseo o patentes.",
      "Presenta la solicitud por escrito, diciendo qué deudas y qué años quieres regularizar.",
      "Si la aprueban, paga dentro del plazo: si no cumples, los intereses y las multas vuelven.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://elbosquedigital.cl/maestromorosos/control_busqueda/",
    icon: "Scale",
    sourceId: "eb-tramite-regularizacion-deudas-ley-21850",
    guide: {
      forWhom:
        "Personas, comercios y empresas con deudas municipales impagas de 2023 a 2025.",
      cost: null,
      where:
        "Derechos de aseo, en Javiera Carrera 736. Patentes, en Capitán Ávalos 11581.",
      deadline: "Hasta el 30 de noviembre de 2027.",
      placeId: "eb-pl-municipalidad",
      hours: "L–V 8:45–13:45",
      phone: "2 2829 0862",
      documents: [],
      warnings: [
        "No es automático: hay que pedirlo.",
        "La consulta en línea muestra aseo y patentes; por los permisos de circulación, pregunta en Capitán Ávalos 11581.",
        "En marzo la municipalidad envía las deudas de aseo y patentes a la Tesorería, y desde ahí no puede recibir pagos ni convenios: pídelo antes.",
      ],
    },
  },
  {
    id: "svc-patente-comercial",
    title: "Patente comercial: pagar o pedir una nueva",
    category: "pagos",
    description:
      "Renueva tu patente en enero y julio, o revisa qué necesitas para abrir un negocio.",
    steps: [
      "Si ya tienes patente, págala en línea.",
      "Para una nueva, pregunta en la oficina los requisitos según el tipo de negocio.",
      "Con todo en regla, demora entre 15 y 20 días hábiles.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://ww14.e-com.cl/Pagos/PatentesComerciales/Pago%20Patentes/onlinev3/inicio.asp?codMunic=21",
    icon: "Store",
    sourceId: "eb-tramite-patentes-comerciales",
    guide: {
      forWhom:
        "Quienes tienen o quieren abrir un negocio, industria, consulta profesional o local de alcoholes.",
      cost: "Depende del tipo de patente.",
      where: "En línea o en la Oficina de Patentes, Capitán Ávalos 11581.",
      deadline: "Renovación: del 10 al 31 de enero y del 10 al 31 de julio.",
      placeId: "eb-pl-transito",
      hours: "L–J 8:45–13:45",
      phone: "2 2829 0851",
      documents: [
        "Certificado de número.",
        "Rol de avalúo de la propiedad.",
        "Copia de la cédula por ambos lados.",
        "Contrato de arriendo o autorización del dueño.",
        "Iniciación de actividades del SII.",
        "Sociedades: RUT, escritura y cédula del representante legal.",
      ],
      warnings: [
        "El local necesita recepción final de Obras e informe de Medio Ambiente, Aseo y Ornato.",
      ],
    },
  },
  {
    id: "svc-multas-transito",
    title: "Pagar una multa o revisar un parte",
    category: "pagos",
    description:
      "Paga en línea las multas del Juzgado de Policía Local de El Bosque.",
    steps: [
      "Busca el parte en el sitio de pagos.",
      "Paga en línea, o preséntate en el juzgado el día de la citación.",
      "Si no estás de acuerdo, lleva tus pruebas y explica tu caso ante el juzgado.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://ww14.e-com.cl/pagos/JPL_v3/partes_online/ingresoJuzgado.asp?codMunic=21",
    icon: "TrafficCone",
    sourceId: "eb-tramite-juzgado-policia-local",
    guide: {
      forWhom: "Quienes tienen un parte cursado en la comuna.",
      cost: null,
      where: "En línea o en el juzgado, José Domingo Gómez 342.",
      deadline: null,
      placeId: "eb-pl-juzgado",
      hours: "L–V 8:30–13:00",
      phone: "+56 9 7862 6514",
      documents: [],
      warnings: [],
    },
  },

  // ── Trámites ──────────────────────────────────────────────────────────────
  {
    id: "svc-licencia-conducir",
    title: "Licencia de conducir: hora, requisitos y costo",
    category: "tramites",
    description:
      "Agenda en línea la renovación de tu licencia. La primera licencia se agenda en persona.",
    steps: [
      "Revisa que no tengas deudas de pensión de alimentos ni multas del transporte público: el trámite se rechaza.",
      "Para renovar, elige día y hora, y paga en línea.",
      "Para la primera licencia, agenda en Capitán Ávalos 11581.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://ww14.e-com.cl/Pagos/LicenciasWeb_v4/?id=21",
    icon: "CalendarDays",
    sourceId: "eb-tramite-renovacion-licencia",
    guide: {
      forWhom:
        "Renovación: licencias registradas en El Bosque. Primera licencia clase B: desde los 18 años, o 17 con curso y autorización notarial de ambos padres.",
      cost:
        "Renovación: 0,70 UTM más $1.050. Primera licencia clase B: 0,83 UTM más $1.050. Duplicado: 0,40 UTM más $1.050.",
      where: "Departamento de Licencias, Capitán Ávalos 11581.",
      deadline: null,
      placeId: "eb-pl-transito",
      hours: "L–J 12:00–13:30 y 15:00–16:00 · V 12:00–13:30",
      phone: "2 2829 6271",
      documents: [
        "Cédula de identidad física y vigente.",
        "Licencia actual, si vas a renovar.",
        "Primera licencia: certificado de residencia y certificado de estudios (8.º básico o más).",
      ],
      warnings: [
        "Si tu licencia es de otra comuna, agenda en persona.",
        "El duplicado por pérdida no necesita hora, pero sí el bloqueo del Registro Civil o la constancia de la Comisaría Virtual.",
      ],
    },
  },
  {
    id: "svc-certificados-obras",
    title: "Certificados de la Dirección de Obras",
    category: "tramites",
    description:
      "Informes previos, vivienda social y otros certificados, en línea y con pago por Webpay.",
    steps: [
      "Crea tu cuenta en DOM Digital con tu nombre, RUT, correo y teléfono.",
      "Indica el rol y la dirección de la propiedad, y paga.",
      "Descárgalo cuando esté listo: dura seis meses.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://imelbosque.domdigital.cl/Account/Login",
    icon: "Landmark",
    sourceId: "eb-tramite-certificados-obras",
    guide: {
      forWhom: "Cualquier persona, viva o no en la comuna.",
      cost: null,
      where: "En línea o en Obras, Javiera Carrera 736.",
      deadline: "En línea, de 5 a 7 días hábiles; el de informes previos, 10.",
      placeId: "eb-pl-municipalidad",
      hours: "L–J 8:30–17:30 · V 8:30–16:30",
      phone: "2 2829 9055",
      documents: [
        "Rol de avalúo fiscal.",
        "Certificado de avalúo, para informes previos y vivienda social.",
        "Dominio vigente, para informes previos.",
      ],
      warnings: ["En persona demora cerca del doble que en línea."],
    },
  },
  {
    id: "svc-alumbrado",
    title: "Avisar un farol apagado",
    category: "tramites",
    description: "Informa luces apagadas o dañadas de la calle. Es gratis.",
    steps: [
      "Anota la dirección exacta del poste.",
      "Avisa por la Ventanilla Única, con ClaveÚnica, o llama a Alumbrado Público.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://imelbosque.ceropapel.cl/ventanillaUnica/login/?tra_id=26839629",
    icon: "Lightbulb",
    sourceId: "eb-tramite-alumbrado-publico",
    guide: {
      forWhom: "Quienes viven en la comuna.",
      cost: "Gratis.",
      where: "En línea, por teléfono o en Javiera Carrera 736.",
      deadline: null,
      placeId: "eb-pl-municipalidad",
      hours: "L–J 8:30–17:30 · V 8:30–16:30",
      phone: "2 2829 9050",
      documents: ["Dirección o ubicación del poste."],
      warnings: [],
    },
  },
  {
    id: "svc-poda-ramas",
    title: "Poda o extracción de un árbol",
    category: "tramites",
    description:
      "Pide la poda de un árbol que está frente a tu casa o dentro de ella.",
    steps: [
      "Ingresa la solicitud en la Ventanilla Única, con ClaveÚnica, o llama a Áreas Verdes.",
      "Explica dónde está el árbol y cuál es el riesgo.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://imelbosque.ceropapel.cl/ventanillaUnica/login/?tra_id=26836841",
    icon: "TreePine",
    sourceId: "eb-tramite-poda-arbolado",
    guide: {
      forWhom: "Quienes viven en la comuna.",
      cost: null,
      where: "En línea, por teléfono o en Avenida Padre Hurtado 9546.",
      deadline: "Las podas se hacen en mayo y junio.",
      placeId: "eb-pl-medio-ambiente",
      hours: "L–J 8:30–14:00 y 15:00–17:30 · V 8:30–14:00 y 15:00–16:30",
      phone: "2 2829 6252",
      documents: [],
      warnings: [],
    },
  },
  {
    id: "svc-retiro-voluminosos",
    title: "Retiro de escombros y voluminosos",
    category: "tramites",
    description:
      "Pide que retiren muebles, colchones o escombros, o avisa de un microbasural.",
    steps: [
      "Ingresa la solicitud en la Ventanilla Única, con ClaveÚnica, o llama a Aseo y Ornato.",
      "Pregunta el valor antes de confirmar el retiro.",
      "Saca las cosas solo el día acordado.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://imelbosque.ceropapel.cl/ventanillaUnica/login/?tra_id=26838587",
    icon: "Trash2",
    sourceId: "eb-tramite-retiro-escombros",
    guide: {
      forWhom: "Quienes viven en la comuna.",
      cost:
        "Se paga según los metros cúbicos, con el valor de la ordenanza municipal.",
      where: "En línea, por teléfono o en Avenida Padre Hurtado 9546.",
      deadline: null,
      placeId: "eb-pl-medio-ambiente",
      hours: "L–J 8:30–14:00 y 15:00–17:30 · V 8:30–14:00 y 15:00–16:30",
      phone: "2 2829 6256",
      documents: [],
      warnings: [
        "La web municipal habla de un pago y otra ficha no lo menciona: confirma el costo al pedirlo.",
      ],
    },
  },
  {
    id: "svc-reciclaje",
    title: "El Bosque Recicla: retiro casa a casa",
    category: "tramites",
    description:
      "La municipalidad retira el reciclaje en algunas villas y condominios. Pregunta si pasa por tu calle.",
    steps: [
      "Revisa si tu villa está en la lista.",
      "Llama a Gestión Ambiental para saber qué materiales retiran y qué día.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/el-bosque-recicla/",
    icon: "Recycle",
    sourceId: "eb-tramite-el-bosque-recicla",
    guide: {
      forWhom:
        "Villas Armando Solar Parra, Italia Venecia, El Esfuerzo, Luis Cristain Martínez, 18 de Septiembre, Los Sauces, Guatemala y Las Rosas, y condominios del eje Ochagavía.",
      cost: null,
      where: "En tu casa, según el recorrido.",
      deadline: null,
      placeId: "eb-pl-medio-ambiente",
      hours: "L–J 8:30–14:00 y 15:00–17:30 · V 8:30–14:00 y 15:00–16:30",
      phone: "2 2829 6257",
      documents: [],
      warnings: [],
    },
  },
  {
    id: "svc-veterinaria",
    title: "Veterinaria: esterilización, chip y controles",
    category: "tramites",
    description:
      "Pide hora para tu perro o gato en el Centro Veterinario Municipal.",
    steps: [
      "Pide hora en la Ventanilla Única, con ClaveÚnica, por teléfono o en persona.",
      "Lleva el carné de control con las vacunas al día.",
      "Antes de operar, un veterinario revisa a tu mascota y da el pase.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://imelbosque.ceropapel.cl/ventanillaUnica/login/?tra_id=26836468",
    icon: "HeartPulse",
    sourceId: "eb-tramite-esterilizacion-mascotas",
    guide: {
      forWhom: "Perros y gatos; para esterilizar, de 6 meses a 6 años.",
      cost: null,
      where: "Centro Veterinario Municipal, Pío XI 12728.",
      deadline:
        "La agenda para esterilizar perros se abre a mediados de cada mes.",
      placeId: "eb-pl-veterinaria",
      hours: "L–J 9:00–13:30 y 15:00–17:00 · V 9:00–13:30 y 15:00–16:00",
      phone: "2 2829 6253",
      documents: ["Carné de control de la mascota."],
      warnings: [
        "No se operan hembras en celo, preñadas ni amamantando.",
        "Las fichas no dicen cuánto cuesta: pregunta al pedir la hora.",
      ],
    },
  },
  {
    id: "svc-desratizacion",
    title: "Pedir una desratización",
    category: "tramites",
    description:
      "Servicio municipal para viviendas de la comuna con presencia de ratones.",
    steps: [
      "Ingresa la solicitud en la Ventanilla Única, con ClaveÚnica, o llama al Centro Veterinario.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://imelbosque.ceropapel.cl/ventanillaUnica/login/?tra_id=26838919",
    icon: "ShieldAlert",
    sourceId: "eb-tramite-desratizacion",
    guide: {
      forWhom: "Quienes viven en la comuna.",
      cost: null,
      where: "En tu casa, después de la solicitud.",
      deadline: null,
      placeId: "eb-pl-veterinaria",
      hours: "L–J 9:00–13:30 y 15:00–17:00 · V 9:00–13:30 y 15:00–16:00",
      phone: "2 2829 6253",
      documents: [],
      warnings: [],
    },
  },
  {
    id: "svc-denuncias-ambientales",
    title: "Denunciar obras, comercio, tránsito o medio ambiente",
    category: "tramites",
    description:
      "Avisa a Fiscalización de problemas con una construcción, un local, el tránsito o el medio ambiente.",
    steps: [
      "Junta la dirección, los horarios en que ocurre y fotos, si tienes.",
      "Ingresa la denuncia en la Ventanilla Única, con ClaveÚnica, o en la oficina de Fiscalización.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://tramites.munielbosque.cl/tramite/recepcion-denuncias/",
    icon: "TrafficCone",
    sourceId: "eb-tramite-recepcion-denuncias",
    guide: {
      forWhom: "Quienes viven en la comuna.",
      cost: null,
      where: "En línea o en Fiscalización, Capitán Ávalos 11581.",
      deadline: null,
      placeId: "eb-pl-transito",
      hours: "8:30–13:45",
      phone: "2 2829 6093",
      documents: [
        "Tus datos de contacto.",
        "Dirección y referencias del lugar.",
        "Fotos u otras pruebas, si las tienes.",
      ],
      warnings: [],
    },
  },
  {
    id: "svc-organizaciones",
    title: "Crear o renovar una junta de vecinos o un club",
    category: "tramites",
    description:
      "Requisitos para formar una organización y para registrar una nueva directiva.",
    steps: [
      "Pide un ministro de fe para la asamblea: puede ser un funcionario municipal, un oficial del Registro Civil o un notario.",
      "Haz la asamblea y redacta el acta, los estatutos y la nómina de socios.",
      "Entrega todo en la Secretaría Municipal dentro de 30 días.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://tramites.munielbosque.cl/tramite/constitucion-organizaciones/",
    icon: "Users",
    sourceId: "eb-tramite-constitucion-organizaciones",
    guide: {
      forWhom:
        "Juntas de vecinos, con 200 socios o más, y otras organizaciones, con 15 o más.",
      cost: null,
      where: "Secretaría Municipal, Javiera Carrera 736.",
      deadline:
        "Creación: 30 días desde la asamblea. Nueva directiva: 5 días hábiles desde la elección.",
      placeId: "eb-pl-municipalidad",
      hours: "L–J 8:45–13:45 y 15:00–17:30 · V hasta las 14:00",
      phone: "2 2540 1665",
      documents: [
        "Acta de constitución certificada por el ministro de fe.",
        "Acta del directorio provisorio, con certificados de antecedentes.",
        "Acta de escrutinio firmada.",
        "Nómina de socios con nombre, RUT, domicilio y firma.",
        "Estatutos aprobados.",
      ],
      warnings: [
        "Los comités de allegados y de copropiedad se ven en la Oficina de la Vivienda.",
      ],
    },
  },
  {
    id: "svc-tramites-en-linea",
    title: "Trámites municipales en línea",
    category: "tramites",
    description:
      "Ingresa solicitudes a la municipalidad desde tu casa, con ClaveÚnica, y revisa en qué van.",
    steps: [
      "Entra a Municipio Online con tu ClaveÚnica.",
      "Elige el trámite, explica tu caso y guarda el número de la solicitud.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://elbosqueonline.cl",
    icon: "FileText",
    sourceId: "eb-muni-tramites",
  },
  {
    id: "svc-sernac",
    title: "Reclamar como consumidor",
    category: "tramites",
    description:
      "La oficina SERNAC de la comuna te orienta e ingresa tu reclamo contra una empresa.",
    steps: [
      "Reúne la boleta, el contrato o los mensajes con la empresa.",
      "Anda a la oficina o llama antes para preguntar qué llevar.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/oficina-sernac/",
    icon: "Scale",
    sourceId: "eb-muni-oficinas",
    guide: {
      forWhom:
        "Personas que tuvieron un problema con una compra o un servicio.",
      cost: null,
      where: "El Libertador 612.",
      deadline: null,
      placeId: "eb-pl-sernac",
      hours: "L–J 8:45–14:00 y 15:00–17:00 · V 8:45–14:00",
      phone: "2 2829 3334",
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

  // ── Apoyo social y salud ──────────────────────────────────────────────────
  {
    id: "svc-cesfam",
    title: "Inscribirte y pedir hora en tu CESFAM",
    category: "social",
    description:
      "Cada sector de la comuna tiene su CESFAM. Inscríbete con tu cédula y un comprobante de domicilio.",
    steps: [
      "Mira en el mapa en qué sector vives y qué CESFAM te corresponde.",
      "Lleva tus documentos a la oficina de inscripción (SOME) del centro.",
      "Ya inscrito, pide hora en el Fono Salud 800 432 277 o en Telesalud.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://telesalud.gob.cl/solicitud",
    icon: "Cross",
    sourceId: "eb-tramite-inscripcion-cesfam",
    guide: {
      forWhom:
        "Personas de FONASA y sus cargas, con Subsidio Familiar, seguro de cesantía o PRAIS, y migrantes, con o sin papeles.",
      cost: "Gratis.",
      where: "En el SOME de tu CESFAM.",
      deadline: null,
      placeId: null,
      hours: "L–J 8:00–16:00 · V 8:00–15:00",
      phone: "800 432 277",
      documents: [
        "Cédula de identidad, pasaporte o documento de tu país.",
        "Certificado de residencia o cuenta de luz o agua.",
      ],
      warnings: [
        "Telesalud no da horas automáticas: el centro revisa cada solicitud en horario hábil.",
      ],
    },
  },
  {
    id: "svc-registro-social",
    title: "Registro Social de Hogares",
    category: "social",
    description:
      "Ingresa, actualiza o pide la cartola del registro que piden casi todos los beneficios del Estado.",
    steps: [
      "Entra con tu ClaveÚnica y revisa tus datos.",
      "Si cambió tu domicilio, tu familia o tus ingresos, pide la actualización.",
      "Si no tienes ClaveÚnica, anda a la municipalidad con tu cédula.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://www.registrosocial.gob.cl",
    icon: "Home",
    sourceId: "eb-tramite-registro-social-de-hogares",
    guide: {
      forWhom: "Cualquier hogar.",
      cost: "Gratis.",
      where: "En línea o en Javiera Carrera 736.",
      deadline: null,
      placeId: "eb-pl-municipalidad",
      hours: "L–V 8:45–13:45",
      phone: "2 2829 6061",
      documents: ["Cédula de identidad."],
      warnings: [
        "La municipalidad recibe los datos, pero no decide el tramo: lo calcula el Ministerio de Desarrollo Social.",
      ],
    },
  },
  {
    id: "svc-subsidios",
    title: "PGU, Subsidio Familiar y agua potable",
    category: "social",
    description:
      "La Oficina de Subsidios recibe las postulaciones a la pensión garantizada y a los subsidios familiar, de agua y de discapacidad.",
    steps: [
      "Actualiza tu Registro Social de Hogares.",
      "Reúne los documentos del subsidio que vas a pedir.",
      "Anda a la oficina en la mañana.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/",
    icon: "HandHeart",
    sourceId: "eb-muni-oficinas",
    guide: {
      forWhom:
        "Personas mayores, familias con niñas y niños, personas con discapacidad y hogares a los que les cuesta pagar el agua.",
      cost: "Gratis.",
      where: "Oficina de Subsidios Sociales, Javiera Carrera 736.",
      deadline: null,
      placeId: "eb-pl-municipalidad",
      hours: "L–V 8:45–13:45",
      phone: "2 2829 6082",
      documents: [
        "Cédula de identidad.",
        "Registro Social de Hogares de la comuna.",
      ],
      warnings: [
        "Para el subsidio de agua hay que tener la cuenta al día.",
        "La web municipal anota otro horario, hasta las 13:00 y sin los viernes: llama antes de ir.",
      ],
    },
  },
  {
    id: "svc-ayuda-social",
    title: "Ayuda social: salud, matrícula, informes y funeral",
    category: "social",
    description:
      "Apoyos municipales para recetas y exámenes, matrícula de educación superior, informes sociales y servicio funerario.",
    steps: [
      "Pide número de atención en Javiera Carrera 736.",
      "Cuenta tu situación y pregunta qué documentos faltan.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/apoyos-medicos/",
    icon: "HeartHandshake",
    sourceId: "eb-muni-oficinas",
    guide: {
      forWhom:
        "Personas de la comuna con una necesidad que no pueden resolver por su cuenta.",
      cost: null,
      where: "Módulos de atención, Javiera Carrera 736.",
      deadline: null,
      placeId: "eb-pl-municipalidad",
      hours: "L–V 8:45–13:45",
      phone: "2 2829 6051",
      documents: [
        "Cédula de identidad.",
        "Papeles que muestren los ingresos del hogar.",
        "Salud: derivación de la asistente social de tu CESFAM, receta o certificado y tres cotizaciones.",
      ],
      warnings: [],
    },
  },
  {
    id: "svc-farmacia-municipal",
    title: "Farmacia Municipal",
    category: "social",
    description:
      "Medicamentos a precio justo para quienes viven en la comuna, con FONASA, isapre u otro sistema.",
    steps: [
      "Inscríbete en línea con ClaveÚnica o en la farmacia.",
      "Llama para saber si tienen tu medicamento y a qué precio.",
      "Compra con la receta vigente. Si no está, lo encargan y te avisan.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://imelbosque.ceropapel.cl/ventanillaUnica/login/?tra_id=26840267",
    icon: "Cross",
    sourceId: "eb-tramite-farmacia-municipal",
    guide: {
      forWhom: "Quienes viven en El Bosque.",
      cost: null,
      where: "Luis Barros Borgoño 188.",
      deadline: null,
      placeId: "eb-pl-farmacia",
      hours: "L–J 8:30–15:30 · V 8:30–14:30",
      phone: "2 2618 7060",
      documents: ["Comprobante de domicilio.", "Receta médica vigente."],
      warnings: [],
    },
  },
  {
    id: "svc-vivienda",
    title: "Postular a la casa propia o a mejorarla",
    category: "social",
    description:
      "La Oficina de la Vivienda orienta sobre subsidios para comprar, construir, ampliar o reparar.",
    steps: [
      "Revisa que tu Registro Social de Hogares esté al día.",
      "Anda temprano: se atiende por orden de llegada.",
      "Pregunta por los comités que están recibiendo familias.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/fondo-solidario/",
    icon: "Home",
    sourceId: "eb-tramite-fondo-solidario",
    guide: {
      forWhom:
        "Familias sin casa, y dueños que quieren ampliar o reparar la suya.",
      cost: null,
      where: "Departamento de Vivienda, Javiera Carrera 736.",
      deadline: null,
      placeId: "eb-pl-municipalidad",
      hours: "L–J 8:30–13:00, por orden de llegada",
      phone: "2 2829 9063",
      documents: [
        "Cédula de identidad vigente.",
        "Registro Social de Hogares.",
        "Libreta de ahorro para la vivienda, si la tienes.",
      ],
      warnings: [
        "El subsidio de arriendo se pide en SERVIU, no en la municipalidad.",
      ],
    },
  },
  {
    id: "svc-adulto-mayor",
    title: "Talleres y cursos para personas mayores",
    category: "social",
    description:
      "El Centro Gerontológico ofrece talleres, apoyo psicosocial y la Universidad Abierta para Personas Mayores.",
    steps: [
      "Llama para saber qué cursos tienen cupos este año.",
      "Inscríbete con tu cédula.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://tramites.munielbosque.cl/tramite/centro-gerontologico/",
    icon: "HeartHandshake",
    sourceId: "eb-tramite-universidad-personas-mayores",
    guide: {
      forWhom: "Personas mayores de la comuna.",
      cost: null,
      where: "Baquedano 11015 y Centro Cívico Cultural.",
      deadline: null,
      placeId: "eb-pl-gerontologico",
      hours: "L–J 8:30–13:00 y 15:00–17:30 · V 8:30–13:00 y 15:00–16:30",
      phone: "2 2829 3317",
      documents: ["Cédula de identidad."],
      warnings: [],
    },
  },
  {
    id: "svc-discapacidad",
    title: "Discapacidad: ayudas técnicas y rehabilitación",
    category: "social",
    description:
      "Orientación, postulación a ayudas técnicas de SENADIS y rehabilitación para personas adultas.",
    steps: [
      "Llama y cuenta qué necesitas.",
      "Lleva tu Registro Social de Hogares y, si la tienes, la credencial de discapacidad.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://tramites.munielbosque.cl/tramite/oficina-discapacidad/",
    icon: "Accessibility",
    sourceId: "eb-tramite-oficina-discapacidad",
    guide: {
      forWhom:
        "Personas con discapacidad que viven en la comuna. Las ayudas técnicas se piden hasta los 64 años; después van por el plan AUGE.",
      cost: null,
      where: "Avenida Lo Blanco 550.",
      deadline: null,
      placeId: "eb-pl-rehabilitacion",
      hours: "L–J 8:30–14:00 y 15:00–17:30 · V 8:30–14:00 y 15:00–16:30",
      phone: "2 2829 3312",
      documents: [
        "Cédula de identidad.",
        "Registro Social de Hogares vigente.",
      ],
      warnings: [],
    },
  },

  // ── Empleo ────────────────────────────────────────────────────────────────
  {
    id: "svc-omil",
    title: "Buscar trabajo en la OMIL",
    category: "empleo",
    description:
      "Ofertas de trabajo, ayuda con el currículum, talleres digitales y apoyo para personas con discapacidad.",
    steps: [
      "Inscríbete en la Bolsa Nacional de Empleo.",
      "Anda a la OMIL con tu cédula y tu currículum, si tienes uno.",
      "Pregunta por los cursos del OTEC municipal: se ven en la tarde, en el mismo lugar.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/omil/",
    icon: "Briefcase",
    sourceId: "eb-tramite-omil",
    guide: {
      forWhom: "Personas desde los 18 años.",
      cost: "Gratis.",
      where:
        "General Körner 286, dentro del Centro Educacional Matías Cousiño.",
      deadline: null,
      placeId: "eb-pl-empleo",
      hours: "L–J 8:45–13:30 · V 9:00–13:45",
      phone: "2 2482 3976",
      documents: ["Cédula de identidad."],
      warnings: [],
    },
  },
  {
    id: "svc-emprender",
    title: "Apoyo para tu emprendimiento",
    category: "empleo",
    description:
      "Talleres de administración, contabilidad y computación para quienes tienen o quieren empezar un negocio.",
    steps: ["Llama a Fomento Productivo para inscribirte."],
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://tramites.munielbosque.cl/tramite/asesoria-microempresarios/",
    icon: "Store",
    sourceId: "eb-tramite-asesoria-microempresarios",
    guide: {
      forWhom: "Quienes tienen un negocio o están por iniciarlo.",
      cost: null,
      where: "General Körner 286.",
      deadline: null,
      placeId: "eb-pl-empleo",
      hours: null,
      phone: "2 2482 3974",
      documents: [],
      warnings: ["La ficha es de 2023: confirma qué talleres hay este año."],
    },
  },

  // ── Deporte y cultura ─────────────────────────────────────────────────────
  {
    id: "svc-deportes",
    title: "Talleres deportivos y natación",
    category: "deporte_cultura",
    description:
      "Escuelas deportivas, talleres y cursos de natación en los recintos municipales. La inscripción es presencial.",
    steps: [
      "Elige el recinto que te queda más cerca en el mapa.",
      "Inscríbete en Avenida Lo Blanco 550: hay cupos limitados.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/programa-deportes/",
    icon: "Dumbbell",
    sourceId: "eb-tramite-programa-deportes",
    guide: {
      forWhom: "Quienes viven en la comuna.",
      cost: null,
      where: "Departamento de Deportes, Avenida Lo Blanco 550.",
      deadline: null,
      placeId: "eb-pl-lo-blanco",
      hours:
        "Ma–J 9:00–13:00 y 15:00–18:00 · V 9:00–13:00 y 15:00–16:30 · Sáb 9:00–13:00",
      phone: "2 2829 3311",
      documents: [],
      warnings: ["La escuela de fútbol cobra matrícula y mensualidad."],
    },
  },
  {
    id: "svc-cultura",
    title: "Talleres de arte y música, gratis",
    category: "deporte_cultura",
    description:
      "Pintura, telar, guitarra, teatro, danza y más en la Casa de la Cultura; ballet, cerámica y fotografía en el Centro Cívico.",
    steps: [
      "Llama al centro que te queda más cerca y pregunta por los cupos.",
      "Inscríbete con un comprobante de domicilio.",
    ],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/casa-de-la-cultura/",
    icon: "Music",
    sourceId: "eb-tramite-casa-de-la-cultura",
    guide: {
      forWhom:
        "Casa de la Cultura: desde los 15 años y con domicilio en la comuna.",
      cost:
        "Gratis. Los materiales de pintura, telar y artesanía van por tu cuenta.",
      where:
        "Casa de la Cultura, Gran Avenida 12552-B, y Centro Cívico Cultural, Eleuterio Ramírez 10264.",
      deadline: null,
      placeId: "eb-pl-casa-cultura",
      hours: "L–J 8:30–13:30 y 15:00–17:30 · V 8:30–13:30 y 15:00–16:30",
      phone: "2 2829 3304",
      documents: ["Comprobante de domicilio."],
      warnings: [],
    },
  },
  {
    id: "svc-bibliotecas",
    title: "Biblioteca pública",
    category: "deporte_cultura",
    description:
      "Pide libros, participa en charlas y talleres o toma un curso de alfabetización digital.",
    steps: ["Inscríbete gratis con tu cédula y un comprobante de domicilio."],
    institution: "Municipalidad de El Bosque",
    externalUrl: "https://tramites.munielbosque.cl/tramite/biblioteca-publica/",
    icon: "BookOpen",
    sourceId: "eb-tramite-biblioteca-publica",
    guide: {
      forWhom: "Personas adultas y estudiantes.",
      cost: "Gratis.",
      where: "Centro Cívico Cultural, Eleuterio Ramírez 10264.",
      deadline: null,
      placeId: "eb-pl-biblioteca",
      hours: "Ma–V 10:00–14:00 y 15:00–19:00 · Sáb 12:00–18:00",
      phone: "2 2829 3308",
      documents: [
        "Personas adultas: cédula y comprobante de domicilio.",
        "Estudiantes: pase escolar y certificado de alumno regular.",
      ],
      warnings: [
        "Otra página municipal anota un horario distinto: confírmalo antes de ir.",
      ],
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
    institution: "Municipalidad de El Bosque",
    externalUrl:
      "https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU082",
    icon: "Eye",
    sourceId: "eb-tramite-transparencia",
  },
];
