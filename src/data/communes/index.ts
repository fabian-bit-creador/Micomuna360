import { getCommune } from "@/config/communes";
import { validateCommuneData } from "@/lib/data-integrity";

import { laPintanaData } from "./la-pintana";
import { losAromosData } from "./los-aromos";
import type { CommuneData } from "./types";

export type {
  AddressSector,
  CommuneBoundary,
  CommuneData,
  CommuneTerritory,
  SectionPhotos,
  SectionSources,
  TerritoryArea,
} from "./types";

const datasets: Record<string, CommuneData> = {
  "los-aromos": losAromosData,
  "la-pintana": laPintanaData,
};

/*
 * Los datasets se validan al cargarse: un dato real sin fuente, una fuente
 * inexistente o una fecha mal formada rompen el build en vez de publicarse.
 */
for (const [id, data] of Object.entries(datasets)) {
  const commune = getCommune(id);
  validateCommuneData(id, data, commune?.isDemo ?? true, commune?.bounds);
}

const empty: CommuneData = {
  categories: [],
  locations: [],
  profiles: [],
  requests: [],
  news: [],
  events: [],
  indicators: [],
  procedures: [],
  phones: [],
  places: [],
  organizations: [],
  services: [],
  sources: [],
  budget: [],
  financialReports: [],
  budgetDocumentIndex: [],
  reportedLiabilities: [],
  accountingBalance: [],
  benefits: [],
  boundary: null,
  territory: null,
  contextIndicators: [],
  enrollment: [],
  sportsPrograms: [],
  streetMarkets: [],
  schools: [],
  schoolResults: [],
  schoolReference: null,
  graduateOutcomes: null,
  admission: null,
  performance: null,
  schoolProfiles: null,
  enrollmentGuide: null,
  technicalLinks: null,
  technicalNotes: [],
  nurseries: [],
  busNetwork: null,
  greenAreas: [],
  shops: [],
  commerce: null,
  history: null,
  streetMap: null,
  communeBalance: null,
  keyPlaces: [],
  addressSectors: [],
  photos: [],
  sectionSources: {},
  sectionPhotos: {},
};

/** Dataset de una comuna; comuna desconocida devuelve dataset vacío. */
export function getCommuneData(communeId: string): CommuneData {
  return datasets[communeId] ?? empty;
}
