"use client";

import { useState } from "react";
import Link from "next/link";
import { Share2Icon } from "lucide-react";

import { Comparison } from "@/components/schools/comparison";
import { Button } from "@/components/ui/button";
import { formatPercent } from "@/lib/format";
import { shareSelection, useHashParams } from "@/lib/hash-params";
import {
  MIN_RANKED,
  rankEntries,
  type RankedEntry,
  type SchoolRanking as Ranking,
} from "@/lib/school-ranking";
import { groupLabels } from "@/lib/schools";
import { cn } from "@/lib/utils";

/** Cuántos se muestran antes de «Ver los N». */
const TOP = 10;

const topicGroups = [
  { title: "Pruebas", topics: ["lectura", "matematica", "paes"] },
  {
    title: "Cómo se vive en el colegio",
    topics: ["convivencia", "autoestima", "participacion", "habitos"],
  },
  { title: "Después de 4° medio", topics: ["estudian", "titulo"] },
];

const selectClass =
  "h-11 w-full rounded-lg border bg-background px-3 text-base font-normal text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";

const formatValue = (value: number, unit: Ranking["unit"]) =>
  unit === "percent" ? formatPercent(value) : String(value);

const unitText: Record<Ranking["unit"], string> = {
  points: "puntos",
  percent: "",
  index: "de 100",
};

const titleOf = ({ topicLabel, variant }: Ranking) =>
  variant ? `${topicLabel}, ${variant.label.toLowerCase()}` : topicLabel;

