import { formatNumber, formatPercent, listInSpanish } from "@/lib/format";
import {
  capitalize,
  categoryLabels,
  courseName,
  dependencyLabels,
  enrolledText,
  entryGrades,
  genderLabels,
  gradeLabels,
  openCourses,
  programLabels,
  schoolGrades,
  schoolLevels,
  shiftNames,
  stageLabels,
  takesApplications,
  type SchoolCard,
  type SchoolNote,
  type SchoolYears,
} from "@/lib/schools";
import type { SchoolCourse, SimceComparison, SimceGrade } from "@/types";

/*
 * Arma las filas del comparador. Pone los datos lado a lado y nada más: no
 * suma puntos, no señala un ganador y no ordena. «Más alto» y «más bajo» son
 * siempre frente a colegios con familias parecidas, nunca frente al otro.
 */

export interface CompareCell {
  value: string;
  detail?: string;
  /** Frente a colegios similares; sin definir si no se compara. */
  versus?: SimceComparison | null;
  /** Un renglón por dato, cuando son varios. */
  lines?: string[];
  notes?: SchoolNote[];
  /** El colegio no tiene el dato: se muestra en gris. */
  missing?: boolean;
}

export interface CompareRow {
  id: string;
  label: string;
  /** Qué mide, o lo que los dos tienen en común. */
  detail?: string;
  /** Una por colegio elegido. */
  cells: CompareCell[];
  /** Las celdas dicen exactamente lo mismo. */
  same: boolean;
}

export interface CompareGroup {
  id: string;
  title: string;
  intro?: string;
  rows: CompareRow[];
}

type Read = (card: SchoolCard) => string | CompareCell | null;

const percent = (value: number) =>
  `${value.toLocaleString("es-CL", { maximumFractionDigits: 1 })}\u00a0%`;
const course = (card: SchoolCard, grade: number) =>
  openCourses(card.profile).find((c) => c.grade === grade);
const teachesYouth = ({ school }: SchoolCard) =>
  school.levels.includes("media") || school.levels.includes("media_tp");

/** Curso que rinde cada Simce, en la numeración de `SchoolCourse`. */
const simceGrade: Record<SimceGrade, number> = { "4b": 4, "8b": 8, "2m": 10 };

/** Curso con que parte el comparador: el primero de entrada que comparten. */
export function defaultGrade(cards: SchoolCard[]): number | null {
  const shared = commonGrades(cards);
  const all = cards.flatMap((c) => openCourses(c.profile).map((k) => k.grade));
  return (
    entryGrades.find((g) => shared.includes(g)) ??
    shared[0] ??
    entryGrades.find((g) => all.includes(g)) ??
    all[0] ??
    null
  );
}

/** Cursos que imparten todos los colegios elegidos. */
function commonGrades(cards: SchoolCard[]): number[] {
  return cards
    .map((c) => openCourses(c.profile).map((k) => k.grade))
    .reduce((shared, own) => shared.filter((g) => own.includes(g)));
}

