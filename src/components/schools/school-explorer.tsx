"use client";

import { useEffect, useMemo, useState } from "react";
import { flushSync } from "react-dom";
import Link from "next/link";
import { AwardIcon, ChevronDownIcon, MapPinIcon } from "lucide-react";

import { Comparison } from "@/components/schools/comparison";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { foldText, formatNumber, formatPercent, listInSpanish } from "@/lib/format";
import {
  gradeLabels,
  groupLabels,
  programLabels,
  schoolCost,
  schoolLevels,
} from "@/lib/schools";
import { cn } from "@/lib/utils";
import type {
  GraduateOutcome,
  GraduateOutcomes,
  School,
  SchoolLevel,
  SchoolPaes,
  SchoolResults,
  SimceComparison,
  SimceResult,
} from "@/types";

export interface SchoolCard {
  school: School;
  results: SchoolResults;
  sector: string | null;
  /** Qué pasó con sus egresados, por tipo de enseñanza. */
  outcomes: GraduateOutcome[];
  paes: SchoolPaes | null;
}

/** Años a los que se refieren los datos de las fichas. */
export type SchoolYears = { simce: number } & Pick<
  GraduateOutcomes,
  "cohort" | "pooledCohorts" | "titledCohorts" | "paesYear"
>;

const levelFilters: { value: SchoolLevel; label: string }[] = [
  { value: "parvularia", label: "Parvularia" },
  { value: "basica", label: "Básica" },
  { value: "media", label: "Media" },
  { value: "media_tp", label: "Técnica" },
  { value: "especial", label: "Especial" },
  { value: "adultos", label: "Adultos" },
];

const percent = (value: number) =>
  `${value.toLocaleString("es-CL", { maximumFractionDigits: 1 })} %`;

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

