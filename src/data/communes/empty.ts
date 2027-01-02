import type { CommuneData } from "./types";

/**
 * Dataset vacío y tipado, punto de partida de toda comuna:
 *
 *   export const data: CommuneData = { ...emptyCommuneData(), places, sources };
 *
 * Lo que no se declara queda vacío, y una sección vacía no se muestra. Cada
 * llamada crea sus propios arreglos: dos comunas nunca comparten uno. Al
 * agregar un campo a `CommuneData` basta con sumarlo aquí.
 */
export function emptyCommuneData(): CommuneData {
  return {
    categories: [],
    locations: [],
    profiles: [],
    requests: [],
    news: [],
    events: [],
    indicators: [],
    procedures: [],
    phones: [],
    officeHours: null,
    places: [],
    organizations: [],
    services: [],
    sources: [],
    budget: [],
    budgetReading: null,
    approvedBudgets: [],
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
    addressSectors: [],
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
    bipNetwork: null,
    greenAreas: [],
    shops: [],
    commerce: null,
    history: null,
    streetMap: null,
    communeBalance: null,
    keyPlaces: [],
    photos: [],
    sectionSources: {},
    sectionPhotos: {},
  };
}
