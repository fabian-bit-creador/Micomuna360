import type { BudgetLine, BudgetReading } from "@/types";

/*
 * Palabras y cuentas del presupuesto municipal. Los municipios no publican el
 * mismo informe: unos traen lo «comprometido» y otros lo «devengado», que en la
 * página se dice «gastado». Las frases salen de aquí para que una comuna nunca
 * diga que gastó lo que solo comprometió, ni al revés.
 */

export interface BudgetWords {
  /** «ya se habían comprometido $72.000», «se había gastado». */
  done: string;
  /** Encabezado de la columna. */
  doneTitle: string;
  /** Tramo de la barra entre lo pagado y lo comprometido o gastado. */
  toPay: { label: string; hint: string };
  /** Tramo que queda del presupuesto. */
  free: { label: string; hint: string };
  /** Qué quiere decir, completando «Comprometido es…» o «Gastado es…». */
  meaning: string;
}

const words: Record<BudgetReading["basis"], BudgetWords> = {
  comprometido: {
    done: "comprometido",
    doneTitle: "Comprometido",
    toPay: {
      label: "Comprometido por pagar",
      hint: "contratos y compras en curso",
    },
    free: { label: "Sin comprometer", hint: "queda para el resto del año" },
    meaning:
      "es lo que el municipio ya se obligó a pagar (un contrato firmado, una compra aceptada).",
  },
  devengado: {
    done: "gastado",
    doneTitle: "Gastado",
    toPay: { label: "Gastado por pagar", hint: "ya se recibió y falta pagarlo" },
    free: { label: "Sin gastar", hint: "queda para el resto del año" },
    meaning:
      "es lo que el municipio ya recibió y tiene que pagar: un servicio prestado, una compra entregada. Los informes lo llaman «devengado».",
  },
};

export const budgetWords = (basis: BudgetReading["basis"]): BudgetWords =>
  words[basis];

/** Gastos que se muestran aparte, de mayor a menor. */
export function highlighted(
  lines: BudgetLine[],
  group: NonNullable<BudgetLine["highlight"]>
): BudgetLine[] {
  return lines
    .filter((l) => l.highlight === group && l.committedK > 0)
    .sort((a, b) => b.committedK - a.committedK);
}
