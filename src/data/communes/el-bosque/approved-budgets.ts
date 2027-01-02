import type { ApprovedBudget } from "@/types";

/**
 * Presupuesto inicial de cada año (área municipal; el de salud va aparte).
 * Cómo se obtuvo la cifra, en docs/comunas/el-bosque.md.
 */
export const approvedBudgets: ApprovedBudget[] = [
  {
    year: 2026,
    totalK: 41_925_388,
    documentName: "Informe del presupuesto municipal 2026, página 6",
    documentUrl:
      "https://www.municipalidadelbosque.cl/wp-content/uploads/2026/07/4ab_Informe-Presupuesto-2026.pdf",
    documentDate: null,
    sourceId: "eb-presupuesto-2026",
  },
];
