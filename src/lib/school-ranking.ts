import {
  gradeLabels,
  schoolGrades,
  type SchoolCard,
  type SchoolYears,
} from "@/lib/schools";
import type { SimceComparison, SimceGrade } from "@/types";

/** Un colegio en un ranking. */
export interface RankingEntry {
  schoolId: string;
  name: string;
  value: number;
  /** Frente a colegios similares; undefined si la fuente no compara. */
  versus?: SimceComparison | null;
  /** Valor de los colegios similares, si se publica. */
  similar?: number;
  /** Cuántos estudiantes hay detrás del dato, p. ej. «63 rindieron». */
  basis?: string;
  /** Grupo socioeconómico de las familias, según la Agencia. */
  group: number | null;
}

/** Los colegios de la comuna ordenados por un solo dato. */
export interface SchoolRanking {
  id: string;
  /** Dato que ordena; los de un mismo dato se distinguen por `variant`. */
  topic: string;
  topicLabel: string;
  /** Curso o tipo de enseñanza, si el dato se publica por separado. */
  variant: { id: string; label: string } | null;
  /** Qué mide, en una frase. */
  meaning: string;
  /** Año o años del dato. */
  when: string;
  unit: "points" | "percent" | "index";
  /** Extremos de la escala con que se dibuja. */
  scale: [number, number];
  sourceId: string;
  /** De más a menos; los empates, en orden alfabético. */
  entries: RankingEntry[];
}

export interface RankedEntry extends RankingEntry {
  /** Los empates comparten lugar: 1, 2, 2, 4. */
  place: number;
}

/** Con menos colegios que estos, un orden no dice nada. */
export const MIN_RANKED = 3;

/** Asigna el lugar de cada colegio en una lista ya ordenada. */
export function rankEntries(entries: RankingEntry[]): RankedEntry[] {
  return entries.map((entry) => ({
    ...entry,
    place: entries.findIndex((e) => e.value === entry.value) + 1,
  }));
}

/** Escala en tramos de 50 puntos que contiene todos los valores. */
function pointsScale(entries: RankingEntry[]): [number, number] {
  const values = entries.flatMap((e) =>
    e.similar === undefined ? [e.value] : [e.value, e.similar]
  );
  return [
    Math.floor(Math.min(...values) / 50) * 50,
    Math.ceil(Math.max(...values) / 50) * 50,
  ];
}

const wellbeing = [
  ["climate", "convivencia", "Convivencia", "Ambiente de respeto, organizado y seguro"],
  ["selfEsteem", "autoestima", "Autoestima y motivación", "Cómo se valoran los estudiantes y sus ganas de aprender"],
  ["participation", "participacion", "Participación", "Cuánto participa y se siente parte la comunidad del colegio"],
  ["habits", "habitos", "Vida saludable", "Alimentación, vida activa y autocuidado"],
] as const;

/**
 * Los rankings de colegios: uno por dato, nunca un puntaje total que los
 * mezcle. Usan lo mismo que ya muestra la ficha de cada colegio y sus mismos
 * mínimos, así que un colegio sin el dato no aparece (no queda último). No
 * hay ranking de la Categoría de Desempeño, que son cuatro grupos y no un
 * puntaje, ni de asistencia, que cada colegio registra por su cuenta.
 */
