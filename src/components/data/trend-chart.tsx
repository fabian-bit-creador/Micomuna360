"use client";

import {
  useEffect,
  useId,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
  type PointerEvent,
} from "react";

import { formatIndicatorValue, type IndicatorUnit } from "@/lib/format";
import { cn } from "@/lib/utils";

export interface TrendSeries {
  id: string;
  label: string;
  /** Un valor por año (mismo orden que `years`); null = año sin dato. */
  values: (number | null)[];
  /** La comuna va en el color de marca; la referencia, en gris punteado. */
  tone: "primary" | "reference";
}

interface TrendChartProps {
  years: number[];
  series: TrendSeries[];
  unit: IndicatorUnit;
  /** Qué muestra el gráfico; se usa como título accesible y de la tabla. */
  caption: string;
  className?: string;
}

/* Ancho inicial (servidor); en el navegador se usa el ancho real, así el
   texto del gráfico conserva su tamaño en el celular. */
const DEFAULT_W = 560;
const H = 248;

/** Marcas redondas del eje (3 a 6), que cubren de `lo` a `hi`. */
function niceTicks(lo: number, hi: number): number[] {
  const raw = (hi - lo || 1) / 4;
  const magnitude = 10 ** Math.floor(Math.log10(raw));
  const step =
    ([1, 2, 2.5, 5, 10].find((s) => s * magnitude >= raw) ?? 10) * magnitude;
  const ticks: number[] = [];
  for (let k = Math.floor(lo / step); ; k++) {
    ticks.push(Math.round(k * step * 1000) / 1000);
    if (k * step >= hi) return ticks;
  }
}

/** Cifra del eje: corta y sin decimales de relleno. */
function formatTick(value: number, unit: IndicatorUnit): string {
  const n = value.toLocaleString("es-CL");
  return unit === "percent" ? `${n} %` : unit === "clp" ? `$${n}` : n;
}

/**
 * Evolución de un indicador: la comuna frente a una referencia.
 *
 * Eje único con escala, que parte en cero (no exagera las diferencias),
 * línea de 2px con un lavado suave bajo la comuna. Los años sin dato quedan
 * como un corte rotulado (nunca como cero), la última cifra de cada serie va
 * en la punta y la leyenda nombra ambas series. Con el puntero, el dedo o las
 * flechas del teclado, una guía vertical muestra los valores del año. La
 * misma información está en la tabla.
 */
