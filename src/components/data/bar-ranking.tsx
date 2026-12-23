import { formatClp, formatClpCompact } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface BarRankingItem {
  /** Identificador estable para la clave de React. */
  id: string;
  /** Etiqueta en lenguaje ciudadano. */
  label: string;
  /** Monto en pesos chilenos. */
  value: number;
  /** Detalle secundario, p. ej. el código de la cuenta. */
  detail?: string;
}

interface BarRankingProps {
  items: BarRankingItem[];
  /** Describe qué mide el gráfico; se usa como resumen accesible. */
  caption: string;
  className?: string;
}

/**
 * Ranking de magnitudes en barras horizontales.
 *
 * Serie única, un solo tono (el trabajo del color es magnitud, no identidad),
 * barras finas con el extremo redondeado y anclado a la línea base, y el
 * valor rotulado en la punta. Se dibuja con HTML y CSS: sin JavaScript, sin
 * librería de gráficos, y legible como lista por un lector de pantalla.
 */
export function BarRanking({ items, caption, className }: BarRankingProps) {
  if (items.length === 0) return null;
  const max = Math.max(...items.map((i) => i.value), 1);

  return (
    <figure className={cn("m-0", className)}>
      <figcaption className="sr-only">{caption}</figcaption>
      <ul className="divide-y border-y">
        {items.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-3 md:grid-cols-[minmax(0,19rem)_minmax(0,1fr)_8rem] md:gap-x-6"
          >
            <span className="text-sm">
              <span className="font-semibold text-foreground">
                {item.label}
              </span>
              {item.detail && (
                <span className="block text-xs text-muted-foreground">
                  {item.detail}
                </span>
              )}
            </span>
            <span className="text-right text-sm font-bold text-primary tabular-nums md:order-3">
              <span aria-hidden="true">{formatClpCompact(item.value)}</span>
              {/* El lector de pantalla recibe el monto exacto, no el redondeo. */}
              <span className="sr-only">{formatClp(item.value)}</span>
            </span>
            {/* Todas las barras parten de la misma línea base. */}
            <span className="col-span-2 block border-l border-input md:order-2 md:col-span-1">
              <span
                className="block h-3 rounded-r-sm bg-[var(--chart-2)]"
                style={{ width: `${Math.max((item.value / max) * 100, 0.8)}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
