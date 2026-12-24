import type { School, SchoolLevel } from "@/types";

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
