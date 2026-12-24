import { formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";

interface SplitBarsProps {
  /** Nombre de las dos partes, en el orden en que se apilan. */
  parts: [string, string];
  items: { id: string; label: string; values: [number, number] }[];
  /** Qué mide el gráfico; se usa como título accesible. */
  caption: string;
  className?: string;
}

const partColors = ["bg-[var(--series-1)]", "bg-[var(--series-2)]"];

/**
 * Cantidades por categoría, cada barra partida en dos. Todas las barras
 * comparten escala y línea base, y cada fila lleva escritos el total y sus
 * dos partes: se lee completa sin mirar los colores.
 */
export function SplitBars({ parts, items, caption, className }: SplitBarsProps) {
  const max = Math.max(...items.map(({ values: [a, b] }) => a + b), 1);
  return (
    <figure className={cn("m-0", className)}>
      <figcaption className="sr-only">{caption}</figcaption>
      <ul aria-hidden="true" className="mb-3 flex flex-wrap gap-x-5 gap-y-1 text-sm">
        {parts.map((part, i) => (
          <li key={part} className="flex items-center gap-2">
            <span className={cn("size-3 rounded-[2px]", partColors[i])} />
            {part}
          </li>
        ))}
      </ul>
      <ul className="divide-y border-y">
        {items.map(({ id, label, values }) => (
          <li
            key={id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-2.5 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_4rem] md:gap-x-6"
          >
            <span className="text-sm">
              <span className="font-semibold text-foreground">{label}</span>
              <span className="block text-xs text-muted-foreground">
                {values.map((v, i) => `${parts[i]}: ${formatNumber(v)}`).join(" · ")}
              </span>
            </span>
            <span className="text-right text-sm font-bold text-primary tabular-nums md:order-3">
              {formatNumber(values[0] + values[1])}
            </span>
            <span
              aria-hidden="true"
              className="col-span-2 flex gap-0.5 border-l border-input md:order-2 md:col-span-1"
            >
              {values.map(
                (v, i) =>
                  v > 0 && (
                    <span
                      key={parts[i]}
                      className={cn("block h-3 last:rounded-r-sm", partColors[i])}
                      style={{ width: `${(v / max) * 100}%` }}
                    />
                  )
              )}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
