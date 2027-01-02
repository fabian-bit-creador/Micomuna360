import { cn } from "@/lib/utils";

export interface WholePart {
  id: string;
  label: string;
  value: number;
  /** Cifra de la parte, ya escrita: "$35,7 mil millones". */
  amount: string;
  /** Monto exacto para el lector de pantalla. */
  exact?: string;
  detail?: string;
}

/* Color fijo por posición de la lista (nunca por tamaño) y el texto que se
   lee encima: blanco, o casi negro sobre el amarillo. */
const fills = [
  { bg: "var(--series-1)", ink: "#ffffff" },
  { bg: "var(--series-2)", ink: "#0b1f1d" },
  { bg: "var(--series-3)", ink: "#2a1e00" },
  { bg: "var(--series-4)", ink: "#ffffff" },
];

/**
 * Un todo y sus partes (máximo cuatro): una sola barra segmentada, con el
 * porcentaje adentro cuando cabe, y debajo la lista con nombre, porcentaje y
 * monto de cada parte. La lista es también la alternativa accesible.
 */
export function WholeBar({
  parts,
  caption,
  className,
}: {
  parts: WholePart[];
  caption: string;
  className?: string;
}) {
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  if (total <= 0 || parts.length > fills.length) return null;
  const rows = parts.map((p, i) => ({
    ...p,
    fill: fills[i],
    percent: (p.value / total) * 100,
  }));
  const pct = (n: number) =>
    `${n.toLocaleString("es-CL", { maximumFractionDigits: 0 })} %`;

  return (
    <figure className={cn("m-0", className)}>
      <figcaption className="sr-only">{caption}</figcaption>
      <div aria-hidden="true" className="flex h-9 gap-0.5">
        {rows
          .filter((r) => r.value > 0)
          .map((r) => (
            <div
              key={r.id}
              title={`${r.label}: ${pct(r.percent)} (${r.amount})`}
              className={cn(
                "flex min-w-1 items-center rounded-sm text-sm font-bold whitespace-nowrap",
                /* En una parte angosta la cifra va centrada: con margen no cabe. */
                r.percent < 16 ? "justify-center" : "px-2.5"
              )}
              style={{
                flex: `${r.percent} 1 0`,
                background: r.fill.bg,
                color: r.fill.ink,
              }}
            >
              {r.percent >= 10 && pct(r.percent)}
            </div>
          ))}
      </div>
      <ul className="mt-4 divide-y border-y">
        {rows.map((r) => (
          <li key={r.id} className="flex items-start gap-3 py-2.5 text-sm">
            <span
              aria-hidden="true"
              className="mt-1 size-3 shrink-0 rounded-sm"
              style={{ background: r.fill.bg }}
            />
            <span className="min-w-0 flex-1">
              <span className="font-semibold text-foreground">{r.label}</span>
              {r.detail && (
                <span className="block text-xs text-muted-foreground">
                  {r.detail}
                </span>
              )}
            </span>
            <span className="w-12 shrink-0 text-right text-muted-foreground tabular-nums">
              {pct(r.percent)}
            </span>
            <span className="w-28 shrink-0 text-right font-semibold text-primary tabular-nums sm:w-36">
              <span aria-hidden={r.exact ? "true" : undefined}>{r.amount}</span>
              {r.exact && <span className="sr-only">{r.exact}</span>}
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
