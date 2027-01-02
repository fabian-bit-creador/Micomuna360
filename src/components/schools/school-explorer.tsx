"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AwardIcon, ChevronDownIcon } from "lucide-react";

import { SchoolDetails } from "@/components/schools/school-details";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { foldText, formatNumber, listInSpanish } from "@/lib/format";
import {
  categoryLabels,
  courseName,
  openCourses,
  schoolCost,
  schoolLevels,
  takesApplications,
  type SchoolCard,
  type SchoolYears,
} from "@/lib/schools";
import { cn } from "@/lib/utils";
import type { School, SchoolLevel } from "@/types";

const levelFilters: { value: SchoolLevel; label: string }[] = [
  { value: "parvularia", label: "Parvularia" },
  { value: "basica", label: "Básica" },
  { value: "media", label: "Media" },
  { value: "media_tp", label: "Técnica" },
  { value: "especial", label: "Especial" },
  { value: "adultos", label: "Adultos" },
];

/** Quién administra el colegio, como lo elige una familia. */
type SchoolKind = "publico" | "subvencionado" | "pagado";
const kinds: { value: SchoolKind; label: string }[] = [
  { value: "publico", label: "Públicos" },
  { value: "subvencionado", label: "Particulares subvencionados" },
  { value: "pagado", label: "Particulares pagados" },
];
const kindOf: Record<School["dependency"], SchoolKind> = {
  slep: "publico",
  municipal: "publico",
  /* Liceos del Estado que administra una corporación. */
  administracion_delegada: "publico",
  particular_subvencionado: "subvencionado",
  particular_pagado: "pagado",
};

/* Con más colegios que `LONG_LIST`, la lista muestra los primeros y el resto
   a pedido: 193 filas son veinte pantallas de un celular. */
const LONG_LIST = 80;
const SHOWN = 50;

const none = {
  query: "",
  grade: "",
  sector: "",
  level: "" as SchoolLevel | "",
  kind: "" as "" | SchoolKind,
  specialty: "",
  activity: "",
  integration: false,
};
type Filters = typeof none;

const byName = (a: string, b: string) => a.localeCompare(b, "es");
const unique = (values: string[]) => [...new Set(values)].sort(byName);
const activities = ({ profile: { declared } }: SchoolCard) =>
  declared ? [...declared.sports, ...declared.workshops] : [];

