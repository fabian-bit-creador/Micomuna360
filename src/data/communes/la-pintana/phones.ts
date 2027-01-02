import {
  emergencyPhones,
  healthAdvicePhone,
  suicidePreventionPhone,
} from "@/data/national/phones";
import type { OfficeHours } from "@/data/communes/types";
import type { UsefulPhone } from "@/types";

/**
 * Teléfonos útiles de La Pintana, consultados el 2026-09-27.
 *
 * Los de CESFAM, COSAM, CCR y UAPO no se repiten aquí: la página de
 * teléfonos los toma del directorio (places.ts), con su propia fuente.
 * Se publican líneas de unidades y programas, nunca las de una persona.
 */
export const phones: UsefulPhone[] = [
  // ── Emergencias ───────────────────────────────────────────────────────
  ...emergencyPhones("lp"),
  {
    id: "lp-tel-seguridad-municipal",
    name: "Seguridad municipal",
    number: "1441",
    description: "Seguridad pública comunal, emergencias e incivilidades",
    category: "emergencia",
    available: null,
    sourceId: "lp-seguridad-humana",
  },

  // ── Municipalidad ─────────────────────────────────────────────────────
  {
    id: "lp-tel-dideco",
    name: "Desarrollo Comunitario (DIDECO)",
    number: "22 389 6821",
    description: "Apoyo social, programas y beneficios municipales",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-social",
    name: "Departamento Social",
    number: "22 389 6600",
    description: "Ayudas sociales y Registro Social de Hogares",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-omil",
    name: "OMIL (empleo)",
    number: "22 389 6853",
    description: "Oficina Municipal de Intermediación Laboral",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-organizaciones",
    name: "Organizaciones comunitarias",
    number: "22 389 6819",
    description: "Juntas de vecinos, clubes y organizaciones",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-personas-mayores",
    name: "Personas mayores",
    number: "22 389 6215",
    description: "Programas municipales para personas mayores",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-discapacidad",
    name: "Apoyo a la discapacidad",
    number: "22 389 6294",
    description: "Orientación y apoyo municipal",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-migrantes",
    name: "Programa Migrantes",
    number: "22 389 6845",
    description: "Orientación a personas migrantes",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-juventud",
    name: "Juventud y becas de educación superior",
    number: "22 389 6820",
    description: "Programa de la Juventud y Beca Municipal",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-permisos-circulacion",
    name: "Permisos de circulación",
    number: "22 389 6388",
    description: "Dirección de Tránsito",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-licencias",
    name: "Licencias de conducir",
    number: "22 389 6393",
    description: "Dirección de Tránsito",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-tesoreria",
    name: "Tesorería municipal",
    number: "22 389 6639",
    description: "Pagos municipales",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-rentas",
    name: "Rentas y patentes",
    number: "22 389 6638",
    description: "Patentes comerciales y derechos municipales",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-obras",
    name: "Obras municipales",
    number: "22 389 6761",
    description: "Permisos de edificación y regularizaciones",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-medioambiente",
    name: "Gestión Ambiental",
    number: "22 389 6511",
    description: "Ventanilla única: aseo, áreas verdes y medioambiente",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-veterinaria",
    name: "Clínica veterinaria municipal",
    number: "22 389 6227",
    description: "Atención veterinaria para mascotas",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-partes",
    name: "Oficina de Partes y reclamos",
    number: "22 389 6735",
    description: "Ingreso de documentos y reclamos municipales",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-transparencia",
    name: "Transparencia municipal",
    number: "22 389 6237",
    description: "Solicitudes de acceso a la información",
    category: "municipal",
    available: null,
    sourceId: "lp-muni-direcciones",
  },

  // ── Salud ─────────────────────────────────────────────────────────────
  healthAdvicePhone("lp"),
  {
    id: "lp-tel-depto-salud",
    name: "Departamento de Salud municipal",
    number: "23 327 4035",
    description: "Administración de la salud primaria comunal",
    category: "salud",
    available: null,
    sourceId: "lp-muni-direcciones",
  },

  // ── Líneas de apoyo ───────────────────────────────────────────────────
  suicidePreventionPhone("lp"),
  {
    id: "lp-tel-mujer",
    name: "Área de la Mujer",
    number: "22 389 6815",
    description: "Orientación municipal; también es su teléfono de emergencia",
    category: "apoyo",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
  {
    id: "lp-tel-victimas",
    name: "Orientación a víctimas de delitos",
    number: "22 389 6883",
    description: "Programa municipal de prevención y apoyo a víctimas",
    category: "apoyo",
    available: null,
    sourceId: "lp-seguridad-humana",
  },
  {
    id: "lp-tel-ninez",
    name: "Niñez",
    number: "22 389 6483",
    description: "Oficina municipal de la niñez",
    category: "apoyo",
    available: null,
    sourceId: "lp-muni-direcciones",
  },
];

/** Horario general de la municipalidad. */
export const officeHours: OfficeHours = {
  text: "lunes a jueves de 8:30 a 14:00 y de 15:00 a 17:00; viernes de 8:30 a 14:00 y de 15:00 a 16:00",
  sourceId: "lp-muni-direcciones",
};
