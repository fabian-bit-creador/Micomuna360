import type { CommuneConfig } from "./types";

/**
 * El Bosque. Rigen las mismas reglas que en La Pintana: solo información
 * pública verificada, con fuente y fecha, y ninguna sección sin datos
 * propios. MiComuna360 no es el sitio oficial de la Municipalidad.
 */
export const elBosque: CommuneConfig = {
  id: "el-bosque",
  name: "El Bosque",
  region: "Región Metropolitana",
  code: "13105",
  status: "activa",
  editorial: "borrador",
  isDemo: false,
  tagline:
    "Trámites, beneficios, colegios, salud, lugares y cifras de la comuna, con fuente y fecha.",
  /** Rectángulo del límite comunal (IDE Chile, 2023), redondeado hacia afuera. */
  center: { lat: -33.5621, lng: -70.677 },
  zoom: 13,
  bounds: { south: -33.5853, west: -70.7009, north: -33.5391, east: -70.6534 },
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
