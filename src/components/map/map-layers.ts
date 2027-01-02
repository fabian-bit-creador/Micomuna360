import { formatNumber } from "@/lib/format";
import type {
  BipCollection,
  GreenCollection,
  StopCollection,
} from "@/lib/open-data";

import type { MapPlace } from "./map-shared";

/**
 * Capa que se descarga recién cuando el vecino la elige: son cientos de
 * puntos que no hacen falta para ver los lugares de la comuna.
 */
export interface MapLayer {
  category: "paradero" | "bip" | "verde";
  count: number;
  /** GeoJSON de la capa (la misma descarga de datos abiertos). */
  href: string;
  /** Fragmento que abre la capa: `/mapa#paraderos`. */
  hash: string;
}

/** Cómo se nombra cada capa dentro de una frase. */
export const layerNames: Record<MapLayer["category"], string> = {
  paradero: "paraderos",
  bip: "puntos de carga bip!",
  verde: "áreas verdes",
};

/**
 * Fragmentos que abren el mapa con los lugares de una categoría
 * (`/mapa#salud`). Las ferias no van aquí: `#ferias` es su sección semanal.
 */
export const categoryHashes: Record<string, string> = {
  salud: "salud",
  oficinas: "municipal",
  metro: "transporte",
  colegios: "educacion",
  jardines: "jardin",
  comercio: "comercio",
};

const stops = (data: StopCollection): MapPlace[] =>
  data.features.map(({ properties: p, geometry }) => ({
    id: p.codigo,
    name: p.nombre,
    address: `Paradero ${p.codigo}`,
    category: "paradero",
    lat: geometry.coordinates[1],
    lng: geometry.coordinates[0],
    href: null,
    sector: p.sector,
    unit: p.unidad_vecinal,
    lines: p.recorridos.map((r) => ({
      route: r.recorrido,
      to: r.destino,
      ...(r.solo_lunes_a_viernes && { weekdaysOnly: true }),
      ...(r.solo_lunes_a_sabado && { notSundays: true as const }),
    })),
    link: { label: "¿Cuándo llega la micro?", href: p.cuando_llega },
  }));

const bips = (data: BipCollection): MapPlace[] =>
  data.features.map(({ properties: p, geometry }) => ({
    id: p.id,
    name: p.nombre,
    address: p.direccion,
    category: "bip",
    lat: geometry.coordinates[1],
    lng: geometry.coordinates[0],
    href: null,
    sector: p.sector,
    unit: p.unidad_vecinal,
    schedule: p.horario,
    details: [p.servicios],
  }));

const greens = (data: GreenCollection): MapPlace[] =>
  data.features.map(({ properties: p, geometry }) => ({
    id: p.id,
    name: p.nombre,
    address: null,
    category: "verde",
    lat: p.latitud,
    lng: p.longitud,
    href: null,
    sector: p.sector,
    unit: p.unidad_vecinal,
    details: [
      `${formatNumber(p.superficie_m2)} m²${p.partes > 1 ? `, en ${p.partes} partes` : ""}`,
    ],
    shape: geometry.coordinates.map(([ring]) =>
      ring.map(([lng, lat]): [number, number] => [lat, lng])
    ),
  }));

export async function loadLayer(layer: MapLayer): Promise<MapPlace[]> {
  const response = await fetch(layer.href);
  if (!response.ok) throw new Error(`${layer.href}: ${response.status}`);
  const data = await response.json();
  switch (layer.category) {
    case "paradero":
      return stops(data);
    case "bip":
      return bips(data);
    case "verde":
      return greens(data);
  }
}
