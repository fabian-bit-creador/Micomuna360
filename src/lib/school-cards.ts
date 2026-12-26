import { getCommune } from "@/config/communes";
import { findArea } from "@/lib/maps";
import {
  getCommuneTerritory,
  getDataSource,
  getGraduateOutcomes,
  getPerformanceCategories,
  getSchoolProfiles,
  getSchoolResults,
  getSchools,
  getTechnicalLinks,
} from "@/lib/repositories";
import type { SchoolCard, SchoolYears } from "@/lib/schools";

/**
 * Reúne lo que muestran la ficha de cada colegio y el comparador, en orden
 * alfabético. Devuelve null si a la comuna le falta alguno de los datos: la
 * sección se publica completa o no se publica.
 */
export async function getSchoolCards(communeId: string) {
  const [
    schools,
    { results, reference },
    outcomes,
    performance,
    profiles,
    { links, notes },
    territory,
  ] = await Promise.all([
    getSchools(communeId),
    getSchoolResults(communeId),
    getGraduateOutcomes(communeId),
    getPerformanceCategories(communeId),
    getSchoolProfiles(communeId),
    getTechnicalLinks(communeId),
    getCommuneTerritory(communeId),
  ]);
  if (
    !getCommune(communeId)?.features.schools ||
    !reference ||
    !outcomes ||
    !performance ||
    !profiles ||
    !links
  ) {
    return null;
  }

  const cards = await Promise.all(
    schools.map(async (school): Promise<SchoolCard | null> => {
      const own = <T extends { schoolId: string }>(rows: T[]) =>
        rows.filter((r) => r.schoolId === school.id);
      const [result] = own(results);
      const [profile] = own(profiles.schools);
      if (!result || !profile) return null;
      const [technical] = own(links.schools);
      return {
        school,
        results: result,
        sector: territory
          ? (findArea(school, territory.sectors)?.name ?? null)
          : null,
        outcomes: own(outcomes.schools),
        paes: own(outcomes.schoolPaes)[0] ?? null,
        categories: own(performance.schools),
        profile,
        technical: technical
          ? {
              links: technical,
              notes: await Promise.all(
                own(notes).map(async ({ text, when, sourceId }) => {
                  const source = await getDataSource(communeId, sourceId);
                  return {
                    text,
                    when,
                    source: source?.institution ?? "",
                    url: source?.url ?? "",
                  };
                })
              ),
            }
          : null,
      };
    })
  );
  const years: SchoolYears = {
    simce: reference.simceYear,
    cohort: outcomes.cohort,
    pooledCohorts: outcomes.pooledCohorts,
    titledCohorts: outcomes.titledCohorts,
    paesYear: outcomes.paesYear,
    category: performance.year,
    previousCategory: performance.previousYear,
    places: profiles.year,
    waitingList: profiles.listYear,
    practices: links.titledYears,
    dual: links.dualYear,
    agreements: links.agreementsYear,
  };
  return {
    cards: cards
      .filter((c) => c !== null)
      .sort((a, b) => a.school.name.localeCompare(b.school.name, "es")),
    years,
    results,
    reference,
    outcomes,
    performance,
    profiles,
    technicalLinks: links,
    technicalNotes: notes,
  };
}
