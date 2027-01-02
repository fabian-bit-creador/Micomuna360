import type { ApprovedBudget, CommuneBalance, RegionalFinances } from "@/types";

/*
 * Reglas del comparador de finanzas municipales (/finanzas).
 *
 * - Lo que entró y se gastó (años cerrados) y el presupuesto aprobado son
 *   cosas distintas: se comparan por separado y nunca se mezclan.
 * - Las comunas van en orden alfabético. No hay puestos, notas ni puntajes.
 * - A una comuna sin el dato no se le inventa un cero: se nombra aparte.
 * - Las escalas y los años salen de lo que se está mirando, no están fijos.
 */

/** Año cerrado de un municipio, en miles de pesos de ese año. */
export type YearAccounts = Pick<
  CommuneBalance["accounts"][number],
  | "year"
  | "incomeK"
  | "ownIncomeK"
  | "commonFundK"
  | "spendingK"
  | "population"
>;

export interface FinanceCommune {
  id: string;
  name: string;
  region: string;
  accounts: YearAccounts[];
  census: CommuneBalance["census"];
  budgets: ApprovedBudget[];
}

export const measures = [
  { id: "habitante", label: "Por habitante", unit: "por habitante" },
  { id: "censada", label: "Según censo", unit: "por persona censada" },
  { id: "total", label: "En total", unit: "en total" },
] as const;

export type Measure = (typeof measures)[number]["id"];

/** Más comunas que estas no parten todas elegidas: la página se haría eterna. */
export const DEFAULT_SHOWN = 6;

/** Ninguna comuna elegida, que no es lo mismo que no haber elegido aún. */
const NONE = "ninguna";

/**
 * Miles de pesos en la medida elegida, en pesos. Si no hay personas entre
 * quienes repartir no hay cifra (null): ni infinito ni cero.
 */
export function inMeasure(
  thousands: number,
  measure: Measure,
  people: number
): number | null {
  if (measure === "total") return thousands * 1000;
  return people > 0 ? Math.round((thousands * 1000) / people) : null;
}

export interface AccountsRow {
  commune: FinanceCommune;
  /** Las tres partes suman exactamente `income`. */
  income: number;
  own: number;
  commonFund: number;
  other: number;
  spending: number;
  /** Lo gastado por cada peso que entró; null si no entró nada. */
  spentPerPeso: number | null;
  /** Lo que entró menos lo que se gastó, en pesos y en total. */
  result: number;
}

export interface Comparison<Row> {
  rows: Row[];
  /** Comunas elegidas que no tienen ese dato. */
  missing: FinanceCommune[];
}

/** Ingresos y gastos de un año cerrado, en la medida elegida. */
export function compareAccounts(
  communes: FinanceCommune[],
  year: number,
  measure: Measure
): Comparison<AccountsRow> {
  const rows: AccountsRow[] = [];
  const missing: FinanceCommune[] = [];
  for (const commune of communes) {
    const a = commune.accounts.find((x) => x.year === year);
    const people =
      measure === "censada" ? commune.census.population : (a?.population ?? 0);
    const value = (thousands: number) => inMeasure(thousands, measure, people);
    const income = a ? value(a.incomeK) : null;
    if (!a || income === null) {
      missing.push(commune);
      continue;
    }
    const own = value(a.ownIncomeK)!;
    const commonFund = value(a.commonFundK)!;
    rows.push({
      commune,
      income,
      own,
      commonFund,
      /* Por diferencia: así lo que se ve redondeado también suma. */
      other: income - own - commonFund,
      spending: value(a.spendingK)!,
      spentPerPeso: a.incomeK > 0 ? a.spendingK / a.incomeK : null,
      result: (a.incomeK - a.spendingK) * 1000,
    });
  }
  return { rows, missing };
}

export interface BudgetRow {
  commune: FinanceCommune;
  budget: ApprovedBudget;
  value: number;
}

/** Última población estimada que se conoce: la del año cerrado más reciente. */
export function latestEstimate(
  commune: FinanceCommune
): { year: number; population: number } | null {
  const last = commune.accounts.reduce<YearAccounts | null>(
    (best, a) => (best === null || a.year > best.year ? a : best),
    null
  );
  return last && { year: last.year, population: last.population };
}

