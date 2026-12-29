import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { DemoHome } from "@/components/home/demo-home";
import { PilotoHome } from "@/components/home/piloto-home";
import { getCommune } from "@/config/communes";
import { siteConfig } from "@/config/site";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]">): Promise<Metadata> {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) return {};
  return communeMetadata(comuna, {
    path: "",
    title: commune.isDemo
      ? `${commune.name} — ${siteConfig.lema}`
      : `${commune.name}: trámites, teléfonos, colegios y mapa`,
    description: commune.isDemo
      ? `${commune.tagline}.`
      : `Trámites, beneficios, teléfonos, colegios, ferias, mapa y presupuesto de ${commune.name}, con la fuente y la fecha de cada dato. Sitio ciudadano independiente.`,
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
