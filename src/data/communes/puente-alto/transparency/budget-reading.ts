import type { BudgetReading } from "@/types";

/** Cómo se lee la ejecución de budget-execution.ts y cómo se comprobó. */
export const budgetReading: BudgetReading = {
  basis: "devengado",
  checks: [
    "La municipalidad publica cada mes un balance de gastos y otro de ingresos, acumulados desde enero. Leemos las cifras directo del documento, en pesos, y cada cuenta se comprueba antes de publicarse: tiene que ser la suma exacta de sus partes, el saldo impreso debe calzar, y los gastos y los ingresos deben partir del mismo presupuesto. Si algo no cuadra, el sitio no se publica.",
    "Ese informe no trae los contratos y compras que ya están comprometidos pero todavía no se reciben: lo gastado puede ser menos de lo que el municipio ya se obligó a pagar.",
  ],
  outside: {
    text: "Los colegios, los jardines y los centros de salud municipales los administra la Corporación Municipal de Puente Alto, que lleva sus propias cuentas. En este presupuesto aparece solo lo que el municipio le aporta.",
    linkLabel: "Ver la transparencia de la Corporación Municipal",
    url: "https://www.portaltransparencia.cl/PortalPdT/directorio-de-organismos-regulados/?org=CM044",
  },
};
