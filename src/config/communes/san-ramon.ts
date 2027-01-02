import type { CommuneConfig } from "./types";

/**
 * San Ramón. Rigen las mismas reglas que en La Pintana: solo información
 * pública verificada, con fuente y fecha, y ninguna sección sin datos
 * propios. MiComuna360 no es el sitio oficial de la Municipalidad.
 */
export const sanRamon: CommuneConfig = {
  id: "san-ramon",
  name: "San Ramón",
  region: "Región Metropolitana",
  code: "13131",
  status: "activa",
  editorial: "borrador",
  isDemo: false,
  tagline:
    "Trámites, beneficios, colegios, salud, lugares y cifras de la comuna, con fuente y fecha.",
  /** Rectángulo del límite comunal (IDE Chile, 2023), redondeado hacia afuera. */
  center: { lat: -33.5378, lng: -70.643 },
  zoom: 14,
  bounds: { south: -33.5582, west: -70.655, north: -33.5173, east: -70.631 },
  updatedAt: "2027-01-02",
  features: {
    news: false,
    events: false,
    procedures: false,
    phones: true,
    dataPage: true,
    schools: true,
    balance: true,
    commerce: false,
    history: false,
    community: false,
    directory: true,
    services: true,
    benefits: true,
    sports: false,
    transparency: false,
    search: true,
    reports: false,
    demoMap: false,
    realMap: true,
  },
};
