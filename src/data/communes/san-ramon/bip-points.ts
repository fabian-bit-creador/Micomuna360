import type { BipNetwork } from "@/types";

/**
 * Dónde cargar la tarjeta bip! en San Ramón, según las listas de Metro de
 * Santiago en datos.gob.cl. Archivo generado por
 * docs/fuentes/generadores/bip.py: no se edita a mano.
 */
export const bipNetwork: BipNetwork = {
  sourceId: "cl-metro-bip",
  points: [
    { id: "sr-bip-metro-san-ramon", kind: "metro", name: "Metro San Ramón", address: "Avenida Américo Vespucio N° 1775", hours: "Lunes a viernes 6:00–23:00; sábado 6:30–23:00; domingos y festivos 8:00–22:30", lat: -33.540852, lng: -70.643288 },
    { id: "sr-bip-metro-santa-rosa", kind: "metro", name: "Metro Santa Rosa", address: "Avenida Santa Rosa N° 8914", hours: "Lunes a viernes 6:00–23:00; sábado 6:30–23:00; domingos y festivos 8:00–22:30", lat: -33.542164, lng: -70.634041 },
    { id: "sr-bip-73", kind: "centro", name: "Centro bip!", address: "Avenida Santa Rosa N° 8035-A", hours: "Lunes a sábado 8:00–21:00; domingos y festivos 9:00–14:00", lat: -33.533866, lng: -70.634914 },
    { id: "sr-bip-256", kind: "supermercado", name: "Híper Líder", address: "Avenida Santa Rosa N° 9233", hours: "Todos los días 8:00–21:30", lat: -33.545712, lng: -70.634415 },
    { id: "sr-bip-116470", kind: "punto", name: "Punto bip!", address: "Ecuador N° 1704", hours: null, lat: -33.537251, lng: -70.644829 },
    { id: "sr-bip-117182", kind: "punto", name: "Punto bip!", address: "Avenida Santa Ana N° 1660", hours: null, lat: -33.524773, lng: -70.639954 },
    { id: "sr-bip-117364", kind: "punto", name: "Punto bip!", address: "Pedro Aguirre Cerda N° 8881", hours: null, lat: -33.541584, lng: -70.63678 },
    { id: "sr-bip-117706", kind: "punto", name: "Punto bip!", address: "Bolivia N° 1729", hours: null, lat: -33.539028, lng: -70.64447 },
    { id: "sr-bip-118269", kind: "punto", name: "Punto bip!", address: "Paraguay N° 1910", hours: null, lat: -33.535198, lng: -70.638813 },
    { id: "sr-bip-118304", kind: "punto", name: "Punto bip!", address: "Ismael Tocornal N° 9400", hours: null, lat: -33.545761, lng: -70.649696 },
    { id: "sr-bip-118412", kind: "punto", name: "Punto bip!", address: "Avenida La Bandera N° 9127", hours: null, lat: -33.543564, lng: -70.645073 },
    { id: "sr-bip-123928", kind: "punto", name: "Punto bip!", address: "Fresia N° 2201", hours: null, lat: -33.556763, lng: -70.634658 },
    { id: "sr-bip-124460", kind: "punto", name: "Punto bip!", address: "José Santos González Vera N° 2245", hours: null, lat: -33.552944, lng: -70.633141 },
    { id: "sr-bip-124578", kind: "punto", name: "Punto bip!", address: "Bolivia N° 2001", hours: null, lat: -33.539944, lng: -70.636551 },
    { id: "sr-bip-124579", kind: "punto", name: "Punto bip!", address: "Almirante Latorre N° 10301", hours: null, lat: -33.554653, lng: -70.645424 },
    { id: "sr-bip-124606", kind: "punto", name: "Punto bip!", address: "Parroquia N° 1237", hours: null, lat: -33.521374, lng: -70.645325 },
    { id: "sr-bip-125025", kind: "punto", name: "Punto bip!", address: "Juan Luis Sanfuentes N° 8463", hours: null, lat: -33.537086, lng: -70.645111 },
    { id: "sr-bip-125104", kind: "punto", name: "Punto bip!", address: "Alvear N° 6594", hours: null, lat: -33.520252, lng: -70.642387 },
    { id: "sr-bip-126571", kind: "punto", name: "Punto bip!", address: "Julio César Gravert N° 1883", hours: null, lat: -33.553387, lng: -70.642799 },
    { id: "sr-bip-126625", kind: "punto", name: "Punto bip!", address: "Avenida San Francisco N° 9741", hours: null, lat: -33.548893, lng: -70.653053 },
    { id: "sr-bip-127127", kind: "punto", name: "Punto bip!", address: "Avenida Santa Rosa N° 10433", hours: null, lat: -33.557644, lng: -70.631485 },
    { id: "sr-bip-127193", kind: "punto", name: "Punto bip!", address: "Esperanza N° 1738", hours: null, lat: -33.550896, lng: -70.646484 },
  ],
};
