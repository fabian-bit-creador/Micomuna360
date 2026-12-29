import { useState } from "react";
import Link from "next/link";
import {
  ArrowLeftRightIcon,
  ExternalLinkIcon,
  ListOrderedIcon,
  MapPinIcon,
} from "lucide-react";

import { Comparison } from "@/components/schools/comparison";
import { formatNumber, formatPercent, listInSpanish } from "@/lib/format";
import {
  capitalize,
  categoryLabels,
  categoryMeanings,
  courseName,
  enrolledText,
  entryGrades,
  genderLabels,
  gradeLabels,
  groupLabels,
  officialLinks,
  openCourses,
  programLabels,
  shiftNames,
  stageLabels,
  takesApplications,
  type SchoolCard,
  type SchoolNote,
  type SchoolYears,
} from "@/lib/schools";
import type {
  SchoolProfile,
  SchoolResults,
  SimceComparison,
  SimceResult,
} from "@/types";

const percent = (value: number) =>
  `${value.toLocaleString("es-CL", { maximumFractionDigits: 1 })} %`;
const heading = "font-bold text-foreground";
const headCell = "py-2 font-semibold";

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
          <th scope="col" className={`${headCell} pr-2`}>Prueba</th>
          <th scope="col" className={`${headCell} px-2 text-right`}>Puntaje</th>
          <th scope="col" className={`${headCell} pl-2`}>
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
          <th scope="col" className={`${headCell} pr-2`}>De sus egresados</th>
          <th scope="col" className={`${headCell} px-2 text-right`}>Colegio</th>
          <th scope="col" className={`${headCell} pl-2`}>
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
          <th scope="col" className={`${headCell} text-left`}>De 0 a 100</th>
          {results.wellbeing.map((w) => (
            <th
              key={w.grade}
              scope="col"
              className={`${headCell} pl-2 text-right whitespace-nowrap`}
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

/**
 * Cupos de cada curso en la última postulación publicada. Parte con los
 * cursos de entrada, donde más familias buscan colegio, y el resto se abre.
 */
function PlacesTable({ profile, year }: { profile: SchoolProfile; year: number }) {
  const [all, setAll] = useState(false);
  const courses = openCourses(profile);
  const entry = courses.filter((c) => entryGrades.includes(c.grade));
  const shown = all || entry.length === 0 ? courses : entry;
  return (
    <>
      <table className="w-full border-collapse text-sm">
        <caption className="sr-only">
          Cupos por curso en la postulación para {year}
        </caption>
        <thead>
          <tr className="border-b align-bottom text-xs text-muted-foreground">
            <th scope="col" className={`${headCell} pr-2 text-left`}>Curso</th>
            <th scope="col" className={`${headCell} px-1.5 text-right`}>Cupos</th>
            <th scope="col" className={`${headCell} px-1.5 text-right`}>
              Postularon
            </th>
            <th scope="col" className={`${headCell} pl-1.5 text-right`}>
              Quedaron
            </th>
          </tr>
        </thead>
        <tbody>
          {shown.map((c) => (
            <tr key={c.grade} className="border-b align-top last:border-0">
              <th scope="row" className="py-2 pr-2 text-left font-normal">
                <span className="font-semibold text-foreground">
                  {courseName(c.grade)}
                </span>
                <span className="block text-xs text-muted-foreground">
                  {enrolledText(c, year)}
                </span>
                {c.firstChoice > 0 && (
                  <span className="block text-xs text-muted-foreground">
                    Lo pusieron primero {formatNumber(c.firstChoice)} y{" "}
                    {c.firstAdmitted === 1
                      ? "entró 1"
                      : `entraron ${formatNumber(c.firstAdmitted)}`}
                  </span>
                )}
              </th>
              {[c.places, c.applicants, c.placesLeft].map((n, i) => (
                <td
                  key={i}
                  className="px-1.5 py-2 text-right text-lg leading-5 font-bold text-primary tabular-nums last:pr-0"
                >
                  {formatNumber(n)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {courses.length > shown.length && (
        <button
          type="button"
          onClick={() => setAll(true)}
          className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-teal-ink underline underline-offset-4"
        >
          Ver los {courses.length} cursos
        </button>
      )}
    </>
  );
}

function Places({ card, years }: { card: SchoolCard; years: SchoolYears }) {
  const { profile } = card;
  if (!takesApplications(profile)) {
    return (
      <p className="mt-2 text-sm text-muted-foreground">
        No recibe postulaciones por el sistema de admisión del ministerio.
        Pregunta por los cupos en el mismo colegio.
      </p>
    );
  }
  const requests = profile.courses.reduce((n, c) => n + c.listRequests, 0);
  const admitted = profile.courses.reduce((n, c) => n + c.listAdmitted, 0);
  return (
    <>
      <p className="mt-1 mb-1.5 text-sm text-muted-foreground">
        Es la última postulación publicada. Para la siguiente, mira{" "}
        <a
          href="#postular"
          className="-my-2 inline-block py-2 font-semibold text-brand-teal-ink underline underline-offset-4"
        >
          cómo pedir un cupo
        </a>
        .
      </p>
      <PlacesTable profile={profile} year={years.places} />
      <p className="mt-2 text-xs text-muted-foreground">
        «Quedaron» son los que ofreció en el segundo período de postulación. A
        veces son más que al principio, porque el colegio los actualiza.
        {requests > 0 && (
          <>
            {" "}
            En {years.waitingList} pidieron cupo por «Anótate en la Lista»{" "}
            {formatNumber(requests)} estudiantes y lo consiguieron{" "}
            {formatNumber(admitted)}.
          </>
        )}
      </p>
    </>
  );
}

/** Categoría de la Agencia, con lo que significa y la anterior. */
function Categories({ card, years }: { card: SchoolCard; years: SchoolYears }) {
  if (card.categories.length === 0) {
    return (
      <p className="mt-2 text-sm text-muted-foreground">
        Sin categoría: la Agencia no clasifica a las escuelas especiales ni a
        las de adultos.
      </p>
    );
  }
  return (
    <dl>
      {card.categories.map((c) => {
        const before = c.history.find(
          (h) => h.year === years.previousCategory
        )?.category;
        return (
          <div key={c.stage} className="border-b py-2 last:border-0">
            <dt className="text-sm">
              Enseñanza {stageLabels[c.stage].toLowerCase()}
            </dt>
            <dd className="mt-0.5">
              <span className="text-lg leading-6 font-bold text-primary">
                {categoryLabels[c.category]}
              </span>
              <span className="block text-sm text-muted-foreground">
                {categoryMeanings[c.category]}
                {before &&
                  ` En ${years.previousCategory} estaba en ${categoryLabels[before]}.`}
              </span>
            </dd>
          </div>
        );
      })}
    </dl>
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

/** Deportes, talleres y apoyos que declara el colegio. */
function Life({ declared }: { declared: NonNullable<SchoolProfile["declared"]> }) {
  const rows: [string, string[]][] = [
    ["Deportes", declared.sports],
    ["Talleres", declared.workshops],
    ["Idiomas", declared.languages],
    ["Apoyos para aprender", declared.supports],
    ["Instalaciones", declared.facilities],
  ];
  return (
    <dl className="text-sm">
      {rows.map(
        ([label, items]) =>
          items.length > 0 && (
            <div key={label} className="border-b py-2 last:border-0">
              <dt className="font-semibold text-foreground">{label}</dt>
              <dd className="text-muted-foreground">{listInSpanish(items)}</dd>
            </div>
          )
      )}
    </dl>
  );
}

/** Lo que dice el colegio u otra institución, con quién lo dice y cuándo. */
export function NoteList({ notes }: { notes: SchoolNote[] }) {
  return (
    <ul className="space-y-3">
      {notes.map((note) => (
        <li key={note.text}>
          {note.text}
          <span className="mt-0.5 block text-xs text-muted-foreground">
            Lo dice{" "}
            <a
              href={note.url}
              target="_blank"
              rel="noopener noreferrer"
              className="py-2 underline decoration-dotted underline-offset-2 hover:text-foreground"
            >
              {note.source}
            </a>
            , {note.when ?? "en una página sin fecha"}
          </span>
        </li>
      ))}
    </ul>
  );
}

const SHOWN_ORGANIZATIONS = 6;

function Technical({
  technical: { links, notes },
  years,
}: {
  technical: NonNullable<SchoolCard["technical"]>;
  years: SchoolYears;
}) {
  const names = (from: number, to?: number) =>
    links.top
      .slice(from, to)
      .map((o) => `${o.name} (${o.students})`)
      .join(", ");
  return (
    <div className="mt-6 border-t pt-5">
      <h4 className={heading}>Enseñanza técnica y trabajo</h4>
      <div className="mt-2 grid gap-x-10 gap-y-5 text-sm lg:grid-cols-2">
        <div>
          <h5 className="font-semibold text-foreground">Dónde hacen la práctica</h5>
          <p className="mt-1 text-muted-foreground">
            {formatNumber(links.titled)} jóvenes se titularon en{" "}
            {years.practices[0]} y {years.practices[1]}. Practicaron en{" "}
            {formatNumber(links.organizations)} empresas e instituciones
            {links.ownSchool > 0 &&
              `; ${formatNumber(links.ownSchool)}, en el mismo colegio`}
            . Las que recibieron a más: {names(0, SHOWN_ORGANIZATIONS)}.
          </p>
          {links.top.length > SHOWN_ORGANIZATIONS && (
            <details className="mt-1">
              <summary className="inline-flex min-h-11 cursor-pointer items-center font-semibold text-brand-teal-ink underline underline-offset-4">
                Ver más empresas e instituciones
              </summary>
              <p className="text-muted-foreground">
                También recibieron a tres o más: {names(SHOWN_ORGANIZATIONS)}.
              </p>
            </details>
          )}
        </div>
        <div>
          <h5 className="font-semibold text-foreground">
            Seguir estudiando con ramos reconocidos
          </h5>
          {links.agreements.length > 0 ? (
            <ul className="mt-1 space-y-1 text-muted-foreground">
              {links.agreements.map((a) => (
                <li key={a.institution}>
                  <strong className="text-foreground">{a.institution}</strong>{" "}
                  {years.agreements}: {listInSpanish(a.specialties)}
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-muted-foreground">
              No aparece en los convenios {years.agreements} de INACAP ni de Duoc
              UC.
            </p>
          )}
          {links.dual.length > 0 && (
            <>
              <h5 className="mt-4 font-semibold text-foreground">
                Aprende en el colegio y en la empresa
              </h5>
              <ul className="mt-1 space-y-1 text-muted-foreground">
                {links.dual.map((d) => (
                  <li key={`${d.specialty}-${d.grade}`}>
                    {d.specialty}, {courseName(d.grade).toLowerCase()}:{" "}
                    {d.students} estudiantes en enseñanza dual ({years.dual})
                  </li>
                ))}
              </ul>
            </>
          )}
        </div>
        {notes.length > 0 && (
          <div className="lg:col-span-2">
            <h5 className="mb-1 font-semibold text-foreground">
              Lo que cuentan el colegio y otras instituciones
            </h5>
            <NoteList notes={notes} />
          </div>
        )}
      </div>
    </div>
  );
}

function OutLink({ href, children }: { href: string; children: string }) {
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline underline-offset-4"
    >
      {children}
      <ExternalLinkIcon aria-hidden="true" className="size-4" />
    </a>
  );
}

/** Ficha abierta de un colegio. */
export function SchoolDetails({
  card,
  years,
  mapHref,
  compareHref,
  rankingHref,
}: {
  card: SchoolCard;
  years: SchoolYears;
  mapHref: string | null;
  compareHref: string;
  /** Null si el colegio no aparece en ningún ranking. */
  rankingHref: string | null;
}) {
  const { school, results: r, outcomes, paes, profile, technical } = card;
  const { declared } = profile;
  const official = officialLinks(card);
  const teachesYouth =
    school.levels.includes("media") || school.levels.includes("media_tp");
  const change =
    r.studentsPrevious !== null ? r.students - r.studentsPrevious : null;
  const facts: [string, string | null][] = [
    [
      "Estudiantes frente al año anterior",
      change === null
        ? null
        : change === 0
          ? "igual"
          : `${change > 0 ? "+" : "−"}${formatNumber(Math.abs(change))}`,
    ],
    ["Jornada", profile.shifts.length > 0 ? shiftNames(profile.shifts) : null],
    ["Estudian", declared ? genderLabels[declared.gender] : null],
    ["Orientación religiosa", declared ? capitalize(declared.religion) : null],
    [
      "Docentes de aula (2026)",
      r.teachers === null ? null : formatNumber(r.teachers),
    ],
    [
      "Asistencia promedio (2025)",
      r.attendancePct === null ? null : percent(r.attendancePct),
    ],
    [
      "Pasaron de curso (2025)",
      r.approvalPct === null ? null : percent(r.approvalPct),
    ],
    [
      "Se retiraron en el año (2025)",
      r.dropoutPct === null ? null : percent(r.dropoutPct),
    ],
    [
      "Estudiantes prioritarios (2025)",
      r.priorityPct === null ? null : percent(r.priorityPct),
    ],
    [
      "Grupo socioeconómico de las familias",
      r.socioeconomicGroup === null
        ? null
        : capitalize(groupLabels[r.socioeconomicGroup]),
    ],
    ["Programa de Integración Escolar (PIE)", school.integration ? "Sí" : "No"],
  ];
  return (
    <div className="border-t px-4 pt-4 pb-5 sm:px-5">
      <div className="grid grid-cols-1 gap-x-10 gap-y-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div>
            <h4 className={heading}>Cupos para {years.places}</h4>
            <Places card={card} years={years} />
          </div>
          <div>
            <h4 className={heading}>Simce {years.simce}</h4>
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
              <h4 className={heading}>Después de 4° medio</h4>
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
            <h4 className={heading}>
              Cómo lo evalúa la Agencia de Calidad ({years.category})
            </h4>
            <Categories card={card} years={years} />
          </div>
          <div>
            <h4 className={heading}>Estudiantes y trayectoria</h4>
            <dl>
              {facts.map(
                ([label, value]) =>
                  value !== null && <Fact key={label} label={label} value={value} />
              )}
            </dl>
          </div>
          {r.wellbeing.length > 0 && (
            <div>
              <h4 className={heading}>Cómo se vive el colegio</h4>
              <WellbeingTable results={r} />
            </div>
          )}
          {declared && (
            <div>
              <h4 className={heading}>Talleres, deportes y apoyos</h4>
              <Life declared={declared} />
              <p className="mt-2 text-xs text-muted-foreground">
                Lo declara el colegio en la vitrina de admisión del ministerio.
              </p>
            </div>
          )}
        </div>
      </div>
      {technical && <Technical technical={technical} years={years} />}
      <div className="mt-5 border-t pt-3 text-sm">
        {school.address && (
          <p className="text-muted-foreground">{school.address}</p>
        )}
        <p className="flex flex-wrap items-center gap-x-5 gap-y-1">
          <Link
            href={compareHref}
            className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline underline-offset-4"
          >
            <ArrowLeftRightIcon aria-hidden="true" className="size-4" />
            Comparar con otro colegio
          </Link>
          {rankingHref && (
            <Link
              href={rankingHref}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline underline-offset-4"
            >
              <ListOrderedIcon aria-hidden="true" className="size-4" />
              Ver su lugar en cada ranking
            </Link>
          )}
          {mapHref && (
            <Link
              href={mapHref}
              className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline underline-offset-4"
            >
              <MapPinIcon aria-hidden="true" className="size-4" />
              Ver en el mapa y cómo llegar
            </Link>
          )}
          {profile.website && (
            <OutLink href={profile.website}>Sitio del colegio</OutLink>
          )}
          {official.admission && (
            <OutLink href={official.admission}>Ficha oficial de admisión</OutLink>
          )}
          {official.category && (
            <OutLink href={official.category}>Su ficha en la Agencia</OutLink>
          )}
        </p>
      </div>
    </div>
  );
}
