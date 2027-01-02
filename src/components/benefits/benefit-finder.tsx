"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import {
  CalendarClockIcon,
  CheckIcon,
  ExternalLinkIcon,
  MapPinIcon,
  PhoneIcon,
  SearchCheckIcon,
} from "lucide-react";

import { CivicIconChip } from "@/components/shared/civic-icon";
import { SourceBadge } from "@/components/shared/source-badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { benefitSituations } from "@/lib/benefits";
import { telHref } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { BenefitOrientation, DataSource } from "@/types";

/*
 * El buscador ciudadano enlaza aquí con #s=<situación> para que el vecino
 * llegue con su caso ya marcado. Va en el fragmento (#) y no en la consulta
 * (?) porque el navegador no envía el fragmento al servidor: la situación no
 * queda en registros de acceso. Se lee después de hidratar (el servidor
 * entrega ""), así la página se sigue prerenderizando estática.
 */
const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
const readHash = () => window.location.hash.slice(1);
const readServerHash = () => "";

/**
 * Orientador de beneficios: marca tu situación y te muestra qué revisar.
 *
 * Todo ocurre en el navegador. No se pide RUT ni clave, no se envía nada a
 * ningún servidor y no se guarda ninguna respuesta.
 */
export function BenefitFinder({
  items,
  sources,
  places,
}: {
  items: BenefitOrientation[];
  sources: Record<string, DataSource>;
  /** Dónde se atienden los beneficios municipales, por id de lugar. */
  places: Record<string, { address: string; href: string }>;
}) {
  const query = useSyncExternalStore(subscribeHash, readHash, readServerHash);
  /* Solo se ofrecen situaciones para las que hay algo que mostrar. */
  const situations = useMemo(
    () =>
      benefitSituations.filter((s) =>
        items.some((b) => b.triggers.includes(s.id))
      ),
    [items]
  );
  const fromUrl = useMemo(
    () =>
      new URLSearchParams(query)
        .getAll("s")
        .filter((s) => situations.some((it) => it.id === s)),
    [query, situations]
  );

  /* null = el vecino todavía no toca nada, así manda lo que traía la URL. */
  const [touched, setTouched] = useState<string[] | null>(null);
  const selected = touched ?? fromUrl;

  const toggle = (id: string) =>
    setTouched((prev) => {
      const current = prev ?? fromUrl;
      return current.includes(id)
        ? current.filter((s) => s !== id)
        : [...current, id];
    });

  /* Lo municipal va aparte: se resuelve cerca, y con otros requisitos. */
  const groups = useMemo(() => {
    const always = items.filter((b) => b.always);
    const matched = items.filter(
      (b) => !b.always && b.triggers.some((t) => selected.includes(t))
    );
    return [
      {
        title: "En tu municipalidad",
        benefits: matched.filter((b) => b.scope === "municipal"),
      },
      {
        title: "Del Estado",
        benefits: matched.filter((b) => b.scope === "nacional"),
      },
      { title: "Sirven a cualquiera", benefits: always },
    ].filter((g) => g.benefits.length > 0);
  }, [items, selected]);
  const total = groups.reduce((sum, g) => sum + g.benefits.length, 0);

  return (
    <div>
      <fieldset className="rounded-xl border bg-card p-5">
        {/* Flotado, el título queda dentro del recuadro: sobre el borde, en un
            teléfono angosto se partía en dos líneas y lo cruzaba. */}
        <legend className="float-left w-full text-base font-bold text-primary">
          ¿Cuál de estas situaciones se parece a la tuya?
        </legend>
        <p className="clear-both mb-4 pt-1 text-sm text-muted-foreground">
          Marca todas las que correspondan. Puedes marcar varias o ninguna.
        </p>
        <div className="grid gap-2 sm:grid-cols-2">
          {situations.map((situation) => {
            const isOn = selected.includes(situation.id);
            return (
              <label
                key={situation.id}
                className={cn(
                  "flex min-h-11 cursor-pointer items-center gap-3 rounded-lg border px-4 py-2.5 text-sm transition-colors",
                  isOn
                    ? "border-brand-teal bg-brand-teal/10 font-semibold text-primary"
                    : "hover:bg-accent"
                )}
              >
                <input
                  type="checkbox"
                  checked={isOn}
                  onChange={() => toggle(situation.id)}
                  className="size-4 shrink-0 accent-[var(--brand-teal)]"
                />
                {situation.label}
              </label>
            );
          })}
        </div>
        {selected.length > 0 && (
          <Button
            variant="ghost"
            size="sm"
            className="mt-3"
            onClick={() => setTouched([])}
          >
            Limpiar selección
          </Button>
        )}
      </fieldset>

      <div className="mt-8" aria-live="polite">
        <h2 className="flex flex-wrap items-center gap-2 text-xl font-bold">
          <SearchCheckIcon className="size-5 text-brand-teal-ink" />
          {selected.length === 0
            ? "Por dónde partir"
            : `Qué revisar en tu caso (${total})`}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">
          {selected.length === 0
            ? "Esto sirve a cualquiera. Marca tu situación arriba para ver más."
            : "Las condiciones son las que publica cada institución. En el sitio oficial se revisan completas y se postula."}
        </p>

        {groups.map((group) => (
          <section key={group.title}>
            {selected.length > 0 && (
              <h3 className="mt-6 text-base font-bold text-primary">
                {group.title}
              </h3>
            )}
            <div
              className={cn(
                "grid items-start gap-4 md:grid-cols-2",
                selected.length > 0 ? "mt-3" : "mt-4"
              )}
            >
              {group.benefits.map((benefit) => (
                <BenefitCard
                  key={benefit.id}
                  benefit={benefit}
                  source={sources[benefit.sourceId]}
                  place={benefit.placeId ? places[benefit.placeId] : undefined}
                  heading={selected.length > 0 ? "h4" : "h3"}
                />
              ))}
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

function BenefitCard({
  benefit,
  source,
  place,
  heading: Heading,
}: {
  benefit: BenefitOrientation;
  source: DataSource | undefined;
  place: { address: string; href: string } | undefined;
  heading: "h3" | "h4";
}) {
  const notice = benefit.notices?.[0];
  return (
    <Card className="gap-0 py-5">
      <CardContent className="px-5">
        <div className="flex items-start gap-4">
          <CivicIconChip name={benefit.icon} color="teal" />
          <div className="min-w-0">
            <p className="text-xs font-semibold text-muted-foreground">
              {benefit.institution}
            </p>
            <Heading className="mt-0.5 font-bold text-primary">
              {benefit.title}
            </Heading>
            <p className="mt-1 text-sm text-muted-foreground">
              {benefit.summary}
            </p>
          </div>
        </div>

        {notice && (
          <p className="mt-3 flex items-start gap-2 rounded-md bg-brand-amber/20 px-3 py-2 text-sm font-semibold text-brand-amber-ink">
            <CalendarClockIcon
              className="mt-0.5 size-4 shrink-0"
              aria-hidden="true"
            />
            {notice.text}
          </p>
        )}

        {benefit.requirements && benefit.requirements.length > 0 && (
          <div className="mt-3 text-sm">
            <p className="font-semibold text-foreground">Qué piden</p>
            <ul className="mt-1 space-y-1 text-muted-foreground">
              {benefit.requirements.map((text) => (
                <li key={text} className="flex items-start gap-2">
                  <CheckIcon
                    className="mt-0.5 size-4 shrink-0 text-brand-teal-ink"
                    aria-hidden="true"
                  />
                  <span>{text}</span>
                </li>
              ))}
            </ul>
          </div>
        )}
        {benefit.how && (
          <p className="mt-3 text-sm text-muted-foreground">
            <span className="font-semibold text-foreground">Cómo se pide:</span>{" "}
            {benefit.how}
          </p>
        )}
        {benefit.searchHint && (
          <p className="mt-3 rounded-md bg-muted px-3 py-2 text-xs text-muted-foreground">
            {benefit.searchHint}
          </p>
        )}

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <Button asChild size="sm">
            <a href={benefit.url} target="_blank" rel="noopener noreferrer">
              Ir al sitio oficial
              <ExternalLinkIcon />
            </a>
          </Button>
          {benefit.phone && (
            <Button asChild size="sm" variant="outline">
              <a href={telHref(benefit.phone)}>
                <PhoneIcon />
                {benefit.phone}
              </a>
            </Button>
          )}
          {place && (
            <Button
              asChild
              size="sm"
              variant="outline"
              className="h-auto min-h-8 py-1.5 whitespace-normal"
            >
              <a href={place.href}>
                <MapPinIcon />
                {place.address}
              </a>
            </Button>
          )}
        </div>
        {source && <SourceBadge source={source} className="mt-3" />}
      </CardContent>
    </Card>
  );
}
