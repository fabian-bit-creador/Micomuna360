import type { CommuneConfig } from "./types";

/**
 * Los Aromos: comuna ficticia de demostración y laboratorio de
 * funcionalidades de MiComuna360. Todos sus datos son inventados.
 */
export const losAromos: CommuneConfig = {
  id: "los-aromos",
  name: "Los Aromos",
  region: "Región Metropolitana (ficticia)",
  status: "demo",
  /* Se abre por su URL, sin indexar y fuera de la navegación (`isDemo`). */
  editorial: "publicada",
  isDemo: true,
  tagline: "Comuna de ejemplo con datos ficticios, para probar funcionalidades",
  center: { lat: -33.58, lng: -70.632 },
  zoom: 14,
  updatedAt: "2026-07-19",
  features: {
    news: true,
    events: true,
    procedures: true,
    phones: true,
    dataPage: true,
    schools: false,
    balance: false,
    commerce: false,
    history: false,
    community: true,
    directory: true,
    services: false,
    benefits: false,
    sports: false,
    transparency: false,
    search: false,
    reports: true,
    demoMap: true,
    realMap: false,
  },
};
