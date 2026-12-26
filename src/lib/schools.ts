import type {
  School,
  SchoolLevel,
  SchoolResults,
  SimceComparison,
  SimceGrade,
} from "@/types";

const levelLabels: Record<SchoolLevel, string> = {
  parvularia: "parvularia",
  basica: "básica",
  media: "media",
  media_tp: "media técnico-profesional",
  especial: "especial",
  adultos: "adultos",
};

const dependencyLabels: Record<School["dependency"], string> = {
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
