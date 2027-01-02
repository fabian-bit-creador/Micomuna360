import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { SectionHeader } from "@/components/layout/section-header";
import { SearchBox } from "@/components/search/search-box";
import { getCommune } from "@/config/communes";
import { buildSearchIndex } from "@/lib/search";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/buscar">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/buscar",
    title: "Buscar",
    description: (name) =>
      `Buscador de ${name}: encuentra trámites, teléfonos, lugares y sitios oficiales de la comuna.`,
    feature: "search",
    /* Solo tiene la caja de búsqueda: los resultados viven en otras páginas. */
    index: false,
  });
}

export default async function BuscarPage({
  params,
}: PageProps<"/[comuna]/buscar">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  if (!commune.features.search) {
    return <FeatureUnavailable commune={commune} title="Buscador ciudadano" />;
  }

  const entries = buildSearchIndex(commune);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <SectionHeader
        level="h1"
        eyebrow="A un tecleo"
        title="¿Qué necesitas encontrar?"
        description={`Busca entre ${entries.length} servicios, lugares y sitios oficiales de ${commune.name}. Sin registro, sin vueltas.`}
      />
      <SearchBox entries={entries} />
    </div>
  );
}
