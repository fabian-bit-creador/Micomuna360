import type { Metadata } from "next";
import {
  PhoneCallIcon,
  SirenIcon,
  Building2Icon,
  HeartPulseIcon,
  HandHeartIcon,
} from "lucide-react";

import { notFound } from "next/navigation";

import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { RelatedSections } from "@/components/layout/related-sections";
import { SectionHeader } from "@/components/layout/section-header";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { SourceBadge } from "@/components/shared/source-badge";
import {
  getDataSource,
  getOfficeHours,
  getPhoneCategories,
  getUsefulPhones,
} from "@/lib/repositories";
import type { DataSource, PhoneCategory, UsefulPhone } from "@/types";
import { listInSpanish, sentence, telHref } from "@/lib/format";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/telefonos">): Promise<Metadata> {
  const { comuna } = await params;
  const covered = await getPhoneCategories(comuna);
  return communeMetadata(comuna, {
    path: "/telefonos",
    title: "Teléfonos útiles y de emergencia",
    description: (name) =>
      `Teléfonos de ${name}: ${listInSpanish(covered.map((c) => topics[c].long))}, listos para llamar con un toque.`,
    feature: "phones",
  });
}

const groups: {
  category: PhoneCategory;
  title: string;
  icon: typeof SirenIcon;
}[] = [
  { category: "emergencia", title: "Emergencias", icon: SirenIcon },
  { category: "municipal", title: "Municipalidad", icon: Building2Icon },
  { category: "salud", title: "Salud", icon: HeartPulseIcon },
  { category: "apoyo", title: "Líneas de apoyo", icon: HandHeartIcon },
];

/** Cómo se nombra cada grupo en la bajada y en los buscadores. */
const topics: Record<PhoneCategory, { short: string; long: string }> = {
  emergencia: { short: "emergencias", long: "emergencias" },
  municipal: { short: "oficinas municipales", long: "servicios municipales" },
  salud: { short: "salud", long: "centros de salud" },
  apoyo: { short: "líneas de apoyo", long: "líneas de apoyo" },
};

function PhoneRow({ phone }: { phone: UsefulPhone }) {
  return (
    <a
      href={telHref(phone.number)}
      className="group flex min-h-14 min-w-0 items-center justify-between gap-3 rounded-lg border bg-card px-4 py-3 transition-colors hover:border-brand-teal/50 hover:bg-accent"
    >
      <div className="min-w-0">
        <p className="font-semibold">{phone.name}</p>
        <p className="line-clamp-2 text-sm text-muted-foreground">
          {phone.description}
          {phone.available && ` · ${phone.available}`}
        </p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full bg-brand-teal/10 px-3 py-1.5 font-display text-base font-bold whitespace-nowrap sm:gap-2 sm:px-3.5 sm:text-lg text-brand-teal-ink transition-colors group-hover:bg-brand-teal-ink group-hover:text-background">
        <PhoneCallIcon className="size-4" />
        {phone.number}
      </span>
    </a>
  );
}

export default async function TelefonosPage({
  params,
}: PageProps<"/[comuna]/telefonos">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  if (!commune.features.phones) {
    return <FeatureUnavailable commune={commune} title="Teléfonos útiles" />;
  }

  const [phones, officeHours] = await Promise.all([
    getUsefulPhones(commune.id),
    getOfficeHours(commune.id),
  ]);
  const sourceOf = new Map<string, DataSource>();
  for (const id of new Set(phones.map((p) => p.sourceId).filter(Boolean))) {
    const source = await getDataSource(commune.id, id as string);
    if (source) sourceOf.set(source.id, source);
  }
  const covered = groups
    .filter((g) => phones.some((p) => p.category === g.category))
    .map((g) => topics[g.category].short);

  return (
    <div className="mx-auto max-w-4xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/telefonos" />
      <SectionHeader
        level="h1"
        icon="telefonos"
        eyebrow="A un toque"
        title={`Teléfonos útiles de ${commune.name}`}
        description={
          commune.isDemo
            ? "Toca cualquier número para llamar. Los números nacionales de emergencia son oficiales; los municipales son ficticios."
            : `Toca cualquier número para llamar. ${sentence(listInSpanish(covered))} de ${commune.name}, cada uno con su fuente.`
        }
      />
      <div className="space-y-10">
        {groups.map((group) => {
          const groupPhones = phones.filter(
            (p) => p.category === group.category
          );
          if (groupPhones.length === 0) return null;
          return (
            <section key={group.category}>
              <h2 className="mb-4 flex items-center gap-2 text-xl font-bold">
                <group.icon className="size-5 text-brand-terracotta-ink" />
                {group.title}
              </h2>
              {group.category === "municipal" && officeHours && (
                <p className="-mt-2 mb-3 text-sm text-muted-foreground">
                  Atención municipal: {officeHours.text}.
                </p>
              )}
              <div className="grid gap-2.5 sm:grid-cols-2">
                {groupPhones.map((phone) => (
                  <PhoneRow key={phone.id} phone={phone} />
                ))}
              </div>
              <div className="mt-3 space-y-1">
                {[...new Set(groupPhones.map((p) => p.sourceId))]
                  .map((id) => (id ? sourceOf.get(id) : undefined))
                  .filter((s): s is DataSource => Boolean(s))
                  .map((source) => (
                    <SourceBadge key={source.id} source={source} />
                  ))}
              </div>
            </section>
          );
        })}
      </div>
      <RelatedSections commune={commune} paths={["mapa", "servicios"]} />
    </div>
  );
}
