import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { LockIcon } from "lucide-react";

import { BenefitFinder } from "@/components/benefits/benefit-finder";
import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { RelatedSections } from "@/components/layout/related-sections";
import { SectionHeader } from "@/components/layout/section-header";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { siteConfig } from "@/config/site";
import { placeHref } from "@/lib/maps";
import {
  getBenefitOrientations,
  getDataSource,
  getPlaces,
} from "@/lib/repositories";
import type { DataSource } from "@/types";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/beneficios">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/beneficios",
    title: "Beneficios y subsidios",
    description: (name) =>
      `¿A qué puedes postular en ${name}? Marca tu situación y revisa beneficios, becas y apoyos, con el sitio oficial de cada uno. Sin RUT ni clave.`,
    feature: "benefits",
  });
}

export default async function BeneficiosPage({
  params,
}: PageProps<"/[comuna]/beneficios">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  if (!commune.features.benefits) {
    return (
      <FeatureUnavailable commune={commune} title="¿A qué puedo postular?" />
    );
  }

  const benefits = await getBenefitOrientations(commune.id);
  /* Cada orientación viaja al cliente con su procedencia ya resuelta. */
  const sources: Record<string, DataSource> = {};
  for (const id of new Set(benefits.map((b) => b.sourceId))) {
    const source = await getDataSource(commune.id, id);
    if (source) sources[id] = source;
  }
  /* Dónde se atienden los municipales, con su enlace al mapa. */
  const used = new Set(benefits.map((b) => b.placeId).filter(Boolean));
  const places: Record<string, { address: string; href: string }> = {};
  for (const place of await getPlaces(commune.id)) {
    if (used.has(place.id) && place.address) {
      places[place.id] = {
        address: place.address,
        href: placeHref(commune, place),
      };
    }
  }

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/beneficios" />
      <SectionHeader
        level="h1"
        icon="beneficios"
        eyebrow="Orientador"
        title="¿A qué puedo postular?"
        description="Muchos beneficios se pierden simplemente porque nadie supo que existían. Marca lo que pasa en tu hogar y te mostramos qué conviene revisar y dónde se hace."
      />

      <BenefitFinder items={benefits} sources={sources} places={places} />

      <div className="mt-10 space-y-3 rounded-lg bg-muted px-4 py-4 text-sm text-muted-foreground">
        <p className="flex items-start gap-2 font-semibold text-foreground">
          <LockIcon className="mt-0.5 size-4 shrink-0 text-brand-teal-ink" />
          Nada de lo que marcas sale de tu teléfono
        </p>
        <p>
          Esta herramienta funciona dentro de tu navegador: no te pedimos RUT ni
          clave, no enviamos tus respuestas a ningún servidor y no guardamos
          nada al cerrar la página.
        </p>
        <p>
          {siteConfig.name} orienta, no resuelve. Los requisitos, los montos y
          la decisión final dependen siempre de la institución responsable de
          cada beneficio. Si algo no te calza, acércate a la DIDECO de tu
          municipio: ahí revisan tu caso en concreto.
        </p>
      </div>
      <RelatedSections commune={commune} paths={["servicios", "telefonos"]} />
    </div>
  );
}
