import type { CommuneConfig } from "./types";

/**
 * La Pintana: primera comuna publicada en MiComuna360.
 *
 * Regla de oro: aquí SOLO se publica información pública verificada, con
 * fuente y fecha. Lo no verificado queda pendiente y no se muestra como
 * vigente. MiComuna360 es un sitio ciudadano independiente: no es el sitio
 * oficial de la Municipalidad ni de sus corporaciones.
 */
export const laPintana: CommuneConfig = {
  id: "la-pintana",
  name: "La Pintana",
  region: "Región Metropolitana",
  code: "13112",
  status: "activa",
  editorial: "publicada",
  isDemo: false,
  tagline:
    "Trámites, beneficios, deporte, lugares y cifras de la comuna, con fuente y fecha.",
  /**
   * Centroide y rectángulo del límite comunal oficial (capa LIMITE_COMUNAL
   * del geoportal GeoPintana, editada el 2025-01-27). El rectángulo se
   * redondea hacia afuera, para que contenga todo el límite.
   */
  center: { lat: -33.5875, lng: -70.6371 },
  zoom: 13,
  bounds: { south: -33.628, west: -70.671, north: -33.554, east: -70.605 },
  updatedAt: "2026-12-24",
  features: {
    news: false,
    events: true,
    procedures: false,
    phones: true,
    dataPage: true,
    schools: true,
    balance: true,
    commerce: true,
    history: true,
    community: false,
    directory: true,
    services: true,
    benefits: true,
    sports: true,
    transparency: true,
    search: true,
    reports: false,
    demoMap: false,
    realMap: true,
  },
};
