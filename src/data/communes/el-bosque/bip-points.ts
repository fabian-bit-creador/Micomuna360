import type { BipNetwork } from "@/types";

/**
 * Dónde cargar la tarjeta bip! en El Bosque, según las listas de Metro de
 * Santiago en datos.gob.cl. Archivo generado por
 * docs/fuentes/generadores/bip.py: no se edita a mano.
 */
export const bipNetwork: BipNetwork = {
  sourceId: "cl-metro-bip",
  points: [
    { id: "eb-bip-metro-copa-lo-martinez", kind: "metro", name: "Metro Copa Lo Martínez", address: "Avenida Padre Hurtado N° 12287", hours: "Lunes a viernes 6:00–23:00; sábado 6:30–23:00; domingos y festivos 8:00–22:30", lat: -33.570657, lng: -70.673638 },
    { id: "eb-bip-metro-el-bosque", kind: "metro", name: "Metro El Bosque", address: "Ernesto Riquelme N° 80", hours: "Lunes a viernes 6:00–23:00; sábado 6:30–23:00; domingos y festivos 8:00–22:30", lat: -33.545513, lng: -70.667236 },
    { id: "eb-bip-metro-hospital-el-pino", kind: "metro", name: "Metro Hospital El Pino", address: "Avenida Padre Hurtado N° 13378", hours: "Lunes a viernes 6:00–23:00; sábado 6:30–23:00; domingos y festivos 8:00–22:30", lat: -33.582233, lng: -70.676324 },
    { id: "eb-bip-metro-observatorio", kind: "metro", name: "Metro Observatorio", address: "Avenida Padre Hurtado N° 11828", hours: "Lunes a viernes 6:00–23:00; sábado 6:30–23:00; domingos y festivos 8:00–22:30", lat: -33.560345, lng: -70.670341 },
    { id: "eb-bip-106", kind: "centro", name: "Centro bip!", address: "Avenida Lo Blanco con Alonso de Ercilla, estación Lo Blanco", hours: "Lunes a viernes 6:00–23:00; sábado 7:00–23:00; domingos y festivos 8:00–23:00", lat: -33.573201, lng: -70.698397 },
    { id: "eb-bip-215", kind: "supermercado", name: "Híper Líder", address: "Ernesto Riquelme N° 69", hours: "Todos los días 8:00–21:30", lat: -33.546383, lng: -70.667671 },
    { id: "eb-bip-301", kind: "supermercado", name: "SuperBodega aCuenta", address: "Avenida Lo Martínez N° 919 (ex 645)", hours: "Todos los días 8:00–21:30", lat: -33.573238, lng: -70.665649 },
    { id: "eb-bip-116474", kind: "punto", name: "Punto bip!", address: "Sargento Daniel Rebolledo N° 1475", hours: null, lat: -33.579945, lng: -70.663315 },
    { id: "eb-bip-116647", kind: "punto", name: "Punto bip!", address: "Nuevo Horizonte N° 688", hours: null, lat: -33.577126, lng: -70.673538 },
    { id: "eb-bip-116877", kind: "punto", name: "Punto bip!", address: "Indio Jerónimo N° 10457", hours: null, lat: -33.552128, lng: -70.689178 },
    { id: "eb-bip-116971", kind: "punto", name: "Punto bip!", address: "Avenida Lo Espejo N° 983", hours: null, lat: -33.540569, lng: -70.681999 },
    { id: "eb-bip-117286", kind: "punto", name: "Punto bip!", address: "Avenida Observatorio N° 1196-B", hours: null, lat: -33.561489, lng: -70.66243 },
    { id: "eb-bip-117316", kind: "punto", name: "Punto bip!", address: "Avenida Observatorio N° 978", hours: null, lat: -33.561047, lng: -70.665154 },
    { id: "eb-bip-117741", kind: "punto", name: "Punto bip!", address: "Vecinal Norte N° 734", hours: null, lat: -33.578835, lng: -70.671608 },
    { id: "eb-bip-118258", kind: "punto", name: "Punto bip!", address: "Avenida Padre Hurtado N° 13047", hours: null, lat: -33.579929, lng: -70.676147 },
    { id: "eb-bip-118435", kind: "punto", name: "Punto bip!", address: "Los Arces N° 12278", hours: null, lat: -33.567753, lng: -70.683777 },
    { id: "eb-bip-120282", kind: "punto", name: "Punto bip!", address: "Los Rubíes N° 11210", hours: null, lat: -33.564915, lng: -70.669914 },
    { id: "eb-bip-122740", kind: "punto", name: "Punto bip!", address: "Avenida Lo Martínez N° 960", hours: null, lat: -33.569763, lng: -70.677917 },
    { id: "eb-bip-124297", kind: "punto", name: "Punto bip!", address: "Avenida Lo Espejo N° 0364", hours: null, lat: -33.543537, lng: -70.673721 },
    { id: "eb-bip-124654", kind: "punto", name: "Punto bip!", address: "José Domingo Gómez Rojas N° 0935", hours: null, lat: -33.543952, lng: -70.68125 },
    { id: "eb-bip-124658", kind: "punto", name: "Punto bip!", address: "Río Rapel N° 13212", hours: null, lat: -33.580589, lng: -70.671608 },
    { id: "eb-bip-124747", kind: "punto", name: "Punto bip!", address: "Claudio Arrau N° 781", hours: null, lat: -33.566128, lng: -70.674782 },
    { id: "eb-bip-124767", kind: "punto", name: "Punto bip!", address: "Pérez Román N° 9638", hours: null, lat: -33.544464, lng: -70.678024 },
    { id: "eb-bip-126814", kind: "punto", name: "Punto bip!", address: "Los Zafiros N° 11381", hours: null, lat: -33.569073, lng: -70.660187 },
    { id: "eb-bip-127040", kind: "punto", name: "Punto bip!", address: "Pasaje 35 N° 11441", hours: null, lat: -33.56955, lng: -70.662384 },
    { id: "eb-bip-127293", kind: "punto", name: "Punto bip!", address: "El Esfuerzo N° 1130", hours: null, lat: -33.572262, lng: -70.660217 },
    { id: "eb-bip-127448", kind: "punto", name: "Punto bip!", address: "General Silva N° 12083", hours: null, lat: -33.575932, lng: -70.663681 },
  ],
};
