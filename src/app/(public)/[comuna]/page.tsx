import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DemoHome } from "@/components/home/demo-home";
import { PilotoHome } from "@/components/home/piloto-home";
import { getCommune } from "@/config/communes";
import { siteConfig } from "@/config/site";
import { listInSpanish, sentence } from "@/lib/format";
import { getStreetMarkets } from "@/lib/repositories";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]">): Promise<Metadata> {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) return {};
  if (commune.isDemo) {
    return communeMetadata(comuna, {
      path: "",
      title: `${commune.name} — ${siteConfig.lema}`,
      description: `${commune.tagline}.`,
    });
  }
  /* Nombra solo lo que la comuna tiene publicado. */
  const { features } = commune;
  const markets = await getStreetMarkets(comuna);
  const topics: [boolean, string][] = [
    [features.services, "trámites"],
    [features.benefits, "beneficios"],
    [features.phones, "teléfonos"],
    [features.schools, "colegios"],
    [features.realMap && markets.length > 0, "ferias"],
    [features.realMap, "mapa"],
    [features.transparency, "presupuesto"],
  ];
  const published = topics.filter(([on]) => on).map(([, name]) => name);
  const main = ["trámites", "teléfonos", "colegios", "mapa"].filter((t) =>
    published.includes(t)
  );
  return communeMetadata(comuna, {
    path: "",
    title: `${commune.name}: ${listInSpanish(main)}`,
    description: `${sentence(listInSpanish(published))} de ${commune.name}, con la fuente y la fecha de cada dato. Sitio ciudadano independiente.`,
  });
}

export default async function CommuneHomePage({
  params,
}: PageProps<"/[comuna]">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();

  return commune.isDemo ? (
    <DemoHome commune={commune} />
  ) : (
    <PilotoHome commune={commune} />
  );
}
