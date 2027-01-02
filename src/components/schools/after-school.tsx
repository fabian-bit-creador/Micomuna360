import { CompareDots } from "@/components/data/compare-dots";
import { ShareBars } from "@/components/data/share-bars";
import { AdmissionDates } from "@/components/schools/admission-dates";
import { Comparison } from "@/components/schools/comparison";
import { formatNumber, formatPercent } from "@/lib/format";
import { programLabels, tens } from "@/lib/schools";
import type { AdmissionProcess, GraduateOutcomes, School } from "@/types";

const parts: [string, string] = ["Universidad", "Instituto o CFT"];
/* Con más colegios que esto, la lista se corta y el resto queda a un toque. */
const LONG_LIST = 18;
const SHOWN = 12;
const cardClass = "rounded-lg border bg-card p-5 sm:p-6";

/** % de egresados que entró, separado en universidad e instituto o CFT. */
function shares(t: GraduateOutcomes["commune"]): [number, number] {
  const entered = Math.round((t.entered / t.graduates) * 100);
  const university = Math.round((t.university / t.graduates) * 100);
  return [university, entered - university];
}

/**
 * Qué pasa después de 4° medio: cuántos jóvenes siguen estudiando, dónde, y
 * cómo le va a cada colegio frente a otros con alumnado similar. Orden
 * alfabético, nunca por porcentaje.
 */
