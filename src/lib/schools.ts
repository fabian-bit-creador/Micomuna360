import { formatNumber, listInSpanish } from "@/lib/format";
import type {
  GraduateOutcome,
  GraduateOutcomes,
  PerformanceCategory,
  School,
  SchoolCourse,
  SchoolLevel,
  SchoolPaes,
  SchoolPerformance,
  SchoolProfile,
  SchoolResults,
  SchoolShift,
  SchoolStage,
  SimceComparison,
  SimceGrade,
  TechnicalSchool,
} from "@/types";

/** Lo que un colegio o su fundación publica, listo para mostrar. */
export interface SchoolNote {
  text: string;
  /** Quién lo dice y dónde. */
  source: string;
  url: string;
  when: string | null;
}

/** Todo lo que el sitio sabe de un colegio: su ficha y el comparador. */
export interface SchoolCard {
  school: School;
  results: SchoolResults;
  sector: string | null;
  /** Qué pasó con sus egresados, por tipo de enseñanza. */
  outcomes: GraduateOutcome[];
  paes: SchoolPaes | null;
  /** Una por enseñanza; vacía en escuelas especiales y de adultos. */
  categories: SchoolPerformance[];
  profile: SchoolProfile;
  /** Solo en colegios con especialidad. */
  technical: { links: TechnicalSchool; notes: SchoolNote[] } | null;
}

/** Años a los que se refieren los datos de las fichas. */
export type SchoolYears = Pick<
  GraduateOutcomes,
  "cohort" | "pooledCohorts" | "titledCohorts" | "paesYear"
> & {
  simce: number;
  category: number;
  previousCategory: number;
  /** Año escolar de los cupos y de la matrícula. */
  places: number;
  /** Año de la lista de espera. */
  waitingList: number;
  practices: [number, number];
  dual: number;
  agreements: number;
};

const levelLabels: Record<SchoolLevel, string> = {
  parvularia: "parvularia",
  basica: "básica",
  media: "media",
  media_tp: "media técnico-profesional",
  especial: "especial",
  adultos: "adultos",
};

export const dependencyLabels: Record<School["dependency"], string> = {
  slep: "Público",
  municipal: "Público municipal",
  particular_subvencionado: "Particular subvencionado",
  particular_pagado: "Particular pagado",
  administracion_delegada: "Administración delegada",
};

/** «Enseñanza parvularia, básica y media». */
export function schoolLevels(school: School): string {
  const names = school.levels.map((l) => levelLabels[l]);
  const last = names.pop();
  return `Enseñanza ${names.length ? `${names.join(", ")} y ${last}` : last}`;
}

/** «Público · gratuito», o solo la dependencia si no se informa el cobro. */
export function schoolCost(school: School): string {
  const kind = dependencyLabels[school.dependency];
  if (!school.monthlyFee) return kind;
  return school.monthlyFee === "gratuito"
    ? `${kind} · gratuito`
    : `${kind} · mensualidad de ${school.monthlyFee}`;
}

/** Cursos que rinden Simce, en orden. */
export const schoolGrades: SimceGrade[] = ["4b", "8b", "2m"];

export const gradeLabels: Record<SimceGrade, string> = {
  "4b": "4° básico",
  "8b": "8° básico",
  "2m": "2° medio",
};

export const comparisonLabels: Record<SimceComparison, string> = {
  mayor: "Más alto",
  similar: "Similar",
  menor: "Más bajo",
};

/** Los dos tipos de enseñanza media de jóvenes. */
export const programLabels: Record<"media" | "media_tp", string> = {
  media: "científico-humanista",
  media_tp: "técnico-profesional",
};

/** Grupo socioeconómico de las familias, según la Agencia de Calidad. */
export const groupLabels: Record<number, string> = {
  1: "bajo",
  2: "medio bajo",
  3: "medio",
  4: "medio alto",
  5: "alto",
};

/**
 * Cuántas veces un colegio de la comuna queda sobre, igual o bajo los
 * colegios de alumnado similar. Es la comparación justa: mira el trabajo del
 * colegio y no la situación económica de sus familias.
 */
export function compareWithSimilar(
  results: SchoolResults[]
): Record<SimceComparison, number> {
  const count = { mayor: 0, similar: 0, menor: 0 };
  for (const r of results) {
    for (const t of r.simce) {
      for (const s of [t.reading, t.math]) {
        if (s?.vsGroup) count[s.vsGroup]++;
      }
    }
  }
  return count;
}

/**
 * Cómo quedó la comuna frente a la región en el Simce, en palabras. Recibe
 * cuántos puntos le faltan en cada prueba (negativo si la supera).
 */
