import type { ApprovedBudget } from "@/types";

/**
 * Presupuesto inicial de cada año (área municipal). El decreto viene
 * escaneado; su total es el mismo de la columna «inicial» de los balances
 * mensuales que usa budget-execution.ts.
 */
export const approvedBudgets: ApprovedBudget[] = [
  {
    year: 2026,
    totalK: 153_761_064,
    documentName: "Decreto N° 3100, que aprueba el presupuesto municipal 2026",
    documentUrl: "https://transparencia.mpuentealto.cl/doctos/1770907844.pdf",
    documentDate: "2025-12-18",
    sourceId: "pa-presupuesto-2026",
  },
];
