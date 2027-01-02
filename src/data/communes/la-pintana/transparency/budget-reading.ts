import type { BudgetReading } from "@/types";

/** Cómo se lee la ejecución de budget-execution.ts y cómo se comprobó. */
export const budgetReading: BudgetReading = {
  basis: "comprometido",
  checks: [
    "Los informes de enero a junio se publican como imagen escaneada. Copiamos a mano los totales y subtítulos, en miles de pesos, y cada cifra se comprueba contra el mismo informe antes de publicarse: el saldo impreso de cada fila, la suma de los subtítulos contra el total, la continuidad entre mayo y junio, y que lo que el municipio pagó a salud sea lo que salud dice haber recibido. Si algo no cuadra, el sitio no se publica.",
    "No usamos la columna «devengado» de gastos porque no calza entre informes consecutivos, y todavía no usamos julio: ese informe viene en un formato nuevo que solo muestra los movimientos del mes, no el acumulado del año.",
  ],
  outside: null,
};
