import { baseSources } from "@/data/national/sources";
import type { DataSource } from "@/types";

/** Fuentes de San Ramón: las propias de la comuna y las nacionales. */
export const sources: DataSource[] = [
  {
    id: "sr-muni-salud",
    institution: "Municipalidad de San Ramón",
    pageName: "Centros de salud",
    description: "Dirección, teléfono y horario de los centros de salud municipales.",
    featured: false,
    url: "https://municipalidadsanramon.cl/salud/centros-de-salud/",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes: null,
  },
  ...baseSources("13131"),
];
