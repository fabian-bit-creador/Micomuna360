import { getCommuneData } from "@/data/communes";
import { communePhones } from "@/lib/phones";
import type { PhoneCategory, PlaceCategory } from "@/types";

/*
 * Qué tiene publicado cada comuna. Los títulos, bajadas y accesos que
 * enumeran contenido se arman con esto: así ninguna comuna promete ferias,
 * colegios o teléfonos que no tiene, y una comuna nueva no hereda los textos
 * de otra.
 */

/** Un tema del mapa: nombre corto para una lista y nombre completo. */
export interface MapTopic {
  short: string;
  long: string;
}

/** Lo que se puede ver en el mapa de la comuna, en el orden en que se nombra. */
export async function getMapTopics(communeId: string): Promise<MapTopic[]> {
  const data = getCommuneData(communeId);
  const points = data.places.filter((p) => typeof p.lat === "number");
  const has = (category: PlaceCategory) =>
    points.some((p) => p.category === category);
  const stations = points.filter((p) => p.category === "transporte");
  const metro = stations.filter((p) => p.name.startsWith("Metro"));
  const topics: [boolean, string, string][] = [
    [has("salud"), "salud", "centros de salud"],
    [data.schools.length > 0, "colegios", "colegios"],
    [data.nurseries.length > 0, "jardines", "jardines"],
    [data.shops.length > 0, "comercio", "comercio"],
    [data.streetMarkets.length > 0, "ferias", "ferias libres"],
    [metro.length > 0, "Metro", "Metro"],
    [stations.length > metro.length, "tren", "tren"],
    [data.busNetwork !== null, "paraderos", "paraderos"],
    [data.greenAreas.length > 0, "plazas", "plazas"],
  ];
  return topics
    .filter(([on]) => on)
    .map(([, short, long]) => ({ short, long }));
}

/** Grupos de teléfonos con al menos un número. */
export async function getPhoneCategories(
  communeId: string
): Promise<PhoneCategory[]> {
  const phones = communePhones(getCommuneData(communeId));
  return (["emergencia", "municipal", "salud", "apoyo"] as const).filter((c) =>
    phones.some((p) => p.category === c)
  );
}

/* Los trámites más buscados, para los resúmenes de la sección. */
const frequentServices: [RegExp, string][] = [
  [/permiso de circulación/i, "permiso de circulación"],
  [/licencia de conducir/i, "licencia de conducir"],
  [/registro social de hogares/i, "Registro Social de Hogares"],
];

/** Los trámites más buscados que la comuna tiene publicados. */
export async function getFrequentServices(
  communeId: string
): Promise<string[]> {
  const { services } = getCommuneData(communeId);
  return frequentServices
    .filter(([pattern]) => services.some((s) => pattern.test(s.title)))
    .map(([, name]) => name);
}
