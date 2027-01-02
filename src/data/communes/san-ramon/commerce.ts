import type { Shop } from "@/types";

/**
 * Comercio de San Ramón: bencineras (CNE), revisión técnica (Ministerio de
 * Transportes), supermercados (Metro de Santiago) y el resto según
 * OpenStreetMap. En orden alfabético dentro de cada rubro.
 * Archivo generado por docs/fuentes/generadores/comercio.py: no se edita a
 * mano.
 */
export const shops: Shop[] = [
  { id: "sr-comercio-osm-w450896759", kind: "supermercado", name: "Alvi", address: "Avenida Santa Rosa N° 9267", note: null, lat: -33.546297, lng: -70.634327, sourceId: "osm-comercio" },
  { id: "sr-comercio-walmart-256", kind: "supermercado", name: "Híper Líder", address: "Avenida Santa Rosa N° 9233", note: null, lat: -33.545712, lng: -70.634415, sourceId: "cl-metro-bip" },
  { id: "sr-comercio-osm-n4463572503", kind: "banco", name: "BancoEstado", address: "Avenida Santa Rosa", note: null, lat: -33.53241, lng: -70.635114, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-n4483075945", kind: "farmacia", name: "Farmacia Centro", address: "Avenida Santa Rosa N° 8049", note: null, lat: -33.533433, lng: -70.634955, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-w550681863", kind: "farmacia", name: "Farmacia Farmatodo", address: "Almirante Latorre N° 9440", note: null, lat: -33.547131, lng: -70.643535, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-n4487228539", kind: "farmacia", name: "Farmacia Farmavital", address: "Uruguay", note: null, lat: -33.53228, lng: -70.6473, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-w452772440", kind: "farmacia", name: "Farmacias 24", address: "Vicuña Mackenna", note: null, lat: -33.545617, lng: -70.6459, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-n4483088397", kind: "farmacia", name: "Farmacias Cruz Verde", address: "Avenida Santa Rosa, cerca de Los Franciscanos", note: null, lat: -33.545389, lng: -70.634306, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-n4463562791", kind: "farmacia", name: "Farmacias del Dr. Simi", address: "Avenida Santa Rosa", note: null, lat: -33.533879, lng: -70.634928, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-n4463538583", kind: "farmacia", name: "Farmacias Manríquez", address: "Doñihue, cerca de Avenida Santa Rosa", note: null, lat: -33.537877, lng: -70.634828, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-w451475552", kind: "farmacia", name: "Farmacias Salud", address: "Avenida Santa Rosa, cerca de Los Estigmas", note: null, lat: -33.54685, lng: -70.63374, sourceId: "osm-comercio" },
  { id: "sr-comercio-osm-w550471075", kind: "farmacia", name: "Farmacias Sozafar", address: "Avenida La Bandera", note: null, lat: -33.548154, lng: -70.645955, sourceId: "osm-comercio" },
  { id: "sr-comercio-cne-1956", kind: "bencinera", name: "Aramco", address: "Avenida Santa Rosa N° 8751", note: null, lat: -33.540366, lng: -70.63458, sourceId: "cl-cne-bencinas" },
  { id: "sr-comercio-cne-1954", kind: "bencinera", name: "Copec", address: "Avenida Américo Vespucio N° 1316", note: null, lat: -33.539843, lng: -70.649815, sourceId: "cl-cne-bencinas" },
  { id: "sr-comercio-cne-1958", kind: "bencinera", name: "Oil Box", address: "Avenida Santa Rosa N° 9291", note: null, lat: -33.547153, lng: -70.633646, sourceId: "cl-cne-bencinas" },
  { id: "sr-comercio-cne-1957", kind: "bencinera", name: "Shell", address: "Avenida Américo Vespucio N° 2005", note: null, lat: -33.542629, lng: -70.636114, sourceId: "cl-cne-bencinas" },
  { id: "sr-comercio-prt-b-1336", kind: "revision", name: "Revisión técnica Applus", address: "Avenida Américo Vespucio N° 1460", note: null, phone: "2 2582 8218", lat: -33.540085, lng: -70.647954, sourceId: "cl-mtt-revision" },
];
