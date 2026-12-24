"use client";

import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import Link from "next/link";
import { PauseIcon, PlayIcon, SearchIcon } from "lucide-react";

import { Input } from "@/components/ui/input";
import { foldText, formatNumber } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { NamedStreet, SettlementStage, StreetMap } from "@/types";

type Mode = "etapas" | "temas" | "calles";

const modes: { id: Mode; label: string }[] = [
  { id: "etapas", label: "Cómo creció" },
  { id: "temas", label: "Sus nombres" },
  { id: "calles", label: "Tu calle" },
];

/** Cuánto se queda en cada etapa al reproducirlas. */
const STEP_MS = 1700;
const MAX_RESULTS = 7;
const SHORT_LIST = 5;

interface StreetPortraitProps {
  communeName: string;
  map: Omit<StreetMap, "streets">;
  stages: SettlementStage[];
  /** Sector en el mapa, por su nombre. */
  sectorHrefs: Record<string, string>;
  /** Índice de calles: se descarga recién al buscar. */
  streetsHref: string;
}

/** Rectángulo de un trazo, para acercar el dibujo a una calle. */
function pathBox(path: string) {
  let x = 0;
  let y = 0;
  const box = { x1: Infinity, y1: Infinity, x2: -Infinity, y2: -Infinity };
  for (const [, command, args] of path.matchAll(/([Mml])([^Mml]*)/g)) {
    const numbers = (args.match(/-?\d+/g) ?? []).map(Number);
    for (let i = 0; i + 1 < numbers.length; i += 2) {
      x = command === "M" ? numbers[i] : x + numbers[i];
      y = command === "M" ? numbers[i + 1] : y + numbers[i + 1];
      box.x1 = Math.min(box.x1, x);
      box.y1 = Math.min(box.y1, y);
      box.x2 = Math.max(box.x2, x);
      box.y2 = Math.max(box.y2, y);
    }
  }
  return box;
}

/** «Pasaje Los Zorzales» se busca también como «los zorzales». */
const bare = (name: string) =>
  foldText(name).replace(/^(pasaje|avenida|calle|poblacion|villa|condominio) /, "");

/**
 * La comuna dibujada solo con sus calles, con tres maneras de mirarla: las
 * etapas en que se pobló, los temas de los nombres y la calle de cada uno.
 * El amarillo señala lo elegido, y todo lo que muestra el dibujo está escrito
 * al lado (o en la tabla), sin depender del color ni del puntero.
 */
