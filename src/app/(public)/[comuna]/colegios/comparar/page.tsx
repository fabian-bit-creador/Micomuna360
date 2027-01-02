import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { SectionHeader } from "@/components/layout/section-header";
import { SchoolCompare } from "@/components/schools/school-compare";
import { SchoolSources } from "@/components/schools/school-sources";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { getEnrollmentGuide } from "@/lib/repositories";
import { getSchoolCards } from "@/lib/school-cards";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/colegios/comparar">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/colegios/comparar",
    title: "Comparar colegios",
    description: (name) =>
      `Elige dos colegios de ${name} y mira lado a lado sus cupos, su categoría de la Agencia de Calidad, sus resultados y sus talleres.`,
    feature: "schools",
  });
}

export default async function CompararColegiosPage({
  params,
}: PageProps<"/[comuna]/colegios/comparar">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  const [data, guide] = await Promise.all([
    getSchoolCards(commune.id),
    getEnrollmentGuide(commune.id),
  ]);
  if (!data) {
    return <FeatureUnavailable commune={commune} title="Comparar colegios" />;
  }

  const base = `/${commune.id}`;
  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/colegios/comparar" />
      <SectionHeader
        level="h1"
        icon="colegios"
        eyebrow="Colegios"
        title="Compara dos colegios"
        description={`Elige dos colegios de ${commune.name} y mira sus datos lado a lado. No hay un ganador: depende de lo que necesita tu familia.`}
        action={{ label: "Ver todos los colegios", href: `${base}/colegios` }}
      />
      <SchoolCompare
        cards={data.cards}
        years={data.years}
        base={base}
        vacanciesUrl={guide?.vacanciesUrl ?? null}
      />
      <section className="mt-14">
        <h2 className="mb-4 text-2xl font-bold">Fuentes de estos datos</h2>
        <SchoolSources communeId={commune.id} data={data} />
      </section>
    </div>
  );
}
