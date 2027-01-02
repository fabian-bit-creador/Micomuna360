import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DownloadIcon } from "lucide-react";

import { FinanceComparison } from "@/components/finances/finance-comparison";
import { BrandIntro } from "@/components/layout/brand-intro";
import { SourceBadge } from "@/components/shared/source-badge";
import { budgetYears } from "@/lib/finances";
import { listInSpanish } from "@/lib/format";
import {
  financesAvailable,
  financesIndexable,
  getFinanceCommunes,
  getFinanceSources,
  getRegionalFinances,
  getSharedFinanceSources,
} from "@/lib/repositories";
import { portalMetadata } from "@/lib/seo";

/* Como en las comunas: la vigencia de las fuentes se revisa cada hora. */
export const revalidate = 3600;

/** «El Bosque, La Pintana y Puente Alto», o cuántas son si no caben. */
const named = (names: string[]) =>
  names.length <= 4 ? listInSpanish(names) : `${names.length} comunas`;

export function generateMetadata(): Metadata {
  if (!financesAvailable()) return {};
  const names = getFinanceCommunes().map((c) => c.name);
  return portalMetadata({
    path: "/finanzas",
    title: "Comparar finanzas municipales por habitante",
    description: `Cuánto recibió, cuánto gastó y qué presupuesto aprobó cada municipio, en total y por habitante: ${named(names)}. Con fuente oficial.`,
    index: financesIndexable(),
  });
}

const notes = [
  {
    title: "Más plata por habitante no es mejor servicio",
    body: "Estas cifras dicen con cuánto cuenta cada municipio. No miden cómo lo usa, no califican a nadie y no arman un ranking: las comunas van en orden alfabético.",
  },
  {
    title: "Cuántos viven en cada comuna está en revisión",
    body: "«Por habitante» usa la estimación del INE que aplica el Estado para estas cuentas, hecha antes del Censo 2024. «Según censo» usa las personas que contó el censo, que no alcanzó a contarlas a todas: el INE calcula que en la región faltó un 7,7 %. En abril de 2027 publicará la estimación nueva por comuna.",
  },
  {
    title: "Lo que entró no es lo mismo que el presupuesto",
    body: "Las cuentas son de años que ya cerraron. El presupuesto es el plan aprobado al empezar el año, y cambia durante el año.",
  },
  {
    title: "Es solo el área municipal",
    body: "Los colegios, jardines y centros de salud municipales llevan cuentas aparte. Aquí aparece lo que el municipio les aporta, como parte de su gasto.",
  },
  {
    title: "Son pesos de cada año",
    body: "No están corregidos por inflación. Por eso se mira un año a la vez.",
  },
];

export default function FinancesPage() {
  if (!financesAvailable()) notFound();
  const communes = getFinanceCommunes();
  const years = budgetYears(communes);
  const budgetSources = communes.flatMap((c) => [
    ...getFinanceSources(c.id).budgets.values(),
  ]);

  return (
    <>
      <section className="bg-brand-navy text-brand-ivory">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-12 px-4 pt-8 pb-9 md:pt-12 md:pb-12">
          <div>
            <p className="text-sm font-semibold text-brand-ivory/80">
              Comparar con contexto
            </p>
            <h1 className="mt-2 max-w-3xl text-[clamp(2.2rem,7vw,4rem)] leading-none font-extrabold tracking-[-0.02em] text-white [font-stretch:80%]">
              La plata de los municipios, lado a lado
            </h1>
            <span
              aria-hidden="true"
              className="mt-5 block h-1.5 w-16 bg-brand-amber"
            />
            <p className="mt-5 max-w-2xl text-lg text-brand-ivory/90">
              Cuánto recibió, cuánto gastó y qué presupuesto aprobó cada uno,
              con la fuente de cada cifra.
            </p>
          </div>
          <BrandIntro className="hidden size-48 lg:block" sizes="192px" />
        </div>
      </section>

      <div className="mx-auto max-w-6xl px-4 pt-8">
        <FinanceComparison
          communes={communes}
          regions={getRegionalFinances()}
        />

        <section aria-labelledby="descargas" className="mt-10">
          <h2 id="descargas" className="text-xl font-bold">
            Llévate los datos
          </h2>
          <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
            Todas las comunas y todos los años, con la fuente de cada fila. Se
            abren en Excel.
          </p>
          <ul className="mt-3 flex flex-wrap gap-2">
            {[
              { file: "ingresos-y-gastos.csv", label: "Ingresos y gastos (CSV)" },
              ...(years.length > 0
                ? [{ file: "presupuestos.csv", label: "Presupuestos (CSV)" }]
                : []),
            ].map(({ file, label }) => (
              <li key={file}>
                <a
                  href={`/finanzas/${file}`}
                  download
                  className="inline-flex min-h-11 items-center gap-2 rounded-lg border bg-card px-4 text-sm font-semibold text-primary hover:bg-accent"
                >
                  <DownloadIcon aria-hidden="true" className="size-4" />
                  {label}
                </a>
              </li>
            ))}
          </ul>
        </section>

        <section aria-labelledby="antes" className="mt-14">
          <h2 id="antes" className="text-2xl font-bold md:text-3xl">
            Antes de comparar
          </h2>
          <dl className="mt-4 grid gap-x-10 gap-y-5 md:grid-cols-2">
            {notes.map((n) => (
              <div key={n.title} className="border-t-2 border-primary pt-3">
                <dt className="font-display text-lg font-bold text-primary">
                  {n.title}
                </dt>
                <dd className="mt-1 text-muted-foreground">{n.body}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section aria-labelledby="fuentes" className="mt-12 border-t pt-6">
          <h2 id="fuentes" className="text-xl font-bold">
            De dónde salen las cifras
          </h2>
          <ul className="mt-3 space-y-2">
            {[...getSharedFinanceSources(), ...budgetSources].map((source) => (
              <li key={source.id}>
                <SourceBadge source={source} />
              </li>
            ))}
          </ul>
        </section>
      </div>
    </>
  );
}
