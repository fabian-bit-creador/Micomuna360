"use client";

import { useEffect, useRef } from "react";
import {
  FileTextIcon,
  NavigationIcon,
  PhoneIcon,
  ScanEyeIcon,
  XIcon,
} from "lucide-react";

import { telHref } from "@/lib/format";
import { formatDistance, googleMapsUrls } from "@/lib/maps";
import { cn } from "@/lib/utils";

import { lineTo, NEAR_LABEL, zoneText, type MapPlace } from "./map-shared";

interface PlaceSheetProps {
  place: MapPlace;
  categoryLabel: string;
  color: string;
  /** Distancia desde el vecino, si activó «cerca de mí». */
  distance: number | null;
  /** Otros lugares visibles, del más cercano al más lejano. */
  nearby: { place: MapPlace; distance: number }[];
  onSelect: (id: string) => void;
  onClose: () => void;
  /** Sobre el mapa ampliado: va pegada al borde, sin barra inferior. */
  overlay?: boolean;
}

/**
 * Ficha de un lugar en el celular: sube desde abajo y deja el mapa a la
 * vista. «Cómo llegar» va primero y grande, que es lo que más se busca.
 */
export function PlaceSheet({
  place,
  categoryLabel,
  color,
  distance,
  nearby,
  onSelect,
  onClose,
  overlay = false,
}: PlaceSheetProps) {
  const urls = googleMapsUrls(place);
  const zone = zoneText(place);
  const titleRef = useRef<HTMLHeadingElement>(null);

  /* Al cambiar de lugar, el foco va al título para que se lea la ficha. */
  useEffect(() => {
    titleRef.current?.focus();
  }, [place.id]);

  return (
    <section
      aria-labelledby="ficha-lugar"
      className={cn(
        "fixed inset-x-0 max-h-[62dvh] overflow-y-auto rounded-t-2xl border-t bg-card px-4 pt-2 shadow-[0_-8px_24px_rgba(0,0,0,0.18)] lg:hidden",
        overlay
          ? "bottom-0 z-[60] pb-[calc(1rem+env(safe-area-inset-bottom))]"
          : "bottom-[calc(3.5rem+env(safe-area-inset-bottom))] z-40 pb-4"
      )}
    >
      <span
        aria-hidden="true"
        className="mx-auto mb-2 block h-1.5 w-10 rounded-full bg-border"
      />
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="flex items-center gap-1.5 text-xs font-bold tracking-wide text-muted-foreground uppercase">
            <span
              aria-hidden="true"
              className="size-2.5 rounded-full"
              style={{ background: color }}
            />
            {categoryLabel}
          </p>
          <h2
            id="ficha-lugar"
            ref={titleRef}
            tabIndex={-1}
            className="mt-1 text-xl leading-tight font-bold text-primary outline-none"
          >
            {place.name}
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            {place.address}
            {distance !== null && (
              <>
                {place.address && " · "}
                <strong className="text-foreground">
                  a {formatDistance(distance)}
                </strong>
              </>
            )}
          </p>
          {place.schedule && (
            <p className="mt-1 text-sm font-semibold text-foreground">
              {place.schedule}
            </p>
          )}
          {place.details?.map((detail) => (
            <p key={detail} className="mt-1 text-sm text-foreground">
              {detail}
            </p>
          ))}
          {place.buses && place.buses.length > 0 && (
            <p className="mt-1 text-sm text-foreground">
              {NEAR_LABEL}: {place.buses.join(", ")}
            </p>
          )}
          {zone && <p className="text-sm text-muted-foreground">{zone}</p>}
        </div>
        <button
          type="button"
          onClick={onClose}
          aria-label="Cerrar ficha"
          className="flex size-11 shrink-0 items-center justify-center rounded-full border bg-background"
        >
          <XIcon className="size-5" />
        </button>
      </div>

      {place.lines && (
        <ul className="mt-3 divide-y border-y text-sm">
          {place.lines.map((line) => (
            <li key={`${line.route}-${line.to}`} className="flex gap-3 py-1.5">
              <strong className="w-12 shrink-0 text-primary">{line.route}</strong>
              {lineTo(line)}
            </li>
          ))}
        </ul>
      )}
      {place.link && (
        <a
          href={place.link.href}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 flex min-h-12 items-center justify-center rounded-xl border border-primary bg-background px-4 font-semibold text-primary"
        >
          {place.link.label}
          <span className="sr-only">(abre red.cl)</span>
        </a>
      )}

      <a
        href={urls.llegar}
        target="_blank"
        rel="noopener noreferrer"
        className="mt-4 flex min-h-12 items-center justify-center gap-2 rounded-xl bg-primary px-4 font-semibold text-primary-foreground"
      >
        <NavigationIcon aria-hidden="true" className="size-5" />
        Cómo llegar
        <span className="sr-only">(abre Google Maps)</span>
      </a>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {place.phone && (
          <a
            href={telHref(place.phone)}
            className="col-span-2 flex min-h-11 items-center justify-center gap-2 rounded-xl border bg-background px-3 text-sm font-semibold text-brand-teal-ink"
          >
            <PhoneIcon aria-hidden="true" className="size-4" />
            Llamar al {place.phone}
          </a>
        )}
        <a
          href={urls.calle}
          target="_blank"
          rel="noopener noreferrer"
          className="flex min-h-11 only:col-span-2 items-center justify-center gap-2 rounded-xl border bg-background px-3 text-sm font-semibold text-brand-teal-ink"
        >
          <ScanEyeIcon aria-hidden="true" className="size-4" />
          Ver la calle
        </a>
        {place.href && (
          <a
            href={place.href}
            onClick={onClose}
            className="flex min-h-11 items-center justify-center gap-2 rounded-xl border bg-background px-3 text-sm font-semibold text-brand-teal-ink"
          >
            <FileTextIcon aria-hidden="true" className="size-4" />
            Ficha completa
          </a>
        )}
      </div>

      {place.photo && (
        <figure className="mt-4">
          {/* eslint-disable-next-line @next/next/no-img-element -- ya viene
              optimizada desde la página (getImageProps) */}
          <img
            src={place.photo.src}
            srcSet={place.photo.srcSet}
            alt={place.photo.alt}
            width={320}
            height={160}
            loading="lazy"
            className="h-40 w-full rounded-lg object-cover"
          />
          <figcaption className="pt-1 text-[11px] text-muted-foreground">
            Foto:{" "}
            <a
              href={place.photo.sourceUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-dotted underline-offset-2"
            >
              {place.photo.author}
            </a>{" "}
            ·{" "}
            <a
              href={place.photo.licenseUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="underline decoration-dotted underline-offset-2"
            >
              {place.photo.license}
            </a>
          </figcaption>
        </figure>
      )}

      {nearby.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-bold">Cerca de este lugar</h3>
          <ul className="-mx-4 mt-2 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none]">
            {nearby.map(({ place: other, distance: d }) => (
              <li key={other.id} className="w-44 shrink-0">
                <button
                  type="button"
                  onClick={() => onSelect(other.id)}
                  className="flex h-full w-full flex-col items-start rounded-xl border bg-background px-3 py-2 text-left"
                >
                  <span className="line-clamp-2 text-sm leading-snug font-semibold text-primary">
                    {other.name}
                  </span>
                  <span className="mt-auto pt-1 text-xs font-semibold text-brand-teal-ink">
                    a {formatDistance(d)}
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
