import type { BudgetWords } from "@/lib/budget";
import { formatClp, formatClpCompact, listInSpanish } from "@/lib/format";
import { cn } from "@/lib/utils";

/**
 * Cómo va el presupuesto del año en una sola barra: lo pagado, lo
 * comprometido o gastado que falta pagar y lo que queda disponible, con una
 * marca de cuánto del año había pasado. Tres pasos de un mismo tono, porque son
 * etapas de la misma plata; cada una va escrita con su monto debajo.
 */
export function BudgetProgress({
  budgeted,
  committed,
  paid,
  elapsed,
  cutoffText,
  words,
  className,
}: {
  budgeted: number;
  /** Incluye lo pagado. */
  committed: number;
  paid: number;
  /** Parte del año transcurrida (0–1). */
  elapsed: number;
  cutoffText: string;
  /** Lo que mide el informe: comprometido o gastado. */
  words: BudgetWords;
  className?: string;
}) {
  if (budgeted <= 0) return null;
  const parts = [
    {
      label: "Pagado",
      hint: "ya salió de la caja",
      value: paid,
      bg: "bg-[var(--chart-2)]",
    },
    {
      ...words.toPay,
      value: Math.max(committed - paid, 0),
      bg: "bg-[color-mix(in_oklab,var(--chart-2)_50%,white)]",
    },
    {
      ...words.free,
      value: Math.max(budgeted - committed, 0),
      bg: "bg-[color-mix(in_oklab,var(--chart-2)_18%,white)]",
    },
  ];
  const pct = (v: number) => (v / budgeted) * 100;
  const year = Math.min(Math.max(elapsed, 0), 1) * 100;

  return (
    <figure className={cn("m-0", className)}>
      <figcaption className="sr-only">
        Presupuesto municipal del año al {cutoffText}:{" "}
        {listInSpanish(parts.map((p) => p.label.toLowerCase()))}.
      </figcaption>
      <div aria-hidden="true" className="relative pt-6">
        {/* La marca del año es una referencia de tiempo, no una meta. */}
        <span
          className="absolute top-0 -translate-x-1/2 text-xs font-semibold whitespace-nowrap text-foreground"
          style={{ left: `${year}%` }}
        >
          {Math.round(year)} % del año
        </span>
        <div className="flex h-9 gap-0.5">
          {parts.map((p) => (
            <div
              key={p.label}
              title={`${p.label}: ${formatClp(p.value)}`}
              className={cn("rounded-sm", p.bg)}
              style={{ flex: `${p.value} 1 0` }}
            />
          ))}
        </div>
        <span
          className="absolute top-4.5 -bottom-1.5 w-0.5 -translate-x-1/2 bg-foreground"
          style={{ left: `${year}%` }}
        />
      </div>
      <dl className="mt-5 grid gap-x-6 gap-y-4 sm:grid-cols-3">
        {parts.map((p) => (
          <div key={p.label} className="relative pl-5.5">
            <dt className="text-sm font-semibold text-foreground">
              <span
                aria-hidden="true"
                className={cn("absolute top-1 left-0 size-3 rounded-sm", p.bg)}
              />
              {p.label}
            </dt>
            <dd>
              <span className="block text-2xl font-semibold text-primary">
                <span aria-hidden="true">{formatClpCompact(p.value)}</span>
                <span className="sr-only">{formatClp(p.value)}</span>
              </span>
              <span className="text-xs text-muted-foreground">
                {Math.round(pct(p.value))} % · {p.hint}
              </span>
            </dd>
          </div>
        ))}
      </dl>
    </figure>
  );
}
