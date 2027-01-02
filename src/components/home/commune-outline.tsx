"use client";

import { useState } from "react";
import Link from "next/link";

import type { CommuneOutlineShape } from "@/lib/outline";
import { cn } from "@/lib/utils";

interface CommuneOutlineProps {
  shape: CommuneOutlineShape;
  /** Página del mapa de la comuna (sin `#`). */
  mapHref: string;
  communeName: string;
  tone?: "plate" | "paper";
  className?: string;
}

/**
 * La comuna dibujada desde su límite oficial. Con sectores, cada uno lleva al
 * mapa con sus lugares; si la municipalidad no los publica, se dibujan las
 * unidades vecinales (pueden ser cien) y el dibujo completo lleva al mapa.
 * `tone="plate"` va sobre la placa azul de la portada; `tone="paper"`, sobre
 * el fondo claro y con la lista de sectores al lado, que es también la
 * alternativa para teclado y lector de pantalla.
 */
export function CommuneOutline(props: CommuneOutlineProps) {
  return props.shape.sectors.length > 0 ? (
    <SectorOutline {...props} />
  ) : (
    <UnitOutline {...props} />
  );
}

function UnitOutline({
  shape,
  mapHref,
  communeName,
  tone = "plate",
  className,
}: CommuneOutlineProps) {
  const onPlate = tone === "plate";
  return (
    <Link
      href={mapHref}
      className={cn(
        "group rounded-lg outline-none focus-visible:ring-[3px]",
        onPlate ? "focus-visible:ring-white/70" : "focus-visible:ring-ring",
        className
      )}
    >
      <svg
        viewBox={`0 0 ${shape.width} ${shape.height}`}
        aria-hidden="true"
        className="block h-auto w-full overflow-visible"
      >
        {shape.units.map((d, i) => (
          <path
            key={i}
            d={d}
            strokeWidth="1"
            strokeLinejoin="round"
            vectorEffect="non-scaling-stroke"
            className={cn(
              "transition-colors",
              onPlate
                ? "fill-white/10 stroke-white/40 group-hover:fill-white/15"
                : "fill-brand-navy/[0.06] stroke-brand-navy/35"
            )}
          />
        ))}
        <path
          d={shape.boundary}
          pathLength={1}
          fill="none"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className={cn(
            "outline-draw",
            onPlate ? "stroke-white" : "stroke-brand-navy"
          )}
        />
      </svg>
      <span
        className={cn(
          "mt-3 flex min-h-6 items-center gap-2 text-sm",
          onPlate ? "text-brand-ivory/80" : "text-muted-foreground"
        )}
      >
        <span
          aria-hidden="true"
          className={cn(
            "h-3 w-1.5 shrink-0 rounded-[1px]",
            onPlate
              ? "bg-white/40 group-hover:bg-brand-amber"
              : "bg-brand-amber"
          )}
        />
        <span className="group-hover:underline group-hover:underline-offset-4">
          {shape.units.length > 0
            ? `${shape.units.length} unidades vecinales. Ver el mapa de ${communeName}`
            : `Ver el mapa de ${communeName}`}
        </span>
      </span>
    </Link>
  );
}

function SectorOutline({
  shape,
  mapHref,
  communeName,
  tone = "plate",
  className,
}: CommuneOutlineProps) {
  const [active, setActive] = useState<string | null>(null);
  const current = shape.sectors.find((s) => s.id === active) ?? null;
  const onPlate = tone === "plate";
  const withHealth = shape.sectors.every((s) => s.health);

  return (
    <div className={className}>
      <svg
        viewBox={`0 0 ${shape.width} ${shape.height}`}
        role="group"
        aria-label={`Sectores de ${communeName}`}
        className="block h-auto w-full overflow-visible"
      >
        {shape.sectors.map((sector) => (
          <a
            key={sector.id}
            href={`${mapHref}#${sector.id}`}
            aria-label={`Sector ${sector.name}${
              sector.health ? `, ${sector.health}` : ""
            }: ver sus lugares en el mapa`}
            onMouseEnter={() => setActive(sector.id)}
            onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(sector.id)}
            onBlur={() => setActive(null)}
            className="outline-none"
          >
            <path
              d={sector.d}
              strokeWidth="1.25"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className={cn(
                "cursor-pointer transition-colors",
                onPlate
                  ? "fill-white/10 stroke-white/55"
                  : "fill-brand-navy/[0.06] stroke-brand-navy/45",
                active === sector.id && "fill-brand-amber stroke-brand-amber"
              )}
            />
          </a>
        ))}
        <path
          d={shape.boundary}
          pathLength={1}
          fill="none"
          strokeWidth="2.5"
          strokeLinejoin="round"
          className={cn(
            "outline-draw pointer-events-none",
            onPlate ? "stroke-white" : "stroke-brand-navy"
          )}
        />
      </svg>

      {onPlate ? (
        <p
          aria-hidden="true"
          className="mt-3 flex min-h-6 items-center gap-2 text-sm text-brand-ivory/80"
        >
          <span
            className={cn(
              "h-3 w-1.5 shrink-0 rounded-[1px]",
              current ? "bg-brand-amber" : "bg-white/40"
            )}
          />
          {current ? (
            <span>
              <strong className="font-semibold text-white">
                Sector {current.name}
              </strong>{" "}
              · {current.health ?? "ver sus lugares en el mapa"}
            </span>
          ) : withHealth ? (
            `${shape.sectors.length} sectores, cada uno con su CESFAM. Elige el tuyo.`
          ) : (
            `${shape.sectors.length} sectores. Elige el tuyo para ver sus lugares.`
          )}
        </p>
      ) : (
        <ul
          className={cn(
            "mt-4 gap-1.5",
            withHealth ? "grid sm:grid-cols-2" : "flex flex-wrap"
          )}
        >
          {shape.sectors.map((sector) => (
            <li key={sector.id}>
              <Link
                href={`${mapHref}#${sector.id}`}
                onMouseEnter={() => setActive(sector.id)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(sector.id)}
                onBlur={() => setActive(null)}
                className={cn(
                  "min-h-10 rounded-md border bg-card px-3 text-sm font-semibold text-primary transition-colors hover:border-primary/60",
                  sector.health
                    ? "flex flex-col justify-center py-2"
                    : "inline-flex items-center",
                  active === sector.id && "border-brand-amber bg-brand-amber/25"
                )}
              >
                {sector.label}
                {sector.health && (
                  <span className="font-normal text-muted-foreground">
                    {sector.health}
                  </span>
                )}
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
