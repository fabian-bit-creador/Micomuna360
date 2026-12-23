import { formatClp, formatClpCompact } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface PerScalePart {
  id: string;
  label: string;
  /** Monto en pesos. */
  value: number;
}

/** Escala de la comparación: $100.000, una cifra que se entiende en pesos. */
export const SCALE = 100_000;
/** Los montos se redondean a $100 para leerse fácil. */
const STEP = 100;

/**
 * «$53.500 de cada $100.000»: la parte de un total en la escala de la
 * página, redondeada a $100, que es como se lee en voz alta.
 */
export function perScale(part: number, whole: number): string {
  if (whole <= 0) return formatClp(0);
  return formatClp(Math.round(((part / whole) * SCALE) / STEP) * STEP);
}

/**
 * Reparte $100.000 entre las partes, en pasos de $100, con el método del
 * mayor resto: los montos suman exactamente $100.000, que es lo que el
 * vecino va a comprobar.
 */
export function shareOfScale<T extends { value: number }>(
  parts: T[]
): (T & { share: number })[] {
  const units = SCALE / STEP;
  const total = parts.reduce((sum, p) => sum + p.value, 0);
  if (total <= 0) return parts.map((p) => ({ ...p, share: 0 }));
  const raw = parts.map((p) => (p.value / total) * units);
  const shares = raw.map(Math.floor);
  let missing = units - shares.reduce((a, b) => a + b, 0);
  const order = raw
    .map((r, i) => ({ i, rest: r - Math.floor(r) }))
    .sort((a, b) => b.rest - a.rest);
  for (const { i } of order) {
    if (missing <= 0) break;
    shares[i] += 1;
    missing -= 1;
  }
  return parts.map((p, i) => ({ ...p, share: shares[i] * STEP }));
}

/**
 * «De cada $100.000»: cuánto de cada $100.000 pagados se fue a cada tipo de
 * gasto. Las partes de menos de $2.000 se juntan en «Otros gastos» para que
 * la lista se lea de un vistazo. Un solo tono: el trabajo del color aquí es la
 * magnitud, y la cifra va escrita en cada fila.
 */
export function PerScale({
  parts,
  othersLabel = "Otros gastos",
  caption,
  className,
}: {
  parts: PerScalePart[];
  othersLabel?: string;
  caption: string;
  className?: string;
}) {
  const withShares = shareOfScale(parts).sort((a, b) => b.value - a.value);
  const threshold = SCALE * 0.02;
  const main = withShares.filter((p) => p.share >= threshold);
  const small = withShares.filter((p) => p.share < threshold);
  const rows =
    small.length > 1
      ? [
          ...main,
          {
            id: "otros",
            label: othersLabel,
            value: small.reduce((sum, p) => sum + p.value, 0),
            share: small.reduce((sum, p) => sum + p.share, 0),
            detail: small.map((p) => p.label).join(" · "),
          },
        ]
      : withShares;
  const largest = Math.max(...rows.map((r) => r.share), 1);

  return (
    <figure className={cn("m-0", className)}>
      <figcaption className="sr-only">{caption}</figcaption>
      <ul className="divide-y border-y">
        {rows.map((row) => (
          <li
            key={row.id}
            className="grid grid-cols-[5.5rem_minmax(0,1fr)] items-center gap-x-4 gap-y-1.5 py-3 md:grid-cols-[6.5rem_minmax(0,17rem)_minmax(0,1fr)_8rem] md:gap-x-6"
          >
            <span className="text-xl leading-none font-bold text-primary md:text-2xl">
              {formatClp(row.share)}
            </span>
            <div className="min-w-0 text-sm">
              <span className="font-semibold text-foreground">{row.label}</span>
              {"detail" in row && row.detail && (
                <span className="block text-xs text-muted-foreground">
                  {row.detail}
                </span>
              )}
            </div>
            {/* Barras desde la misma línea base; la más larga es la mayor. */}
            <div className="col-start-2 border-l border-input md:col-start-auto">
              <div
                className="h-3 rounded-r-sm bg-[var(--chart-2)]"
                style={{ width: `${Math.max((row.share / largest) * 100, 0.8)}%` }}
              />
            </div>
            <span className="col-start-2 text-xs text-muted-foreground tabular-nums md:col-start-auto md:text-right md:text-sm">
              <span aria-hidden="true">{formatClpCompact(row.value)}</span>
              <span className="sr-only">{formatClp(row.value)}</span>
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
