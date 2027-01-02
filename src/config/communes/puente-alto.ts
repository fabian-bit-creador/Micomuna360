import type { CommuneConfig } from "./types";

/**
 * Puente Alto. Rigen las mismas reglas que en La Pintana: solo información
 * pública verificada, con fuente y fecha, y ninguna sección sin datos
 * propios. MiComuna360 no es el sitio oficial de la Municipalidad.
 */
export const puenteAlto: CommuneConfig = {
  id: "puente-alto",
  name: "Puente Alto",
  region: "Región Metropolitana",
  code: "13201",
  status: "activa",
  editorial: "borrador",
  isDemo: false,
  tagline:
    "Trámites, beneficios, colegios, salud, lugares y cifras de la comuna, con fuente y fecha.",
  /**
   * El centro queda sobre la zona urbana: el oriente de la comuna es cerro.
   * El rectángulo es el del límite comunal (IDE Chile, 2023), redondeado
   * hacia afuera.
   */
  center: { lat: -33.6, lng: -70.58 },
  zoom: 12,
  bounds: { south: -33.6437, west: -70.6313, north: -33.5424, east: -70.4861 },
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
