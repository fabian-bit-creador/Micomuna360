import type { CommuneTerritory } from "@/data/communes";
import { bipKinds } from "@/lib/bip";
import { arrivalsHref } from "@/lib/buses";
import { findArea } from "@/lib/maps";
import type { BipNetwork, BusNetwork, DataSource, GreenArea } from "@/types";

/*
 * Paraderos, puntos de carga bip! y áreas verdes en GeoJSON. Es a la vez la
 * descarga de datos abiertos y lo que el mapa pide cuando el vecino elige una
 * de estas capas (components/map/map-layers.ts), así que las dos muestran lo
 * mismo.
 */

interface Zone {
  sector: string | null;
  unidad_vecinal: string | null;
}

export interface StopProperties extends Zone {
  codigo: string;
  nombre: string;
  recorridos: {
    recorrido: string;
    destino: string;
    solo_lunes_a_viernes?: true;
    solo_lunes_a_sabado?: true;
  }[];
  cuando_llega: string;
}

export interface BipProperties extends Zone {
  id: string;
  nombre: string;
  tipo: string;
  direccion: string;
  horario: string | null;
  servicios: string;
}

export interface GreenProperties extends Zone {
  id: string;
  nombre: string;
  superficie_m2: number;
  partes: number;
  /** Punto del marcador, dentro del área. */
  latitud: number;
  longitud: number;
}

export interface OpenCollection<P, G> {
  type: "FeatureCollection";
  fuente: string | null;
  fuente_url: string | null;
  verificado: string | null;
  features: { type: "Feature"; properties: P; geometry: G }[];
}

export type StopCollection = OpenCollection<
  StopProperties,
  { type: "Point"; coordinates: [number, number] }
>;
export type BipCollection = OpenCollection<
  BipProperties,
  { type: "Point"; coordinates: [number, number] }
>;
export type GreenCollection = OpenCollection<
  GreenProperties,
  { type: "MultiPolygon"; coordinates: [number, number][][][] }
>;

/** Sector y unidad vecinal de un punto. */
export function zoneOf(
  point: { lat: number; lng: number },
  territory: CommuneTerritory | null
): Zone {
  return {
    sector: territory ? (findArea(point, territory.sectors)?.name ?? null) : null,
    unidad_vecinal: territory
      ? (findArea(point, territory.neighborhoodUnits)?.name ?? null)
      : null,
  };
}

const credit = (source: DataSource | undefined) => ({
  fuente: source ? `${source.institution} — ${source.pageName}` : null,
  fuente_url: source?.url ?? null,
  verificado: source?.verifiedAt ?? null,
});

export function stopCollection(
  network: BusNetwork,
  territory: CommuneTerritory | null,
  source: DataSource | undefined
): StopCollection {
  return {
    type: "FeatureCollection",
    ...credit(source),
    features: network.stops.map((stop) => ({
      type: "Feature",
      properties: {
        codigo: stop.code,
        nombre: stop.name,
        recorridos: stop.lines.map((i) => {
          const { route, to, weekdaysOnly, notSundays } = network.lines[i];
          return {
            recorrido: route,
            destino: to,
            ...(weekdaysOnly && { solo_lunes_a_viernes: true as const }),
            ...(notSundays && { solo_lunes_a_sabado: true as const }),
          };
        }),
        cuando_llega: arrivalsHref(stop.code),
        ...zoneOf(stop, territory),
      },
      geometry: { type: "Point", coordinates: [stop.lng, stop.lat] },
    })),
  };
}

export function bipCollection(
  network: BipNetwork,
  territory: CommuneTerritory | null,
  source: DataSource | undefined
): BipCollection {
  return {
    type: "FeatureCollection",
    ...credit(source),
    features: network.points.map((point) => ({
      type: "Feature",
      properties: {
        id: point.id,
        nombre: point.name,
        tipo: bipKinds[point.kind].one,
        direccion: point.address,
        horario: point.hours,
        servicios: bipKinds[point.kind].services,
        ...zoneOf(point, territory),
      },
      geometry: { type: "Point", coordinates: [point.lng, point.lat] },
    })),
  };
}

export function greenCollection(
  areas: GreenArea[],
  territory: CommuneTerritory | null,
  source: DataSource | undefined
): GreenCollection {
  return {
    type: "FeatureCollection",
    ...credit(source),
    features: areas.map((area) => {
      const [lat, lng] = area.label;
      return {
        type: "Feature",
        properties: {
          id: area.id,
          nombre: area.name,
          superficie_m2: area.areaM2,
          partes: area.parts,
          latitud: lat,
          longitud: lng,
          ...zoneOf({ lat, lng }, territory),
        },
        geometry: {
          type: "MultiPolygon",
          coordinates: area.rings.map((ring) => [
            /* GeoJSON va en [longitud, latitud] y con el anillo cerrado. */
            [...ring, ring[0]].map(([y, x]): [number, number] => [x, y]),
          ]),
        },
      };
    }),
  };
}
