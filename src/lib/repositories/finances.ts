import { isDraft, listPublicCommunes } from "@/config/communes";
import { getCommuneData } from "@/data/communes";
import { regionalFinances } from "@/data/national/regional-finances";
import { nationalSource } from "@/data/national/sources";
import type { FinanceCommune } from "@/lib/finances";
import type { DataSource, RegionalFinances } from "@/types";

/*
 * Comparador de finanzas (/finanzas). No tiene datos propios: lee el balance y
 * el presupuesto aprobado de cada comuna publicada, así que una comuna nueva
 * entra sola y nunca muestra una cifra distinta de la de su página.
 */

/** Con una sola comuna no hay nada que comparar. */
const MIN_COMMUNES = 2;

const comparable = () =>
  listPublicCommunes().filter(
    (c) => c.features.balance && getCommuneData(c.id).communeBalance !== null
  );

/** La página existe cuando hay al menos dos comunas que comparar. */
export const financesAvailable = (): boolean =>
  comparable().length >= MIN_COMMUNES;

/** Solo se ofrece a los buscadores con dos comunas ya publicadas. */
export const financesIndexable = (): boolean =>
  comparable().filter((c) => !isDraft(c)).length >= MIN_COMMUNES;

/** Comunas que se pueden comparar, en orden alfabético. */
export function getFinanceCommunes(): FinanceCommune[] {
  return comparable()
    .map((commune) => {
      const { communeBalance, approvedBudgets } = getCommuneData(commune.id);
      return {
        id: commune.id,
        name: commune.name,
        region: commune.region,
        accounts: communeBalance!.accounts.map((a) => ({
          year: a.year,
          incomeK: a.incomeK,
          ownIncomeK: a.ownIncomeK,
          commonFundK: a.commonFundK,
          spendingK: a.spendingK,
          population: a.population,
        })),
        census: communeBalance!.census,
        budgets: approvedBudgets,
      };
    })
    .sort((a, b) => a.name.localeCompare(b.name, "es"));
}

export const getRegionalFinances = (): RegionalFinances[] => regionalFinances;

/** Fuentes de las cifras de una comuna: su balance y cada presupuesto. */
export function getFinanceSources(communeId: string): {
  accounts: DataSource | null;
  budgets: Map<string, DataSource>;
} {
  const { sources, communeBalance, approvedBudgets } = getCommuneData(communeId);
  const find = (id: string | undefined) => sources.find((s) => s.id === id);
  return {
    accounts: find(communeBalance?.sourceIds.finances) ?? null,
    budgets: new Map(
      approvedBudgets.flatMap((b) => {
        const source = find(b.sourceId);
        return source ? [[b.sourceId, source] as const] : [];
      })
    ),
  };
}

/** Fuentes comunes a todas las comunas: finanzas, población y su omisión. */
export const getSharedFinanceSources = (): DataSource[] => [
  nationalSource("bcn-reporte-comunal"),
  nationalSource("cl-sinim"),
  nationalSource("cl-ine-proyecciones"),
];
