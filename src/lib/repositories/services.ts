import {
  getCommuneData,
  type AddressSector,
  type OfficeHours,
  type SectionPhotos,
  type SectionSources,
} from "@/data/communes";
import { currentBenefits } from "@/lib/benefits";
import { communePhones } from "@/lib/phones";
import { todayInChile } from "@/lib/sources";
import type {
  AdmissionProcess,
  BenefitOrientation,
  CitizenService,
  DataSource,
  EnrollmentGuide,
  GraduateOutcomes,
  PerformanceCategories,
  PhoneCategory,
  Photo,
  Procedure,
  ProcedureCategory,
  SportsProgram,
  KeyPlace,
  School,
  SchoolProfiles,
  SchoolReference,
  SchoolResults,
  StreetMarket,
  TechnicalLinks,
  TechnicalNote,
  UsefulPhone,
} from "@/types";

/** Servicios ciudadanos con enlace oficial (pilotos). */
export async function getCitizenServices(
  communeId: string
): Promise<CitizenService[]> {
  return [...getCommuneData(communeId).services];
}

/** Orientaciones de beneficios vigentes hoy, con su próxima fecha. */
export async function getBenefitOrientations(
  communeId: string,
  now: Date = new Date()
): Promise<BenefitOrientation[]> {
  return currentBenefits(getCommuneData(communeId).benefits, now);
}

/** Escuelas y talleres deportivos de la comuna. */
export async function getSportsPrograms(
  communeId: string
): Promise<SportsProgram[]> {
  return [...getCommuneData(communeId).sportsPrograms];
}

/**
 * Última vez que se revisó algo de la comuna: la fecha más nueva entre la de
 * su configuración y las de sus fuentes, así no hay que acordarse de subirla.
 */
export async function getLastReviewed(
  communeId: string,
  configured: string
): Promise<string> {
  return getCommuneData(communeId).sources.reduce(
    (last, s) => (s.verifiedAt > last ? s.verifiedAt : last),
    configured
  );
}

/** Sector de las direcciones de talleres que no están en el directorio. */
export async function getAddressSectors(
  communeId: string
): Promise<AddressSector[]> {
  return [...getCommuneData(communeId).addressSectors];
}

/** Ferias libres y persas autorizadas, con su tramo de calle. */
export async function getStreetMarkets(
  communeId: string
): Promise<StreetMarket[]> {
  return [...getCommuneData(communeId).streetMarkets];
}

/** Colegios en funcionamiento de la comuna. */
export async function getSchools(communeId: string): Promise<School[]> {
  return [...getCommuneData(communeId).schools];
}

/** Estudiantes y resultados oficiales de cada colegio, con su referencia. */
export async function getSchoolResults(
  communeId: string
): Promise<{ results: SchoolResults[]; reference: SchoolReference | null }> {
  const data = getCommuneData(communeId);
  return { results: [...data.schoolResults], reference: data.schoolReference };
}

/** Qué pasa después de 4° medio en la comuna y en cada colegio. */
export async function getGraduateOutcomes(
  communeId: string
): Promise<GraduateOutcomes | null> {
  return getCommuneData(communeId).graduateOutcomes;
}

/** Admisión a la educación superior: solo las fechas que aún no pasan. */
export async function getAdmission(
  communeId: string,
  now: Date = new Date()
): Promise<AdmissionProcess | null> {
  const { admission } = getCommuneData(communeId);
  const today = todayInChile(now);
  const dates = admission?.dates.filter((d) => d.end >= today) ?? [];
  return admission && dates.length > 0 ? { ...admission, dates } : null;
}

/** Cómo evalúa la Agencia de Calidad a cada colegio. */
export async function getPerformanceCategories(
  communeId: string
): Promise<PerformanceCategories | null> {
  return getCommuneData(communeId).performance;
}

/** Cursos, cupos, talleres y apoyos de cada colegio. */
export async function getSchoolProfiles(
  communeId: string
): Promise<SchoolProfiles | null> {
  return getCommuneData(communeId).schoolProfiles;
}

/** Cómo pedir un cupo en un colegio hoy. */
export async function getEnrollmentGuide(
  communeId: string
): Promise<EnrollmentGuide | null> {
  return getCommuneData(communeId).enrollmentGuide;
}

/** Prácticas, cursos duales y convenios de los colegios técnicos. */
export async function getTechnicalLinks(
  communeId: string
): Promise<{ links: TechnicalLinks | null; notes: TechnicalNote[] }> {
  const data = getCommuneData(communeId);
  return { links: data.technicalLinks, notes: [...data.technicalNotes] };
}

/** Accesos directos del mapa a los lugares más buscados. */
export async function getKeyPlaces(communeId: string): Promise<KeyPlace[]> {
  return [...getCommuneData(communeId).keyPlaces];
}

/** Fotos con crédito de la comuna. */
export async function getPhotos(communeId: string): Promise<Photo[]> {
  return [...getCommuneData(communeId).photos];
}

/** Sitios oficiales destacados de la comuna (registro único de fuentes). */
export async function getOfficialSites(
  communeId: string
): Promise<DataSource[]> {
  return getCommuneData(communeId).sources.filter((s) => s.featured);
}

/** Foto que encabeza una sección (ver SectionPhotos), o null. */
export async function getSectionPhoto(
  communeId: string,
  section: keyof SectionPhotos
): Promise<Photo | null> {
  const data = getCommuneData(communeId);
  const id = data.sectionPhotos[section];
  return id ? (data.photos.find((p) => p.id === id) ?? null) : null;
}

/** Fuente que una sección enlaza por su función (ver SectionSources). */
export async function getSectionSource(
  communeId: string,
  section: keyof SectionSources
): Promise<DataSource | null> {
  const id = getCommuneData(communeId).sectionSources[section];
  return id ? getDataSource(communeId, id) : null;
}

/** Fuente de procedencia por id, dentro de una comuna. */
export async function getDataSource(
  communeId: string,
  sourceId: string
): Promise<DataSource | null> {
  return (
    getCommuneData(communeId).sources.find((s) => s.id === sourceId) ?? null
  );
}

/** Repositorio de trámites y teléfonos útiles por comuna. */

export async function getProcedures(
  communeId: string,
  category?: ProcedureCategory
): Promise<Procedure[]> {
  const all = getCommuneData(communeId).procedures;
  return category ? all.filter((p) => p.category === category) : [...all];
}

export async function getProcedureBySlug(
  communeId: string,
  slug: string
): Promise<Procedure | null> {
  return (
    getCommuneData(communeId).procedures.find((p) => p.slug === slug) ?? null
  );
}

/** Números útiles y centros de salud del directorio, sin repetir. */
export async function getUsefulPhones(
  communeId: string,
  category?: PhoneCategory
): Promise<UsefulPhone[]> {
  const all = communePhones(getCommuneData(communeId));
  return category ? all.filter((p) => p.category === category) : all;
}

/** Horario general de la municipalidad, si una fuente lo publica. */
export async function getOfficeHours(
  communeId: string
): Promise<OfficeHours | null> {
  return getCommuneData(communeId).officeHours;
}
