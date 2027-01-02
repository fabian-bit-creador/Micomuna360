import { cn } from "@/lib/utils";

export interface CompareRow {
  id: string;
  label: string;
  /** Precisión breve bajo el nombre. */
  detail?: string;
  /** Valores entre `min` y `max`. */
  commune: number;
  region: number;
}

/**
 * Comuna y región sobre la misma escala: un punto para cada una y una línea
 * que las une, para ver la distancia de un vistazo. Las cifras van escritas a
 * la derecha, en columnas con encabezado, así que el color no es la única
 * pista y se lee igual como tabla.
 */
export function CompareDots({
  rows,
  min = 0,
  max = 100,
  format,
  communeName,
  regionLabel,
  rowHeader,
  caption,
  className,
}: {
  rows: CompareRow[];
  /** Inicio de la escala: en puntajes (Simce) el cero no existe. */
  min?: number;
  max?: number;
  format: (value: number) => string;
  communeName: string;
  regionLabel: string;
  /** Qué son las filas, para el encabezado de la tabla. */
  rowHeader: string;
  caption: string;
  className?: string;
}) {
  const at = (v: number) => `${Math.min(Math.max((v - min) / (max - min), 0), 1) * 100}%`;
  return (
    <table className={cn("w-full border-collapse text-sm", className)}>
      <caption className="sr-only">{caption}</caption>
      <thead>
        <tr className="border-b text-xs text-muted-foreground">
          <th scope="col" className="py-2 text-left font-semibold">
            <span className="sr-only">{rowHeader}</span>
          </th>
          <th scope="col" className="w-[1%] py-2 pl-4 text-right font-semibold whitespace-nowrap max-[359px]:pl-2 max-[359px]:whitespace-normal">
            <span
              aria-hidden="true"
              className="mr-1.5 inline-block size-2.5 rounded-full bg-[var(--chart-2)]"
            />
            {communeName}
          </th>
          <th scope="col" className="w-[1%] py-2 pl-4 text-right font-semibold whitespace-nowrap max-[359px]:pl-2">
            <span
              aria-hidden="true"
              className="mr-1.5 inline-block size-2.5 rounded-full border-2 border-muted-foreground bg-card"
            />
            {regionLabel}
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className="border-b last:border-0">
            <th scope="row" className="py-3 text-left font-semibold">
              {r.label}
              {r.detail && (
                <span className="block text-xs font-normal text-muted-foreground">
                  {r.detail}
                </span>
              )}
              <span
                aria-hidden="true"
                className="relative mt-2 mr-1.5 ml-1.5 block h-3"
              >
                <span className="absolute inset-x-0 top-1/2 h-px bg-border" />
                <span
                  className="absolute top-1/2 h-0.5 -translate-y-1/2 bg-muted-foreground/50"
                  style={{
                    left: at(Math.min(r.commune, r.region)),
                    right: `calc(100% - ${at(Math.max(r.commune, r.region))})`,
                  }}
                />
                <span
                  className="absolute top-1/2 size-3 -translate-1/2 rounded-full border-2 border-muted-foreground bg-card"
                  style={{ left: at(r.region) }}
                />
                <span
                  className="absolute top-1/2 size-3 -translate-1/2 rounded-full bg-[var(--chart-2)] ring-2 ring-card"
                  style={{ left: at(r.commune) }}
                />
              </span>
            </th>
            <td className="py-3 pl-4 text-right align-top max-[359px]:pl-2 whitespace-nowrap font-semibold text-primary tabular-nums">
              {format(r.commune)}
            </td>
            <td className="py-3 pl-4 text-right align-top max-[359px]:pl-2 whitespace-nowrap text-muted-foreground tabular-nums">
              {format(r.region)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
