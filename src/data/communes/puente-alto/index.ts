import { admission } from "@/data/national/admission";
import { enrollmentGuide } from "@/data/national/enrollment-guide";

import { emptyCommuneData } from "../empty";
import type { CommuneData } from "../types";
import { balance } from "./balance";
import { benefits } from "./benefits";
import { bipNetwork } from "./bip-points";
import { boundary } from "./boundary";
import { busNetwork } from "./bus-network";
import { shops } from "./commerce";
import { graduateOutcomes } from "./graduate-outcomes";
import { greenAreas } from "./green-areas";
import { healthPlaces } from "./health-places";
import { contextIndicators, enrollment } from "./indicators";
import { keyPlaces, municipalPlaces } from "./municipal-places";
import { nurseries } from "./nurseries";
import { officeHours, phones } from "./phones";
import { photos } from "./photos";
import { schoolCategories } from "./school-categories";
import { schoolProfiles } from "./school-profiles";
import { schoolReference, schoolResults } from "./school-results";
import { schools } from "./schools";
import { services } from "./services";
import { sources } from "./sources";
import { sportsPlaces } from "./sports-places";
import { stations } from "./stations";
import { technicalLinks } from "./technical-links";
import { territory } from "./territory";

/**
 * Dataset de Puente Alto. Lo que no está aquí queda vacío y su sección no se
 * muestra; qué falta y por qué, en docs/comunas/puente-alto.md.
 */
export const puenteAltoData: CommuneData = {
  ...emptyCommuneData(),
  sources,
  services,
  benefits,
  phones,
  officeHours,
  places: [
    ...healthPlaces,
    ...municipalPlaces,
    ...sportsPlaces,
    ...stations,
  ],
  keyPlaces,
  photos,
  sectionPhotos: { home: "pa-foto-plaza" },
  boundary,
  territory,
  busNetwork,
  bipNetwork,
  greenAreas,
  shops,
  nurseries,
  schools,
  schoolResults,
  schoolReference,
  graduateOutcomes,
  performance: schoolCategories,
  schoolProfiles,
  technicalLinks,
  admission,
  enrollmentGuide,
  contextIndicators,
  enrollment,
  communeBalance: balance,
};