/** Qué pasa después de 4° medio con los egresados del colegio. */
function OutcomesTable({
  card: { outcomes, paes },
  years,
}: {
  card: SchoolCard;
  years: SchoolYears;
}) {
  const span = ([from, to]: [number, number]) => `${from} a ${to}`;
  const rows: {
    id: string;
    label: string;
    detail: string;
    value: string;
    similar: string;
    versus: SimceComparison;
  }[] = [
    ...outcomes.flatMap((o) => [
      {
        id: `${o.program}-ingreso`,
        label: "Siguió estudiando al año siguiente",
        detail: `${o.graduates} egresados de ${span(years.pooledCohorts)}${
          outcomes.length > 1 ? `, enseñanza ${programLabels[o.program]}` : ""
        }. ${formatPercent(o.universityPct)} entró a la universidad`,
        value: formatPercent(o.enteredPct),
        similar: formatPercent(o.similarPct),
        versus: o.vsSimilar,
      },
      ...(o.titled
        ? [
            {
              id: `${o.program}-titulo`,
              label: "Obtuvo su título técnico al año siguiente",
              detail: `${o.titled.graduates} egresados de ${span(years.titledCohorts)}`,
              value: formatPercent(o.titled.pct),
              similar: formatPercent(o.titled.similarPct),
              versus: o.titled.vsSimilar,
            },
          ]
        : []),
    ]),
    ...(paes
      ? [
          {
            id: "paes-rinden",
            label: `Rindió la PAES ${years.paesYear}`,
            detail: `Egresados de ${years.cohort}`,
            value: formatPercent(paes.tookPct),
            similar: formatPercent(paes.similarTookPct),
            versus: paes.vsSimilarTook,
          },
          {
            id: "paes-promedio",
            label: `Promedio PAES ${years.paesYear}`,
            detail: "Lectura y matemática, de 100 a 1.000",
            value: String(paes.average),
            similar: String(paes.similarAverage),
            versus: paes.vsSimilarAverage,
          },
        ]
      : []),
  ];
  return (
    <table className="w-full border-collapse text-sm">
      <caption className="sr-only">
        Qué pasa con los egresados después de 4° medio y comparación con
        colegios de alumnado similar
      </caption>
      <thead>
        <tr className="border-b text-left text-xs text-muted-foreground">
          <th scope="col" className="py-2 pr-2 font-semibold">De sus egresados</th>
          <th scope="col" className="px-2 py-2 text-right font-semibold">Colegio</th>
          <th scope="col" className="py-2 pl-2 font-semibold">
            Frente a colegios similares
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.id} className="border-b last:border-0">
            <th scope="row" className="py-2 pr-2 text-left font-normal">
              <span className="font-semibold text-foreground">{r.label}</span>
              <span className="block text-xs text-muted-foreground">{r.detail}</span>
            </th>
            <td className="px-2 py-2 text-right align-top text-lg leading-5 font-bold whitespace-nowrap text-primary tabular-nums">
              {r.value}
            </td>
            <td className="py-2 pl-2 align-top">
              <Comparison value={r.versus} />
              <span className="block text-xs text-muted-foreground">
                similares: {r.similar}
              </span>
            </td>
          </tr>
        ))}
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
  card,
  years,
  mapHref,
}: {
  card: SchoolCard;
  years: SchoolYears;
  mapHref: string | null;
}) {
  const { school, results: r, outcomes, paes } = card;
  const teachesYouth =
    school.levels.includes("media") || school.levels.includes("media_tp");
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
    ["Programa de Integración Escolar (PIE)", school.integration ? "Sí" : "No"],
  ];
  return (
    <div className="border-t px-4 pt-4 pb-5 sm:px-5">
      <div className="grid gap-x-10 gap-y-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div>
            <h4 className="font-bold text-foreground">Simce {years.simce}</h4>
            {r.simce.length > 0 ? (
              <SimceTable results={r} year={years.simce} />
            ) : (
              <p className="mt-2 text-sm text-muted-foreground">
                No tiene puntajes publicados: no imparte los cursos que rinden
                la prueba o la rindieron muy pocos estudiantes.
              </p>
            )}
          </div>
          {teachesYouth && (
            <div>
              <h4 className="font-bold text-foreground">Después de 4° medio</h4>
              {outcomes.length > 0 || paes ? (
                <>
                  <OutcomesTable card={card} years={years} />
                  <p className="mt-2 text-xs text-muted-foreground">
                    Dice «Similar» si la diferencia es chica o si, por ser pocos
                    egresados, puede ser azar.
                  </p>
                </>
              ) : (
                <p className="mt-2 text-sm text-muted-foreground">
                  Aún no hay datos: entre {years.pooledCohorts[0]} y{" "}
                  {years.pooledCohorts[1]} egresaron menos de 30 jóvenes.
                </p>
              )}
              {school.pace && (
                <p className="mt-3 text-sm text-muted-foreground">
                  <strong className="text-foreground">Participa en el PACE:</strong>{" "}
                  prepara a estudiantes de 3° y 4° medio y reserva cupos en la
                  educación superior para quienes tienen mejores notas.
                </p>
              )}
            </div>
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
  years,
  mapBase,
}: {
  cards: SchoolCard[];
  years: SchoolYears;
  /** Página del mapa, si la comuna la tiene. */
  mapBase: string | null;
}) {
  const [query, setQuery] = useState("");
  const [level, setLevel] = useState<SchoolLevel | "">("");
  const [sector, setSector] = useState("");
  const [kind, setKind] = useState<"" | "publico" | "subvencionado">("");
  const [specialty, setSpecialty] = useState("");
  const [integration, setIntegration] = useState(false);

  const sectors = useMemo(
    () =>
      [...new Set(cards.flatMap((c) => (c.sector ? [c.sector] : [])))].sort(
        (a, b) => a.localeCompare(b, "es")
      ),
    [cards]
  );
  const specialties = useMemo(
    () =>
      [...new Set(cards.flatMap((c) => c.school.specialties))].sort((a, b) =>
        a.localeCompare(b, "es")
      ),
    [cards]
  );
  const isPublic = (s: School) =>
    s.dependency === "slep" || s.dependency === "municipal";
  const words = foldText(query).split(/\s+/).filter(Boolean);
  const visible = cards.filter(({ school, sector: own }) => {
    const text = foldText(
      `${school.name} ${school.address ?? ""} ${school.specialties.join(" ")}`
    );
    return (
      words.every((w) => text.includes(w)) &&
      (!level || school.levels.includes(level)) &&
      (!sector || own === sector) &&
      (!kind || (kind === "publico") === isPublic(school)) &&
      (!specialty || school.specialties.includes(specialty)) &&
      (!integration || school.integration)
    );
  });
  const filtered = Boolean(
    query || level || sector || kind || specialty || integration
  );
  const reset = () => {
    setQuery("");
    setLevel("");
    setSector("");
    setKind("");
    setSpecialty("");
    setIntegration(false);
  };

  /* Un enlace a #<id> (mapa, buscador, lista de egresados) abre esa ficha y
     baja hasta ella; si un filtro la escondía, primero se quitan. */
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const card = id ? document.getElementById(id) : null;
      if (card instanceof HTMLDetailsElement) {
        card.open = true;
        card.scrollIntoView({ block: "start" });
      }
    };
    const change = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (cards.some((c) => c.school.id === id) && !document.getElementById(id)) {
        flushSync(reset);
      }
      open();
    };
    open();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, [cards]);

  const selectClass =
    "h-11 w-full rounded-lg border bg-background px-3 text-base font-normal text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

  return (
    <div>
      <div className="grid gap-4 rounded-lg border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)_minmax(0,1.4fr)]">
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
          {specialties.length > 0 && (
            <label className="grid gap-1.5 text-sm font-semibold text-primary">
              Especialidad técnica
              <select
                value={specialty}
                onChange={(e) => setSpecialty(e.target.value)}
                className={selectClass}
              >
                <option value="">Cualquiera</option>
                {specialties.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </label>
          )}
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
        <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-sm font-semibold text-primary">
          <input
            type="checkbox"
            checked={integration}
            onChange={(e) => setIntegration(e.target.checked)}
            className="size-5 accent-primary"
          />
          Con Programa de Integración Escolar (PIE)
        </label>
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
                      <span
                        role="heading"
                        aria-level={3}
                        className="block font-display text-lg leading-snug font-bold text-primary"
                      >
                        {school.name}
                      </span>
                      <span className="mt-0.5 block text-sm text-muted-foreground">
                        {schoolLevels(school)} · {schoolCost(school)}
                        {own && ` · Sector ${own}`}
                      </span>
                      {school.specialties.length > 0 && (
                        <span className="mt-0.5 block text-sm text-muted-foreground">
                          {school.specialties.length > 1 ? "Especialidades" : "Especialidad"}:{" "}
                          {listInSpanish(school.specialties)}
                        </span>
                      )}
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
                    years={years}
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
