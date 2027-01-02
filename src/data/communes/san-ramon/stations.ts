import type { Place } from "@/types";

/**
 * Estaciones de Metro y tren dentro de San Ramón, según el programa
 * oficial de DTPM (GTFS del 2026-12-26). El programa no trae direcciones.
 * Archivo generado por docs/fuentes/generadores/paraderos.py: no se edita a
 * mano.
 */
export const stations: Place[] = [
  {
    id: "sr-estacion-sra",
    name: "Metro San Ramón",
    category: "transporte",
    description: "Estación de la Línea 4A del Metro, con acceso para silla de ruedas.",
    address: null,
    sectorId: null,
    schedule: null,
    phone: null,
    icon: "TrainFront",
    lat: -33.541256,
    lng: -70.643032,
    coordsSourceId: "dtpm-gtfs",
    sourceId: "dtpm-gtfs",
  },
];