/** Presupuesto aprobado para un año, en la medida elegida. */
export function compareBudgets(
  communes: FinanceCommune[],
  year: number,
  measure: Measure
): Comparison<BudgetRow> {
  const rows: BudgetRow[] = [];
  const missing: FinanceCommune[] = [];
  for (const commune of communes) {
    const budget = commune.budgets.find((b) => b.year === year);
    const people =
      measure === "censada"
        ? commune.census.population
        : (latestEstimate(commune)?.population ?? 0);
    const value = budget ? inMeasure(budget.totalK, measure, people) : null;
    if (!budget || value === null) missing.push(commune);
    else rows.push({ commune, budget, value });
  }
  return { rows, missing };
}

const descending = (years: Iterable<number>) =>
  [...new Set(years)].sort((a, b) => b - a);

/** Años cerrados con cifras de al menos una comuna, del más reciente atrás. */
export const accountYears = (communes: FinanceCommune[]): number[] =>
  descending(communes.flatMap((c) => c.accounts.map((a) => a.year)));

/** Años con al menos un presupuesto aprobado, del más reciente atrás. */
export const budgetYears = (communes: FinanceCommune[]): number[] =>
  descending(communes.flatMap((c) => c.budgets.map((b) => b.year)));

/**
 * Ingreso por habitante de la comuna del medio de la región. Solo cuando
 * todas las comunas a la vista son de una misma región, y nunca para los
 * montos en total, que dependen del tamaño de cada comuna.
 */
export function regionalMiddle(
  regions: RegionalFinances[],
  communes: FinanceCommune[],
  year: number,
  measure: Measure
): { value: number; region: string; communes: number } | null {
  if (measure === "total" || communes.length === 0) return null;
  const { region } = communes[0];
  if (communes.some((c) => c.region !== region)) return null;
  const reference = regions.find((r) => r.region === region);
  const entry = reference?.incomePerPerson.find((y) => y.year === year);
  if (!reference || !entry) return null;
  return {
    value: measure === "censada" ? entry.census : entry.projection,
    region,
    communes: reference.communes,
  };
}

/** Qué se lee de la marca regional, sin ordenar ni calificar a nadie. */
export function middleReading(rows: AccountsRow[], middle: number): string {
  const count = (test: (income: number) => boolean) =>
    rows.filter((r) => test(r.income)).length;
  const less = count((income) => income < middle);
  const more = count((income) => income > middle);
  const verb = (n: number) => (n === 1 ? "recibió" : "recibieron");
  if (rows.length === 1) {
    const { name } = rows[0].commune;
    if (less) return `${name} recibió menos que eso.`;
    return more ? `${name} recibió más que eso.` : `${name} recibió lo mismo.`;
  }
  if (less === rows.length) return `Las ${less} comunas elegidas recibieron menos.`;
  if (more === rows.length) return `Las ${more} comunas elegidas recibieron más.`;
  return `De las ${rows.length} comunas elegidas, ${less} ${verb(less)} menos y ${more} ${verb(more)} más.`;
}

export interface FinanceView {
  measure: Measure;
  /** Año cerrado que se mira; null si ninguna comuna tiene cifras. */
  year: number | null;
  communes: FinanceCommune[];
}

/**
 * Lo que el vecino eligió, leído del fragmento de la URL
 * (`#medida=…&anio=…&comunas=…`). Lo que no se reconoce se ignora y queda la
 * vista inicial: por habitante, último año y todas las comunas.
 */
export function readView(
  params: URLSearchParams,
  communes: FinanceCommune[]
): FinanceView {
  const years = accountYears(communes);
  const year = Number(params.get("anio"));
  const chosen = params.get("comunas");
  const ids = new Set(chosen?.split(","));
  const known = communes.filter((c) => ids.has(c.id));
  return {
    measure:
      measures.find((m) => m.id === params.get("medida"))?.id ?? measures[0].id,
    year: years.includes(year) ? year : (years[0] ?? null),
    communes:
      known.length > 0 || chosen === NONE
        ? known
        : communes.slice(0, DEFAULT_SHOWN),
  };
}

/** Texto de `comunas` tras marcar o desmarcar una; vacío, la vista inicial. */
export function toggleCommune(
  view: FinanceView,
  communes: FinanceCommune[],
  id: string
): string {
  const on = new Set(view.communes.map((c) => c.id));
  if (!on.delete(id)) on.add(id);
  const next = communes.filter((c) => on.has(c.id)).map((c) => c.id);
  const initial = communes.slice(0, DEFAULT_SHOWN).map((c) => c.id);
  if (next.length === 0) return NONE;
  return next.join() === initial.join() ? "" : next.join();
}
