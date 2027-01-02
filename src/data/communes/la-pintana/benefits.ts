import { nationalBenefits } from "@/data/national/benefits";
import type { BenefitOrientation } from "@/types";

/**
 * Orientaciones del «¿a qué puedo postular?» de La Pintana: los beneficios
 * del Estado, comunes a todo el país, y los de la municipalidad.
 */
export const benefits: BenefitOrientation[] = [
  ...nationalBenefits,
  {
    id: "ben-dideco",
    title: "Programas y apoyos de tu municipio",
    summary:
      "La Dirección de Desarrollo Comunitario atiende casos sociales y gestiona programas locales que no siempre aparecen en los catálogos nacionales.",
    institution: "DIDECO La Pintana",
    triggers: [],
    always: true,
    scope: "municipal",
    url: "https://www.dideco.cl/",
    searchHint: null,
    icon: "HandHeart",
    sourceId: "lp-dideco",
  },
];
