import { ExternalLinkIcon, PhoneIcon } from "lucide-react";

import { BarList } from "@/components/data/bar-list";
import { Button } from "@/components/ui/button";
import { formatDate, formatNumber, formatPercent, telHref } from "@/lib/format";
import { courseName, entryGrades } from "@/lib/schools";
import type { EnrollmentGuide, SchoolProfiles } from "@/types";

const cardClass = "rounded-lg border bg-card p-5 sm:p-6";

/** Cómo pedir un cupo hoy y qué tan fácil fue entrar la última vez. */
export function EnrollmentSection({
  guide,
  profiles,
  communeName,
  regionName,
}: {
  guide: EnrollmentGuide;
  profiles: SchoolProfiles;
  communeName: string;
  regionName: string;
}) {
  const courses = profiles.schools.flatMap((s) => s.courses);
  const sum = (
    key: "places" | "placesLeft" | "firstChoice" | "firstAdmitted",
    grade?: number
  ) =>
    courses.reduce(
      (n, c) => (grade === undefined || c.grade === grade ? n + c[key] : n),
      0
    );
  return (
    <section id="postular" className="mt-14 scroll-mt-24">
      <h2 className="text-2xl font-bold md:text-3xl">
        Cómo pedir un cupo para {guide.year}
      </h2>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        La postulación ya cerró. Desde el {formatDate(guide.opensOn)} los
        colegios de la {regionName} entregan los cupos que quedan por orden de
        llegada, en «{guide.name}».
      </p>
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className={cardClass}>
          <h3 className="text-xl font-bold text-primary">Paso a paso</h3>
          <ol className="mt-3 divide-y border-y">
            {guide.steps.map((step, i) => (
              <li key={step.title} className="flex gap-3 py-3 text-sm">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary font-display text-base font-bold text-primary-foreground"
                >
                  {i + 1}
                </span>
                <span>
                  <strong className="block text-foreground">{step.title}</strong>
                  <span className="text-muted-foreground">{step.detail}</span>
                </span>
              </li>
            ))}
          </ol>
          <div className="mt-4 flex flex-wrap gap-2">
            <Button size="lg" className="text-sm" asChild>
              <a href={guide.vacanciesUrl} target="_blank" rel="noopener noreferrer">
                Ver los cupos de hoy
                <ExternalLinkIcon aria-hidden="true" />
              </a>
            </Button>
            <Button size="lg" variant="outline" className="text-sm" asChild>
              <a href={guide.url} target="_blank" rel="noopener noreferrer">
                Ir a {guide.name}
                <ExternalLinkIcon aria-hidden="true" />
              </a>
            </Button>
          </div>
          <div className="mt-3 text-sm text-muted-foreground">
            <p>Ayuda por teléfono, {guide.phoneHours}:</p>
            <p className="flex flex-wrap gap-x-5">
              {guide.phones.map((p) => (
                <a
                  key={p.phone}
                  href={telHref(p.phone)}
                  className="inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline underline-offset-4"
                >
                  <PhoneIcon aria-hidden="true" className="size-4" />
                  {p.phone}
                  {p.label !== "Teléfono" && ` (${p.label.toLowerCase()})`}
                </a>
              ))}
            </p>
          </div>
        </div>
        <div className={cardClass}>
          <h3 className="text-xl font-bold text-primary">
            ¿Qué tan difícil es entrar?
          </h3>
          <p className="mt-2 text-sm text-muted-foreground">
            Depende del curso. De quienes pusieron en primer lugar un colegio de{" "}
            {communeName} para {profiles.year}, entraron a ese colegio:
          </p>
          <BarList
            className="mt-3"
            whole
            caption={`De cada 100 estudiantes que pusieron en primer lugar un colegio de ${communeName}, cuántos entraron a ese colegio en ${profiles.year}, por curso.`}
            items={entryGrades.map((grade) => {
              const asked = sum("firstChoice", grade);
              const entered = sum("firstAdmitted", grade);
              const share = (entered / asked) * 100;
              return {
                id: String(grade),
                label: courseName(grade),
                detail: `${formatNumber(entered)} de ${formatNumber(asked)} estudiantes`,
                value: share,
                amount: formatPercent(share),
              };
            })}
          />
          <p className="mt-3 text-sm text-muted-foreground">
            Los colegios de la comuna ofrecieron{" "}
            {formatNumber(sum("places"))} cupos entre todos los cursos y{" "}
            <strong className="text-foreground">
              quedaron {formatNumber(sum("placesLeft"))}
            </strong>{" "}
            para el segundo período. Los de cada colegio están en su ficha.
          </p>
          <p className="mt-3 text-xs text-muted-foreground">
            Son de la postulación para {profiles.year}, la última publicada. El
            ministerio aún no publica los de {guide.year}.
          </p>
        </div>
      </div>
    </section>
  );
}
