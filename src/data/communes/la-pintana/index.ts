import { admission } from "@/data/national/admission";
import { enrollmentGuide } from "@/data/national/enrollment-guide";

import { emptyCommuneData } from "../empty";
import type { CommuneData } from "../types";
import { approvedBudgets } from "./approved-budgets";
import { balance } from "./balance";
import { events } from "./events";
import { officeHours, phones } from "./phones";
import { photos } from "./photos";
import { keyPlaces, places } from "./places";
import { benefits } from "./benefits";
import { boundary } from "./boundary";
import { bipNetwork } from "./bip-points";
import { busNetwork } from "./bus-network";
import { commerce, shops } from "./commerce";
import { financialReports } from "./financial-reports";
import { graduateOutcomes } from "./graduate-outcomes";
import { greenAreas } from "./green-areas";
import { history } from "./history";
import { contextIndicators, enrollment } from "./indicators";
import { nurseries } from "./nurseries";
import { accountingBalance } from "./transparency/accounting-balance";
import { budgetExecution } from "./transparency/budget-execution";
import { budgetDocumentIndex } from "./transparency/budget-index";
import { budgetReading } from "./transparency/budget-reading";
import { reportedLiabilities } from "./transparency/liabilities";
import { schoolCategories } from "./school-categories";
import { schoolProfiles } from "./school-profiles";
import { schoolReference, schoolResults } from "./school-results";
import { schools } from "./schools";
import { services } from "./services";
import { sources } from "./sources";
import { sportsPrograms } from "./sports";
import { addressSectors } from "./sports-sectors";
import { streetMap } from "./street-map";
import { streetMarkets } from "./street-markets";
import { technicalLinks } from "./technical-links";
import { technicalNotes } from "./technical-notes";
import { territory } from "./territory";

/**
 * Dataset de La Pintana.
 *
 * REGLA: aquí solo entran datos públicos verificados, con fuente y fecha
 * (ver docs/fuentes-la-pintana.md). Mientras una sección no tenga datos
 * verificados, su arreglo permanece vacío y la funcionalidad se mantiene
 * desactivada en la configuración de la comuna.
 */
export const laPintanaData: CommuneData = {
  ...emptyCommuneData(),
  events,
  phones,
  officeHours,
  places,
  services,
  sources,
  /* Ejecución al 30 de junio de 2026, conciliada contra los informes. */
  budget: budgetExecution,
  budgetReading,
  approvedBudgets,
  financialReports,
  budgetDocumentIndex,
  reportedLiabilities,
  accountingBalance,
  benefits,
  boundary,
  territory,
  contextIndicators,
  enrollment,
  sportsPrograms,
  streetMarkets,
  schools,
  schoolResults,
  schoolReference,
  graduateOutcomes,
  admission,
  performance: schoolCategories,
  schoolProfiles,
  enrollmentGuide,
  technicalLinks,
  technicalNotes,
  nurseries,
  busNetwork,
  bipNetwork,
  greenAreas,
  shops,
  commerce,
  history,
  streetMap,
  communeBalance: balance,
  keyPlaces,
  addressSectors,
  photos,
  sectionSources: {
    transparencyAuthority: "cl-consejo-transparencia",
    transparencyRequest: "lp-transparencia-directa",
    sportsEnrollment: "lp-deportes-inscripcion",
  },
  sectionPhotos: {
    home: "lp-foto-plaza",
    sports: "lp-foto-estadio-cancha-2",
  },
};
