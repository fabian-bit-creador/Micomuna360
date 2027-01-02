import { baseSources } from "@/data/national/sources";
import type { DataSource } from "@/types";

/** Fuentes de Puente Alto: las propias de la comuna y las nacionales. */
export const sources: DataSource[] = [
  {
    id: "pa-muni-salud",
    institution: "Municipalidad de Puente Alto",
    pageName: "Centros de salud",
    description: "Dirección, teléfono y horario de los centros de salud municipales.",
    featured: false,
    url: "https://servicios.mpuentealto.cl/?page_id=697",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes: null,
  },
  ...baseSources("13201"),
];
