import type { GraduateOutcomes } from "@/types";

/**
 * Qué pasa después de 4° medio con los egresados de cada colegio, de la
 * comuna y de la región.
 * Archivo generado por docs/fuentes/generadores/egresados.py: no se edita a
 * mano.
 */
export const graduateOutcomes: GraduateOutcomes = {
  cohort: 2025,
  pooledCohorts: [2023, 2025],
  titledCohorts: [2023, 2024],
  commune: {graduates: 851, entered: 491, university: 278},
  region: {graduates: 84410, entered: 46683, university: 31993},
  trend: [{cohort: 2022, commune: 52.0, region: 54.1}, {cohort: 2023, commune: 53.8, region: 53.6}, {cohort: 2024, commune: 58.5, region: 54.8}, {cohort: 2025, commune: 57.7, region: 55.3}],
  byProgram: {media: {commune: 56, region: 58}, media_tp: {commune: 60, region: 50}},
  adults: {commune: 21, region: 23},
  paesYear: 2026,
  paes: {commune: {students: 652, average: 586}, region: {students: 67031, average: 632}, country: {students: 173932, average: 615}},
  tookPaes: {commune: 76, region: 79},
  eligible: {commune: 60, region: 70},
  stayed: {commune: 89, region: 92},
  tuitionFree: {commune: 83, region: 60},
  titled: {commune: 81, region: 73},
  areas: [{name: "Tecnología", commune: 34, region: 30}, {name: "Administración y Comercio", commune: 20, region: 20}, {name: "Salud", commune: 16, region: 16}],
  sourceIds: {graduates: "cl-mineduc-egresados", enrollment: "cl-mineduc-matricula-superior", paes: "cl-mineduc-paes", titled: "cl-mineduc-titulados-tp", aid: "cl-mineduc-becas", method: "cl-sies-acceso"},
  schools: [
    {schoolId: "sr-col-9599", program: "media", graduates: 51, enteredPct: 59, universityPct: 41, similarPct: 52, vsSimilar: "similar", titled: null},
    {schoolId: "sr-col-9646", program: "media", graduates: 157, enteredPct: 61, universityPct: 50, similarPct: 54, vsSimilar: "similar", titled: null},
    {schoolId: "sr-col-9647", program: "media", graduates: 346, enteredPct: 58, universityPct: 41, similarPct: 54, vsSimilar: "similar", titled: null},
    {schoolId: "sr-col-9659", program: "media", graduates: 369, enteredPct: 49, universityPct: 29, similarPct: 55, vsSimilar: "menor", titled: null},
    {schoolId: "sr-col-9660", program: "media", graduates: 120, enteredPct: 65, universityPct: 53, similarPct: 54, vsSimilar: "mayor", titled: null},
    {schoolId: "sr-col-9673", program: "media", graduates: 165, enteredPct: 61, universityPct: 44, similarPct: 54, vsSimilar: "similar", titled: null},
    {schoolId: "sr-col-9584", program: "media_tp", graduates: 286, enteredPct: 61, universityPct: 23, similarPct: 50, vsSimilar: "mayor", titled: {graduates: 160, pct: 88, similarPct: 74, vsSimilar: "mayor"}},
    {schoolId: "sr-col-9599", program: "media_tp", graduates: 81, enteredPct: 44, universityPct: 27, similarPct: 46, vsSimilar: "similar", titled: {graduates: 53, pct: 79, similarPct: 71, vsSimilar: "similar"}},
    {schoolId: "sr-col-9601", program: "media_tp", graduates: 131, enteredPct: 55, universityPct: 20, similarPct: 46, vsSimilar: "mayor", titled: {graduates: 83, pct: 63, similarPct: 71, vsSimilar: "similar"}},
    {schoolId: "sr-col-9608", program: "media_tp", graduates: 73, enteredPct: 55, universityPct: 16, similarPct: 46, vsSimilar: "similar", titled: {graduates: 54, pct: 72, similarPct: 71, vsSimilar: "similar"}},
    {schoolId: "sr-col-9646", program: "media_tp", graduates: 192, enteredPct: 55, universityPct: 24, similarPct: 50, vsSimilar: "similar", titled: {graduates: 141, pct: 89, similarPct: 74, vsSimilar: "mayor"}},
    {schoolId: "sr-col-9660", program: "media_tp", graduates: 202, enteredPct: 59, universityPct: 29, similarPct: 50, vsSimilar: "mayor", titled: {graduates: 139, pct: 80, similarPct: 74, vsSimilar: "similar"}},
    {schoolId: "sr-col-9673", program: "media_tp", graduates: 100, enteredPct: 61, universityPct: 26, similarPct: 50, vsSimilar: "mayor", titled: {graduates: 63, pct: 60, similarPct: 74, vsSimilar: "menor"}},
  ],
  schoolPaes: [
    {schoolId: "sr-col-9584", tookPct: 67, similarTookPct: 65, vsSimilarTook: "similar", average: 562, similarAverage: 556, vsSimilarAverage: "similar"},
    {schoolId: "sr-col-9599", tookPct: 68, similarTookPct: 61, vsSimilarTook: "similar", average: 510, similarAverage: 537, vsSimilarAverage: "similar"},
    {schoolId: "sr-col-9601", tookPct: 81, similarTookPct: 58, vsSimilarTook: "mayor", average: 489, similarAverage: 531, vsSimilarAverage: "menor"},
    {schoolId: "sr-col-9646", tookPct: 83, similarTookPct: 71, vsSimilarTook: "mayor", average: 666, similarAverage: 574, vsSimilarAverage: "mayor"},
    {schoolId: "sr-col-9647", tookPct: 84, similarTookPct: 76, vsSimilarTook: "mayor", average: 609, similarAverage: 583, vsSimilarAverage: "mayor"},
    {schoolId: "sr-col-9659", tookPct: 72, similarTookPct: 86, vsSimilarTook: "menor", average: 554, similarAverage: 623, vsSimilarAverage: "menor"},
    {schoolId: "sr-col-9660", tookPct: 87, similarTookPct: 69, vsSimilarTook: "mayor", average: 586, similarAverage: 567, vsSimilarAverage: "similar"},
    {schoolId: "sr-col-9673", tookPct: 76, similarTookPct: 72, vsSimilarTook: "similar", average: 600, similarAverage: 575, vsSimilarAverage: "mayor"},
  ],
};
