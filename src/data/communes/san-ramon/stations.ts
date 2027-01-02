import type { Place } from "@/types";

/**
 * Estaciones de Metro y tren de San Ramón, según el programa oficial de
 * DTPM (GTFS del 2026-12-26). El programa no trae direcciones.
 * Archivo generado por docs/fuentes/generadores/paraderos.py: no se edita a
 * mano.
 */
export const stations: Place[] = [
  {
    id: "sr-estacion-sra",
    name: "Metro San Ramón",
    category: "transporte",
    description: "Estación de la Línea 4A del Metro, con acceso para silla de ruedas. Entradas: Américo Vespucio (norte y sur).",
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
  {
    id: "sr-estacion-sro",
    name: "Metro Santa Rosa",
    category: "transporte",
    description: "Estación de la Línea 4A del Metro, en el límite de la comuna, con acceso para silla de ruedas. Entradas: Avenida Santa Rosa (oriente y poniente) y Corredor Santa Rosa (oriente y poniente).",
    address: null,
    sectorId: null,
    schedule: null,
    phone: null,
    icon: "TrainFront",
    lat: -33.542416,
    lng: -70.634111,
    coordsSourceId: "dtpm-gtfs",
    sourceId: "dtpm-gtfs",
  },
];