export function compareSchools(
  cards: SchoolCard[],
  years: SchoolYears,
  grade: number | null
): CompareGroup[] {
  /** Una fila; se omite si ningún colegio tiene el dato. */
  const row = (
    id: string,
    label: string,
    read: Read,
    {
      detail,
      missing = () => "Sin dato",
    }: { detail?: string; missing?: (card: SchoolCard) => string } = {}
  ): CompareRow[] => {
    const cells = cards.map((card): CompareCell => {
      const found = read(card);
      if (found === null) return { value: missing(card), missing: true };
      return typeof found === "string" ? { value: found } : found;
    });
    if (cells.every((c) => c.missing)) return [];
    const text = cells.map((c) => JSON.stringify(c));
    return [
      {
        id,
        label,
        detail,
        cells,
        same: cells.length > 1 && text.every((t) => t === text[0]),
      },
    ];
  };

  /** Listas: lo común va una sola vez y cada columna dice qué suma. Si son
      iguales, se escriben tal cual. */
  const list = (
    id: string,
    label: string,
    read: (card: SchoolCard) => string[] | undefined,
    empty = "No declara"
  ): CompareRow[] => {
    const lists = cards.map((c) => read(c) ?? []);
    const equal = lists.every((l) => l.join() === lists[0].join());
    const shared = equal
      ? []
      : lists[0].filter((item) => lists.every((l) => l.includes(item)));
    return row(
      id,
      label,
      (card) => {
        const own = read(card) ?? [];
        if (own.length === 0) return null;
        const extra = own.filter((item) => !shared.includes(item));
        if (extra.length === 0) return "Solo eso";
        return shared.length > 0
          ? `También ${listInSpanish(extra)}`
          : listInSpanish(extra);
      },
      {
        missing: () => empty,
        detail:
          shared.length > 0 ? `Los dos: ${listInSpanish(shared)}` : undefined,
      }
    );
  };

  const fact = (value: number | null) => (value === null ? null : percent(value));

  const groups: CompareGroup[] = [
    {
      id: "basico",
      title: "Lo básico",
      rows: [
        ...row("tipo", "Tipo de colegio", ({ school }) =>
          dependencyLabels[school.dependency]
        ),
        ...row(
          "pago",
          "Mensualidad",
          ({ school: { monthlyFee } }) =>
            monthlyFee === "gratuito" ? "Gratuito" : monthlyFee,
          { missing: () => "No informada" }
        ),
        ...row("ensenanza", "Enseñanza", ({ school }) =>
          capitalize(schoolLevels(school).replace("Enseñanza ", ""))
        ),
        ...row("sector", "Sector", ({ sector }) => sector),
        ...row("direccion", "Dirección", ({ school }) => school.address),
        ...row("estudiantes", "Estudiantes", ({ results }) =>
          formatNumber(results.students)
        ),
        ...row(
          "por-curso",
          "Estudiantes por curso",
          ({ profile }) => {
            const classes = profile.courses.reduce((n, c) => n + c.classes, 0);
            const students = profile.courses.reduce((n, c) => n + c.students, 0);
            return classes > 0 ? String(Math.round(students / classes)) : null;
          },
          { detail: "En promedio" }
        ),
        ...row("jornada", "Jornada", ({ profile }) =>
          profile.shifts.length > 0 ? shiftNames(profile.shifts) : null
        ),
        ...row("genero", "Estudian", ({ profile: { declared } }) =>
          declared ? genderLabels[declared.gender] : null
        ),
        ...row("religion", "Orientación religiosa", ({ profile: { declared } }) =>
          declared ? capitalize(declared.religion) : null
        ),
        ...row("pie", "Programa de Integración (PIE)", ({ school }) =>
          school.integration ? "Sí" : "No"
        ),
      ],
    },
  ];

  if (grade !== null) {
    const absent = (card: SchoolCard) =>
      course(card, grade)
        ? "No participa del sistema de admisión"
        : "No tiene este curso";
    /** Datos de la postulación, solo si el colegio participa en ella. */
    const admission =
      (read: (c: SchoolCourse) => string): Read =>
      (card) => {
        const own = course(card, grade);
        return own && takesApplications(card.profile) ? read(own) : null;
      };
    groups.push({
      id: "entrar",
      title: `Entrar a ${courseName(grade).toLowerCase()}`,
      intro: `Cupos de la postulación para ${years.places}, la última publicada. Los de hoy están en el sitio del ministerio.`,
      rows: [
        ...row(
          "hoy",
          `El curso en ${years.places}`,
          (card) => {
            const own = course(card, grade);
            return own ? enrolledText(own, years.places) : null;
          },
          { missing: absent }
        ),
        ...row(
          "jornada-curso",
          "Jornada de ese curso",
          (card) => {
            const own = course(card, grade);
            return own?.shifts.length ? shiftNames(own.shifts) : null;
          },
          { missing: () => "Sin dato" }
        ),
        ...row(
          "cupos",
          "Cupos que ofreció",
          admission((c) => (c.places === 0 ? "Ninguno" : formatNumber(c.places))),
          { missing: absent }
        ),
        ...row(
          "postularon",
          "Postularon",
          admission((c) => formatNumber(c.applicants)),
          { missing: absent }
        ),
        ...row(
          "primera",
          "Entraron, de quienes lo pusieron primero",
          admission((c) =>
            c.firstChoice === 0
              ? "Nadie lo puso primero"
              : `${formatNumber(c.firstAdmitted)} de ${formatNumber(c.firstChoice)}`
          ),
          { missing: absent }
        ),
        ...row(
          "quedaron",
          "Cupos que quedaron",
          admission((c) =>
            c.placesLeft === 0 ? "Ninguno" : formatNumber(c.placesLeft)
          ),
          { detail: "Los del segundo período de postulación", missing: absent }
        ),
        ...row(
          "lista",
          `Consiguieron cupo por la lista de ${years.waitingList}`,
          admission((c) =>
            c.listRequests === 0
              ? "Nadie se anotó"
              : `${formatNumber(c.listAdmitted)} de ${formatNumber(c.listRequests)}`
          ),
          { detail: "«Anótate en la Lista», para quienes no alcanzaron", missing: absent }
        ),
      ],
    });
  }

  groups.push(
    {
      id: "categoria",
      title: "Cómo lo evalúa la Agencia de Calidad",
      intro:
        "Dice si el colegio logra lo esperado para su contexto. No es una nota ni un lugar en una lista.",
      rows: (["basica", "media"] as const).flatMap((stage) =>
        row(
          stage,
          `Enseñanza ${stageLabels[stage].toLowerCase()}`,
          ({ categories }) => {
            const own = categories.find((c) => c.stage === stage);
            if (!own) return null;
            const before = own.history.find(
              (h) => h.year === years.previousCategory
            )?.category;
            return {
              value: categoryLabels[own.category],
              detail: before
                ? `En ${years.previousCategory}: ${categoryLabels[before]}`
                : `Sin categoría en ${years.previousCategory}`,
            };
          },
          {
            missing: (card) => {
              /* Las escuelas especiales y de adultos no se clasifican. */
              if (card.categories.length === 0) return "No recibe categoría";
              const teaches =
                stage === "media"
                  ? teachesYouth(card)
                  : card.school.levels.includes("basica");
              return teaches ? "Sin categoría" : "No tiene este nivel";
            },
          }
        )
      ),
    },
    {
      id: "resultados",
      title: "Resultados",
      intro:
        "«Más alto» y «más bajo» es frente a colegios con familias parecidas, no frente al otro colegio.",
      rows: [
        ...schoolGrades.flatMap((g) =>
          (["reading", "math"] as const).flatMap((subject) =>
            row(
              `simce-${g}-${subject}`,
              `${subject === "reading" ? "Lectura" : "Matemática"} ${gradeLabels[g]}`,
              ({ results }) => {
                const own = results.simce.find((t) => t.grade === g)?.[subject];
                return own
                  ? { value: `${own.score} puntos`, versus: own.vsGroup }
                  : null;
              },
              {
                detail: `Simce ${years.simce}`,
                missing: (card) =>
                  course(card, simceGrade[g])
                    ? "Sin puntaje publicado"
                    : "No tiene este curso",
              }
            )
          )
        ),
        ...row("asistencia", "Asistencia promedio", ({ results }) =>
          fact(results.attendancePct)
        ),
        ...row("aprobacion", "Pasaron de curso", ({ results }) =>
          fact(results.approvalPct)
        ),
        ...row("retiro", "Se retiraron en el año", ({ results }) =>
          fact(results.dropoutPct)
        ),
        ...row(
          "sned",
          "Excelencia académica",
          ({ results }) => (results.excellence ? "Sí" : "No"),
          { detail: "Reconocimiento del ministerio, 2026-2027" }
        ),
      ],
    },
    {
      id: "convivencia",
      title: "Cómo se vive",
      intro:
        "De 0 a 100, según lo que responden estudiantes, familias y docentes.",
      rows: (
        [
          ["climate", "Convivencia"],
          ["selfEsteem", "Autoestima y motivación"],
          ["participation", "Participación"],
          ["habits", "Vida saludable"],
        ] as const
      ).flatMap(([key, label]) =>
        row(key, label, ({ results }) => {
          const lines = results.wellbeing.flatMap((w) =>
            w[key] === null ? [] : [`${gradeLabels[w.grade]}: ${w[key]}`]
          );
          return lines.length > 0 ? { value: "", lines } : null;
        })
      ),
    },
    {
      id: "despues",
      title: "Después de 4° medio",
      intro: `Egresados de ${years.pooledCohorts[0]} a ${years.pooledCohorts[1]}, también comparados con colegios parecidos.`,
      rows: [
        ...(["media", "media_tp"] as const).flatMap((program) => {
          const programs = cards.flatMap((c) => c.outcomes.map((o) => o.program));
          const several = new Set(programs).size > 1;
          const own = (card: SchoolCard) =>
            card.outcomes.find((o) => o.program === program);
          const missing = (card: SchoolCard) =>
            !teachesYouth(card)
              ? "No tiene enseñanza media"
              : card.school.levels.includes(program)
                ? "Aún sin datos: pocos egresados"
                : `No tiene enseñanza ${programLabels[program]}`;
          const detail =
            several || program === "media_tp"
              ? `Enseñanza ${programLabels[program]}`
              : undefined;
          return [
            ...row(
              `${program}-ingreso`,
              "Siguieron estudiando al año siguiente",
              (card) => {
                const o = own(card);
                return o
                  ? {
                      value: formatPercent(o.enteredPct),
                      detail: `${formatPercent(o.universityPct)} en la universidad`,
                      versus: o.vsSimilar,
                    }
                  : null;
              },
              { detail, missing }
            ),
            ...row(
              `${program}-titulo`,
              "Obtuvieron su título técnico",
              (card) => {
                const titled = own(card)?.titled;
                return titled
                  ? { value: formatPercent(titled.pct), versus: titled.vsSimilar }
                  : null;
              },
              { detail: "Al año siguiente de egresar", missing }
            ),
          ];
        }),
        ...row(
          "paes-rinden",
          `Rindieron la PAES ${years.paesYear}`,
          ({ paes }) =>
            paes
              ? { value: formatPercent(paes.tookPct), versus: paes.vsSimilarTook }
              : null,
          {
            missing: (card) =>
              teachesYouth(card) ? "Sin dato" : "No tiene enseñanza media",
          }
        ),
        ...row(
          "paes-promedio",
          `Promedio PAES ${years.paesYear}`,
          ({ paes }) =>
            paes
              ? { value: `${paes.average} puntos`, versus: paes.vsSimilarAverage }
              : null,
          {
            detail: "Lectura y matemática, de 100 a 1.000",
            missing: (card) =>
              teachesYouth(card) ? "Sin dato" : "No tiene enseñanza media",
          }
        ),
        ...row(
          "pace",
          "Programa PACE",
          (card) =>
            teachesYouth(card) ? (card.school.pace ? "Participa" : "No participa") : null,
          {
            detail: "Prepara para la educación superior y reserva cupos",
            missing: () => "No tiene enseñanza media",
          }
        ),
      ],
    },
    {
      id: "tecnica",
      title: "Enseñanza técnica y trabajo",
      intro: `Dónde hicieron su práctica quienes se titularon en ${years.practices[0]} y ${years.practices[1]}, y con quién se vincula cada colegio.`,
      rows: [
        ...list(
          "especialidades",
          "Especialidades",
          ({ school }) => school.specialties,
          "No tiene enseñanza técnica"
        ),
        ...row(
          "practica",
          "Dónde hacen la práctica",
          ({ technical }) =>
            technical
              ? {
                  value: `${formatNumber(technical.links.organizations)} empresas e instituciones`,
                  detail: `${formatNumber(technical.links.titled)} titulados${
                    technical.links.ownSchool > 0
                      ? `; ${formatNumber(technical.links.ownSchool)}, en el mismo colegio`
                      : ""
                  }`,
                  lines: technical.links.top
                    .slice(0, 6)
                    .map((o) => `${o.name} (${o.students})`),
                }
              : null,
          {
            detail: "Las que recibieron a más estudiantes",
            missing: () => "No tiene enseñanza técnica",
          }
        ),
        ...row(
          "dual",
          "Enseñanza dual",
          ({ technical }) => {
            if (!technical) return null;
            const { dual } = technical.links;
            return dual.length > 0
              ? {
                  value: "Sí",
                  lines: dual.map(
                    (d) =>
                      `${d.specialty}, ${courseName(d.grade).toLowerCase()}: ${d.students} estudiantes`
                  ),
                }
              : "No registra";
          },
          {
            detail: `Alterna el colegio con una empresa, ${years.dual}`,
            missing: () => "No tiene enseñanza técnica",
          }
        ),
        ...row(
          "convenios",
          "Ramos reconocidos para seguir estudiando",
          ({ technical }) => {
            if (!technical) return null;
            const { agreements } = technical.links;
            return agreements.length > 0
              ? {
                  value: listInSpanish(agreements.map((a) => a.institution)),
                  lines:
                    agreements.length > 1
                      ? agreements.map(
                          (a) => `${a.institution}: ${listInSpanish(a.specialties)}`
                        )
                      : [listInSpanish(agreements[0].specialties)],
                }
              : "Sin convenio con INACAP ni Duoc UC";
          },
          {
            detail: `Convenios para ${years.agreements}`,
            missing: () => "No tiene enseñanza técnica",
          }
        ),
        ...row(
          "vinculos",
          "Lo que cuentan el colegio y otras instituciones",
          ({ technical }) =>
            technical
              ? technical.notes.length > 0
                ? { value: "", notes: technical.notes }
                : "No encontramos información publicada"
              : null,
          { missing: () => "No tiene enseñanza técnica" }
        ),
      ],
    },
    {
      id: "vida",
      title: "Vida en el colegio",
      intro: "Lo declara cada colegio en la vitrina de admisión del ministerio.",
      rows: [
        ...list("deportes", "Deportes", ({ profile }) => profile.declared?.sports),
        ...list("talleres", "Talleres", ({ profile }) => profile.declared?.workshops),
        ...list("idiomas", "Idiomas", ({ profile }) => profile.declared?.languages),
        ...list(
          "apoyos",
          "Apoyos para aprender",
          ({ profile }) => profile.declared?.supports
        ),
        ...list(
          "instalaciones",
          "Instalaciones",
          ({ profile }) => profile.declared?.facilities
        ),
      ],
    }
  );
  return groups.filter((g) => g.rows.length > 0);
}
