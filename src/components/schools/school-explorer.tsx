"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AwardIcon,
  ChevronDownIcon,
  EqualIcon,
  MapPinIcon,
  TrendingDownIcon,
  TrendingUpIcon,
} from "lucide-react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { foldText, formatNumber } from "@/lib/format";
import {
  comparisonLabels,
  gradeLabels,
  groupLabels,
  schoolCost,
  schoolLevels,
} from "@/lib/schools";
import { cn } from "@/lib/utils";
import type {
  School,
  SchoolLevel,
  SchoolResults,
  SimceComparison,
  SimceResult,
} from "@/types";

export interface SchoolCard {
  school: School;
  results: SchoolResults;
  sector: string | null;
}

const levelFilters: { value: SchoolLevel; label: string }[] = [
  { value: "parvularia", label: "Parvularia" },
  { value: "basica", label: "Básica" },
  { value: "media", label: "Media" },
  { value: "media_tp", label: "Técnica" },
  { value: "especial", label: "Especial" },
  { value: "adultos", label: "Adultos" },
];

const comparisonStyle: Record<
  SimceComparison,
  { icon: typeof EqualIcon; className: string }
> = {
  mayor: { icon: TrendingUpIcon, className: "text-brand-teal-ink" },
  similar: { icon: EqualIcon, className: "text-muted-foreground" },
  menor: { icon: TrendingDownIcon, className: "text-brand-terracotta-ink" },
};

const percent = (value: number) =>
  `${value.toLocaleString("es-CL", { maximumFractionDigits: 1 })} %`;

function Comparison({ value }: { value: SimceComparison | null }) {
  if (!value) return <span className="text-muted-foreground">Sin comparación</span>;
  const { icon: Icon, className } = comparisonStyle[value];
  return (
    <span className={cn("inline-flex items-center gap-1 font-semibold", className)}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {comparisonLabels[value]}
    </span>
  );
}