export function TrendChart({
  years,
  series,
  unit,
  caption,
  className,
}: TrendChartProps) {
  const titleId = useId();
  const [hover, setHover] = useState<number | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [W, setW] = useState(DEFAULT_W);

  useEffect(() => {
    const el = wrapRef.current;
    if (!el) return;
    const observer = new ResizeObserver(([entry]) => {
      const width = Math.round(entry.contentRect.width);
      if (width > 0) setW(width);
    });
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  /*
   * Montos y porcentajes parten en cero (no exageran diferencias). Un índice
   * se lee contra su base 100, así que el eje se ajusta a los datos y se
   * marca más fuerte la línea del 100.
   */
  const ticks = useMemo(() => {
    const values = series.flatMap((s) =>
      s.values.filter((v): v is number => v !== null)
    );
    /* Holgura para que las cifras de las puntas no toquen los bordes. */
    if (unit === "index") {
      return niceTicks(Math.min(...values, 100) - 2, Math.max(...values, 100) + 1);
    }
    const top = Math.max(...values, 1);
    return niceTicks(
      0,
      unit === "percent" && top <= 100 ? Math.min(top * 1.15, 100) : top * 1.15
    );
  }, [series, unit]);
  const min = ticks[0];
  const max = ticks[ticks.length - 1];
  const baseline = unit === "index" ? 100 : min;
  const PAD = {
    top: 14,
    right: 18,
    bottom: 28,
    /* Margen del eje según su cifra más larga. */
    left: Math.max(...ticks.map((v) => formatTick(v, unit).length)) * 6.4 + 14,
  };

  const x = (i: number) =>
    PAD.left +
    (years.length === 1
      ? (W - PAD.left - PAD.right) / 2
      : (i * (W - PAD.left - PAD.right)) / (years.length - 1));
  const y = (v: number) =>
    PAD.top + (1 - (v - min) / (max - min)) * (H - PAD.top - PAD.bottom);

  /* Segmentos continuos: un año sin dato corta la línea. */
  const paths = series.map((s) => {
    const segments: string[] = [];
    let current = "";
    s.values.forEach((v, i) => {
      if (v === null) {
        if (current) segments.push(current);
        current = "";
        return;
      }
      current += `${current ? "L" : "M"}${x(i).toFixed(1)},${y(v).toFixed(1)}`;
    });
    if (current) segments.push(current);
    return segments.join(" ");
  });

  /* Lavado bajo la serie de la comuna, tramo a tramo hasta el cero. */
  const primary = series.find((s) => s.tone === "primary");
  const areas: string[] = [];
  if (primary && unit !== "index") {
    let run: number[] = [];
    [...primary.values, null].forEach((v, i) => {
      if (v !== null) {
        run.push(i);
        return;
      }
      if (run.length > 1) {
        const top = run
          .map((k) => `${x(k).toFixed(1)},${y(primary.values[k] as number).toFixed(1)}`)
          .join("L");
        areas.push(
          `M${top}L${x(run[run.length - 1]).toFixed(1)},${y(min)}L${x(run[0]).toFixed(1)},${y(min)}Z`
        );
      }
      run = [];
    });
  }
  const step = years.length > 1 ? x(1) - x(0) : W;
  const missing = years
    .map((_, i) => i)
    .filter((i) => series.every((s) => s.values[i] === null));

  const lastIndex = (values: (number | null)[]) => {
    for (let i = values.length - 1; i >= 0; i--) if (values[i] !== null) return i;
    return -1;
  };

  function onPointer(event: PointerEvent<SVGSVGElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    const px = ((event.clientX - rect.left) / rect.width) * W;
    let best = 0;
    years.forEach((_, i) => {
      if (Math.abs(x(i) - px) < Math.abs(x(best) - px)) best = i;
    });
    setHover(best);
  }

  function onKey(event: KeyboardEvent<SVGSVGElement>) {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[event.key];
    if (event.key === "Escape") setHover(null);
    if (!move) return;
    event.preventDefault();
    setHover((h) =>
      Math.min(Math.max((h ?? years.length - (move > 0 ? 2 : 0)) + move, 0), years.length - 1)
    );
  }

  const stroke = (tone: TrendSeries["tone"]) =>
    tone === "primary" ? "var(--chart-2)" : "var(--muted-foreground)";

  return (
    <figure className={cn("m-0", className)} aria-labelledby={titleId}>
      <figcaption id={titleId} className="sr-only">
        {caption}
      </figcaption>

      {/* Leyenda: dos series, así que siempre se nombran. */}
      <ul className="mb-2 flex flex-wrap gap-x-5 gap-y-1 text-xs text-muted-foreground">
        {series.map((s) => (
          <li key={s.id} className="flex items-center gap-1.5">
            <svg width="18" height="6" aria-hidden="true">
              <line
                x1="0"
                y1="3"
                x2="18"
                y2="3"
                stroke={stroke(s.tone)}
                strokeWidth="2"
                strokeDasharray={s.tone === "reference" ? "4 3" : undefined}
              />
            </svg>
            {s.label}
          </li>
        ))}
      </ul>

      <div ref={wrapRef} className="relative">
        <svg
          viewBox={`0 0 ${W} ${H}`}
          width={W}
          height={H}
          className="block h-auto w-full touch-pan-y overflow-visible rounded-sm focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          role="img"
          aria-label={`${caption} Los valores están en la tabla.`}
          tabIndex={0}
          onKeyDown={onKey}
          onBlur={() => setHover(null)}
          onPointerMove={onPointer}
          onPointerDown={onPointer}
          onPointerLeave={() => setHover(null)}
        >
          {/* Escala: filetes recesivos; la línea base, un tono más fuerte. */}
          {ticks.map((v) => (
            <g key={v}>
              <line
                x1={PAD.left}
                x2={W - PAD.right}
                y1={y(v)}
                y2={y(v)}
                stroke={v === baseline ? "var(--input)" : "var(--border)"}
                strokeWidth="1"
                shapeRendering="crispEdges"
              />
              <text
                x={PAD.left - 8}
                y={y(v) + 4}
                textAnchor="end"
                className="fill-muted-foreground text-[11px] tabular-nums"
              >
                {formatTick(v, unit)}
              </text>
            </g>
          ))}

          {/* Años que la fuente no publica: se dice, no se dibuja un valor. */}
          {missing.map((i) => (
            <g key={years[i]}>
              <rect
                x={x(i) - step / 2}
                y={PAD.top}
                width={step}
                height={H - PAD.top - PAD.bottom}
                fill="var(--muted)"
                fillOpacity="0.7"
              />
              <text
                transform={`translate(${x(i) + 4},${PAD.top + (H - PAD.top - PAD.bottom) / 2}) rotate(-90)`}
                textAnchor="middle"
                className="fill-muted-foreground text-[11px]"
              >
                sin dato
              </text>
            </g>
          ))}

          {areas.map((d) => (
            <path key={d} d={d} fill="var(--chart-2)" fillOpacity="0.1" />
          ))}

          {years.map((year, i) => {
            /* En pantallas angostas se rotula un año por medio, contando
               desde el último, que siempre va. */
            const every = step < 38 ? 2 : 1;
            if ((years.length - 1 - i) % every !== 0) return null;
            return (
              <text
                key={year}
                x={x(i)}
                y={H - 8}
                textAnchor="middle"
                className="fill-muted-foreground text-[11px] tabular-nums"
              >
                {year}
              </text>
            );
          })}

          {series.map((s, si) => (
            <path
              key={s.id}
              d={paths[si]}
              fill="none"
              stroke={stroke(s.tone)}
              strokeWidth="2"
              strokeLinejoin="round"
              strokeLinecap="round"
              strokeDasharray={s.tone === "reference" ? "5 4" : undefined}
            />
          ))}

          {/* Rótulo directo: solo la última cifra de cada serie. */}
          {series.map((s) => {
            const i = lastIndex(s.values);
            if (i < 0) return null;
            const v = s.values[i] as number;
            /* La etiqueta de la serie más alta va arriba y la otra abajo,
               para que cada cifra quede junto a su línea. */
            const others = series
              .filter((o) => o.id !== s.id)
              .map((o) => o.values[lastIndex(o.values)])
              .filter((o): o is number => o !== null && o !== undefined);
            const isTop = others.every((o) => v >= o);
            return (
              <g key={`${s.id}-end`}>
                <circle
                  cx={x(i)}
                  cy={y(v)}
                  r="4"
                  fill={stroke(s.tone)}
                  stroke="var(--card)"
                  strokeWidth="2"
                />
                <text
                  x={x(i) + 6}
                  y={y(v) + (isTop ? -10 : 18)}
                  textAnchor="end"
                  className={cn(
                    "text-[13px] font-semibold",
                    s.tone === "primary" ? "fill-foreground" : "fill-muted-foreground"
                  )}
                >
                  {formatIndicatorValue(v, unit)}
                </text>
              </g>
            );
          })}

          {hover !== null && (
            <g>
              <line
                x1={x(hover)}
                x2={x(hover)}
                y1={PAD.top}
                y2={H - PAD.bottom}
                stroke="var(--foreground)"
                strokeOpacity="0.35"
                strokeWidth="1"
              />
              {series.map((s) =>
                s.values[hover] === null ? null : (
                  <circle
                    key={`${s.id}-hover`}
                    cx={x(hover)}
                    cy={y(s.values[hover] as number)}
                    r="4.5"
                    fill={stroke(s.tone)}
                    stroke="var(--card)"
                    strokeWidth="2"
                  />
                )
              )}
            </g>
          )}
        </svg>

        {hover !== null && (
          <div
            className="pointer-events-none absolute top-0 z-10 min-w-40 rounded-lg border bg-popover px-3 py-2 text-xs text-popover-foreground shadow-md"
            style={{
              left: `${(x(hover) / W) * 100}%`,
              transform: `translateX(${hover >= (years.length - 1) / 2 ? "-105%" : "5%"})`,
            }}
          >
            <p className="font-bold">{years[hover]}</p>
            {series.map((s) => (
              <p key={s.id} className="flex justify-between gap-3">
                <span className="text-muted-foreground">{s.label}</span>
                <span className="font-semibold tabular-nums">
                  {s.values[hover] === null
                    ? "sin dato"
                    : formatIndicatorValue(s.values[hover] as number, unit)}
                </span>
              </p>
            ))}
          </div>
        )}
      </div>

      <details className="mt-2 text-xs">
        <summary className="cursor-pointer font-semibold text-brand-teal-ink">
          Ver los datos en tabla
        </summary>
        <div className="mt-2 overflow-x-auto">
          <table className="w-full text-left">
            <caption className="sr-only">{caption}</caption>
            <thead className="text-muted-foreground">
              <tr>
                <th scope="col" className="py-1 pr-3 font-semibold">
                  Año
                </th>
                {series.map((s) => (
                  <th
                    key={s.id}
                    scope="col"
                    className="py-1 pr-3 text-right font-semibold"
                  >
                    {s.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y tabular-nums">
              {years.map((year, i) => (
                <tr key={year}>
                  <th scope="row" className="py-1 pr-3 font-normal">
                    {year}
                  </th>
                  {series.map((s) => (
                    <td key={s.id} className="py-1 pr-3 text-right">
                      {s.values[i] === null
                        ? "sin dato"
                        : formatIndicatorValue(s.values[i] as number, unit)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </details>
    </figure>
  );
}
