import { cn } from "@/lib/utils";

export interface BarListItem {
  id: string;
  label: string;
  detail?: string;
  value: number;
  /** La cifra ya escrita: «93» o «44 %». */
  amount: string;
}

/**
 * Una magnitud por fila, con la barra bajo su nombre: cabe en fichas
 * angostas y en el celular. Un solo tono, todas desde la misma línea base y
 * la cifra siempre escrita. Con `whole`, la barra se lee sobre un 100 %.
 */
export function BarList({
  items,
  caption,
  whole = false,
  max: sharedMax,
  className,
}: {
  items: BarListItem[];
  /** Qué mide el gráfico; se usa como título accesible. */
  caption: string;
  whole?: boolean;
  /** El mayor de varias listas que se leen juntas, para que compartan escala. */
  max?: number;
  className?: string;
}) {
  const max = whole
    ? 100
    : (sharedMax ?? Math.max(...items.map((i) => i.value), 1));
  return (
    <figure className={cn("m-0", className)}>
      <figcaption className="sr-only">{caption}</figcaption>
      <ul className="divide-y border-y">
        {items.map((item) => (
          <li
            key={item.id}
            className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-4 gap-y-1.5 py-2.5"
          >
            <span className="text-sm">
              <span className="font-semibold text-foreground">{item.label}</span>
              {item.detail && (
                <span className="block text-xs text-muted-foreground">
                  {item.detail}
                </span>
              )}
            </span>
            <span className="text-right font-bold text-primary tabular-nums">
              {item.amount}
            </span>
            <span
              aria-hidden="true"
              className={cn(
                "col-span-2 block h-3 rounded-r-sm border-l border-input",
                whole && "bg-muted"
              )}
            >
              <span
                className="block h-full rounded-r-sm bg-[var(--chart-2)]"
                style={{ width: `${(item.value / max) * 100}%` }}
              />
            </span>
          </li>
        ))}
      </ul>
    </figure>
  );
}
