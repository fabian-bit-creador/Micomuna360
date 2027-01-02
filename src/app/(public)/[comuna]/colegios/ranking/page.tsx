import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { SectionHeader } from "@/components/layout/section-header";
import { SchoolRanking } from "@/components/schools/school-ranking";
import { SchoolSources } from "@/components/schools/school-sources";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { getDataSource } from "@/lib/repositories";
import { getSchoolCards } from "@/lib/school-cards";
import { buildRankings } from "@/lib/school-ranking";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/colegios/ranking">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/colegios/ranking",
    title: "Ranking de colegios por dato",
    description: (name) =>
      `Elige un dato y mira el orden de los colegios de ${name}: Simce, PAES, convivencia, cuántos siguen estudiando y título técnico, con datos oficiales.`,
    feature: "schools",
  });
}

/** Cómo leer una lista ordenada sin sacar conclusiones de más. */
const tips = [
  {
    title: "El primer lugar es solo en ese dato",
    body: "Un colegio puede ir arriba en matemática y al medio en convivencia. Cambia el dato y mira cómo cambia el orden.",
  },
  {
    title: "El puntaje también habla de las familias",
    body: "Depende mucho de su situación. Por eso importa «Más alto» frente a colegios similares, y puedes ver la lista solo entre familias del mismo grupo.",
  },
  {
    title: "Unos pocos puntos no son diferencia",
    body: "Entre dos lugares seguidos la distancia suele ser mínima, y un curso chico sube o baja mucho de un año a otro.",
  },
  {
    title: "Hay cosas que no salen en la lista",
    body: "Los apoyos, los talleres, la cercanía y el trato se conocen en la ficha y con una visita.",
  },
];

export default async function RankingColegiosPage({
  params,
}: PageProps<"/[comuna]/colegios/ranking">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  const data = await getSchoolCards(commune.id);
  const rankings = data
    ? buildRankings(data.cards, data.years, {
        simce: data.reference.simceSourceId,
        paes: data.outcomes.sourceIds.paes,
        graduates: data.outcomes.sourceIds.graduates,
        titled: data.outcomes.sourceIds.titled,
      })
    : [];
  if (!data || rankings.length === 0) {
    return <FeatureUnavailable commune={commune} title="Ranking de colegios" />;
  }
  const sourceIds = [...new Set(rankings.map((r) => r.sourceId))];
  const sourceNames = Object.fromEntries(
    await Promise.all(
      sourceIds.map(async (id) => [
        id,
        (await getDataSource(commune.id, id))?.institution ?? "",
      ])
    )
  );

  const base = `/${commune.id}`;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/colegios/ranking" />
      <SectionHeader
        level="h1"
        icon="colegios"
        eyebrow="Colegios"
        title="Ranking de colegios por dato"
        description={`Elige qué te importa y mira qué colegios de ${commune.name} van más arriba en ese dato. No hay un puntaje total: cada lista ordena una sola cosa.`}
        action={{ label: "Ver todos los colegios", href: `${base}/colegios` }}
      />
      <SchoolRanking
        rankings={rankings}
        schools={data.cards.map(({ school }) => ({
          id: school.id,
          name: school.name,
        }))}
        sourceNames={sourceNames}
        base={base}
      />
      <section className="mt-14">
        <h2 className="text-2xl font-bold">Cómo leer un ranking</h2>
        <ul className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {tips.map((tip) => (
            <li key={tip.title} className="border-l-4 border-brand-amber pl-4">
              <h3 className="font-bold text-primary">{tip.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{tip.body}</p>
            </li>
          ))}
        </ul>
        <p className="mt-5 max-w-3xl text-sm text-muted-foreground">
          No hay ranking de la categoría de la Agencia de Calidad, porque son
          cuatro grupos y no un puntaje, ni de asistencia, porque la registra
          cada colegio y algunos informan 100 %.{" "}
          <Link
            href={`${base}/colegios/comparar`}
            className="font-semibold text-brand-teal-ink underline underline-offset-4"
          >
            Compara dos colegios lado a lado
          </Link>
        </p>
      </section>
      <section className="mt-14">
        <h2 className="mb-4 text-2xl font-bold">Fuentes de estos datos</h2>
        <SchoolSources communeId={commune.id} data={data} />
      </section>
    </div>
  );
}