export function StreetPortrait({
  communeName,
  map,
  stages,
  sectorHrefs,
  streetsHref,
}: StreetPortraitProps) {
  const uid = useId();
  const [mode, setMode] = useState<Mode>("etapas");
  const [stage, setStage] = useState(stages.length - 1);
  const [playing, setPlaying] = useState(false);
  const [themeId, setThemeId] = useState(map.themes[0].id);
  const [allPlaces, setAllPlaces] = useState(false);
  const [picked, setPicked] = useState<number | null>(null);
  const [streets, setStreets] = useState<NamedStreet[] | null>(null);
  const [failed, setFailed] = useState(false);
  const [query, setQuery] = useState("");
  const [found, setFound] = useState<NamedStreet | null>(null);
  const [tableOpen, setTableOpen] = useState(false);

  const stageIndex = useMemo(
    () => new Map(stages.map((s, i) => [s.id, i])),
    [stages]
  );
  const totals = useMemo(
    () =>
      stages.map((s) => {
        const blocks = map.blocks.filter((b) => b.stage === s.id);
        return {
          blocks: blocks.length,
          homes: blocks.reduce((sum, b) => sum + b.homes, 0),
        };
      }),
    [map.blocks, stages]
  );
  const allHomes = totals.reduce((sum, t) => sum + t.homes, 0);

  useEffect(() => {
    if (!playing) return;
    const timer = setTimeout(() => {
      if (stage < stages.length - 1) setStage(stage + 1);
      if (stage >= stages.length - 2) setPlaying(false);
    }, STEP_MS);
    return () => clearTimeout(timer);
  }, [playing, stage, stages.length]);

  function play() {
    if (playing) return setPlaying(false);
    if (stage === stages.length - 1) setStage(0);
    setPlaying(true);
  }

  async function loadStreets() {
    if (streets) return;
    setFailed(false);
    try {
      const response = await fetch(streetsHref);
      if (!response.ok) throw new Error(String(response.status));
      setStreets(await response.json());
    } catch {
      setFailed(true);
    }
  }

  function changeMode(next: Mode) {
    setMode(next);
    setPlaying(false);
    setPicked(null);
    if (next === "calles") loadStreets();
  }

  const results = useMemo(() => {
    const q = bare(query.trim());
    if (q.length < 2 || !streets) return [];
    const places: NamedStreet[] = map.blocks.map((b, i) => ({
      name: b.name,
      blocks: [i],
      path: b.path,
    }));
    return [...streets, ...places]
      .map((entry) => {
        const name = bare(entry.name);
        const score = name.startsWith(q)
          ? 3
          : name.includes(q)
            ? 2
            : entry.former?.some((f) => bare(f).includes(q))
              ? 1
              : 0;
        return { entry, score };
      })
      .filter((r) => r.score > 0)
      .sort((a, b) => b.score - a.score)
      .map((r) => r.entry);
  }, [map.blocks, query, streets]);

  function choose(entry: NamedStreet) {
    setFound(entry);
    setQuery("");
    setPicked(null);
  }

  const theme = map.themes.find((t) => t.id === themeId) ?? map.themes[0];
  const focus = mode === "calles" ? found : null;

  /* Acercamiento a la calle elegida, sin salirse del dibujo. */
  let view = { scale: 1, x: 0, y: 0 };
  let ring: { cx: number; cy: number; r: number } | null = null;
  if (focus) {
    const box = pathBox(focus.path);
    const [cx, cy] = [(box.x1 + box.x2) / 2, (box.y1 + box.y2) / 2];
    const size = Math.max(box.x2 - box.x1, box.y2 - box.y1);
    const scale = Math.min(3, Math.max(1, map.width / (size + 380)));
    const clamp = (side: number, c: number) =>
      Math.min(0, Math.max(side - side * scale, side / 2 - c * scale));
    view = { scale, x: clamp(map.width, cx), y: clamp(map.height, cy) };
    if (size < 160) ring = { cx, cy, r: size / 2 + 16 };
  }

  const tone = (index: number): "active" | "on" | "off" => {
    const block = map.blocks[index];
    if (mode === "etapas") {
      const own = stageIndex.get(block.stage) ?? 0;
      return own === stage ? "active" : own < stage ? "on" : "off";
    }
    if (mode === "temas") return block.theme === theme.id ? "active" : "off";
    return !focus || focus.blocks.includes(index) ? "on" : "off";
  };
  const describe = (index: number) => {
    const block = map.blocks[index];
    const name = map.themes.find((t) => t.id === block.theme)?.name;
    const when = stages[stageIndex.get(block.stage) ?? 0].years;
    return { block, when, theme: name ?? null };
  };
  const hint = picked === null ? null : describe(picked);

  return (
    <div>
      <div className="-mx-4 grid grid-cols-[minmax(0,1fr)] gap-x-10 bg-brand-navy px-4 pt-2 pb-6 text-brand-ivory sm:mx-0 sm:rounded-lg sm:px-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,24rem)] lg:grid-rows-[auto_auto_1fr] lg:px-8 lg:pt-4 lg:pb-8">
        <div
          role="group"
          aria-label="Cómo mirar el dibujo"
          className="grid grid-cols-3 border-b border-white/25 lg:col-start-2"
        >
          {modes.map((m) => (
            <button
              key={m.id}
              type="button"
              aria-pressed={mode === m.id}
              onClick={() => changeMode(m.id)}
              className={cn(
                "min-h-12 cursor-pointer border-b-4 px-1 text-sm font-semibold transition-colors focus-visible:ring-[3px] focus-visible:ring-white/60 focus-visible:outline-none sm:text-base",
                mode === m.id
                  ? "border-brand-amber text-white"
                  : "border-transparent text-brand-ivory/80 hover:text-white"
              )}
            >
              {m.label}
            </button>
          ))}
        </div>

        <div className="pt-4 lg:col-start-2">
          {mode === "etapas" && (
            <>
              <div role="group" aria-label="Etapas" className="grid grid-cols-5 gap-1">
                {stages.map((s, i) => (
                  <button
                    key={s.id}
                    type="button"
                    aria-pressed={i === stage}
                    aria-label={`${s.years}: ${s.title}`}
                    onClick={() => {
                      setPlaying(false);
                      setStage(i);
                    }}
                    className={cn(
                      "min-h-11 cursor-pointer border-t-4 pt-1.5 text-left text-sm font-semibold transition-colors focus-visible:ring-[3px] focus-visible:ring-white/60 focus-visible:outline-none",
                      i === stage
                        ? "border-brand-amber text-white"
                        : i < stage
                          ? "border-white text-brand-ivory/80 hover:text-white"
                          : "border-white/25 text-brand-ivory/80 hover:text-white"
                    )}
                  >
                    {s.id === "reciente" ? "Hoy" : s.id}
                  </button>
                ))}
              </div>
              <button
                type="button"
                onClick={play}
                className="mt-3 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-brand-navy transition-colors hover:bg-brand-ivory focus-visible:ring-[3px] focus-visible:ring-white/60 focus-visible:outline-none"
              >
                {playing ? (
                  <PauseIcon aria-hidden="true" className="size-4" />
                ) : (
                  <PlayIcon aria-hidden="true" className="size-4" />
                )}
                {playing ? "Detener" : "Ver crecer la comuna"}
              </button>
            </>
          )}

          {mode === "temas" && (
            <div
              role="group"
              aria-label="Temas de los nombres"
              className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 [scrollbar-width:none] sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            >
              {map.themes.map((t) => (
                <button
                  key={t.id}
                  type="button"
                  aria-pressed={t.id === theme.id}
                  onClick={() => {
                    setThemeId(t.id);
                    setAllPlaces(false);
                    setPicked(null);
                  }}
                  className={cn(
                    "min-h-10 shrink-0 cursor-pointer rounded-full border px-3 text-sm font-semibold whitespace-nowrap transition-colors focus-visible:ring-[3px] focus-visible:ring-white/60 focus-visible:outline-none sm:min-h-9",
                    t.id === theme.id
                      ? "border-brand-amber bg-brand-amber text-brand-navy"
                      : "border-white/35 text-white hover:border-white"
                  )}
                >
                  {t.name}
                </button>
              ))}
            </div>
          )}

          {mode === "calles" && (
            <form
              role="search"
              onSubmit={(event) => {
                event.preventDefault();
                if (results[0]) choose(results[0]);
              }}
            >
              <label htmlFor={`${uid}-q`} className="text-sm font-semibold">
                Escribe tu calle, pasaje o población
              </label>
              <div className="relative mt-1.5">
                <SearchIcon
                  aria-hidden="true"
                  className="absolute top-1/2 left-3.5 size-4.5 -translate-y-1/2 text-muted-foreground"
                />
                <Input
                  id={`${uid}-q`}
                  type="search"
                  autoComplete="off"
                  value={query}
                  onChange={(event) => setQuery(event.target.value)}
                  placeholder="Ej.: Los Zorzales"
                  className="h-12 rounded-lg border-transparent bg-card pl-10 text-base text-foreground shadow-none md:text-base"
                />
              </div>
              <p aria-live="polite" className="sr-only">
                {results.length > 0 && `${results.length} coincidencias`}
              </p>
              {results.length > 0 && (
                <ul className="mt-2 divide-y overflow-hidden rounded-lg bg-card text-foreground">
                  {results.slice(0, MAX_RESULTS).map((entry) => (
                    <li key={`${entry.name}-${entry.blocks[0] ?? "x"}`}>
                      <button
                        type="button"
                        onClick={() => choose(entry)}
                        className="block min-h-12 w-full cursor-pointer px-4 py-2 text-left hover:bg-accent focus-visible:bg-accent focus-visible:outline-none"
                      >
                        <span className="block font-semibold text-primary">
                          {entry.name}
                        </span>
                        <span className="block truncate text-sm text-muted-foreground">
                          {entry.former
                            ? `Antes ${entry.former.join(" y ")}`
                            : entry.blocks.length > 0
                              ? map.blocks[entry.blocks[0]].sector
                              : communeName}
                        </span>
                      </button>
                    </li>
                  ))}
                  {results.length > MAX_RESULTS && (
                    <li className="px-4 py-2 text-sm text-muted-foreground">
                      Hay {results.length - MAX_RESULTS} más. Escribe más letras.
                    </li>
                  )}
                </ul>
              )}
              {streets && bare(query.trim()).length >= 2 && results.length === 0 && (
                <p className="mt-2 text-sm">
                  No aparece en el registro municipal de calles. Prueba con
                  menos letras o con el nombre de tu población.
                </p>
              )}
              {failed && (
                <p className="mt-2 text-sm">
                  No se pudo cargar la lista de calles.{" "}
                  <button
                    type="button"
                    onClick={loadStreets}
                    className="cursor-pointer font-semibold text-white underline underline-offset-4"
                  >
                    Intentar de nuevo
                  </button>
                </p>
              )}
            </form>
          )}
        </div>

        <figure className="m-0 mt-5 lg:col-start-1 lg:row-span-3 lg:row-start-1 lg:mt-0">
          <svg
            viewBox={`0 0 ${map.width} ${map.height}`}
            role="img"
            aria-label={`Plano de ${communeName} dibujado con sus calles. ${
              mode === "etapas"
                ? `En amarillo, ${stages[stage].years}.`
                : mode === "temas"
                  ? `En amarillo, ${theme.name}.`
                  : focus
                    ? `En amarillo, ${focus.name}.`
                    : ""
            }`}
            className="block h-[52svh] min-h-80 w-full overflow-hidden lg:h-[min(46rem,calc(100svh-7rem))]"
            onPointerLeave={(event) => {
              if (event.pointerType === "mouse") setPicked(null);
            }}
          >
            <defs>
              {map.blocks.map((block, i) => (
                <path
                  key={i}
                  id={`${uid}-${i}`}
                  d={block.path}
                  vectorEffect="non-scaling-stroke"
                />
              ))}
            </defs>
            <g
              fill="none"
              strokeLinejoin="round"
              strokeLinecap="round"
              className="transition-transform duration-500"
              style={{
                transform: `translate(${view.x}px, ${view.y}px) scale(${view.scale})`,
              }}
            >
              <path
                d={map.outline}
                vectorEffect="non-scaling-stroke"
                strokeWidth={1.5}
                className="stroke-white/50"
              />
              <path
                d={map.base}
                vectorEffect="non-scaling-stroke"
                strokeWidth={1.5}
                className="stroke-white/40"
              />
              {map.blocks.map((_, i) => {
                const state = tone(i);
                return (
                  <use
                    key={i}
                    href={`#${uid}-${i}`}
                    strokeWidth={state === "active" || picked === i ? 1.9 : 1.2}
                    className={cn(
                      "transition-[stroke] duration-500",
                      state === "active"
                        ? "stroke-brand-amber"
                        : state === "on" || picked === i
                          ? "stroke-white"
                          : "stroke-white/25"
                    )}
                  />
                );
              })}
              {focus && (
                <path
                  d={focus.path}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={4}
                  className="stroke-brand-amber"
                />
              )}
              {ring && (
                <circle
                  {...ring}
                  vectorEffect="non-scaling-stroke"
                  strokeWidth={2}
                  className="stroke-brand-amber"
                />
              )}
              {/* Franja invisible y ancha, para acertarle con el dedo. */}
              <g stroke="transparent" strokeWidth={14} pointerEvents="stroke">
                {map.blocks.map((_, i) => (
                  <use
                    key={i}
                    href={`#${uid}-${i}`}
                    className="cursor-pointer"
                    onPointerEnter={(event) => {
                      if (event.pointerType === "mouse") setPicked(i);
                    }}
                    onClick={() => setPicked(i)}
                  />
                ))}
              </g>
            </g>
          </svg>
          <figcaption className="mt-3 flex min-h-11 items-start gap-2 text-sm text-brand-ivory/80">
            <span
              aria-hidden="true"
              className={cn(
                "mt-1 h-3 w-1.5 shrink-0 rounded-[1px]",
                hint ? "bg-brand-amber" : "bg-white/40"
              )}
            />
            {hint ? (
              <span>
                <strong className="font-semibold text-white">{hint.block.name}</strong>
                {" · "}
                {hint.when}
                {hint.theme && ` · ${hint.theme}`}
              </span>
            ) : (
              "Toca un barrio del dibujo para saber cuál es."
            )}
          </figcaption>
        </figure>

        <div aria-live={playing ? "off" : "polite"} className="mt-2 lg:col-start-2 lg:mt-6">
          {mode === "etapas" && (
            <Panel eyebrow={stages[stage].years} title={stages[stage].title}>
              <p>{stages[stage].text}</p>
              <p className="text-brand-ivory/80">
                Hoy hay {formatNumber(totals[stage].homes)} viviendas en estos{" "}
                {totals[stage].blocks} barrios.{" "}
                {stage > 0 &&
                  stage < stages.length - 1 &&
                  `Sumados a los anteriores, reúnen el ${Math.round(
                    (totals
                      .slice(0, stage + 1)
                      .reduce((sum, t) => sum + t.homes, 0) /
                      allHomes) *
                      100
                  )} % de las viviendas de la comuna.`}
              </p>
            </Panel>
          )}

          {mode === "temas" && (
            <Panel
              eyebrow={
                theme.examples.length === 1
                  ? "1 barrio"
                  : `${theme.examples.length} barrios`
              }
              title={theme.name}
            >
              <p>{theme.description}</p>
              <ul className="divide-y divide-white/20 border-y border-white/20">
                {theme.examples
                  .slice(0, allPlaces ? undefined : SHORT_LIST)
                  .map((example) => (
                    <li key={example.block} className="py-2 text-sm">
                      <span className="block font-semibold text-white">
                        {map.blocks[example.block].name}
                      </span>
                      <span className="text-brand-ivory/80">
                        {example.streets.join(", ")}
                      </span>
                    </li>
                  ))}
              </ul>
              {theme.examples.length > SHORT_LIST && !allPlaces && (
                <button
                  type="button"
                  onClick={() => setAllPlaces(true)}
                  className="min-h-10 cursor-pointer text-sm font-semibold text-white underline underline-offset-4"
                >
                  Ver los {theme.examples.length} barrios
                </button>
              )}
            </Panel>
          )}

          {mode === "calles" && focus && (
            <FoundStreet
              street={focus}
              map={map}
              describe={describe}
              sectorHrefs={sectorHrefs}
            />
          )}
          {mode === "calles" && !focus && (
            <p className="text-brand-ivory/80">
              Verás en qué barrio está, cuándo se pobló y si antes tuvo otro
              nombre. También puedes buscar por el nombre antiguo.
            </p>
          )}
        </div>
      </div>

      <details
        className="mt-3 rounded-lg border bg-card"
        onToggle={(event) => setTableOpen(event.currentTarget.open)}
      >
        <summary className="flex min-h-12 cursor-pointer items-center px-4 text-sm font-semibold text-brand-teal-ink">
          Ver los {map.blocks.length} barrios en una tabla
        </summary>
        {tableOpen && (
          <div className="max-h-96 overflow-auto border-t">
            <table className="w-full min-w-[40rem] text-left text-sm">
              <caption className="sr-only">
                Poblaciones, villas y condominios de {communeName}: etapa, tema
                de sus calles y viviendas
              </caption>
              <thead className="sticky top-0 bg-muted">
                <tr>
                  {["Barrio", "Sector", "Se pobló", "Tema de sus calles"].map((h) => (
                    <th key={h} scope="col" className="px-4 py-2 font-semibold">
                      {h}
                    </th>
                  ))}
                  <th scope="col" className="px-4 py-2 text-right font-semibold">
                    Viviendas hoy
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y">
                {map.blocks
                  .map((_, i) => describe(i))
                  .sort((a, b) => a.block.name.localeCompare(b.block.name, "es"))
                  .map(({ block, when, theme: about }, i) => (
                    <tr key={i}>
                      <th scope="row" className="px-4 py-2 font-semibold text-primary">
                        {block.name}
                      </th>
                      <td className="px-4 py-2">{block.sector}</td>
                      <td className="px-4 py-2">{when}</td>
                      <td className="px-4 py-2">{about ?? "Sin un tema común"}</td>
                      <td className="px-4 py-2 text-right tabular-nums">
                        {formatNumber(block.homes)}
                      </td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        )}
      </details>
    </div>
  );
}

function Panel({
  eyebrow,
  title,
  children,
}: {
  eyebrow: string;
  title: string;
  children: ReactNode;
}) {
  return (
    <div className="space-y-3">
      <div>
        <p className="text-sm font-semibold text-brand-ivory/80">{eyebrow}</p>
        <h2 className="text-2xl font-bold text-white">{title}</h2>
      </div>
      {children}
    </div>
  );
}

function FoundStreet({
  street,
  map,
  describe,
  sectorHrefs,
}: {
  street: NamedStreet;
  map: Omit<StreetMap, "streets">;
  describe: (index: number) => { when: string; theme: string | null };
  sectorHrefs: Record<string, string>;
}) {
  const places = street.blocks.map((i) => ({ ...map.blocks[i], ...describe(i) }));
  const [first] = places;
  const sectors = [...new Set(places.map((p) => p.sector))];
  const isBlock = first?.name === street.name;
  return (
    <Panel
      eyebrow={sectors.length > 0 ? sectors.slice(0, 3).join(", ") : "Fuera de los barrios"}
      title={street.name}
    >
      {street.former && (
        <p>
          Antes se llamó{" "}
          <strong className="font-semibold text-white">
            {street.former.join(" y ")}
          </strong>
          .
        </p>
      )}
      {places.length === 1 && (
        <p>
          {!isBlock && `Está en ${first.name}. `}
          {first.stage === "reciente"
            ? "Es un barrio posterior a 2006 o sin fecha en el plano del ministerio."
            : `El barrio se pobló entre ${first.when.replace(" a ", " y ")}.`}
          {first.theme && ` Tema de sus calles: ${first.theme}.`}
        </p>
      )}
      {places.length > 1 && (
        <p>
          Pasa por {places.length} barrios:{" "}
          {places
            .slice(0, 6)
            .map((p) => p.name)
            .join(", ")}
          {places.length > 6 && ` y ${places.length - 6} más`}.
        </p>
      )}
      {first && sectorHrefs[first.sector] && (
        <Link
          href={sectorHrefs[first.sector]}
          className="inline-flex min-h-11 items-center font-semibold text-white underline underline-offset-4"
        >
          Ver qué hay cerca en el mapa
        </Link>
      )}
    </Panel>
  );
}
