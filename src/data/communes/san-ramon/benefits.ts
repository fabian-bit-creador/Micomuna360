import { nationalBenefits } from "@/data/national/benefits";
import type { BenefitOrientation } from "@/types";

/**
 * Orientaciones del «¿a qué puedo postular?» de San Ramón: los beneficios del
 * Estado, comunes a todo el país, y los que la municipalidad publica en su
 * sitio.
 */
export const benefits: BenefitOrientation[] = [
  ...nationalBenefits,
  {
    id: "ben-sr-dideco",
    title: "Orientación con una asistente social",
    summary:
      "Si no sabes a qué puedes postular o pasas por una urgencia, en Desarrollo Social revisan tu caso.",
    institution: "Municipalidad de San Ramón",
    triggers: [],
    always: true,
    scope: "municipal",
    how:
      "En la municipalidad, de lunes a jueves de 8:30 a 17:30 y los viernes hasta las 14:00, o por teléfono.",
    phone: "2 2390 9150",
    placeId: "sr-pl-municipalidad",
    url: "https://municipalidadsanramon.cl/dideco/",
    searchHint: null,
    icon: "HandHeart",
    sourceId: "sr-muni-dideco",
  },
  {
    id: "ben-sr-omil",
    title: "Oficina de empleo (OMIL)",
    summary:
      "Ofertas de trabajo, trámite del seguro y del subsidio de cesantía, orientación con psicólogo laboral y cursos.",
    institution: "Municipalidad de San Ramón",
    triggers: ["empleo"],
    scope: "municipal",
    requirements: ["Tener 18 años o más."],
    how:
      "De lunes a viernes de 8:30 a 14:00. Para postular a cursos, llama al 2 2390 9192.",
    phone: "2 2390 9191",
    placeId: "sr-pl-municipalidad",
    url: "https://municipalidadsanramon.cl/dideco/omil/",
    searchHint: null,
    icon: "Briefcase",
    sourceId: "sr-muni-omil",
  },
  {
    id: "ben-sr-inclusion-laboral",
    title: "Apoyo para trabajar con una discapacidad",
    summary:
      "Una terapeuta ocupacional de la OMIL hace la evaluación funcional, orienta y acompaña la búsqueda de trabajo.",
    institution: "Municipalidad de San Ramón",
    triggers: ["discapacidad"],
    scope: "municipal",
    requirements: ["Tener 18 años o más."],
    how: "Llama para pedir orientación en el área de inclusión laboral.",
    phone: "2 2390 9194",
    placeId: "sr-pl-municipalidad",
    url: "https://municipalidadsanramon.cl/dideco/omil/",
    searchHint: null,
    icon: "Accessibility",
    sourceId: "sr-muni-omil",
  },
  {
    id: "ben-sr-aseo",
    title: "Exención del derecho de aseo",
    summary:
      "No pagar el retiro de la basura si tu pensión es mínima o el avalúo de tu vivienda es bajo.",
    institution: "Municipalidad de San Ramón",
    triggers: ["adulto_mayor", "vivienda_servicios"],
    scope: "municipal",
    requirements: [
      "Recibir una pensión mínima, o vivir en una propiedad de avalúo fiscal bajo: pregunta el tope vigente.",
    ],
    how:
      "En la oficina de cobranzas de la municipalidad, de lunes a viernes de 8:45 a 13:55.",
    phone: "2 2390 9040",
    placeId: "sr-pl-municipalidad",
    url:
      "https://municipalidadsanramon.cl/oficinas-municipales/derechos-aseo-domiciliario/",
    searchHint: null,
    icon: "Trash2",
    sourceId: "sr-muni-aseo",
  },
  {
    id: "ben-sr-defensoria",
    title: "Asesoría legal de la Defensoría Comunal",
    summary:
      "Orientación y abogado para juicios de familia (alimentos, cuidado de los hijos) y civiles.",
    institution: "Municipalidad de San Ramón",
    triggers: ["ninos", "vivienda_servicios"],
    scope: "municipal",
    requirements: [
      "Vivir en San Ramón.",
      "Registro Social de Hogares de hasta 70 % de vulnerabilidad.",
    ],
    how:
      "En la municipalidad o por teléfono. No ve causas laborales, penales ni de Policía Local.",
    phone: "2 2390 9284",
    placeId: "sr-pl-municipalidad",
    url: "https://municipalidadsanramon.cl/servicios/defensoria-comunal/",
    searchHint: null,
    icon: "Scale",
    sourceId: "sr-muni-defensoria",
  },
  {
    id: "ben-sr-beca-deportiva",
    title: "Beca Deportiva Municipal",
    summary:
      "Apoyo de la municipalidad a los deportistas destacados de la comuna.",
    institution: "Municipalidad de San Ramón",
    triggers: ["estudiantes"],
    scope: "municipal",
    how:
      "La web municipal no publica requisitos ni fechas: pregunta en la Oficina de Deportes.",
    phone: "2 2390 9003",
    placeId: "sr-pl-municipalidad",
    url: "https://municipalidadsanramon.cl/dideco/oficina-de-deporte/",
    searchHint: null,
    icon: "Trophy",
    sourceId: "sr-muni-deportes",
  },
];
