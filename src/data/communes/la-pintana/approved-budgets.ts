import type { ApprovedBudget } from "@/types";

/**
 * Presupuesto inicial de cada año (área municipal). El de 2026 es la columna
 * «inicial» del balance de junio, la misma de budget-execution.ts.
 */
export const approvedBudgets: ApprovedBudget[] = [
  {
    year: 2026,
    totalK: 47_865_315,
    documentName: "Balance presupuestario municipal al 30 de junio de 2026",
    documentUrl:
      "https://www.portaltransparencia.cl/PortalPdT/documents/10179/62801/BALANCE+EJECUCI%C3%93N+PRESUPUESTARIA+DE+GASTOS+JUNIO+2026%2C%20%C3%81REA+MUNICIPAL.pdf/b2d0ed1e-a647-418e-8efa-dd8ccdcc0187",
    documentDate: "2026-07-07",
    sourceId: "lp-ta-ejecucion-junio-2026",
  },
];
