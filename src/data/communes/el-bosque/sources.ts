import { baseSources } from "@/data/national/sources";
import type { DataSource } from "@/types";

const institution = "Municipalidad de El Bosque";

/**
 * Fichas del sitio de trámites municipal: una fuente por trámite que se
 * publica, para que cada dato lleve a la página exacta que lo respalda. El
 * sitio marca con «Confirme antes de ir» las que la municipalidad aún no
 * revisa: esas advertencias se repiten en nuestra guía.
 */
const sheets: [slug: string, pageName: string, description: string][] = [
  [
    "permiso-circulacion-particular",
    "Permiso de circulación",
    "Requisitos, documentos y pago en línea del permiso de vehículos particulares.",
  ],
  [
    "derechos-de-aseo",
    "Derechos de aseo",
    "Pago, estado de deuda, exención y convenio del derecho de aseo.",
  ],
  [
    "patentes-comerciales",
    "Patentes municipales",
    "Requisitos y plazos para obtener y renovar una patente.",
  ],
  [
    "juzgado-policia-local",
    "Juzgado de Policía Local",
    "Materias que ve el juzgado, dirección, horario y pago de multas.",
  ],
  [
    "regularizacion-deudas-ley-21850",
    "Regularización de deudas (Ley 21.850)",
    "Cómo pedir la condonación de intereses y multas de deudas municipales de 2023 a 2025.",
  ],
  [
    "renovacion-licencia",
    "Renovación de la licencia de conducir",
    "Requisitos, costo y agenda en línea para renovar la licencia.",
  ],
  [
    "licencia-clase-b",
    "Primera licencia clase B",
    "Requisitos, documentos y costo de la primera licencia de conducir.",
  ],
  [
    "certificados-obras",
    "Certificados de obras municipales",
    "Certificados que entrega la Dirección de Obras en línea, con plazos y vigencia.",
  ],
  [
    "alumbrado-publico",
    "Alumbrado público",
    "Cómo avisar una falla del alumbrado de la calle.",
  ],
  [
    "poda-arbolado",
    "Poda y manejo de arbolado",
    "Solicitud de poda o extracción de árboles.",
  ],
  [
    "retiro-escombros",
    "Retiro de escombros y voluminosos",
    "Solicitud de retiro y denuncia de microbasurales.",
  ],
  [
    "el-bosque-recicla",
    "El Bosque Recicla",
    "Villas y condominios con retiro de reciclaje casa a casa.",
  ],
  [
    "esterilizacion-mascotas",
    "Esterilización de perros y gatos",
    "Requisitos y agenda del Centro Veterinario Municipal.",
  ],
  [
    "desratizacion",
    "Desratización",
    "Solicitud de desratización para viviendas de la comuna.",
  ],
  [
    "recepcion-denuncias",
    "Recepción de denuncias",
    "Denuncias de obras, comercio, tránsito y medio ambiente.",
  ],
  [
    "constitucion-organizaciones",
    "Constitución de organizaciones",
    "Requisitos y documentos para crear una junta de vecinos o una organización funcional.",
  ],
  [
    "registro-social-de-hogares",
    "Registro Social de Hogares",
    "Ingreso, actualización y cartola del Registro Social de Hogares.",
  ],
  [
    "apoyos-medicos",
    "Apoyos médicos",
    "Aporte municipal para recetas, exámenes y procedimientos de alto costo.",
  ],
  [
    "servicios-funerarios",
    "Servicio funerario",
    "Servicio funerario básico para quien no tenía cuota mortuoria.",
  ],
  [
    "farmacia-municipal",
    "Farmacia Municipal",
    "Inscripción, requisitos, horario y lista de precios de la farmacia.",
  ],
  [
    "inscripcion-cesfam",
    "Inscripción en un CESFAM",
    "Quién puede inscribirse, documentos y horario.",
  ],
  [
    "fondo-solidario",
    "Oficina de la Vivienda",
    "Postulación a subsidios de vivienda y mejoramiento, con dirección y horario.",
  ],
  [
    "omil",
    "Oficina de empleo (OMIL)",
    "Inscripción laboral, ofertas, orientación y talleres para buscar trabajo.",
  ],
  [
    "asesoria-microempresarios",
    "Asesoría a emprendedores",
    "Talleres y asesoría del Departamento de Fomento Productivo.",
  ],
  [
    "programa-deportes",
    "Programa de Deportes",
    "Escuelas deportivas, talleres y cursos de natación, con sus horarios de inscripción.",
  ],
  [
    "estadio-lo-blanco",
    "Estadio y Piscina Lo Blanco",
    "Actividades y horario del recinto.",
  ],
  [
    "complejo-carlos-abarca",
    "Complejo Deportivo Carlos Abarca",
    "Actividades y horario del recinto.",
  ],
  [
    "complejo-el-candil",
    "Complejo Deportivo El Candil",
    "Dirección y horario del recinto.",
  ],
  [
    "complejo-los-suenos",
    "Complejo Deportivo Los Sueños",
    "Dirección y horario del recinto.",
  ],
  [
    "piscina-sargento-aldea",
    "Piscina Sargento Aldea",
    "Cursos de natación y dirección del recinto.",
  ],
  [
    "casa-de-la-cultura",
    "Casa de la Cultura Anselmo Cádiz",
    "Talleres artísticos gratuitos y requisitos.",
  ],
  [
    "biblioteca-publica",
    "Biblioteca Pública N.° 187",
    "Servicios, requisitos y horario de la biblioteca.",
  ],
  [
    "universidad-personas-mayores",
    "Universidad Abierta para Personas Mayores",
    "Cursos para personas mayores y dónde se dictan.",
  ],
  [
    "centro-rehabilitacion",
    "Centro Comunitario de Rehabilitación",
    "Requisitos para la rehabilitación de personas adultas con discapacidad.",
  ],
  [
    "oficina-discapacidad",
    "Oficina de la Discapacidad",
    "Orientación y postulación a ayudas técnicas de SENADIS.",
  ],
  [
    "beca-municipal",
    "Beca Municipal",
    "Requisitos de la beca anual para estudiantes de educación superior.",
  ],
  [
    "apoyo-pago-matriculas",
    "Apoyo para pago de matrículas",
    "Requisitos y época del aporte para la matrícula de educación superior.",
  ],
  [
    "convenio-gas-gasco",
    "Convenio de gas Gasco",
    "Descuento en cilindros de gas para vecinos inscritos.",
  ],
  [
    "convenio-gas-lipigas",
    "Convenio de gas Lipigas",
    "Descuento en cilindros de gas para vecinos inscritos.",
  ],
  [
    "programa-4-a-7",
    "Programa 4 a 7",
    "Cuidado gratuito de niñas y niños después de clases.",
  ],
  [
    "transparencia",
    "Transparencia municipal",
    "Cómo revisar o pedir información pública.",
  ],
];

