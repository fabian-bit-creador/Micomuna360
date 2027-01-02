import { admission } from "@/data/national/admission";
import { enrollmentGuide } from "@/data/national/enrollment-guide";

import { emptyCommuneData } from "../empty";
import type { CommuneData } from "../types";
import { balance } from "./balance";
import { boundary } from "./boundary";
import { busNetwork } from "./bus-network";
import { graduateOutcomes } from "./graduate-outcomes";
import { healthPlaces } from "./health-places";
import { contextIndicators, enrollment } from "./indicators";
import { nurseries } from "./nurseries";
import { phones } from "./phones";
import { schoolCategories } from "./school-categories";
import { schoolProfiles } from "./school-profiles";
import { schoolReference, schoolResults } from "./school-results";
import { schools } from "./schools";
import { sources } from "./sources";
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
  phones,
  places: [...healthPlaces, ...stations],
  boundary,
  territory,
  busNetwork,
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
