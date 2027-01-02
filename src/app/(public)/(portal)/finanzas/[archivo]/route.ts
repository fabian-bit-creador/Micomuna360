import { csvResponse, origin, originColumns } from "@/lib/csv";
import { compareAccounts, compareBudgets, latestEstimate } from "@/lib/finances";
import {
  financesAvailable,
  getFinanceCommunes,
  getFinanceSources,
} from "@/lib/repositories";

/* Las cifras del comparador como datos abiertos, cada fila con su fuente. */
export const dynamicParams = false;

const files = ["ingresos-y-gastos.csv", "presupuestos.csv"] as const;

export function generateStaticParams() {
  return financesAvailable() ? files.map((archivo) => ({ archivo })) : [];
}

export async function GET(
  _request: Request,
  { params }: RouteContext<"/finanzas/[archivo]">
) {
  const { archivo } = await params;
  if (!financesAvailable()) {
    return new Response("No encontrado", { status: 404 });
  }
  const communes = getFinanceCommunes();

  if (archivo === "ingresos-y-gastos.csv") {
    return csvResponse("finanzas-municipales-ingresos-y-gastos.csv", [
      [
        "comuna", "region", "anio", "ingresos_miles_de_pesos", "recaudacion_propia_miles_de_pesos",
        "fondo_comun_miles_de_pesos", "gastos_miles_de_pesos", "poblacion_estimada", "personas_censo",
        "anio_censo", "ingresos_por_habitante_pesos", "ingresos_por_persona_censada_pesos", ...originColumns,
      ],
      ...communes.flatMap((c) =>
        c.accounts.map((a) => [
          c.name,
          c.region,
          a.year,
          a.incomeK,
          a.ownIncomeK,
          a.commonFundK,
          a.spendingK,
          a.population,
          c.census.population,
          c.census.year,
          compareAccounts([c], a.year, "habitante").rows[0]?.income,
          compareAccounts([c], a.year, "censada").rows[0]?.income,
          ...origin(getFinanceSources(c.id).accounts),
        ])
      ),
    ]);
  }

  return csvResponse("finanzas-municipales-presupuestos.csv", [
    [
      "comuna", "region", "anio", "presupuesto_aprobado_miles_de_pesos", "poblacion_estimada",
      "anio_poblacion_estimada", "personas_censo", "anio_censo", "presupuesto_por_habitante_pesos",
      "presupuesto_por_persona_censada_pesos", "documento", "documento_url", "fecha_documento", ...originColumns,
    ],
    ...communes.flatMap((c) =>
      c.budgets.map((b) => [
        c.name,
        c.region,
        b.year,
        b.totalK,
        latestEstimate(c)?.population,
        latestEstimate(c)?.year,
        c.census.population,
        c.census.year,
        compareBudgets([c], b.year, "habitante").rows[0]?.value,
        compareBudgets([c], b.year, "censada").rows[0]?.value,
        b.documentName,
        b.documentUrl,
        b.documentDate,
        ...origin(getFinanceSources(c.id).budgets.get(b.sourceId)),
      ])
    ),
  ]);
}
