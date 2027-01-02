import type { EnrollmentGuide } from "@/types";

/**
 * Cómo pedir un cupo para 2027. La postulación principal y la complementaria
 * ya cerraron: queda la lista por orden de llegada. Cuando el ministerio abra
 * la admisión siguiente, se reemplaza por sus fechas. `opensOn` es la
 * fecha de la Región Metropolitana.
 */
export const enrollmentGuide: EnrollmentGuide = {
  year: 2027,
  name: "Anótate en la Lista",
  opensOn: "2026-12-18",
  url: "https://www.sistemadeadmisionescolar.cl/",
  vacanciesUrl: "https://vacantes.mineduc.cl/",
  steps: [
    {
      title: "Mira dónde quedan cupos",
      detail:
        "El buscador del ministerio muestra los cupos de cada curso, actualizados cada día, y cuántas familias ya esperan en cada colegio.",
    },
    {
      title: "Entra con tu cuenta",
      detail:
        "En sistemadeadmisionescolar.cl presiona «Ingresar» en «Anótate en la Lista». Es una cuenta distinta de la que usaste para postular.",
    },
    {
      title: "Pide número",
      detail:
        "Anótate en todos los colegios que quieras y presiona «Pedir número». Una presolicitud guardada no te da un lugar.",
    },
    {
      title: "Sigue tu lugar",
      detail:
        "Cada colegio entrega sus cupos por orden de registro. Si hay muchas familias antes que tú, anótate también en otros.",
    },
    {
      title: "Responde a tiempo",
      detail:
        "Cuando te asignen un cupo llegará un correo y te llamará el colegio. Tienes 2 días hábiles para aceptarlo; si no, pasa a la familia siguiente.",
    },
  ],
  phones: [
    { label: "Teléfono", phone: "600 600 2626" },
    { label: "Desde celulares", phone: "2 2353 6750" },
  ],
  phoneHours: "lunes a viernes, de 8:00 a 18:00",
  sourceId: "cl-mineduc-anotate-2027",
};
