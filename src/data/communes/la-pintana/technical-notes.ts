import type { TechnicalNote } from "@/types";

/**
 * Lo que publican los colegios técnicos, sus fundaciones y otros servicios
 * sobre sus vínculos con empresas y educación superior. Se escribe a mano y
 * dice solo lo que afirma la página citada, sin nombres de personas; si otro
 * dato oficial lo matiza, se agrega. Varias páginas no traen fecha: `when`
 * queda en null y el sitio lo avisa.
 */
export const technicalNotes: TechnicalNote[] = [
  {
    schoolId: "lp-col-9583",
    text: "Fue anunciado como uno de los siete nuevos liceos duales de la Región Metropolitana, para unir desde 2026 las clases con el aprendizaje en lugares de trabajo. La matrícula de abril de 2026 aún no registraba cursos duales.",
    when: "diciembre de 2025",
    sourceId: "cl-slep-del-pino-dual",
  },
  {
    schoolId: "lp-col-9634",
    text: "Un docente está a cargo de unir al colegio con las empresas: busca nuevos centros de práctica, los visita y supervisa a los estudiantes.",
    when: null,
    sourceId: "cl-maristas-practicas",
  },
  {
    schoolId: "lp-col-11805",
    text: "Su reglamento dice que el colegio busca la empresa para la práctica, que dura entre 360 y 540 horas, y firma un convenio con ella.",
    when: "2019",
    sourceId: "cl-ingles-reglamento",
  },
  {
    schoolId: "lp-col-24946",
    text: "El plan de salud de la municipalidad registra un convenio con el colegio para la formación de técnicos en enfermería.",
    when: "2025",
    sourceId: "lp-plan-salud",
  },
  {
    schoolId: "lp-col-24956",
    text: "Sus estudiantes mejoraron las luminarias del Colegio Anne Sullivan aplicando lo que aprenden en su especialidad.",
    when: "mayo de 2025",
    sourceId: "cl-nocedal-memoria",
  },
  {
    schoolId: "lp-col-25027",
    text: "El plan de salud de la municipalidad registra un convenio con el colegio para la formación de técnicos en enfermería.",
    when: "2025",
    sourceId: "lp-plan-salud",
  },
  {
    schoolId: "lp-col-25250",
    text: "Abrió una «Hacker House» con la fundación 9House, donde estudiantes de 3° medio aprenden a programar con profesores de Desafío Latam y el auspicio de Scotiabank.",
    when: "2025",
    sourceId: "cl-nocedal-memoria",
  },
  {
    schoolId: "lp-col-25779",
    text: "Tiene un programa de alternancia con INACAP Puente Alto, para que los estudiantes completen su formación en ambientes reales y se acerquen antes al mundo laboral.",
    when: null,
    sourceId: "cl-beleneduca-caro",
  },
  {
    schoolId: "lp-col-25779",
    text: "La fundación organiza tutorías de ejecutivos de empresas con estudiantes de 4° medio y, una vez al año, charlas de gerentes en cada colegio.",
    when: null,
    sourceId: "cl-beleneduca-voluntariado",
  },
  {
    schoolId: "lp-col-25824",
    text: "Nombra entre las empresas que colaboran con sus especialidades a Termofrío, Heavenward Ascensores, VTR, Aurus, El Volcán y La Polar, además de la Municipalidad de La Pintana.",
    when: null,
    sourceId: "cl-coreduc-ssb",
  },
];
