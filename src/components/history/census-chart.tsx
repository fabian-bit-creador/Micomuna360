import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Población en cada censo. Las columnas van a la distancia que separa a los
 * censos en el tiempo (entre 2002 y 2017 pasaron quince años), parten en cero
 * y llevan su cifra escrita.
 */
export function CensusChart({
  census,
  caption,
}: {
  census: { year: number; population: number }[];
  caption: string;
}) {
  const first = census[0].year;
  const span = census[census.length - 1].year - first || 1;
  const max = Math.max(...census.map((c) => c.population));
  return (
    <figure className="m-0">
      <figcaption className="sr-only">{caption}</figcaption>
      <div className="border-b border-input px-6">
        <ol className="relative h-64">
          {census.map((c, i) => (
            <li
              key={c.year}
              className="absolute bottom-0 flex h-full w-12 -translate-x-1/2 flex-col items-center justify-end"
              style={{ left: `${((c.year - first) / span) * 100}%` }}
            >
              <span
                className={cn(
                  "font-display text-sm font-bold text-primary",
                  /* Censos seguidos: en el celular la cifra sube un renglón
                     para no topar con la de al lado. */
                  census[i + 1]?.year - c.year < 10 && "max-sm:mb-4"
                )}
              >
                {formatNumber(c.population)}
              </span>
              <span
                aria-hidden="true"
                className="mt-1 block w-8 rounded-t-sm bg-[var(--chart-2)] sm:w-10"
                style={{ height: `${(c.population / max) * 82}%` }}
              />
              <span className="absolute top-full mt-1.5 text-sm text-muted-foreground">
                {c.year}
              </span>
            </li>
          ))}
        </ol>
      </div>
      <div aria-hidden="true" className="h-8" />
    </figure>
  );
}
