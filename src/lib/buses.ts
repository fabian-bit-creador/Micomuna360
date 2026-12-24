import { distanceMeters } from "@/lib/maps";
import type { BusNetwork } from "@/types";

/** Distancia que se camina a un paradero en unos cinco minutos. */
export const NEAR_STOP_METERS = 300;

/** «203N», «203c» y «203e» son variantes del 203. */
const baseRoute = (route: string) => route.replace(/[Ncev]$/, "");

/**
 * Recorridos que paran a menos de `meters` metros de un punto, en línea
 * recta. Una variante (nocturna, corta o expresa) se nombra solo si ahí no
 * para el recorrido normal.
 */
export function routesNear(
  point: { lat: number; lng: number },
  network: BusNetwork | null,
  meters = NEAR_STOP_METERS
): string[] {
  if (!network) return [];
  const routes = new Set(
    network.stops
      .filter((stop) => distanceMeters(point, stop) <= meters)
      .flatMap((stop) => stop.lines.map((i) => network.lines[i].route))
  );
  return [...routes]
    .filter((route) => baseRoute(route) === route || !routes.has(baseRoute(route)))
    .sort((a, b) => a.localeCompare(b, "es", { numeric: true }));
}

/** «¿Cuándo llega?» de Red Movilidad para un paradero. */
export const arrivalsHref = (code: string) =>
  `https://www.red.cl/planifica-tu-viaje/cuando-llega/?codsimt=${code}`;
