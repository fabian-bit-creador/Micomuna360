import type { RegionalFinances } from "@/types";

/**
 * Ingresos municipales por habitante de la comuna del medio de cada región, en
 * pesos de cada año. Archivo generado por
 * docs/fuentes/generadores/finanzas_region.py: no se edita a mano.
 */
export const regionalFinances: RegionalFinances[] = [
  {
    region: "Región Metropolitana",
    communes: 52,
    incomePerPerson: [
      { year: 2023, projection: 344857, census: 349329 },
      { year: 2024, projection: 374858, census: 393213 },
      { year: 2025, projection: 387657, census: 416331 },
    ],
  },
];