/** Lista desplegable con su rótulo. */
function Choice({
  label,
  value,
  onChange,
  empty,
  options,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  /** Texto de «sin filtro». */
  empty: string;
  options: { value: string; label: string }[];
}) {
  return (
    <label className="grid gap-1.5 text-sm font-semibold text-primary">
      {label}
      <select
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="h-11 w-full rounded-lg border bg-background px-3 text-base font-normal text-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
      >
        <option value="">{empty}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/**
 * Una ficha de la lista. El detalle se arma recién al abrirla: con todos, la
 * página pesaría el doble.
 */
function SchoolItem({
  card,
  grade,
  years,
  base,
  hasMap,
}: {
  card: SchoolCard;
  /** Curso elegido en los filtros, para mostrar sus cupos. */
  grade: number | null;
  years: SchoolYears;
  base: string;
  hasMap: boolean;
}) {
  const { school, results, sector, categories, profile } = card;
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDetailsElement>(null);
  /* Si alguien la abrió antes de que cargara el código, el aviso se perdió. */
  useEffect(() => {
    if (ref.current?.open) setOpen(true);
  }, []);
  const course =
    grade === null
      ? null
      : openCourses(profile).find((c) => c.grade === grade);
  const lines = [
    school.specialties.length > 0 &&
      `${school.specialties.length > 1 ? "Especialidades" : "Especialidad"}: ${listInSpanish(school.specialties)}`,
    categories.length > 0 &&
      `Agencia de Calidad: ${categories
        .map((c) => `${categoryLabels[c.category]} en ${c.stage === "basica" ? "básica" : "media"}`)
        .join(", ")}`,
  ].filter((line) => line !== false);
  return (
    <details
      ref={ref}
      id={school.id}
      onToggle={(e) => {
        if (e.currentTarget.open) setOpen(true);
      }}
      className="group/item scroll-mt-24 rounded-lg border bg-card"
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
            {sector && ` · Sector ${sector}`}
            <span className="sm:hidden">
              {" "}
              · {formatNumber(results.students)} estudiantes
            </span>
          </span>
          {lines.map((line) => (
            <span key={line} className="mt-0.5 block text-sm text-muted-foreground">
              {line}
            </span>
          ))}
          {course && takesApplications(profile) && (
            <span className="mt-1 block text-sm font-semibold text-foreground">
              {courseName(course.grade)} en {years.places}:{" "}
              {formatNumber(course.places)}{" "}
              {course.places === 1 ? "cupo" : "cupos"}, postularon{" "}
              {formatNumber(course.applicants)} y quedaron{" "}
              {formatNumber(course.placesLeft)}
            </span>
          )}
          {results.excellence && (
            <span className="mt-1 inline-flex items-center gap-1 text-sm font-semibold text-brand-amber-ink">
              <AwardIcon aria-hidden="true" className="size-4" />
              Excelencia académica 2026-2027
            </span>
          )}
        </span>
        <span className="hidden shrink-0 text-right sm:block">
          <span className="block text-xl leading-none font-bold text-primary tabular-nums">
            {formatNumber(results.students)}
          </span>
          <span className="text-xs text-muted-foreground">estudiantes</span>
        </span>
        <ChevronDownIcon
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground transition-transform group-open/item:rotate-180"
        />
      </summary>
      {open ? (
        <SchoolDetails
          card={card}
          years={years}
          mapHref={hasMap ? `${base}/mapa#${school.id}` : null}
          compareHref={`${base}/colegios/comparar#a=${school.id}`}
          rankingHref={
            card.categories.length > 0
              ? `${base}/colegios/ranking#colegio=${school.id}`
              : null
          }
        />
      ) : (
        <p className="border-t px-4 py-4 text-sm text-muted-foreground sm:px-5">
          Cargando la ficha…
        </p>
      )}
    </details>
  );
}

/**
 * Colegios de la comuna, en orden alfabético (el orden por un dato va en
 * `SchoolRanking`): cada ficha se abre con sus cupos, resultados y clima. `#<id>`
 * abre una ficha.
 */
export function SchoolExplorer({
  cards,
  years,
  base,
  hasMap,
}: {
  cards: SchoolCard[];
  years: SchoolYears;
  /** Ruta de la comuna, p. ej. «/la-pintana». */
  base: string;
  hasMap: boolean;
}) {
  const [filters, setFilters] = useState<Filters>(none);
  const [more, setMore] = useState(false);
  const [all, setAll] = useState(false);
  const set = (changes: Partial<Filters>) =>
    setFilters((current) => ({ ...current, ...changes }));

  const options = useMemo(() => {
    const named = (values: string[]) =>
      unique(values).map((v) => ({ value: v, label: v }));
    const grades = new Set(
      cards.flatMap((c) => openCourses(c.profile).map((k) => k.grade))
    );
    return {
      sectors: named(cards.flatMap((c) => (c.sector ? [c.sector] : []))),
      specialties: named(cards.flatMap((c) => c.school.specialties)),
      activities: named(cards.flatMap(activities)),
      kinds: kinds.filter((k) =>
        cards.some((c) => kindOf[c.school.dependency] === k.value)
      ),
      levels: levelFilters.filter((f) =>
        cards.some((c) => c.school.levels.includes(f.value))
      ),
      grades: [...grades]
        .sort((a, b) => a - b)
        .map((g) => ({ value: String(g), label: courseName(g) })),
    };
  }, [cards]);

  const { query, grade, sector, level, kind, specialty, activity, integration } =
    filters;
  const chosenGrade = grade === "" ? null : Number(grade);
  const words = foldText(query).split(/\s+/).filter(Boolean);
  const visible = cards.filter((card) => {
    const { school } = card;
    const text = foldText(
      `${school.name} ${school.address ?? ""} ${school.specialties.join(" ")}`
    );
    return (
      words.every((w) => text.includes(w)) &&
      (chosenGrade === null ||
        openCourses(card.profile).some((c) => c.grade === chosenGrade)) &&
      (!sector || card.sector === sector) &&
      (!level || school.levels.includes(level)) &&
      (!kind || kindOf[school.dependency] === kind) &&
      (!specialty || school.specialties.includes(specialty)) &&
      (!activity || activities(card).includes(activity)) &&
      (!integration || school.integration)
    );
  });
  const filtered = Object.values(filters).some(Boolean);
  const limit = all || visible.length <= LONG_LIST ? visible.length : SHOWN;
  /* Los que en el celular quedan bajo «Más filtros». */
  const hidden = [level, kind, specialty, activity, integration].filter(Boolean)
    .length;

  /* Un enlace a #<id> (mapa, buscador, lista de egresados) abre esa ficha y
     baja hasta ella; si un filtro la escondía, primero se quitan. */
  useEffect(() => {
    const open = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      const card = id ? document.getElementById(id) : null;
      if (card instanceof HTMLDetailsElement) {
        /* Más allá del corte de la lista: primero se muestran todos. */
        if (card.closest("li[hidden]")) flushSync(() => setAll(true));
        card.open = true;
        card.scrollIntoView({ block: "start" });
      }
    };
    const change = () => {
      const id = decodeURIComponent(window.location.hash.slice(1));
      if (cards.some((c) => c.school.id === id) && !document.getElementById(id)) {
        flushSync(() => setFilters(none));
      }
      open();
    };
    open();
    window.addEventListener("hashchange", change);
    return () => window.removeEventListener("hashchange", change);
  }, [cards]);

  return (
    <div>
      <div className="rounded-lg border bg-card p-4 sm:p-5">
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,2fr)_minmax(0,1fr)_minmax(0,1fr)]">
          <label className="grid gap-1.5 text-sm font-semibold text-primary sm:col-span-2 lg:col-span-1">
            Buscar un colegio
            <Input
              type="search"
              value={query}
              onChange={(e) => set({ query: e.target.value })}
              placeholder="Nombre, calle o especialidad"
              className="h-11 bg-background text-base font-normal"
            />
          </label>
          <Choice
            label="¿A qué curso entraría?"
            value={grade}
            onChange={(v) => set({ grade: v })}
            empty="Cualquiera"
            options={options.grades}
          />
          {options.sectors.length > 0 && (
            <Choice
              label="Sector"
              value={sector}
              onChange={(v) => set({ sector: v })}
              empty="Toda la comuna"
              options={options.sectors}
            />
          )}
        </div>
        <button
          type="button"
          aria-expanded={more}
          aria-controls="mas-filtros"
          onClick={() => setMore(!more)}
          className="mt-2 inline-flex min-h-11 cursor-pointer items-center gap-1.5 text-sm font-semibold text-brand-teal-ink underline underline-offset-4 lg:hidden"
        >
          {more ? "Menos filtros" : "Más filtros"}
          {hidden > 0 && ` (${hidden})`}
          <ChevronDownIcon
            aria-hidden="true"
            className={cn("size-4 transition-transform", more && "rotate-180")}
          />
        </button>
        <div
          id="mas-filtros"
          className={cn("mt-2 gap-4 lg:mt-4 lg:grid", more ? "grid" : "hidden")}
        >
          <div className="grid gap-4 sm:grid-cols-3">
            <Choice
              label="Especialidad técnica"
              value={specialty}
              onChange={(v) => set({ specialty: v })}
              empty="Cualquiera"
              options={options.specialties}
            />
            <Choice
              label="Taller o deporte"
              value={activity}
              onChange={(v) => set({ activity: v })}
              empty="Cualquiera"
              options={options.activities}
            />
            <Choice
              label="Tipo"
              value={kind}
              onChange={(v) => set({ kind: v as Filters["kind"] })}
              empty="Todos"
              options={options.kinds}
            />
          </div>
          <fieldset>
            <legend className="mb-1.5 text-sm font-semibold text-primary">
              Enseñanza
            </legend>
            <div className="flex flex-wrap gap-1.5">
              {options.levels.map((f) => (
                <button
                  key={f.value}
                  type="button"
                  aria-pressed={level === f.value}
                  onClick={() => set({ level: level === f.value ? "" : f.value })}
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
              onChange={(e) => set({ integration: e.target.checked })}
              className="size-5 accent-primary"
            />
            Con Programa de Integración Escolar (PIE)
          </label>
        </div>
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
          <Button variant="ghost" size="sm" onClick={() => setFilters(none)}>
            Quitar filtros
          </Button>
        )}
      </div>

      {visible.length === 0 ? (
        <p className="rounded-lg border bg-muted px-4 py-6 text-center text-sm text-muted-foreground">
          No hay colegios con esa combinación. Prueba con otra o quita los
          filtros.
        </p>
      ) : (
        <>
          {/* Los que pasan del corte quedan en la página, ocultos: los
              enlaces a una ficha y los buscadores los encuentran igual. */}
          <ul className="space-y-2">
            {visible.map((card, i) => (
              <li key={card.school.id} hidden={i >= limit}>
                <SchoolItem
                  card={card}
                  grade={chosenGrade}
                  years={years}
                  base={base}
                  hasMap={hasMap}
                />
              </li>
            ))}
          </ul>
          {limit < visible.length && (
            <Button
              variant="outline"
              size="lg"
              className="mt-4 w-full"
              onClick={() => setAll(true)}
            >
              Ver los {visible.length} colegios
            </Button>
          )}
        </>
      )}
    </div>
  );
}
