import { ArrowDownIcon } from "lucide-react";

import { latest } from "@/components/indicators/context-card";
import { formatIndicatorValue } from "@/lib/format";
import type { ContextIndicator } from "@/types";

/**
 * Las cifras de la página de un vistazo: el último valor de cada indicador y,
 * al lado, el promedio de las comunas de la región en el mismo año. Cada una
 * baja a su detalle. Sin flechas de «mejor» o «peor»: son contexto.
 */
export function KeyFigures({
  indicators,
  regionLabel,
}: {
  indicators: ContextIndicator[];
  regionLabel: string;
}) {
  const figures = indicators.flatMap((indicator) => {
    const current = latest(indicator.series);
    if (!current) return [];
    const region = indicator.regional?.find((r) => r.year === current.year);
    return [{ indicator, current, region: region?.value ?? null }];
  });
  if (figures.length === 0) return null;
  return (
    <section aria-labelledby="de-un-vistazo" className="mb-12">
      <h2 id="de-un-vistazo" className="text-2xl font-bold md:text-3xl">
        De un vistazo
      </h2>
      <p className="mt-1 mb-4 text-sm text-muted-foreground">
        El último dato oficial de cada tema y el promedio de las comunas de la{" "}
        {regionLabel} en el mismo año.
      </p>
      <div className="overflow-hidden rounded-lg border bg-card">
        <ul className="-mr-px -mb-px grid sm:grid-cols-2 lg:grid-cols-3">
          {figures.map(({ indicator, current, region }) => (
            <li key={indicator.id} className="border-r border-b">
              <a
                href={`#${indicator.id}`}
                className="group flex h-full flex-col px-5 py-4 transition-colors hover:bg-accent"
              >
                <span className="flex items-start justify-between gap-2 text-sm font-semibold text-foreground">
                  {indicator.title}
                  <ArrowDownIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                  />
                </span>
                <span className="mt-2 block text-3xl font-semibold text-primary">
                  {formatIndicatorValue(current.value, indicator.unit)}
                </span>
                <span className="mt-1 block text-xs text-muted-foreground">
                  {current.year}
                  {region !== null &&
                    ` · promedio regional ${formatIndicatorValue(region, indicator.unit)}`}
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
