import { getCommune, listRegisteredCommunes } from "@/config/communes";
import { validateCommuneData, validateSeparation } from "@/lib/data-integrity";

import { elBosqueData } from "./el-bosque";
import { emptyCommuneData } from "./empty";
import { laPintanaData } from "./la-pintana";
import { losAromosData } from "./los-aromos";
import { puenteAltoData } from "./puente-alto";
import { sanRamonData } from "./san-ramon";
import type { CommuneData } from "./types";

export type {
  AddressSector,
  CommuneBoundary,
  CommuneData,
  CommuneTerritory,
  OfficeHours,
  SectionPhotos,
  SectionSources,
  TerritoryArea,
} from "./types";

const datasets: Record<string, CommuneData> = {
  "los-aromos": losAromosData,
  "la-pintana": laPintanaData,
  "puente-alto": puenteAltoData,
  "san-ramon": sanRamonData,
  "el-bosque": elBosqueData,
};

/*
 * Los datasets se validan al cargarse, también los de las comunas en
 * borrador: un dato real sin fuente, una fuente inexistente o una fecha mal
 * formada rompen el build en vez de publicarse.
 */
for (const commune of listRegisteredCommunes()) {
  const data = datasets[commune.id];
  if (!data) throw new Error(`La comuna "${commune.id}" no tiene dataset`);
  validateCommuneData(commune.id, data, commune.isDemo, commune.bounds);
}
validateSeparation(
  Object.fromEntries(
    listRegisteredCommunes()
      .filter((c) => !c.isDemo)
      .map((c) => [c.id, datasets[c.id]])
  )
);

/**
 * Dataset de una comuna. Si no existe, o es un borrador que aquí no se ve,
 * devuelve uno vacío: sus datos no salen por ninguna página ni descarga.
 */
export function getCommuneData(communeId: string): CommuneData {
  return getCommune(communeId)
    ? datasets[communeId]
    : emptyCommuneData();
}
