import { BarList } from "@/components/data/bar-list";
import { formatNumber } from "@/lib/format";
import { courseName, type SchoolCard } from "@/lib/schools";
import type { TechnicalLinks } from "@/types";

const cardClass = "rounded-lg border bg-card p-5 sm:p-6";
const SHOWN = 10;

/** Enlace a la ficha de un colegio, más abajo en la misma página. */
function SchoolLink({ card: { school } }: { card: SchoolCard }) {
  return (
    <a
      href={`#${school.id}`}
      className="-my-2 inline-block py-2 underline decoration-dotted underline-offset-4 hover:text-brand-teal-ink"
    >
      {school.name}
    </a>
  );
}

/**
 * Qué se puede estudiar en los colegios técnicos y con quién se vinculan:
 * prácticas, enseñanza dual y convenios. Los colegios van en orden
 * alfabético; las empresas, por cuántos estudiantes recibieron.
 */
export function TechnicalSection({
  cards,
  links,
}: {
  cards: SchoolCard[];
  links: TechnicalLinks;
}) {
  const technical = cards.filter((c) => c.school.specialties.length > 0);
  const specialties = [
    ...new Set(technical.flatMap((c) => c.school.specialties)),
  ].sort((a, b) => a.localeCompare(b, "es"));
  const { commune } = links;
  const items = commune.top.map((o) => ({
    id: o.name,
    label: o.name,
    value: o.students,
    amount: formatNumber(o.students),
  }));
  const withAgreement = (institution: string) =>
    technical.filter((c) =>
      c.technical?.links.agreements.some((a) => a.institution === institution)
    );
  const institutions = [
    ...new Set(
      links.schools.flatMap((s) => s.agreements.map((a) => a.institution))
    ),
  ].sort((a, b) => a.localeCompare(b, "es"));
  const dual = technical.flatMap((card) =>
    (card.technical?.links.dual ?? []).map((d) => ({ card, ...d }))
  );
  return (
    <section id="tecnicos" className="mt-14 scroll-mt-24">
      <h2 className="text-2xl font-bold md:text-3xl">
        Colegios técnicos: qué enseñan y dónde practican
      </h2>
      <p className="mt-2 max-w-3xl text-muted-foreground">
        {technical.length} colegios enseñan una especialidad en 3° y 4° medio.
        Para obtener el título, sus egresados hacen una práctica en una empresa
        o institución.
      </p>
      <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
        <div className="space-y-6">
          <div className={cardClass}>
            <h3 className="text-xl font-bold text-primary">
              Qué se puede estudiar y dónde
            </h3>
            <dl className="mt-3 divide-y border-y text-sm">
              {specialties.map((specialty) => (
                <div key={specialty} className="py-2.5">
                  <dt className="font-semibold text-foreground">{specialty}</dt>
                  <dd className="mt-0.5 text-muted-foreground">
                    <ul className="flex flex-wrap gap-x-4 gap-y-1">
                      {technical
                        .filter((c) => c.school.specialties.includes(specialty))
                        .map((card) => (
                          <li key={card.school.id}>
                            <SchoolLink card={card} />
                          </li>
                        ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </div>
        <div className="space-y-6">
          <div className={cardClass}>
            <h3 className="text-xl font-bold text-primary">
              Dónde hacen su práctica
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              {formatNumber(commune.titled)} jóvenes se titularon en{" "}
              {links.titledYears[0]} y {links.titledYears[1]}. Practicaron en{" "}
              <strong className="text-foreground">
                {formatNumber(commune.organizations)} empresas e instituciones
              </strong>
              ; {formatNumber(commune.ownSchool)}, en su mismo colegio. Las que
              recibieron a más:
            </p>
            <BarList
              className="mt-3"
              caption={`Titulados de los colegios técnicos de la comuna en ${links.titledYears[0]} y ${links.titledYears[1]}, según dónde hicieron su práctica.`}
              items={items.slice(0, SHOWN)}
            />
            {items.length > SHOWN && (
              <details className="mt-1">
                <summary className="inline-flex min-h-11 cursor-pointer items-center text-sm font-semibold text-brand-teal-ink underline underline-offset-4">
                  Ver otras {items.length - SHOWN}
                </summary>
                <p className="text-sm text-muted-foreground">
                  {items
                    .slice(SHOWN)
                    .map((i) => `${i.label} (${i.amount})`)
                    .join(", ")}
                  . Aparecen las que recibieron a diez o más.
                </p>
              </details>
            )}
          </div>
          <div className={cardClass}>
            <h3 className="text-xl font-bold text-primary">
              Seguir estudiando con ramos reconocidos
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Quienes egresaron de estos colegios en {links.agreementsYear - 2} o{" "}
              {links.agreementsYear - 1}, con promedio de 5,0 o más y sin reprobar
              su especialidad, pueden entrar a una carrera afín con ramos ya
              aprobados:
            </p>
            <dl className="mt-3 divide-y border-y text-sm">
              {institutions.map((institution) => (
                <div key={institution} className="py-2.5">
                  <dt className="font-semibold text-foreground">
                    {institution} {links.agreementsYear}
                  </dt>
                  <dd className="mt-0.5 text-muted-foreground">
                    <ul className="flex flex-wrap gap-x-4 gap-y-1">
                      {withAgreement(institution).map((card) => (
                        <li key={card.school.id}>
                          <SchoolLink card={card} />
                        </li>
                      ))}
                    </ul>
                  </dd>
                </div>
              ))}
            </dl>
          </div>
          {dual.length > 0 && (
            <div className={cardClass}>
              <h3 className="text-xl font-bold text-primary">
                Aprender en el colegio y en la empresa
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                La enseñanza dual alterna las clases con el aprendizaje en una
                empresa. En {links.dualYear} la tienen:
              </p>
              <ul className="mt-3 divide-y border-y text-sm">
                {dual.map(({ card, specialty, grade, students }) => (
                  <li key={`${card.school.id}-${specialty}`} className="py-2.5">
                    <SchoolLink card={card} />
                    <span className="block text-muted-foreground">
                      {specialty}, {courseName(grade).toLowerCase()}: {students}{" "}
                      estudiantes
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
