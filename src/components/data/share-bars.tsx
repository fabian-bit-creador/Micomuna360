import type { ReactNode } from "react";

import { formatPercent } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface ShareRow {
  id: string;
  label: string;
  /** Enlace del nombre, si la fila tiene una ficha. */
  href?: string;
  /** Porcentaje de cada parte; lo que falta para 100 es `rest`. */
  values: [number, number];
  /** Valor de comparación para el total, de 0 a 100. */
  reference?: number;
  detail?: ReactNode;
}

interface ShareBarsProps {
  /** Nombre de las dos partes, en el orden en que se apilan. */
  parts: [string, string];
  /** Nombre de lo que falta para 100. */
  rest: string;
  /** Qué es la marca vertical, si las filas la llevan. */
  referenceLabel?: string;
  rows: ShareRow[];
  /** Qué mide el gráfico; se usa como título accesible. */
  caption: string;
  className?: string;
}

const fills = [
  { bg: "var(--series-1)", ink: "#ffffff" },
  { bg: "var(--series-2)", ink: "#0b1f1d" },
];

/**
 * Varios grupos sobre la misma barra de 100 %: dos partes con identidad y el
 * resto en gris. El total va escrito a la derecha y cada parte lleva su cifra
 * adentro (y en texto para el lector de pantalla), así que se lee completo
 * sin mirar los colores. Una marca vertical puede señalar con qué se compara.
 */
export function ShareBars({
  parts,
  rest,
  referenceLabel,
  rows,
  caption,
  className,
}: ShareBarsProps) {
  return (
    <figure className={cn("m-0", className)}>
      <figcaption className="sr-only">{caption}</figcaption>
      <ul
        aria-hidden="true"
        className="mb-2 flex flex-wrap gap-x-4 gap-y-1 text-sm"
      >
        {parts.map((part, i) => (
          <li key={part} className="flex items-center gap-2">
            <span
              className="size-3 rounded-[2px]"
              style={{ background: fills[i].bg }}
            />
            {part}
          </li>
        ))}
        <li className="flex items-center gap-2">
          <span className="size-3 rounded-[2px] border border-input bg-muted" />
          {rest}
        </li>
        {referenceLabel && (
          <li className="flex items-center gap-2">
            <span className="h-4 w-0.5 bg-foreground" />
            {referenceLabel}
          </li>
        )}
      </ul>
      <ul className="divide-y border-y">
        {rows.map((row) => (
          <li key={row.id} className="py-3">
            <div className="flex items-baseline justify-between gap-3">
              {row.href ? (
                <a
                  href={row.href}
                  className="-my-2 inline-block py-2 text-sm font-semibold text-foreground underline decoration-dotted underline-offset-4 hover:text-brand-teal-ink"
                >
                  {row.label}
                </a>
              ) : (
                <span className="text-sm font-semibold text-foreground">
                  {row.label}
                </span>
              )}
              <span className="shrink-0 font-bold text-primary tabular-nums">
                {formatPercent(row.values[0] + row.values[1])}
              </span>
            </div>
            <div aria-hidden="true" className="relative mt-1.5">
              <div className="flex h-6 overflow-hidden rounded-sm bg-muted">
                {row.values.map((value, i) => (
                  <span
                    key={parts[i]}
                    className="flex items-center overflow-hidden border-r-2 border-card pl-2 text-xs font-bold"
                    style={{
                      width: `${value}%`,
                      background: fills[i].bg,
                      color: fills[i].ink,
                      paddingLeft: value < 10 ? 0 : undefined,
                    }}
                  >
                    {/* Fondo propio y por delante: la marca no tapa la cifra. */}
                    {value >= 10 && (
                      <span
                        className="relative z-10 leading-none"
                        style={{ background: fills[i].bg }}
                      >
                        {formatPercent(value)}
                      </span>
                    )}
                  </span>
                ))}
              </div>
              {row.reference !== undefined && (
                <span
                  className="absolute -inset-y-1 w-0.5 -translate-x-1/2 bg-foreground ring-1 ring-card"
                  style={{ left: `${row.reference}%` }}
                />
              )}
            </div>
            {/* Una parte muy chica no alcanza a llevar su cifra: va escrita. */}
            <p
              className={
                row.values.some((v) => v < 10)
                  ? "mt-1.5 text-xs text-muted-foreground"
                  : "sr-only"
              }
            >
              {parts
                .map((part, i) => `${part}: ${formatPercent(row.values[i])}`)
                .join(", ")}
            </p>
            {row.detail && (
              <div className="mt-2 text-sm text-muted-foreground">
                {row.detail}
              </div>
            )}
          </li>
        ))}
      </ul>
    </figure>
  );
}
