"use client";

import { useMemo, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { ExternalLinkIcon, Share2Icon } from "lucide-react";

import { Comparison } from "@/components/schools/comparison";
import { NoteList } from "@/components/schools/school-details";
import { Button } from "@/components/ui/button";
import { distanceMeters, formatDistance } from "@/lib/maps";
import {
  compareSchools,
  defaultGrade,
  type CompareCell,
  type CompareGroup,
} from "@/lib/school-compare";
import {
  courseName,
  openCourses,
  type SchoolCard,
  type SchoolYears,
} from "@/lib/schools";
import { cn } from "@/lib/utils";

/*
 * Los colegios y el curso elegidos van en el fragmento de la URL
 * (#a=…&b=…&curso=…): se pueden compartir y no llegan al servidor.
 */
const subscribeHash = (onChange: () => void) => {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
};
/* «Saltar al contenido» también cambia el fragmento, pero no borra lo elegido. */
let selection = "";
const readHash = () => {
  const hash = window.location.hash.slice(1);
  if (hash === "" || hash.includes("=")) selection = hash;
  return selection;
};
const readServerHash = () => "";

const NEARBY = 4;
const selectClass =
  "h-11 w-full rounded-lg border bg-background px-3 text-base font-normal text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none";
/* Celular: el nombre del dato arriba y los colegios en dos columnas. */
const rowClass = "grid gap-x-4 lg:grid-cols-[minmax(0,17rem)_minmax(0,1fr)]";

function Cell({
  cell,
  repeated,
}: {
  cell: CompareCell;
  /** La fila de arriba ya dijo lo mismo («No tiene este curso»). */
  repeated: boolean;
}) {
  if (cell.missing) {
    return (
      <span className="text-muted-foreground">
        {repeated ? (
          <>
            <span aria-hidden="true">—</span>
            <span className="sr-only">{cell.value}</span>
          </>
        ) : (
          cell.value
        )}
      </span>
    );
  }
  return (
    <>
      {cell.value && (
        <span className="block font-semibold text-primary">{cell.value}</span>
      )}
      {cell.versus !== undefined && <Comparison value={cell.versus} />}
      {cell.detail && (
        <span className="block text-muted-foreground">{cell.detail}</span>
      )}
      {cell.lines && (
        <ul className={cn("space-y-0.5", cell.value && "mt-1")}>
          {cell.lines.map((line) => (
            <li key={line}>{line}</li>
          ))}
        </ul>
      )}
      {cell.notes && <NoteList notes={cell.notes} />}
    </>
  );
}

function Group({
  group,
  names,
  onlyDifferent,
}: {
  group: CompareGroup;
  names: string[];
  onlyDifferent: boolean;
}) {
  const rows = onlyDifferent ? group.rows.filter((r) => !r.same) : group.rows;
  const columns = names.length > 1 ? "grid-cols-2" : "grid-cols-1";
  return (
    <section
      id={`grupo-${group.id}`}
      aria-labelledby={`titulo-${group.id}`}
      className="scroll-mt-40 pt-10"
    >
      <h2 id={`titulo-${group.id}`} className="text-xl font-bold md:text-2xl">
        {group.title}
      </h2>
      {group.intro && (
        <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
          {group.intro}
        </p>
      )}
      {rows.length === 0 ? (
        <p className="mt-3 border-t pt-3 text-sm text-muted-foreground">
          Aquí los dos son iguales.
        </p>
      ) : (
        /* La tabla se dibuja con grillas; los roles la mantienen como tabla
           para el lector de pantalla. */
        <div
          role="table"
          aria-labelledby={`titulo-${group.id}`}
          className="mt-3 border-t text-sm"
        >
          <div role="rowgroup" className="sr-only">
            <div role="row">
              <span role="columnheader">Dato</span>
              {names.map((name) => (
                <span key={name} role="columnheader">
                  {name}
                </span>
              ))}
            </div>
          </div>
          <div role="rowgroup">
            {rows.map((row, i) => (
              <div key={row.id} role="row" className={cn(rowClass, "border-b py-3")}>
                <div role="rowheader" className="mb-1.5 lg:mb-0">
                  <span className="font-semibold text-foreground">{row.label}</span>
                  {row.detail && (
                    <span className="block text-muted-foreground">{row.detail}</span>
                  )}
                </div>
                <div role="presentation" className={cn("grid gap-x-4", columns)}>
                  {row.cells.map((cell, c) => (
                    <div
                      key={names[c]}
                      role="cell"
                      className="min-w-0 break-words [&:nth-child(2)]:border-l [&:nth-child(2)]:pl-4"
                    >
                      <Cell
                        cell={cell}
                        repeated={
                          cell.missing === true &&
                          rows[i - 1]?.cells[c].missing === true &&
                          rows[i - 1].cells[c].value === cell.value
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}

/** Otros colegios con el mismo curso, del más cercano al más lejano. */
function Nearby({
  card,
  cards,
  grade,
  onChoose,
}: {
  card: SchoolCard;
  cards: SchoolCard[];
  grade: number | null;
  onChoose: (id: string) => void;
}) {
  const options = cards
    .filter(
      (c) =>
        c !== card &&
        (grade === null ||
          openCourses(c.profile).some((k) => k.grade === grade))
    )
    .map((c) => ({ card: c, distance: distanceMeters(card.school, c.school) }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, NEARBY);
  if (options.length === 0) return null;
  return (
    <div className="mt-4 border-t pt-4">
      <p className="text-sm font-semibold text-primary">
        Los más cercanos{grade !== null && ` con ${courseName(grade).toLowerCase()}`}
      </p>
      <ul className="mt-2 flex flex-wrap gap-2">
        {options.map(({ card: { school }, distance }) => (
          <li key={school.id}>
            <button
              type="button"
              onClick={() => onChoose(school.id)}
              className="min-h-11 cursor-pointer rounded-lg border bg-background px-3 py-1.5 text-left text-sm font-semibold hover:bg-accent"
            >
              {school.name}
              <span className="block text-xs font-normal text-muted-foreground">
                a {formatDistance(distance)}
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

/**
 * Dos colegios lado a lado, con los mismos datos y las mismas reglas que la
 * lista: sin puntaje total, sin ganador y sin ordenar.
 */
export function SchoolCompare({
  cards,
  years,
  base,
  vacanciesUrl,
}: {
  cards: SchoolCard[];
  years: SchoolYears;
  /** Ruta de la comuna, p. ej. «/la-pintana». */
  base: string;
  /** Buscador oficial de los cupos del día. */
  vacanciesUrl: string | null;
}) {
  const hash = useSyncExternalStore(subscribeHash, readHash, readServerHash);
  const [onlyDifferent, setOnlyDifferent] = useState(false);
  const [shared, setShared] = useState("");

  const params = useMemo(() => new URLSearchParams(hash), [hash]);
  const find = (key: string) =>
    cards.find((c) => c.school.id === params.get(key));
  const first = find("a");
  const second = find("b") === first ? undefined : find("b");
  const chosen = [first, second].filter((c) => c !== undefined);
  const both = chosen.length === 2;

  const grades = [
    ...new Set(chosen.flatMap((c) => openCourses(c.profile).map((k) => k.grade))),
  ].sort((a, b) => a - b);
  const asked = params.has("curso") ? Number(params.get("curso")) : null;
  const grade =
    asked !== null && grades.includes(asked)
      ? asked
      : chosen.length > 0
        ? defaultGrade(chosen)
        : null;

  const update = (changes: Record<string, string>) => {
    const next = new URLSearchParams(params);
    for (const [key, value] of Object.entries(changes)) {
      if (value) next.set(key, value);
      else next.delete(key);
    }
    window.history.replaceState(null, "", `#${next}`);
    /* `replaceState` no avisa que cambió el fragmento. */
    window.dispatchEvent(new HashChangeEvent("hashchange"));
    setShared("");
  };

  const share = async () => {
    const url = new URL(`#${hash}`, window.location.href).href;
    const title = chosen.map((c) => c.school.name).join(" y ");
    try {
      if (navigator.share) {
        await navigator.share({ title, url });
      } else {
        await navigator.clipboard.writeText(url);
        setShared("Enlace copiado");
      }
    } catch (error) {
      /* Cerrar el menú de compartir no es un error. */
      if (!(error instanceof DOMException && error.name === "AbortError")) {
        setShared("No se pudo copiar: usa la dirección del navegador");
      }
    }
  };

  const groups =
    chosen.length > 0 ? compareSchools(chosen, years, grade) : [];
  const names = chosen.map((c) => c.school.name);

  return (
    <div>
      <div className="rounded-lg border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2">
          {(
            [
              ["a", "Primer colegio", first, second],
              ["b", "Segundo colegio", second, first],
            ] as const
          ).map(([key, label, value, other]) => (
            <label
              key={key}
              className="grid gap-1.5 text-sm font-semibold text-primary"
            >
              {label}
              <select
                value={value?.school.id ?? ""}
                onChange={(e) => update({ [key]: e.target.value })}
                className={selectClass}
              >
                <option value="">Elige un colegio</option>
                {cards.map(({ school }) => (
                  <option
                    key={school.id}
                    value={school.id}
                    disabled={school.id === other?.school.id}
                  >
                    {school.name}
                  </option>
                ))}
              </select>
            </label>
          ))}
        </div>
        {chosen.length > 0 && (
          <div className="mt-4 flex flex-wrap items-end gap-x-6 gap-y-3">
            {grades.length > 0 && (
              <label className="grid gap-1.5 text-sm font-semibold text-primary">
                ¿A qué curso entraría?
                <select
                  value={grade ?? ""}
                  onChange={(e) => update({ curso: e.target.value })}
                  className={cn(selectClass, "w-52")}
                >
                  {grades.map((g) => (
                    <option key={g} value={g}>
                      {courseName(g)}
                    </option>
                  ))}
                </select>
              </label>
            )}
            {both && (
              <>
                <label className="flex min-h-11 cursor-pointer items-center gap-3 text-sm font-semibold text-primary">
                  <input
                    type="checkbox"
                    checked={onlyDifferent}
                    onChange={(e) => setOnlyDifferent(e.target.checked)}
                    className="size-5 accent-primary"
                  />
                  Mostrar solo las diferencias
                </label>
                <Button
                  variant="outline"
                  size="lg"
                  className="px-4 text-sm"
                  onClick={share}
                >
                  <Share2Icon aria-hidden="true" />
                  Compartir
                </Button>
              </>
            )}
            <p role="status" className="self-center text-sm text-muted-foreground">
              {shared}
            </p>
          </div>
        )}
        {chosen.length === 1 && (
          <Nearby
            card={chosen[0]}
            cards={cards}
            grade={grade}
            onChoose={(id) => update({ [first ? "b" : "a"]: id })}
          />
        )}
      </div>

      {chosen.length === 0 ? (
        <p className="mt-6 rounded-lg border bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
          ¿No sabes cuáles?{" "}
          <Link
            href={`${base}/colegios#buscar`}
            className="py-2 font-semibold text-brand-teal-ink underline underline-offset-4"
          >
            Busca por curso, sector, especialidad o taller
          </Link>{" "}
          y desde cada ficha puedes empezar a comparar.
        </p>
      ) : (
        <div>
          <nav
            aria-label="Temas de la comparación"
            className="-mx-4 mt-6 overflow-x-auto px-4 [scrollbar-width:none] sm:mx-0 sm:px-0"
          >
            <ul className="flex w-max gap-1.5">
              {groups.map((g) => (
                <li key={g.id}>
                  <button
                    type="button"
                    onClick={() =>
                      document
                        .getElementById(`grupo-${g.id}`)
                        ?.scrollIntoView({ block: "start" })
                    }
                    className="min-h-11 cursor-pointer rounded-lg border bg-card px-3 text-sm font-semibold whitespace-nowrap text-primary hover:bg-accent"
                  >
                    {g.title}
                  </button>
                </li>
              ))}
            </ul>
          </nav>

          {/* Los nombres quedan a la vista mientras se baja. */}
          <div className="sticky top-16 z-10 mt-4 rounded-b-lg bg-brand-navy text-white sm:rounded-lg">
            <div className={cn(rowClass, "min-h-11 px-4 py-2.5 lg:px-0")}>
              <span aria-hidden="true" className="hidden lg:block" />
              <div
                className={cn(
                  "grid gap-x-4",
                  both ? "grid-cols-2" : "grid-cols-1"
                )}
              >
                {chosen.map(({ school }, i) => (
                  <Link
                    key={school.id}
                    href={`${base}/colegios#${school.id}`}
                    className={cn(
                      "group/name font-display text-base leading-tight font-bold sm:text-lg",
                      i === 1 && "border-l border-white/40 pl-4"
                    )}
                  >
                    <span className="line-clamp-3 underline-offset-4 group-hover/name:underline">
                      {school.name}
                    </span>
                  </Link>
                ))}
              </div>
            </div>
          </div>

          {groups.map((group) => (
            <Group
              key={group.id}
              group={group}
              names={names}
              onlyDifferent={both && onlyDifferent}
            />
          ))}

          <div className="mt-10 rounded-lg border bg-card p-5 text-sm">
            <h2 className="text-xl font-bold text-primary">¿Qué sigue?</h2>
            <p className="mt-2 max-w-3xl text-muted-foreground">
              Ninguna tabla reemplaza conocerlos: visítalos y pregunta por el
              ambiente, los apoyos y los cupos que quedan.
            </p>
            <p className="mt-2 flex flex-wrap gap-x-6">
              <Link
                href={`${base}/colegios#postular`}
                className="inline-flex min-h-11 items-center font-semibold text-brand-teal-ink underline underline-offset-4"
              >
                Cómo pedir un cupo
              </Link>
              {vacanciesUrl && (
                <a
                  href={vacanciesUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline underline-offset-4"
                >
                  Cupos de hoy en el sitio del ministerio
                  <ExternalLinkIcon aria-hidden="true" className="size-4" />
                </a>
              )}
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
