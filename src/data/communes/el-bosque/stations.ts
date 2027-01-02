import type { Place } from "@/types";

/**
 * Estaciones de Metro y tren dentro de El Bosque, según el programa
 * oficial de DTPM (GTFS del 2026-12-26). El programa no trae direcciones.
 * Archivo generado por docs/fuentes/generadores/paraderos.py: no se edita a
 * mano.
 */
export const stations: Place[] = [
  {
    id: "eb-estacion-cm",
    name: "Metro Copa Lo Martínez",
    category: "transporte",
    description: "Estación de la Línea 2 del Metro, con acceso para silla de ruedas.",
    address: null,
    sectorId: null,
    schedule: null,
    phone: null,
    icon: "TrainFront",
    lat: -33.57088,
    lng: -70.67366,
    coordsSourceId: "dtpm-gtfs",
    sourceId: "dtpm-gtfs",
  },
  {
    id: "eb-estacion-eb",
    name: "Metro El Bosque",
    category: "transporte",
    description: "Estación de la Línea 2 del Metro, con acceso para silla de ruedas.",
    address: null,
    sectorId: null,
    schedule: null,
    phone: null,
    icon: "TrainFront",
    lat: -33.54642,
    lng: -70.66699,
    coordsSourceId: "dtpm-gtfs",
    sourceId: "dtpm-gtfs",
  },
  {
    id: "eb-estacion-pt0205",
    name: "Estación Lo Blanco",
    category: "transporte",
    description: "Parada del Tren Nos - Estación Central, con acceso para silla de ruedas.",
    address: null,
    sectorId: null,
    schedule: null,
    phone: null,
    icon: "TrainFront",
    lat: -33.5728,
    lng: -70.69829,
    coordsSourceId: "dtpm-gtfs",
    sourceId: "dtpm-gtfs",
  },
  {
    id: "eb-estacion-ob",
    name: "Metro Observatorio",
    category: "transporte",
    description: "Estación de la Línea 2 del Metro, con acceso para silla de ruedas.",
    address: null,
    sectorId: null,
    schedule: null,
    phone: null,
    icon: "TrainFront",
    lat: -33.56039,
    lng: -70.6703,
    coordsSourceId: "dtpm-gtfs",
    sourceId: "dtpm-gtfs",
  },
];