function SimceTable({ results, year }: { results: SchoolResults; year: number }) {
  const rows = results.simce.flatMap((t) =>
    (
      [
        ["Lectura", t.reading],
        ["Matemática", t.math],
      ] as [string, SimceResult | null][]
    ).flatMap(([subject, r]) => (r ? [{ grade: t.grade, subject, r }] : []))
  );
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">
        Puntaje Simce {year} y comparación con colegios de alumnado similar
      </caption>
      <thead>
        <tr className="border-b text-left text-xs text-muted-foreground">
          <th scope="col" className="py-2 pr-2 font-semibold">Prueba</th>
          <th scope="col" className="px-2 py-2 text-right font-semibold">Puntaje</th>
          <th scope="col" className="py-2 pl-2 font-semibold">
            Frente a colegios similares
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map(({ grade, subject, r }) => {
          const before = r.history.filter((h) => h.year !== year);
          return (
            <tr key={`${grade}-${subject}`} className="border-b last:border-0">
              <th scope="row" className="py-2 pr-2 text-left font-normal">
                <span className="font-semibold text-foreground">{subject}</span>{" "}
                <span className="whitespace-nowrap">{gradeLabels[grade]}</span>
                {before.length > 0 && (
                  <span className="block text-xs text-muted-foreground">
                    {before.map((h) => `${h.year}: ${h.score}`).join(" · ")}
                  </span>
                )}
              </th>
              <td className="px-2 py-2 text-right align-top text-lg leading-5 font-bold text-primary tabular-nums">
                {r.score}
              </td>
              <td className="py-2 pl-2 align-top">
                <Comparison value={r.vsGroup} />
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
}

function WellbeingTable({ results }: { results: SchoolResults }) {
  const rows = [
    ["selfEsteem", "Autoestima y motivación"],
    ["climate", "Convivencia"],
    ["participation", "Participación"],
    ["habits", "Vida saludable"],
  ] as const;
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">
        Indicadores de desarrollo personal y social, de 0 a 100
      </caption>
      <thead>
        <tr className="border-b text-xs text-muted-foreground">
          <th scope="col" className="py-2 text-left font-semibold">De 0 a 100</th>
          {results.wellbeing.map((w) => (
            <th
              key={w.grade}
              scope="col"
              className="py-2 pl-2 text-right font-semibold whitespace-nowrap"
            >
              {gradeLabels[w.grade]}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map(([key, label]) => (
          <tr key={key} className="border-b last:border-0">
            <th scope="row" className="py-2 text-left font-normal">{label}</th>
            {results.wellbeing.map((w) => (
              <td
                key={w.grade}
                className="py-2 pl-2 text-right font-semibold text-primary tabular-nums"
              >
                {w[key] ?? "—"}
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

function Fact({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-3 border-b py-2 last:border-0">
      <dt className="text-sm">{label}</dt>
      <dd className="text-right text-sm font-semibold text-primary tabular-nums">
        {value}
      </dd>
    </div>
  );
}

function SchoolDetails({
  card: { school, results: r },
  simceYear,
  paesYear,
  mapHref,
}: {
  card: SchoolCard;
  simceYear: number;
  paesYear: number;
  mapHref: string | null;
}) {
  const change =
    r.studentsPrevious !== null ? r.students - r.studentsPrevious : null;
  const facts: [string, string][] = [
    ...(change !== null
      ? [["Estudiantes frente al año anterior", change === 0 ? "igual" : `${change > 0 ? "+" : "−"}${formatNumber(Math.abs(change))}`] as [string, string]]
      : []),
    ...(r.teachers !== null
      ? [["Docentes de aula (2026)", formatNumber(r.teachers)] as [string, string]]
      : []),
    ...(r.attendancePct !== null
      ? [["Asistencia promedio (2025)", percent(r.attendancePct)] as [string, string]]
      : []),
    ...(r.approvalPct !== null
      ? [["Pasaron de curso (2025)", percent(r.approvalPct)] as [string, string]]
      : []),
    ...(r.dropoutPct !== null
      ? [["Se retiraron en el año (2025)", percent(r.dropoutPct)] as [string, string]]
      : []),
    ...(r.priorityPct !== null
      ? [["Estudiantes prioritarios (2025)", percent(r.priorityPct)] as [string, string]]
      : []),
    ...(r.socioeconomicGroup !== null
      ? [["Grupo socioeconómico de las familias", groupLabels[r.socioeconomicGroup]] as [string, string]]
      : []),
    ...(r.paes
      ? [[`PAES ${paesYear} (rindieron ${r.paes.students})`, `${r.paes.average} puntos`] as [string, string]]
      : []),
  ];
  return (
    <div className="border-t px-4 pt-4 pb-5 sm:px-5">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
        <div>
          <h4 className="font-bold text-foreground">Simce {simceYear}</h4>
          {r.simce.length > 0 ? (
            <SimceTable results={r} year={simceYear} />
          ) : (
            <p className="mt-2 text-sm text-muted-foreground">
              No tiene puntajes publicados: no imparte los cursos que rinden la
              prueba o la rindieron muy pocos estudiantes.
            </p>
          )}
        </div>
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-foreground">Estudiantes y trayectoria</h4>
            <dl>
              {facts.map(([label, value]) => (
                <Fact key={label} label={label} value={value} />
              ))}
            </dl>
          </div>
          {r.wellbeing.length > 0 && (
            <div>
              <h4 className="font-bold text-foreground">Cómo se vive el colegio</h4>
              <WellbeingTable results={r} />
            </div>
          )}
        </div>
      </div>
      <p className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1 text-sm text-muted-foreground">
        {school.address && <span>{school.address}</span>}
        {mapHref && (
          <Link
            href={mapHref}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline underline-offset-4"
          >
            <MapPinIcon aria-hidden="true" className="size-4" />
            Ver en el mapa y cómo llegar
          </Link>
        )}
      </p>
    </div>
  );
}

/**
 * Colegios de la comuna, en orden alfabético y nunca por puntaje: cada ficha
 * se abre con sus estudiantes, resultados y clima. `#<id>` abre una ficha.
 */
export function SchoolExplorer({
  cards,
  simceYear,
  paesYear,
  mapBase,
}: {
  cards: SchoolCard[];
  simceYear: number;
  paesYear: number;
  /** Página del mapa, si la comuna la tiene. */
  mapBase: string | null;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<SchoolLevel | "">("");
  const [sector, setSector] = useState("");
  const [kind, setKind] = useState<"" | "publico" | "subvencionado">("");

  const sectors = useMemo(
    () =>
      [...new Set(cards.flatMap((c) => (c.sector ? [c.sector] : [])))].sort(
        (a, b) => a.localeCompare(b, "es")
      ),
    [cards]
  );
  const isPublic = (s: School) =>
    s.dependency === "slep" || s.dependency === "municipal";
  const words = foldText(query).split(/\s+/).filter(Boolean);
  const visible = cards.filter(({ school, sector: own }) => {
    const text = foldText(`${school.name} ${school.address ?? ""}`);
    return (
      words.every((w) => text.includes(w)) &&
      (!level || school.levels.includes(level)) &&
      (!sector || own === sector) &&
      (!kind || (kind === "publico") === isPublic(school))
    );
  });
  const filtered = Boolean(query || level || sector || kind);
  const reset = () => {
    setQuery("");
    setLevel("");
    setSector("");
    setKind("");
  };

  /* Un enlace a #<id> (mapa, buscador) abre esa ficha y baja hasta ella. */
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const card = id ? document.getElementById(id) : null;
      if (card instanceof HTMLDetailsElement) {
        card.open = true;
        card.scrollIntoView({ block: "start" });
      }
    };
    open();
    window.addEventListener("hashchange", open);
    return () => window.removeEventListener("hashchange", open);
  }, []);

  const selectClass =
    "h-11 w-full rounded-lg border bg-background px-3 text-base font-normal text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

  return (
    <div>
      <div className="grid gap-4 rounded-lg border bg-card p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <label className="grid gap-1.5 text-sm font-semibold text-primary">
            Buscar un colegio
            <Input
              type="search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Nombre o calle"
              className="h-11 bg-background text-base font-normal"
            />
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-primary">
            Sector
            <select
              value={sector}
              onChange={(e) => setSector(e.target.value)}
              className={selectClass}
            >
              <option value="">Toda la comuna</option>
              {sectors.map((s) => (
                <option key={s} value={s}>{s}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1.5 text-sm font-semibold text-primary">
            Tipo
            <select
              value={kind}
              onChange={(e) => setKind(e.target.value as typeof kind)}
              className={selectClass}
            >
              <option value="">Todos</option>
              <option value="publico">Públicos</option>
              <option value="subvencionado">Particulares subvencionados</option>
            </select>
          </label>
        </div>
        <fieldset>
          <legend className="mb-1.5 text-sm font-semibold text-primary">
            Enseñanza
          </legend>
          <div className="flex flex-wrap gap-1.5">
            {levelFilters.map((f) => (
              <button
                key={f.value}
                type="button"
                aria-pressed={level === f.value}
                onClick={() => setLevel(level === f.value ? "" : f.value)}
                className={cn(
                  "h-11 rounded-lg border px-3 text-sm font-semibold transition-colors",
                  level === f.value
                    ? "border-primary bg-primary text-primary-foreground"
                    : "bg-background hover:bg-accent"
                )}
              >
                {f.label}
              </button>
            ))}
          </div>
        </fieldset>
      </div>

      <div
        aria-live="polite"
        className="mt-5 mb-3 flex min-h-9 flex-wrap items-center justify-between gap-2"
      >
        <p className="text-sm text-muted-foreground">
          <strong className="text-foreground">{visible.length}</strong>{" "}
          {visible.length === 1 ? "colegio" : "colegios"}, en orden alfabético
        </p>
        {filtered && (
          <Button variant="ghost" size="sm" onClick={reset}>
            Quitar filtros
          </Button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
          No hay colegios con esa combinación. Prueba con otro sector o quita
          los filtros.
        </p>
      ) : (
        <ul className="space-y-2">
          {visible.map((card) => {
            const { school, results, sector: own } = card;
            return (
              <li key={school.id}>
                <details
                  id={school.id}
                  className="group scroll-mt-24 rounded-lg border bg-card"
                >
                  <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 rounded-lg px-4 py-3 hover:bg-accent sm:px-5 [&::-webkit-details-marker]:hidden">
                    <span className="min-w-0 flex-1">
                      <span className="block font-display text-lg leading-snug font-bold text-primary">
                        {school.name}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">
                        {schoolLevels(school)} · {schoolCost(school)}
                        {own && ` · Sector ${own}`}
                      </span>
                      {results.excellence && (
                        <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-brand-amber-ink">
                          <AwardIcon aria-hidden="true" className="size-4" />
                          Excelencia académica 2026-2027
                        </span>
                      )}
                    </span>
                    <span className="shrink-0 text-right">
                      <span className="block text-xl leading-none font-bold text-primary tabular-nums">
                        {formatNumber(results.students)}
                      </span>
                      <span className="text-xs text-muted-foreground">
                        estudiantes
                      </span>
                    </span>
                    <ChevronDownIcon
                      aria-hidden="true"
                      className="size-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                    />
                  </summary>
                  <SchoolDetails
                    card={card}
                    simceYear={simceYear}
                    paesYear={paesYear}
                    mapHref={mapBase ? `${mapBase}#${school.id}` : null}
                  />
                </details>
              </li>
            );
          })}
        </ul>
      )}
    </div>
  );
}