export function buildRankings(
  cards: SchoolCard[],
  years: SchoolYears,
  sources: { simce: string; paes: string; graduates: string; titled: string }
): SchoolRanking[] {
  const rank = (
    ranking: Omit<SchoolRanking, "id" | "scale" | "entries">,
    read: (
      card: SchoolCard
    ) => Pick<RankingEntry, "value" | "versus" | "similar" | "basis"> | null
  ): SchoolRanking => {
    const entries = cards
      .flatMap((card): RankingEntry[] => {
        const data = read(card);
        return data
          ? [
              {
                schoolId: card.school.id,
                name: card.school.name,
                group: card.results.socioeconomicGroup,
                ...data,
              },
            ]
          : [];
      })
      .sort((a, b) => b.value - a.value || a.name.localeCompare(b.name, "es"));
    return {
      ...ranking,
      id: [ranking.topic, ranking.variant?.id].filter(Boolean).join("-"),
      scale: ranking.unit === "points" && entries.length > 0
        ? pointsScale(entries)
        : [0, 100],
      entries,
    };
  };
  const byGrade = (grade: SimceGrade) => ({ id: grade, label: gradeLabels[grade] });
  const span = ([from, to]: [number, number]) => `${from} a ${to}`;

  const simce = (
    [
      ["reading", "lectura", "Simce Lectura", "Cuánto comprenden de lo que leen"],
      ["math", "matematica", "Simce Matemática", "Cuánto dominan de matemática"],
    ] as const
  ).flatMap(([subject, topic, topicLabel, meaning]) =>
    schoolGrades.map((grade) =>
      rank(
        {
          topic,
          topicLabel,
          variant: byGrade(grade),
          meaning: `${meaning}, según la prueba Simce`,
          when: String(years.simce),
          unit: "points",
          sourceId: sources.simce,
        },
        ({ results }) => {
          const result = results.simce.find((s) => s.grade === grade)?.[subject];
          return result
            ? {
                value: result.score,
                versus: result.vsGroup,
                basis: `${result.students} rindieron`,
              }
            : null;
        }
      )
    )
  );

  const paes = rank(
    {
      topic: "paes",
      topicLabel: "PAES",
      variant: null,
      meaning:
        "Promedio de lectura y matemática en la prueba para entrar a la universidad, de quienes la rindieron",
      when: String(years.paesYear),
      unit: "points",
      sourceId: sources.paes,
    },
    (card) =>
      card.paes && {
        value: card.paes.average,
        versus: card.paes.vsSimilarAverage,
        similar: card.paes.similarAverage,
        basis: `la rindió el ${card.paes.tookPct} %`,
      }
  );

  const outcomes = (
    [
      ["media", "ch", "Científico-humanista"],
      ["media_tp", "tp", "Técnico-profesional"],
    ] as const
  ).map(([program, id, label]) =>
    rank(
      {
        topic: "estudian",
        topicLabel: "Siguen estudiando",
        variant: { id, label },
        meaning:
          "Cuántos entraron a la universidad, un instituto o un CFT al año siguiente de salir de 4° medio",
        when: `egresados de ${span(years.pooledCohorts)}`,
        unit: "percent",
        sourceId: sources.graduates,
      },
      (card) => {
        const outcome = card.outcomes.find((o) => o.program === program);
        return outcome
          ? {
              value: outcome.enteredPct,
              versus: outcome.vsSimilar,
              similar: outcome.similarPct,
              basis: `${outcome.graduates} egresados`,
            }
          : null;
      }
    )
  );

  const titled = rank(
    {
      topic: "titulo",
      topicLabel: "Título técnico",
      variant: null,
      meaning:
        "Cuántos egresados técnicos obtuvieron su título al año siguiente de salir de 4° medio",
      when: `egresados de ${span(years.titledCohorts)}`,
      unit: "percent",
      sourceId: sources.titled,
    },
    (card) => {
      const result = card.outcomes.find((o) => o.titled)?.titled;
      return result
        ? {
            value: result.pct,
            versus: result.vsSimilar,
            similar: result.similarPct,
            basis: `${result.graduates} egresados`,
          }
        : null;
    }
  );

  const lived = wellbeing.flatMap(([key, topic, topicLabel, meaning]) =>
    schoolGrades.map((grade) =>
      rank(
        {
          topic,
          topicLabel,
          variant: byGrade(grade),
          meaning: `${meaning}, según las encuestas que acompañan al Simce`,
          when: String(years.simce),
          unit: "index",
          sourceId: sources.simce,
        },
        ({ results }) => {
          const value = results.wellbeing.find((w) => w.grade === grade)?.[key];
          return value === null || value === undefined ? null : { value };
        }
      )
    )
  );

  return [...simce, ...lived, paes, ...outcomes, titled].filter(
    (r) => r.entries.length >= MIN_RANKED
  );
}