export function regionGap(gaps: number[], region: string): string {
  const range = (values: number[]) => {
    const [min, max] = [Math.min(...values), Math.max(...values)];
    return min === max ? `${max}` : `entre ${min} y ${max}`;
  };
  const below = gaps.filter((g) => g > 0);
  const above = gaps.filter((g) => g < 0).map((g) => -g);
  const points = (values: number[]) =>
    `${range(values)} ${Math.max(...values) === 1 ? "punto" : "puntos"}`;
  if (below.length === gaps.length) {
    return `quedó ${points(below)} bajo el promedio de la ${region}, en todos los cursos y pruebas`;
  }
  if (above.length === gaps.length) {
    return `quedó ${points(above)} sobre el promedio de la ${region}, en todos los cursos y pruebas`;
  }
  const same = gaps.length - below.length - above.length;
  const parts = [
    below.length > 0 && `bajo en ${below.length} (${points(below)})`,
    same > 0 && `igual en ${same}`,
    above.length > 0 && `sobre en ${above.length} (${points(above)})`,
  ].filter((p) => p !== false);
  return `de ${gaps.length} mediciones, quedó ${listInSpanish(parts)} del promedio de la ${region}`;
}

/** Escala de decenas redondas que contiene todos los valores. */
export function tens(values: number[], min: number, max: number) {
  return {
    min: Math.min(min, Math.floor(Math.min(...values) / 10) * 10),
    max: Math.max(max, Math.ceil(Math.max(...values) / 10) * 10),
  };
}

/** «Prekínder», «Kínder», «3° básico» o «1° medio». */
export function courseName(grade: number): string {
  if (grade < 1) return grade < 0 ? "Prekínder" : "Kínder";
  return grade < 9 ? `${grade}° básico` : `${grade - 8}° medio`;
}

/** Cursos en que más familias buscan colegio: los de entrada a cada etapa. */
export const entryGrades = [-1, 0, 1, 7, 9];

const shiftLabels: Record<SchoolShift, string> = {
  manana: "mañana",
  tarde: "tarde",
  completa: "jornada completa",
  vespertina: "vespertina",
};

/** «Mañana y jornada completa». */
export function shiftNames(shifts: SchoolShift[]): string {
  return capitalize(listInSpanish(shifts.map((s) => shiftLabels[s])));
}

/** Quiénes estudian en el colegio, según declara. */
export const genderLabels = {
  mixto: "Mujeres y hombres",
  mujeres: "Solo mujeres",
  hombres: "Solo hombres",
} as const;

/** Nombres de las cuatro categorías de la Agencia, de más a menos. */
export const categoryLabels: Record<PerformanceCategory, string> = {
  alto: "Alto",
  medio: "Medio",
  medio_bajo: "Medio-Bajo",
  insuficiente: "Insuficiente",
};

/** Qué significa cada categoría, según la Agencia. */
export const categoryMeanings: Record<PerformanceCategory, string> = {
  alto: "Sobresale respecto de lo esperado para su contexto.",
  medio: "Logra lo esperado para su contexto.",
  medio_bajo: "Está por debajo de lo esperado para su contexto.",
  insuficiente:
    "Está muy por debajo de lo esperado para su contexto. Recibe apoyo prioritario y más visitas.",
};

export const stageLabels: Record<SchoolStage, string> = {
  basica: "Básica",
  media: "Media",
};

/** Participa en el Sistema de Admisión Escolar: ahí se piden sus cupos. */
export const takesApplications = (profile: SchoolProfile) =>
  profile.declared !== null;

/** Cursos que el colegio imparte o para los que ofreció cupos. */
export const openCourses = (profile: SchoolProfile) =>
  profile.courses.filter((c) => c.students > 0 || c.places > 0);

/** «1 curso de 34 estudiantes» o «2 cursos, 68 estudiantes». */
export function enrolledText(
  { classes, students }: SchoolCourse,
  year: number
): string {
  if (students === 0) return `Sin estudiantes en ${year}`;
  return `${classes} ${classes === 1 ? "curso" : "cursos"}, ${formatNumber(students)} ${students === 1 ? "estudiante" : "estudiantes"}`;
}

const officialSheet = "https://admision.mineduc.cl/vitrina-vue/establecimiento/";
const officialCategory =
  "https://xn--categoriadesempeo-uxb.agenciaeducacion.cl/?rbd=";

/** Ficha del colegio en los sitios oficiales, por su RBD. */
export function officialLinks({ school, categories, profile }: SchoolCard) {
  const rbd = school.id.slice(school.id.lastIndexOf("-") + 1);
  return {
    admission: takesApplications(profile) ? `${officialSheet}${rbd}` : null,
    category: categories.length > 0 ? `${officialCategory}${rbd}` : null,
  };
}

/** Primera letra en mayúscula. */
export function capitalize(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}
