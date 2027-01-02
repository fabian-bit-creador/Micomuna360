import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon, DownloadIcon, StoreIcon } from "lucide-react";

import { SplitBars } from "@/components/data/split-bars";
import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { PageIndex } from "@/components/layout/page-index";
import { SectionHeader } from "@/components/layout/section-header";
import { SourceBadge } from "@/components/shared/source-badge";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { shopKinds } from "@/lib/commerce";
import { formatNumber } from "@/lib/format";
import { findArea } from "@/lib/maps";
import {
  getCommerce,
  getCommuneTerritory,
  getDataSource,
  getStreetMarkets,
} from "@/lib/repositories";
import { communeMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { ShopKind } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/comercio">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/comercio",
    title: "Supermercados, farmacias y comercio",
    description: (name) =>
      `Supermercados, farmacias, bancos y bencineras de ${name} con su dirección, y a qué se dedican sus negocios según las patentes.`,
    feature: "commerce",
  });
}

export default async function ComercioPage({
  params,
}: PageProps<"/[comuna]/comercio">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  const [{ shops, profile }, territory, markets] = await Promise.all([
    getCommerce(commune.id),
    getCommuneTerritory(commune.id),
    getStreetMarkets(commune.id),
  ]);
  if (!commune.features.commerce || !profile || shops.length === 0) {
    return <FeatureUnavailable commune={commune} title="Comercio" />;
  }

  const base = `/${commune.id}`;
  const [shopSource, licenceSource] = await Promise.all([
    getDataSource(commune.id, shops[0].sourceId),
    getDataSource(commune.id, profile.sourceId),
  ]);
  const { licences, rubros } = profile;
  /* Los rubros reúnen las patentes comerciales y las de microempresa. */
  const businesses = licences.comercial + licences.microempresa;
  const all = businesses + licences.alcoholes + licences.industrial;
  const top = rubros[0];
  const topTotal = top.comercial + top.microempresa;
  const inTen = Math.round((topTotal / businesses) * 10);
  const groups = (Object.keys(shopKinds) as ShopKind[])
    .map((kind) => ({ kind, shops: shops.filter((s) => s.kind === kind) }))
    .filter((g) => g.shops.length > 0);
  const sectors = profile.sectors
    .map((s) => ({
      ...s,
      name: territory?.sectors.find((t) => t.id === s.sectorId)?.name ?? s.sectorId,
      businesses: s.comercial + s.microempresa,
    }))
    .sort((a, b) => b.businesses - a.businesses);
  const fairs = markets.filter((m) => m.kind === "feria").length;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/comercio" />
      <SectionHeader
        level="h1"
        icon="comercio"
        eyebrow="Economía local"
        title={`El comercio de ${commune.name}`}
        description="Dónde comprar, sacar plata o cargar bencina, y a qué se dedican los negocios de la comuna."
      />
      <PageIndex
        items={[
          { href: "#principales", label: "Los principales" },
          { href: "#rubros", label: "A qué se dedican" },
          { href: "#sectores", label: "Por sector" },
          { href: "#metodo", label: "De dónde sale" },
        ]}
      />

      <section
        aria-labelledby="lectura"
        className="grid gap-x-12 gap-y-6 rounded-lg bg-brand-navy p-6 text-brand-ivory sm:p-8 lg:grid-cols-[minmax(0,24rem)_minmax(0,1fr)] lg:items-center"
      >
        <div>
          <h2
            id="lectura"
            className="font-display text-3xl leading-tight font-extrabold text-white sm:text-4xl"
          >
            {inTen} de cada 10 patentes son de almacenes
          </h2>
          {/* Diez patentes, las de almacenes en amarillo. */}
          <div aria-hidden="true" className="mt-5 flex max-w-sm justify-between">
            {Array.from({ length: 10 }, (_, i) => (
              <StoreIcon
                key={i}
                strokeWidth={1.75}
                className={cn(
                  "size-7 sm:size-8",
                  i < inTen ? "text-brand-amber" : "text-white/45"
                )}
              />
            ))}
          </div>
        </div>
        <div className="space-y-3">
          <p>
            El registro municipal tiene {formatNumber(topTotal)} almacenes entre{" "}
            {formatNumber(businesses)} patentes de comercio y de microempresa
            familiar.
          </p>
          <p>
            Más de la mitad, {formatNumber(licences.microempresa)}, son
            microempresas familiares: funcionan en la casa de quien las trabaja.
          </p>
          <p>
            Hay además {formatNumber(licences.alcoholes)} patentes de alcoholes
            y {formatNumber(licences.industrial)} industriales. En total son{" "}
            {formatNumber(all)}.
          </p>
        </div>
      </section>

      <section id="principales" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Los principales</h2>
        <p className="mt-1 mb-5 max-w-3xl text-muted-foreground">
          Los {shops.length} locales del registro municipal de servicios. Toca
          uno para verlo en el mapa, con las micros que pasan cerca.
        </p>
        <div className="gap-4 md:columns-2 lg:columns-3">
          {groups.map((group) => (
            <section
              key={group.kind}
              aria-label={shopKinds[group.kind].many}
              className="mb-4 break-inside-avoid overflow-hidden rounded-lg border bg-card"
            >
              <h3 className="border-b bg-muted px-4 py-2.5 text-base font-bold">
                {shopKinds[group.kind].many} ({group.shops.length})
              </h3>
              <ul className="divide-y">
                {group.shops.map((shop) => {
                  const sector = territory
                    ? findArea(shop, territory.sectors)?.name
                    : null;
                  return (
                    <li key={shop.id}>
                      <Link
                        href={`${base}/mapa#${shop.id}`}
                        className="group block min-h-14 px-4 py-2.5 transition-colors hover:bg-accent"
                      >
                        <span className="block font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
                          {shop.name}
                        </span>
                        <span className="block text-sm text-muted-foreground">
                          {[shop.address, sector && `Sector ${sector}`]
                            .filter(Boolean)
                            .join(" · ")}
                        </span>
                        {shop.note && (
                          <span className="mt-0.5 block text-xs text-muted-foreground">
                            {shop.note}
                          </span>
                        )}
                      </Link>
                    </li>
                  );
                })}
              </ul>
            </section>
          ))}
        </div>
        {shopSource && <SourceBadge source={shopSource} className="mt-2" />}
        {fairs > 0 && commune.features.realMap && (
          <Link
            href={`${base}/mapa#ferias`}
            className="mt-6 flex items-center justify-between gap-4 rounded-lg border bg-card px-5 py-4 transition-colors hover:bg-accent"
          >
            <span>
              <span className="block font-display text-lg font-bold text-primary">
                También hay {fairs} ferias libres
              </span>
              <span className="block text-sm text-muted-foreground">
                Qué feria se instala cada día, en qué calles y a qué hora.
              </span>
            </span>
            <ArrowRightIcon
              aria-hidden="true"
              className="size-5 shrink-0 text-muted-foreground"
            />
          </Link>
        )}
      </section>

      <section id="rubros" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">
          A qué se dedican los negocios
        </h2>
        <p className="mt-1 mb-5 max-w-3xl text-muted-foreground">
          Patentes comerciales y de microempresa familiar por rubro, según la
          actividad que declara cada una.
        </p>
        <SplitBars
          parts={["Comerciales", "Microempresas familiares"]}
          caption="Patentes comerciales y de microempresa familiar por rubro"
          items={rubros.map((r) => ({
            id: r.id,
            label: r.name,
            values: [r.comercial, r.microempresa],
          }))}
        />
        {licenceSource && <SourceBadge source={licenceSource} className="mt-3" />}
      </section>

      <section id="sectores" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Cuántos hay en cada sector</h2>
        <p className="mt-1 mb-5 max-w-3xl text-muted-foreground">
          {formatNumber(profile.withoutSector)} patentes no tienen sector en el
          registro y quedan fuera de esta tabla.
        </p>
        <div className="overflow-x-auto rounded-lg border bg-card">
          <table className="w-full min-w-[36rem] text-sm">
            <caption className="sr-only">Patentes municipales por sector</caption>
            <thead className="bg-muted text-left">
              <tr>
                <th scope="col" className="px-4 py-2.5 font-semibold">
                  Sector
                </th>
                {[
                  "Comerciales",
                  "Microempresas familiares",
                  "Alcoholes",
                  "Industriales",
                ].map((h) => (
                  <th key={h} scope="col" className="px-4 py-2.5 text-right font-semibold">
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y">
              {sectors.map((s) => (
                <tr key={s.sectorId}>
                  <th scope="row" className="px-4 py-1 text-left font-semibold">
                    <Link
                      href={`${base}/mapa#${s.sectorId}`}
                      className="inline-flex min-h-9 items-center text-brand-teal-ink underline-offset-4 hover:underline"
                    >
                      {s.name}
                    </Link>
                  </th>
                  {[s.comercial, s.microempresa, s.alcoholes, s.industrial].map(
                    (value, i) => (
                      <td key={i} className="px-4 py-1 text-right tabular-nums">
                        {formatNumber(value)}
                      </td>
                    )
                  )}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="metodo" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">De dónde sale</h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 text-sm">
          <li>
            Esta página no es publicidad ni recomienda locales: muestra los que
            aparecen en el geoportal municipal, en orden alfabético.
          </li>
          <li>
            Una patente es el permiso para funcionar. Un mismo negocio puede
            tener más de una, por ejemplo la comercial y la de alcoholes.
          </li>
          <li>
            El rubro sale de la actividad que declara cada patente. Contamos
            cada una una sola vez, en el primer rubro que nombra.
          </li>
          <li>
            Solo pedimos conteos: el registro trae nombres y RUT de los
            dueños, que no descargamos ni publicamos.
          </li>
        </ul>
        <a
          href={`${base}/descargas/comercio.csv`}
          download
          className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-teal-ink underline underline-offset-4"
        >
          <DownloadIcon aria-hidden="true" className="size-4" />
          Descargar los locales (CSV)
        </a>
      </section>
    </div>
  );
}
