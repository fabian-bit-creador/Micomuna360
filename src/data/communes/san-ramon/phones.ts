import {
  emergencyPhones,
  healthAdvicePhone,
  suicidePreventionPhone,
} from "@/data/national/phones";
import type { OfficeHours } from "../types";
import type { UsefulPhone } from "@/types";

/**
 * Teléfonos útiles de San Ramón. Los de los centros de salud están en sus
 * fichas (`health-places.ts`) y se suman solos a la página. No se publican
 * celulares ni correos de funcionarios.
 */
export const phones: UsefulPhone[] = [
  // ── Emergencias ───────────────────────────────────────────────────────────
  ...emergencyPhones("sr"),

  // ── Municipalidad ─────────────────────────────────────────────────────────
  {
    id: "sr-tel-central",
    name: "Municipalidad (central)",
    number: "2 2390 9215",
    description: "Te conectan con la oficina que necesites.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-home",
  },
  {
    id: "sr-tel-secretaria",
    name: "Secretaría Municipal",
    number: "2 2390 9223",
    description: "Ingreso de cartas, informaciones y reclamos.",
    category: "municipal",
    available:
      "Lunes a jueves de 8:30 a 14:00 y de 15:00 a 18:00 · Viernes de 8:30 a 14:00",
    sourceId: "sr-muni-secretaria",
  },
  {
    id: "sr-tel-asistentes-sociales",
    name: "Asistentes sociales",
    number: "2 2390 9150",
    description: "Apoyo y orientación del Departamento de Desarrollo Social.",
    category: "municipal",
    available: "Lunes a jueves de 8:30 a 17:30 · Viernes de 8:30 a 14:00",
    sourceId: "sr-muni-dideco",
  },
  {
    id: "sr-tel-dideco",
    name: "Desarrollo Comunitario (DIDECO)",
    number: "2 2390 9161",
    description: "Programas sociales de la municipalidad.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-dideco",
  },
  {
    id: "sr-tel-organizaciones",
    name: "Organizaciones comunitarias",
    number: "2 2390 9158",
    description: "Juntas de vecinos, clubes y otras organizaciones.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-dideco",
  },
  {
    id: "sr-tel-defensoria",
    name: "Defensoría Comunal",
    number: "2 2390 9284",
    description: "Asesoría legal en asuntos de familia y civiles.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-defensoria",
  },
  {
    id: "sr-tel-omil",
    name: "Oficina de empleo (OMIL)",
    number: "2 2390 9191",
    description:
      "Ofertas de trabajo, seguro de cesantía y orientación laboral.",
    category: "municipal",
    available: "Lunes a viernes de 8:30 a 14:00",
    sourceId: "sr-muni-omil",
  },
  {
    id: "sr-tel-capacitacion",
    name: "Cursos de capacitación",
    number: "2 2390 9192",
    description: "Inscripción de la OMIL para postular a cursos.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-omil",
  },
  {
    id: "sr-tel-licencias",
    name: "Licencias de conducir",
    number: "2 2390 9013",
    description: "Consultas para obtener o renovar la licencia.",
    category: "municipal",
    available: "Lunes a viernes de 8:30 a 13:45",
    sourceId: "sr-muni-licencias",
  },
  {
    id: "sr-tel-permisos",
    name: "Permisos de circulación",
    number: "2 2390 9180",
    description: "Renovación, traslado y duplicados.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-permisos",
  },
  {
    id: "sr-tel-permisos-whatsapp",
    name: "Permisos de circulación (WhatsApp)",
    number: "+56 9 7772 6029",
    description: "El mismo departamento, por mensaje.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-permisos",
  },
  {
    id: "sr-tel-transito",
    name: "Dirección de Tránsito",
    number: "2 2390 9182",
    description: "Señalización y consultas de tránsito.",
    category: "municipal",
    available:
      "Lunes a jueves de 8:00 a 13:00 y de 15:00 a 17:00 · Viernes de 8:00 a 13:00",
    sourceId: "sr-muni-transito",
  },
  {
    id: "sr-tel-patentes",
    name: "Patentes comerciales",
    number: "2 2390 9171",
    description: "Pedir, renovar o pagar una patente.",
    category: "municipal",
    available: "Lunes a jueves de 7:30 a 17:00 · Viernes de 7:30 a 13:30",
    sourceId: "sr-muni-patentes",
  },
  {
    id: "sr-tel-aseo",
    name: "Derecho de aseo",
    number: "2 2390 9040",
    description: "Cobro y exenciones por el retiro de la basura.",
    category: "municipal",
    available: "Lunes a viernes de 8:45 a 13:55",
    sourceId: "sr-muni-aseo",
  },
  {
    id: "sr-tel-medio-ambiente",
    name: "Medio Ambiente, Aseo y Ornato",
    number: "2 2390 9189",
    description: "Residuos, árboles y atención a vecinos.",
    category: "municipal",
    available:
      "Lunes a jueves de 8:00 a 14:00 y de 15:00 a 18:00 · Viernes de 8:00 a 14:00",
    sourceId: "sr-muni-medio-ambiente",
  },
  {
    id: "sr-tel-medio-ambiente-whatsapp",
    name: "Medio Ambiente (WhatsApp)",
    number: "+56 9 9005 9569",
    description: "Línea de atención de vecinos, por mensaje.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-medio-ambiente",
  },
  {
    id: "sr-tel-obras",
    name: "Dirección de Obras",
    number: "2 2390 9138",
    description: "Permisos de edificación y certificados.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-obras",
  },
  {
    id: "sr-tel-juzgado",
    name: "Juzgado de Policía Local",
    number: "2 2390 9034",
    description: "Multas de tránsito y citaciones.",
    category: "municipal",
    available: "Lunes a viernes de 8:30 a 13:00",
    sourceId: "sr-muni-juzgado",
  },
  {
    id: "sr-tel-deportes",
    name: "Oficina de Deportes",
    number: "2 2390 9003",
    description: "Uso de recintos deportivos y actividades.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-deportes",
  },
  {
    id: "sr-tel-centro-cultural",
    name: "Centro Cultural San Ramón",
    number: "2 2390 9285",
    description: "Actividades del Centro Cultural.",
    category: "municipal",
    available: null,
    sourceId: "sr-muni-cultura",
  },

  // ── Salud ─────────────────────────────────────────────────────────────────
  {
    id: "sr-tel-departamento-salud",
    name: "Departamento de Salud",
    number: "2 2576 1901",
    description: "Consultas sobre los centros de salud municipales.",
    category: "salud",
    available: null,
    sourceId: "sr-muni-departamento-salud",
  },
  healthAdvicePhone("sr"),
  suicidePreventionPhone("sr"),
];

/** Horario general de atención, según la Secretaría Municipal. */
export const officeHours: OfficeHours = {
  text: "lunes a jueves de 8:30 a 14:00 y de 15:00 a 18:00, y viernes de 8:30 a 14:00",
  sourceId: "sr-muni-secretaria",
};
