import type { UsefulPhone } from "@/types";

/*
 * Números nacionales que sirven en cualquier comuna. El prefijo de la comuna
 * va en el id («lp-tel-131»), para que cada fila sea de un solo dataset.
 */

/** Ambulancia, Bomberos, Carabineros y PDI. */
export function emergencyPhones(prefix: string): UsefulPhone[] {
  return [
    {
      id: `${prefix}-tel-131`,
      name: "Ambulancia (SAMU)",
      number: "131",
      description: "Urgencias médicas y accidentes",
      category: "emergencia",
      available: "24 horas",
      sourceId: "cl-emergencias",
    },
    {
      id: `${prefix}-tel-132`,
      name: "Bomberos",
      number: "132",
      description: "Incendios, rescates y fugas de gas",
      category: "emergencia",
      available: "24 horas",
      sourceId: "cl-emergencias",
    },
    {
      id: `${prefix}-tel-133`,
      name: "Carabineros",
      number: "133",
      description: "Delitos en curso y emergencias policiales",
      category: "emergencia",
      available: "24 horas",
      sourceId: "cl-emergencias",
    },
    {
      id: `${prefix}-tel-134`,
      name: "PDI",
      number: "134",
      description: "Policía de Investigaciones",
      category: "emergencia",
      available: "24 horas",
      sourceId: "cl-emergencias",
    },
  ];
}

/** Salud Responde, del Ministerio de Salud. */
export function healthAdvicePhone(prefix: string): UsefulPhone {
  return {
    id: `${prefix}-tel-salud-responde`,
    name: "Salud Responde",
    number: "600 360 7777",
    description: "Orientación de salud por profesionales, del Ministerio de Salud",
    category: "salud",
    available: null,
    sourceId: "cl-minsal-salud-responde",
  };
}

/** Línea *4141, del Ministerio de Salud. */
export function suicidePreventionPhone(prefix: string): UsefulPhone {
  return {
    id: `${prefix}-tel-4141`,
    name: "Prevención del suicidio",
    number: "*4141",
    description: "Apoyo profesional gratuito y confidencial, del Ministerio de Salud",
    category: "apoyo",
    available: "24 horas, todos los días",
    sourceId: "cl-minsal-4141",
  };
}