export function AfterSchool({
  outcomes,
  schools,
  admission,
  communeName,
  regionName,
}: {
  outcomes: GraduateOutcomes;
  schools: School[];
  /** Solo si quedan fechas por delante. */
  admission: AdmissionProcess | null;
  communeName: string;
  regionName: string;
}) {
  const { cohort, trend, paes, paesYear, areas, pooledCohorts, titledCohorts } =
    outcomes;
  const commune = shares(outcomes.commune);
  const region = shares(outcomes.region);
  const first = trend[0];
  const last = trend[trend.length - 1];
  const names = new Map(schools.map((s) => [s.id, s.name]));
  const scale = tens(
    trend.flatMap((t) => [t.commune, t.region]),
    40,
    70
  );
  const top = areas
    .slice(0, 3)
    .map((a) => `${a.name} (${formatPercent(a.commune)})`);

  return (
    <section id="despues" className="mt-14 scroll-mt-24">
      <h2 className="text-2xl font-bold md:text-3xl">Después de 4° medio</h2>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        Cuántos jóvenes que egresan de los colegios de la comuna siguen
        estudiando, dónde y cómo les va.
      </p>

      {admission && <AdmissionDates admission={admission} />}

      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className={cardClass}>
            <h3 className="text-xl font-bold text-primary">
              ¿Cuántos siguen estudiando?
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              De cada 100 jóvenes que egresaron en {cohort},{" "}
              <strong className="text-foreground">
                {commune[0] + commune[1]} entraron a la educación superior
              </strong>{" "}
              al año siguiente; en la región, {region[0] + region[1]}. A la
              universidad entraron {commune[0]} de la comuna y {region[0]} de la
              región.
            </p>
            <ShareBars
              className="mt-4"
              parts={parts}
              rest="No entró ese año"
              caption={`Jóvenes que egresaron en ${cohort} y entraron a la educación superior al año siguiente, en ${communeName} y en la ${regionName}.`}
              rows={[
                { id: "comuna", label: communeName, values: commune },
                { id: "region", label: regionName, values: region },
              ]}
            />
            <p className="mt-3 text-sm text-muted-foreground">
              Lo que más eligen estudiar: {top.slice(0, -1).join(", ")} y{" "}
              {top[top.length - 1]}.
            </p>
          </div>

          <div className={cardClass}>
            <h3 className="text-xl font-bold text-primary">
              Generación a generación
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              De quienes egresaron en {first.cohort} siguió estudiando el{" "}
              {formatPercent(first.commune)}; de los de {last.cohort}, el{" "}
              {formatPercent(last.commune)}. La región pasó de{" "}
              {formatPercent(first.region)} a {formatPercent(last.region)}.
            </p>
            <CompareDots
              className="mt-3"
              rowHeader="Año de egreso"
              communeName={communeName}
              regionLabel="Región"
              caption="Jóvenes que entraron a la educación superior al año siguiente, según el año en que egresaron."
              format={formatPercent}
              min={scale.min}
              max={scale.max}
              rows={trend.map((t) => ({
                id: String(t.cohort),
                label: `Egresaron en ${t.cohort}`,
                commune: t.commune,
                region: t.region,
              }))}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              La escala del dibujo va de {scale.min} % a {scale.max} %.
            </p>
          </div>
        </div>

        <div className="space-y-6">
          <div className={cardClass}>
            <h3 className="text-xl font-bold text-primary">
              ¿Y comparado con la región?
            </h3>
            <CompareDots
              className="mt-2"
              rowHeader="Indicador"
              communeName={communeName}
              regionLabel="Región"
              caption={`Qué pasa con los egresados de ${communeName} y de la ${regionName}, de cada 100.`}
              format={formatPercent}
              rows={[
                {
                  id: "titulo",
                  label: "Obtuvo su título técnico",
                  detail: `De los técnicos que egresaron en ${titledCohorts[1]}`,
                  ...outcomes.titled,
                },
                {
                  id: "paes",
                  label: `Rindió la PAES ${paesYear}`,
                  detail: `De quienes egresaron en ${cohort}`,
                  ...outcomes.tookPaes,
                },
                {
                  id: "habilitados",
                  label: "Pudo postular a la universidad",
                  detail: `De quienes egresaron en ${cohort}, por puntaje o notas`,
                  ...outcomes.eligible,
                },
                {
                  id: "gratuidad",
                  label: "Estudia con gratuidad",
                  detail: `De quienes entraron en ${cohort}`,
                  ...outcomes.tuitionFree,
                },
                {
                  id: "siguen",
                  label: "Sigue estudiando un año después",
                  detail: `De quienes entraron en ${cohort}`,
                  ...outcomes.stayed,
                },
              ]}
            />
          </div>

          <div className={cardClass}>
            <h3 className="text-xl font-bold text-primary">
              Prueba de admisión (PAES {paesYear})
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatNumber(paes.commune.students)} jóvenes que egresaron de
              colegios de la comuna promediaron{" "}
              <strong className="text-foreground">
                {paes.commune.average} puntos
              </strong>{" "}
              entre lectura y matemática. En la región fueron{" "}
              {paes.region.average} y en el país {paes.country.average}. El
              promedio de cada colegio está en su ficha.
            </p>
          </div>
        </div>
      </div>

      <h3 id="por-colegio" className="mt-10 scroll-mt-24 text-xl font-bold md:text-2xl">
        Colegio por colegio
      </h3>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Suma a quienes egresaron entre {pooledCohorts[0]} y {pooledCohorts[1]},
        porque una sola generación varía mucho. La marca muestra cuántos
        siguieron estudiando en colegios de la región con familias parecidas y
        la misma enseñanza. Un número bajo no dice por qué: trabajar, preparar
        la prueba o entrar más tarde también son caminos.
      </p>
      <div className="mt-4 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        {(["media", "media_tp"] as const).map((program) => {
          const rows = outcomes.schools
            .filter((o) => o.program === program)
            .map((o) => ({
              id: o.schoolId,
              label: names.get(o.schoolId) ?? "",
              href: `#${o.schoolId}`,
              values: [o.universityPct, o.enteredPct - o.universityPct] as [
                number,
                number,
              ],
              reference: o.similarPct,
              detail: (
                <span className="flex flex-wrap items-center gap-x-3">
                  <Comparison value={o.vsSimilar} />
                  <span>similares: {formatPercent(o.similarPct)}</span>
                  <span>{o.graduates} egresados</span>
                </span>
              ),
            }))
            .sort((a, b) => a.label.localeCompare(b.label, "es"));
          if (rows.length === 0) return null;
          const shown = rows.length > LONG_LIST ? SHOWN : rows.length;
          const bars = {
            parts,
            rest: "No entró ese año",
            referenceLabel: "Colegios similares",
            caption: `Egresados de enseñanza ${programLabels[program]} que entraron a la educación superior al año siguiente, por colegio y en orden alfabético.`,
          };
          return (
            <div key={program} className={cardClass}>
              <h4 className="mb-3 text-lg font-bold text-primary">
                Enseñanza {programLabels[program]}
              </h4>
              <ShareBars {...bars} rows={rows.slice(0, shown)} />
              {shown < rows.length && (
                <details className="group/mas mt-1">
                  <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-teal-ink underline underline-offset-4">
                    Ver los otros {rows.length - shown} colegios
                  </summary>
                  <ShareBars {...bars} rows={rows.slice(shown)} />
                </details>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
