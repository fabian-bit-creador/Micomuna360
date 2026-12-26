import { CompareDots } from "@/components/data/compare-dots";
import { formatPercent } from "@/lib/format";
import { categoryLabels, categoryMeanings, stageLabels } from "@/lib/schools";
import type { PerformanceCategories, PerformanceCategory } from "@/types";

const order = Object.keys(categoryLabels) as PerformanceCategory[];
const stages = ["basica", "media"] as const;
const cardClass = "rounded-lg border bg-card p-5 sm:p-6";

/**
 * Cuántos colegios hay en cada categoría de la Agencia, qué significa y cómo
 * cambió. No se nombran colegios aquí: una lista por categoría sería un
 * ranking. La de cada uno está en su ficha.
 */
export function PerformanceSection({
  performance,
  communeName,
}: {
  performance: PerformanceCategories;
  communeName: string;
}) {
  const { schools, country, year, previousYear } = performance;
  const byStage = stages.map((stage) => {
    const own = schools.filter((s) => s.stage === stage);
    const compared = own.flatMap((s) => {
      const before = s.history.find((h) => h.year === previousYear)?.category;
      return before ? [order.indexOf(before) - order.indexOf(s.category)] : [];
    });
    const change = (id: string, label: string, count: number, region: number) => ({
      id: `${stage}-${id}`,
      label: `${stageLabels[stage]}: ${label}`,
      detail: `${count} de ${compared.length} colegios`,
      commune: (count / compared.length) * 100,
      region,
    });
    return {
      stage,
      total: own.length,
      count: (c: PerformanceCategory) => own.filter((s) => s.category === c).length,
      changes: [
        change("sube", "subieron", compared.filter((d) => d > 0).length, country[stage].up),
        change("igual", "siguen igual", compared.filter((d) => d === 0).length, country[stage].same),
        change("baja", "bajaron", compared.filter((d) => d < 0).length, country[stage].down),
      ],
    };
  });
  const max = Math.max(...byStage.flatMap((s) => order.map(s.count)));
  const expected = byStage.map((s) => s.count("alto") + s.count("medio"));

  return (
    <section id="categoria" className="mt-14 scroll-mt-24">
      <h2 className="text-2xl font-bold md:text-3xl">
        Cómo los evalúa la Agencia de Calidad
      </h2>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        La Agencia ubica a cada colegio en una de cuatro categorías, según si
        logra lo esperado para su contexto. Lo compara sobre todo con su propia
        historia: no es una nota ni un lugar en una lista.
      </p>
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <h3 className="text-xl font-bold text-primary">
            Las cuatro categorías en {year}
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Logran lo esperado o más {expected[0]} de {byStage[0].total} colegios
            con enseñanza básica y {expected[1]} de {byStage[1].total} con
            enseñanza media.
          </p>
          <ul className="mt-4 divide-y border-y">
            {order.map((category) => (
              <li key={category} className="py-3">
                <p className="text-sm">
                  <strong className="text-foreground">
                    {categoryLabels[category]}.
                  </strong>{" "}
                  <span className="text-muted-foreground">
                    {categoryMeanings[category]}
                  </span>
                </p>
                <dl className="mt-2 space-y-1.5">
                  {byStage.map(({ stage, count }) => (
                    <div key={stage} className="flex items-center gap-3 text-sm">
                      <dt className="w-12 shrink-0">{stageLabels[stage]}</dt>
                      <dd className="flex min-w-0 flex-1 items-center gap-2">
                        <span
                          aria-hidden="true"
                          className="block h-3 rounded-r-sm border-l border-input bg-[var(--chart-2)]"
                          style={{ width: `${(count(category) / max) * 80}%` }}
                        />
                        <span className="font-bold text-primary tabular-nums">
                          {count(category)}
                        </span>
                      </dd>
                    </div>
                  ))}
                </dl>
              </li>
            ))}
          </ul>
          <p className="mt-3 text-xs text-muted-foreground">
            Las escuelas especiales y de adultos no reciben categoría. No tener
            una no es estar en «Insuficiente».
          </p>
        </div>
        <div className={cardClass}>
          <h3 className="text-xl font-bold text-primary">
            ¿Qué cambió desde {previousYear}?
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Es la primera entrega en siete años, así que mide un cambio largo,
            con pandemia incluida.
          </p>
          <CompareDots
            className="mt-3"
            rowHeader="Enseñanza y cambio"
            communeName={communeName}
            regionLabel="País"
            caption={`Colegios que subieron, siguen igual o bajaron de categoría entre ${previousYear} y ${year}, en ${communeName} y en el país.`}
            format={formatPercent}
            rows={byStage.flatMap((s) => s.changes)}
          />
          <p className="mt-3 text-xs text-muted-foreground">
            La categoría sale de los resultados de {performance.resultsUntil - 2}{" "}
            a {performance.resultsUntil}: dos tercios son aprendizajes, medidos
            con el Simce, y un tercio, convivencia, asistencia y otros
            indicadores.
          </p>
          <a
            href="#buscar"
            className="mt-1 inline-flex min-h-11 items-center text-sm font-semibold text-brand-teal-ink underline underline-offset-4"
          >
            Ver la categoría de un colegio
          </a>
        </div>
      </div>
    </section>
  );
}
