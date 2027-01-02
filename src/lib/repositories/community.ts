import {
  getCommuneData,
  type CommuneBoundary,
  type CommuneTerritory,
  type TerritoryArea,
} from "@/data/communes";
import type {
  BusNetwork,
  CommerceProfile,
  CommuneHistory,
  GreenArea,
  Nursery,
  Organization,
  OrganizationType,
  Place,
  PlaceCategory,
  Shop,
  StreetMap,
} from "@/types";

/** Repositorio de comunidad por comuna: directorio y organizaciones. */

export async function getPlaces(
  communeId: string,
  category?: PlaceCategory
): Promise<Place[]> {
  const all = getCommuneData(communeId).places;
  return category ? all.filter((p) => p.category === category) : [...all];
}

/** Límite comunal oficial para el mapa (null si no está verificado). */
export async function getCommuneBoundary(
  communeId: string
): Promise<CommuneBoundary | null> {
  return getCommuneData(communeId).boundary;
}

/** Sectores y unidades vecinales oficiales (null si no están verificados). */
export async function getCommuneTerritory(
  communeId: string
): Promise<CommuneTerritory | null> {
  return getCommuneData(communeId).territory;
}

/** Un sector con el centro de salud que le corresponde. */
export interface SectorHealth {
  sector: TerritoryArea;
  place: Place;
}

/**
 * Centro de salud de cada sector, en las comunas donde la red municipal
 * atiende así. Vacío si la comuna no lo publica.
 */
export async function getSectorHealth(
  communeId: string
): Promise<SectorHealth[]> {
  const { territory, places } = getCommuneData(communeId);
  const byId = new Map(places.map((p) => [p.id, p]));
  return (territory?.sectors ?? []).flatMap((sector) => {
    const place = sector.healthPlaceId && byId.get(sector.healthPlaceId);
    return place ? [{ sector, place }] : [];
  });
}

/** Jardines infantiles y salas cuna públicos. */
export async function getNurseries(communeId: string): Promise<Nursery[]> {
  return [...getCommuneData(communeId).nurseries];
}

/** Paraderos y recorridos de micros (null si no hay datos). */
export async function getBusNetwork(
  communeId: string
): Promise<BusNetwork | null> {
  return getCommuneData(communeId).busNetwork;
}

/** Plazas, parques y otras áreas verdes, de mayor a menor. */
export async function getGreenAreas(communeId: string): Promise<GreenArea[]> {
  return [...getCommuneData(communeId).greenAreas];
}

/** Locales del registro municipal y patentes por rubro y sector. */
export async function getCommerce(
  communeId: string
): Promise<{ shops: Shop[]; profile: CommerceProfile | null }> {
  const data = getCommuneData(communeId);
  return { shops: [...data.shops], profile: data.commerce };
}

/** Hitos, etapas y censos, con el dibujo de sus calles. */
export async function getHistory(
  communeId: string
): Promise<{ history: CommuneHistory; map: StreetMap } | null> {
  const { history, streetMap } = getCommuneData(communeId);
  return history && streetMap ? { history, map: streetMap } : null;
}

export async function getOrganizations(
  communeId: string,
  type?: OrganizationType
): Promise<Organization[]> {
  const all = getCommuneData(communeId).organizations;
  return type ? all.filter((o) => o.type === type) : [...all];
}