/** Fuentes de El Bosque: las propias de la comuna y las nacionales. */
export const sources: DataSource[] = [
  {
    id: "eb-muni-tramites",
    institution: "Municipalidad de El Bosque",
    pageName: "Trámites y servicios",
    description:
      "Fichas de 185 trámites, servicios y beneficios municipales, con requisitos, documentos, costo y oficina.",
    featured: true,
    url: "https://tramites.munielbosque.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes:
      "El sitio declara su orden de prioridad: ficha de la unidad, manual de 2022 y web municipal. 55 fichas dicen «Confirme antes de ir».",
  },
  {
    id: "eb-muni-oficinas",
    institution: "Municipalidad de El Bosque",
    pageName: "Oficinas municipales",
    description: "Dirección, horario y teléfono de cada oficina municipal.",
    featured: false,
    url: "https://tramites.munielbosque.cl/oficinas/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes:
      "Solo se copian líneas de oficinas. Lo que no coincide entre esta página y la de cada centro queda anotado en docs/comunas/el-bosque.md.",
  },
  {
    id: "eb-muni-salud",
    institution: "Municipalidad de El Bosque",
    pageName: "Red de Salud Municipal",
    description:
      "Dirección, teléfono, horario y forma de acceso de cada centro de salud municipal.",
    featured: true,
    url: "https://saludelbosque.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes: null,
  },
  {
    id: "eb-muni-mapa-salud",
    institution: "Municipalidad de El Bosque",
    pageName: "Sectores y CESFAM",
    description:
      "Mapa de los seis sectores de la comuna, con el CESFAM que atiende cada uno.",
    featured: false,
    url: "https://saludelbosque.cl/georeferenciacion/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes:
      "El mapa está en Google My Maps (KML guardado en docs/fuentes/el-bosque-2027-01/sectores.kml). La municipalidad usa la misma numeración en las direcciones de sus recintos deportivos.",
  },
  {
    id: "eb-presupuesto-2026",
    institution,
    pageName: "Informe del presupuesto municipal 2026",
    description:
      "Ingresos y gastos aprobados para 2026 en el área municipal.",
    featured: false,
    url: "https://www.municipalidadelbosque.cl/wp-content/uploads/2026/07/4ab_Informe-Presupuesto-2026.pdf",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes:
      "El sitio municipal no deja descargar el archivo desde nuestro entorno. La cifra sale del texto de la página 6 que indexó un buscador: sus seis partes suman exactamente el total, y es la misma que leyó Diego Quintana el 14-11-2026. Falta abrir el PDF y confirmarla a la vista antes de publicar la comuna.",
  },
  ...sheets.map(
    ([slug, pageName, description]): DataSource => ({
      id: `eb-tramite-${slug}`,
      institution,
      pageName,
      description,
      featured: false,
      url: `https://tramites.munielbosque.cl/tramite/${slug}/`,
      publishedAt: null,
      verifiedAt: "2027-01-02",
      status: "verificado",
      validUntil: "2027-04-02",
      notes: null,
    })
  ),
  ...baseSources("13105"),
];
