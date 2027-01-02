import { ArrowDownToLineIcon, ArrowUpFromLineIcon } from "lucide-react";

import { SourceBadge } from "@/components/shared/source-badge";
import { Card, CardContent } from "@/components/ui/card";
import { cn } from "@/lib/utils";
import type { BudgetDocumentIndexRow, DataSource } from "@/types";

const areaLabels: Record<string, string> = {
  municipal: "Municipal",
  salud: "Salud",
};

interface BudgetIndexSectionProps {
  rows: BudgetDocumentIndexRow[];
  source: DataSource | null;
}

/**
 * Informes mensuales de ingresos y gastos, mes por mes, con enlace al
 * documento oficial. Las cifras resumidas viven en BudgetSection.
 */
export function BudgetIndexSection({ rows, source }: BudgetIndexSectionProps) {
  if (rows.length === 0) return null;

  const months = [...new Set(rows.map((r) => r.monthNumber))].sort(
    (a, b) => a - b
  );
  const areas = [...new Set(rows.map((r) => r.area))];
  const year = rows[0].year;
  const separate = areas.length > 1;
  const find = (month: number, area: string, flow: string) =>
    rows.find(
      (r) =>
        r.monthNumber === month && r.area === area && r.flowType === flow
    );

  return (
    <section className="mt-12">
      <h2 className="text-xl font-bold">
        Los informes de ingresos y gastos, mes por mes
      </h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Cada mes el municipio publica cuánto dinero entró (ingresos) y cuánto
        salió (gastos)
        {separate && ", por separado para el área municipal y el área de salud"}.
        Aquí están los {rows.length} informes de {year} disponibles hasta ahora,
        con enlace directo al documento oficial.
      </p>

      <div className={cn("mt-4 grid gap-4", separate && "sm:grid-cols-2")}>
        {areas.map((area) => (
          <Card key={area} className="gap-0 py-5">
            <CardContent className="px-5">
              <h3 className="mb-3 font-bold text-primary">
                Área {areaLabels[area] ?? area}
              </h3>
              {/* Con una sola área, los meses se reparten a lo ancho. */}
              <ul
                className={cn(
                  separate
                    ? "divide-y"
                    : "grid gap-x-10 sm:grid-cols-2 lg:grid-cols-3 [&>li]:border-t"
                )}
              >
                {months.map((month) => {
                  const ingresos = find(month, area, "ingresos");
                  const gastos = find(month, area, "gastos");
                  const monthName = (ingresos ?? gastos)?.monthName ?? "";
                  return (
                    <li
                      key={month}
                      className="flex flex-wrap items-center justify-between gap-2 py-2"
                    >
                      <span className="text-sm font-semibold">{monthName}</span>
                      <span className="flex flex-wrap gap-2">
                        {ingresos && (
                          <a
                            href={ingresos.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-brand-teal/10 px-3 text-xs font-bold text-brand-teal-ink hover:bg-brand-teal-ink hover:text-background"
                          >
                            <ArrowDownToLineIcon className="size-3.5" />
                            Ingresos
                          </a>
                        )}
                        {gastos && (
                          <a
                            href={gastos.url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex min-h-8 items-center gap-1.5 rounded-full bg-brand-terracotta/10 px-3 text-xs font-bold text-brand-terracotta-ink hover:bg-brand-terracotta-ink hover:text-background"
                          >
                            <ArrowUpFromLineIcon className="size-3.5" />
                            Gastos
                          </a>
                        )}
                      </span>
                    </li>
                  );
                })}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>

      <p className="mt-4 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
        El informe acumulado más reciente ya está resumido en cifras en{" "}
        <a href="#presupuesto" className="font-semibold text-brand-teal-ink underline underline-offset-2">
          el presupuesto, en simple
        </a>
        . Los demás informes los dejamos con acceso directo al documento
        oficial.
      </p>

      {source && <SourceBadge source={source} className="mt-3" />}
    </section>
  );
}
