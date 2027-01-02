import type { AdmissionProcess } from "@/types";

/**
 * Admisión 2027 a la educación superior, en hora de Chile continental. Las
 * fechas pasadas dejan de mostrarse solas. Cada año se reemplaza por la del
 * calendario nuevo. Es la misma para todas las comunas.
 */
export const admission: AdmissionProcess = {
  year: 2027,
  requirement:
    "Para postular se pide un promedio de 458 puntos entre lectura y matemática, o estar en el 10 % con mejores notas de tu promoción, y haber rendido ciencias o historia. Algunas carreras exigen también Matemática 2.",
  requirementSourceId: "cl-mineduc-acceso",
  dates: [
    {
      id: "resultados-paes",
      start: "2027-01-04",
      end: "2027-01-04",
      title: "Resultados de la PAES",
      detail: "Desde las 08:00.",
      sourceId: "cl-demre-calendario",
    },
    {
      id: "postulacion",
      start: "2027-01-04",
      end: "2027-01-07",
      title: "Postulación a las universidades",
      detail: "Abre el lunes 4 a las 09:00 y cierra el jueves 7 a las 13:00.",
      sourceId: "cl-demre-calendario",
    },
    {
      id: "preseleccion",
      start: "2027-01-14",
      end: "2027-01-14",
      title: "Preselección de gratuidad, becas y créditos",
      detail: "Para quienes postularon en el primer período.",
      sourceId: "cl-chileatiende-gratuidad",
    },
    {
      id: "seleccion",
      start: "2027-01-18",
      end: "2027-01-18",
      title: "Resultados de la selección",
      detail: "A las 12:00.",
      sourceId: "cl-demre-calendario",
    },
    {
      id: "matricula-primera",
      start: "2027-01-19",
      end: "2027-01-21",
      title: "Matrícula: primera etapa",
      detail: null,
      sourceId: "cl-demre-calendario",
    },
    {
      id: "matricula-segunda",
      start: "2027-01-22",
      end: "2027-01-28",
      title: "Matrícula: segunda etapa",
      detail: null,
      sourceId: "cl-demre-calendario",
    },
    {
      id: "asignacion",
      start: "2027-03-09",
      end: "2027-03-09",
      title: "Resultado final de gratuidad, becas y créditos",
      detail: "Se puede apelar hasta el 23 de marzo.",
      sourceId: "cl-chileatiende-gratuidad",
    },
  ],
};