function Choices({
  label,
  options,
  value,
  onChange,
}: {
  label: string;
  options: { id: string; label: string }[];
  value: string;
  onChange: (id: string) => void;
}) {
  return (
    <fieldset>
      <legend className="mb-1.5 text-sm font-semibold text-primary">{label}</legend>
      <div className="flex flex-wrap gap-1.5">
        {options.map((option) => (
          <button
            key={option.id}
            type="button"
            aria-pressed={option.id === value}
            onClick={() => onChange(option.id)}
            className={cn(
              "min-h-11 cursor-pointer rounded-lg border px-3 text-sm font-semibold transition-colors",
              option.id === value
                ? "border-primary bg-primary text-primary-foreground"
                : "bg-background hover:bg-accent"
            )}
          >
            {option.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}

/**
 * Dónde cae el valor en la escala. Los porcentajes y los índices parten en
 * cero y llevan barra; los puntajes no tienen cero y llevan un punto.
 */
function Mark({ entry, ranking }: { entry: RankedEntry; ranking: Ranking }) {
  const [min, max] = ranking.scale;
  const at = (value: number) => `${((value - min) / (max - min)) * 100}%`;
  const isBar = ranking.unit !== "points";
  return (
    <span aria-hidden="true" className="relative block h-4">
      <span
        className={cn(
          "absolute inset-x-0 rounded-sm bg-muted",
          isBar ? "inset-y-0.5" : "top-1/2 h-1 -translate-y-1/2"
        )}
      />
      {isBar ? (
        <span
          className="absolute inset-y-0.5 left-0 rounded-r-sm bg-[var(--chart-2)]"
          style={{ width: at(entry.value) }}
        />
      ) : (
        <span
          className="absolute top-1/2 size-3.5 -translate-1/2 rounded-full border-2 border-card bg-[var(--chart-2)]"
          style={{ left: at(entry.value) }}
        />
      )}
      {entry.similar !== undefined && (
        <span
          className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground"
          style={{ left: at(entry.similar) }}
        />
      )}
    </span>
  );
}

function Row({
  entry,
  ranking,
  base,
  chosen,
}: {
  entry: RankedEntry;
  ranking: Ranking;
  base: string;
  chosen: boolean;
}) {
  return (
    <li
      className={cn(
        "grid grid-cols-[2.75rem_minmax(0,1fr)_auto] items-start gap-x-3 gap-y-1.5 border-l-4 border-l-transparent py-3 pr-1 pl-2 lg:grid-cols-[2.75rem_minmax(0,1.3fr)_minmax(0,1fr)_7rem] lg:items-center",
        chosen && "border-l-brand-amber bg-accent"
      )}
    >
      <span
        className={cn(
          "flex h-10 items-center justify-center rounded-md border font-display text-xl font-bold tabular-nums",
          entry.place <= 3
            ? "border-primary bg-primary text-primary-foreground"
            : "bg-background text-primary"
        )}
      >
        <span className="sr-only">Lugar </span>
        {entry.place}
      </span>
      <span className="min-w-0 text-sm">
        <Link
          href={`${base}/colegios#${entry.schoolId}`}
          className="-my-1 inline-block py-1 text-base leading-snug font-semibold text-foreground underline decoration-dotted underline-offset-4 hover:text-brand-teal-ink"
        >
          {entry.name}
        </Link>
        <span className="flex flex-wrap items-center gap-x-3 text-muted-foreground">
          {chosen && <strong className="text-foreground">Tu colegio</strong>}
          {entry.versus && <Comparison value={entry.versus} />}
          {entry.similar !== undefined && (
            <span>similares: {formatValue(entry.similar, ranking.unit)}</span>
          )}
          {entry.basis && <span>{entry.basis}</span>}
        </span>
      </span>
      <span className="text-right lg:order-last">
        <span className="block font-display text-2xl leading-none font-bold text-primary tabular-nums">
          {formatValue(entry.value, ranking.unit)}
        </span>
        <span className="text-xs text-muted-foreground">
          {unitText[ranking.unit]}
        </span>
      </span>
      <span className="col-span-3 lg:col-span-1">
        <Mark entry={entry} ranking={ranking} />
      </span>
    </li>
  );
}

/** El lugar de un colegio en todos los rankings en que aparece. */
function Places({
  schoolId,
  name,
  rankings,
  onChoose,
}: {
  schoolId: string;
  name: string;
  rankings: Ranking[];
  onChoose: (id: string) => void;
}) {
  const rows = rankings.flatMap((ranking) => {
    const entry = rankEntries(ranking.entries).find((e) => e.schoolId === schoolId);
    return entry ? [{ ranking, entry }] : [];
  });
  return (
    <section aria-labelledby="tu-colegio" className="mt-10">
      <h2 id="tu-colegio" className="text-xl font-bold md:text-2xl">
        {name} en cada ranking
      </h2>
      <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
        Su lugar entre todos los colegios de la comuna que tienen el dato.
      </p>
      <table className="mt-3 w-full border-collapse border-t text-sm">
        <thead className="sr-only">
          <tr>
            <th scope="col">Dato</th>
            <th scope="col">Resultado</th>
            <th scope="col">Lugar</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ ranking, entry }) => (
            <tr key={ranking.id} className="border-b">
              <th scope="row" className="py-1 pr-3 text-left font-normal">
                <button
                  type="button"
                  onClick={() => onChoose(ranking.id)}
                  className="min-h-11 cursor-pointer text-left font-semibold underline decoration-dotted underline-offset-4 hover:text-brand-teal-ink"
                >
                  {titleOf(ranking)}
                </button>
              </th>
              <td className="py-1 pr-3 text-right whitespace-nowrap">
                <span className="font-semibold tabular-nums">
                  {formatValue(entry.value, ranking.unit)}
                </span>
                {entry.versus && (
                  <span className="block">
                    <Comparison value={entry.versus} />
                  </span>
                )}
              </td>
              <td className="py-1 text-right whitespace-nowrap">
                <strong className="text-base text-primary tabular-nums">
                  {entry.place}
                </strong>{" "}
                <span className="text-muted-foreground">
                  de {ranking.entries.length}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </section>
  );
}

/**
 * Ranking de colegios por un dato a la vez, elegido por el vecino. No hay un
 * puntaje total: cada lista dice qué mide, de qué año es y cómo queda cada
 * colegio frente a otros de alumnado similar. Lo elegido va en el fragmento
 * (#dato=…&familias=…&colegio=…).
 */
export function SchoolRanking({
  rankings,
  schools,
  sourceNames,
  base,
}: {
  rankings: Ranking[];
  /** Todos los colegios de la comuna, para elegir «tu colegio». */
  schools: { id: string; name: string }[];
  /** Institución que publica cada fuente. */
  sourceNames: Record<string, string>;
  /** Ruta de la comuna, p. ej. «/la-pintana». */
  base: string;
}) {
  const { params, update } = useHashParams();
  const [all, setAll] = useState(false);
  const [shared, setShared] = useState("");

  const ranking =
    rankings.find((r) => r.id === params.get("dato")) ?? rankings[0];
  const variants = rankings.filter((r) => r.topic === ranking.topic);
  const school = schools.find((s) => s.id === params.get("colegio"));
  const inRankings = new Set(
    rankings.flatMap((r) => r.entries.map((e) => e.schoolId))
  );

  /* Solo se puede acotar a un grupo que tenga con quién compararse. */
  const groups = Object.keys(groupLabels)
    .map(Number)
    .filter(
      (g) => ranking.entries.filter((e) => e.group === g).length >= MIN_RANKED
    );
  const group = groups.find((g) => String(g) === params.get("familias"));
  const entries = rankEntries(
    group === undefined
      ? ranking.entries
      : ranking.entries.filter((e) => e.group === group)
  );
  const shown = all ? entries : entries.slice(0, TOP);
  const own = entries.find((e) => e.schoolId === school?.id);
  const without = schools.length - ranking.entries.length;
  const compared = entries.some((e) => e.versus);
  const marked = entries.some((e) => e.similar !== undefined);

  const choose = (changes: Record<string, string>) => {
    update(changes);
    setShared("");
  };
  const chooseTopic = (topic: string) => {
    const options = rankings.filter((r) => r.topic === topic);
    const same = options.find((r) => r.variant?.id === ranking.variant?.id);
    choose({ dato: (same ?? options[0]).id });
  };

  return (
    <div>
      <div className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
        <div className="grid gap-4 lg:grid-cols-[auto_auto_auto] lg:justify-between">
          {topicGroups.map(({ title, topics }) => {
            const options = topics.flatMap((topic) => {
              const found = rankings.find((r) => r.topic === topic);
              return found ? [{ id: topic, label: found.topicLabel }] : [];
            });
            return (
              options.length > 0 && (
                <Choices
                  key={title}
                  label={title}
                  options={options}
                  value={ranking.topic}
                  onChange={chooseTopic}
                />
              )
            );
          })}
        </div>
        <div className="grid gap-4 border-t pt-4 sm:grid-cols-2 lg:grid-cols-3">
          {ranking.variant && (
            <Choices
              label={ranking.topic === "estudian" ? "Enseñanza" : "Curso"}
              options={variants.flatMap((r) =>
                r.variant ? [{ id: r.id, label: r.variant.label }] : []
              )}
              value={ranking.id}
              onChange={(id) => choose({ dato: id })}
            />
          )}
          {groups.length > 1 && (
            <label className="grid content-start gap-1.5 text-sm font-semibold text-primary">
              Entre colegios con familias de grupo
              <select
                value={group ?? ""}
                onChange={(e) => choose({ familias: e.target.value })}
                className={selectClass}
              >
                <option value="">Todos los grupos</option>
                {groups.map((g) => (
                  <option key={g} value={g}>
                    Socioeconómico {groupLabels[g]}
                  </option>
                ))}
              </select>
            </label>
          )}
          <label className="grid content-start gap-1.5 text-sm font-semibold text-primary">
            Busca tu colegio en la lista
            <select
              value={school?.id ?? ""}
              onChange={(e) => choose({ colegio: e.target.value })}
              className={selectClass}
            >
              <option value="">Elige un colegio</option>
              {schools
                .filter((s) => inRankings.has(s.id))
                .map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.name}
                  </option>
                ))}
            </select>
          </label>
        </div>
      </div>

      <section aria-labelledby="titulo-ranking" className="mt-8">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-3xl" aria-live="polite">
            <h2 id="titulo-ranking" className="text-2xl font-bold md:text-3xl">
              {titleOf(ranking)}
            </h2>
            <p className="mt-1 text-muted-foreground">
              {ranking.meaning}.{" "}
              <strong className="text-foreground">
                {entries.length} colegios
              </strong>
              {group !== undefined &&
                ` con familias de grupo socioeconómico ${groupLabels[group]}`}
              , de más a menos.
            </p>
            {school && (
              <p className="mt-2 font-semibold text-primary">
                {own
                  ? `${school.name}: lugar ${own.place} de ${entries.length}`
                  : `${school.name} no está en esta lista`}
              </p>
            )}
          </div>
          <div className="flex items-center gap-3 lg:flex-row-reverse">
            <Button
              variant="outline"
              size="lg"
              className="px-4 text-sm"
              onClick={async () =>
                setShared(await shareSelection(`Ranking de colegios: ${titleOf(ranking)}`))
              }
            >
              <Share2Icon aria-hidden="true" />
              Compartir
            </Button>
            <p role="status" className="text-sm text-muted-foreground">
              {shared}
            </p>
          </div>
        </div>

        <ol className="mt-4 divide-y border-y" aria-labelledby="titulo-ranking">
          {shown.map((entry) => (
            <Row
              key={entry.schoolId}
              entry={entry}
              ranking={ranking}
              base={base}
              chosen={entry.schoolId === school?.id}
            />
          ))}
          {own && !shown.includes(own) && (
            <Row entry={own} ranking={ranking} base={base} chosen />
          )}
        </ol>
        {entries.length > TOP && (
          <Button
            variant="outline"
            size="lg"
            className="mt-3 w-full px-4 text-sm sm:w-auto"
            aria-expanded={all}
            onClick={() => setAll(!all)}
          >
            {all ? `Ver solo los primeros ${TOP}` : `Ver los ${entries.length} colegios`}
          </Button>
        )}
        <ul className="mt-4 max-w-3xl space-y-1 text-sm text-muted-foreground">
          {ranking.unit === "points" && (
            <li>
              La línea va de {ranking.scale[0]} a {ranking.scale[1]} puntos.
            </li>
          )}
          {marked && (
            <li>La marca vertical es el resultado de los colegios similares.</li>
          )}
          {compared && (
            <li>
              «Más alto», «Similar» y «Más bajo» lo comparan con colegios con
              familias parecidas.
            </li>
          )}
          {without > 0 && (
            <li>
              Otros {without} colegios no tienen este dato: no imparten ese
              curso o enseñanza, son muy pocos estudiantes o son escuelas
              especiales o de adultos. No quiere decir que les vaya mal.
            </li>
          )}
          <li>
            Fuente: {sourceNames[ranking.sourceId]}, {ranking.when}.
            {ranking.topic === "estudian" || ranking.topic === "titulo"
              ? " El cálculo es de MiComuna360."
              : ""}
          </li>
        </ul>
      </section>

      {school && (
        <Places
          schoolId={school.id}
          name={school.name}
          rankings={rankings}
          onChoose={(id) => {
            choose({ dato: id, familias: "" });
            document
              .getElementById("titulo-ranking")
              ?.scrollIntoView({ block: "center" });
          }}
        />
      )}
    </div>
  );
}
