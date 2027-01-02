import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowRightIcon,
  ArrowUpRightIcon,
  DownloadIcon,
  StoreIcon,
} from "lucide-react";

import { SplitBars } from "@/components/data/split-bars";
import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { PageIndex } from "@/components/layout/page-index";
import { SectionHeader } from "@/components/layout/section-header";
import { SourceBadge } from "@/components/shared/source-badge";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { shopKinds } from "@/lib/commerce";
import { formatNumber, listInSpanish } from "@/lib/format";
import { findArea } from "@/lib/maps";
import {
  getBipNetwork,
  getCommerce,
  getCommerceLinks,
  getCommuneTerritory,
  getDataSource,
  getStreetMarkets,
} from "@/lib/repositories";
import { communeMetadata } from "@/lib/seo";
import { cn } from "@/lib/utils";
import type { CommerceProfile, DataSource, Shop, ShopKind } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/comercio">): Promise<Metadata> {
  const { comuna } = await params;
  const { profile } = await getCommerce(comuna);
  return communeMetadata(comuna, {
    path: "/comercio",
    title: "Supermercados, farmacias y comercio",
    description: (name) =>
      `Supermercados, farmacias, bancos y bencineras de ${name} con su dirección, ${
        profile
          ? "y a qué se dedican sus negocios según las patentes."
          : "las farmacias de turno y dónde cargar la tarjeta bip!"
      }`,
    feature: "commerce",
  });
}

interface ShopGroup {
  kind: ShopKind;
  shops: Shop[];
  /** Locales de una misma cadena juntos, en orden alfabético. */
  chains: [string, Shop[]][];
}

function groupShops(shops: Shop[]): ShopGroup[] {
  return (Object.keys(shopKinds) as ShopKind[])
    .map((kind) => {
      const own = shops.filter((s) => s.kind === kind);
      return {
        kind,
        shops: own,
        chains: [...Map.groupBy(own, (s) => s.name)],
      };
    })
    .filter((g) => g.shops.length > 0);
}

export default async function ComercioPage({
  params,
}: PageProps<"/[comuna]/comercio">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  const [{ shops, profile }, territory, markets, bipNetwork, links] =
    await Promise.all([
      getCommerce(commune.id),
      getCommuneTerritory(commune.id),
      getStreetMarkets(commune.id),
      getBipNetwork(commune.id),
      getCommerceLinks(),
    ]);
  if (!commune.features.commerce || shops.length === 0) {
    return <FeatureUnavailable commune={commune} title="Comercio" />;
  }

  const base = `/${commune.id}`;
  const shopSources = (
    await Promise.all(
      [...new Set(shops.map((s) => s.sourceId))].map((id) =>
        getDataSource(commune.id, id)
      )
    )
  ).filter((source) => source !== null);
  /* Lo que anotan voluntarios puede estar incompleto, y se dice. */
  const volunteers = shops.some((s) => s.sourceId.startsWith("osm-"));
  const groups = groupShops(shops);
  const fairs = markets.filter((m) => m.kind === "feria").length;
  const sectorName = (shop: Shop) =>
    territory ? findArea(shop, territory.sectors)?.name : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/comercio" />
      <SectionHeader
        level="h1"
        icon="comercio"
        eyebrow="Economía local"
        title={`El comercio de ${commune.name}`}
        description={
          profile
            ? "Dónde comprar, sacar plata o cargar bencina, y a qué se dedican los negocios de la comuna."
            : "Dónde comprar, sacar plata, conseguir un remedio o cargar bencina, con la fuente de cada lista."
        }
      />
      <PageIndex
        items={[
          { href: "#principales", label: "Los principales" },
          ...(profile
            ? [
                { href: "#rubros", label: "A qué se dedican" },
                { href: "#sectores", label: "Por sector" },
              ]
            : []),
          { href: "#metodo", label: "De dónde sale" },
        ]}
      />

      {profile ? (
        <LicencePlate profile={profile} />
      ) : (
        <ShopPlate groups={groups} total={shops.length} />
      )}

      <section id="principales" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Los principales</h2>
        <p className="mt-1 mb-5 max-w-3xl text-muted-foreground">
          {volunteers
            ? `Los ${shops.length} locales que aparecen en registros oficiales y en OpenStreetMap, un mapa que hacen voluntarios: puede faltar uno o haber alguno que ya cerró.`
            : `Los ${shops.length} locales del registro municipal de servicios.`}{" "}
          Toca uno para verlo en el mapa, con las micros que pasan cerca.
        </p>
        <div className="gap-4 md:columns-2 lg:columns-3">
          {groups.map((group) => (
            <section
              key={group.kind}
              id={`tipo-${group.kind}`}
              aria-label={shopKinds[group.kind].many}
              className={cn(
                "mb-4 scroll-mt-24 overflow-hidden rounded-lg border bg-card",
                /* Un grupo muy largo sí puede seguir en la otra columna. */
                group.chains.length <= 16 && "break-inside-avoid"
              )}
            >
              <h3 className="border-b bg-muted px-4 py-2.5 text-base font-bold">
                {shopKinds[group.kind].many} ({group.shops.length})
              </h3>
              <ul className="divide-y">
                {group.chains.map(([name, locals]) => (
                  <li key={name} className="break-inside-avoid">
                    {locals.length === 1 ? (
                      <ShopLink base={base} shop={locals[0]} sector={sectorName(locals[0])} />
                    ) : (
                      <div className="px-4 pt-2.5 pb-1">
                        <p className="font-semibold text-primary">
                          {name}{" "}
                          <span className="text-sm font-normal text-muted-foreground">
                            ({locals.length})
                          </span>
                        </p>
                        <ul>
                          {locals.map((shop) => (
                            <li key={shop.id}>
                              <Link
                                href={`${base}/mapa#${shop.id}`}
                                className="flex min-h-10 items-center py-1 text-sm text-brand-teal-ink underline decoration-brand-teal-ink/30 underline-offset-4 hover:decoration-current"
                              >
                                <span>
                                  <span className="sr-only">{name}, </span>
                                  {shopPlace(shop, sectorName(shop))}
                                </span>
                              </Link>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </li>
                ))}
              </ul>
            </section>
          ))}
        </div>
        <div className="mt-2 space-y-1">
          {shopSources.map((source) => (
            <SourceBadge key={source.id} source={source} />
          ))}
        </div>
        <ul className="mt-6 grid gap-4 md:grid-cols-2">
          {fairs > 0 && commune.features.realMap && (
            <LinkCard
              href={`${base}/mapa#ferias`}
              title={`También hay ${fairs} ferias libres`}
              text="Qué feria se instala cada día, en qué calles y a qué hora."
            />
          )}
          {bipNetwork && commune.features.realMap && (
            <LinkCard
              href={`${base}/mapa#carga-bip`}
              title={`${bipNetwork.points.length} lugares para cargar la bip!`}
              text="Negocios de barrio, supermercados y estaciones, en el mapa."
            />
          )}
          <LinkCard
            href={links.pharmacies.url}
            title="Qué farmacia está de turno"
            text={`Cambia todos los días. Lo publica el ${links.pharmacies.institution}.`}
            external
          />
          <LinkCard
            href={links.fuel.url}
            title="Dónde está más barata la bencina"
            text={`El precio de hoy en cada bencinera, según la ${links.fuel.institution}.`}
            external
          />
        </ul>
      </section>

      {profile && (
        <LicenceSections
          base={base}
          profile={profile}
          sectorNames={
            new Map(territory?.sectors.map((t) => [t.id, t.name] as const))
          }
          source={await getDataSource(commune.id, profile.sourceId)}
        />
      )}

      <section id="metodo" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">De dónde sale</h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 text-sm">
          <li>
            Esta página no es publicidad ni recomienda locales: muestra los que
            aparecen en{" "}
            {profile
              ? "el geoportal municipal"
              : listInSpanish(shopSources.map((source) => source.pageName))}
            , en orden alfabético.
          </li>
          {profile ? (
            <>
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
            </>
          ) : (
            <>
              <li>
                Las bencineras y las plantas de revisión técnica salen de
                registros oficiales. Para farmacias, bancos y correos no hay una
                lista oficial que se pueda consultar por comuna.
              </li>
              <li>
                De OpenStreetMap dejamos fuera lo que nadie ha revisado ahí
                desde antes de 2022. Cuando no trae la dirección, mostramos la
                calle más cercana a su punto.
              </li>
              <li>
                ¿Falta un local o hay uno que ya cerró?{" "}
                <Link
                  href="/nosotros"
                  className="font-semibold text-brand-teal-ink underline underline-offset-4"
                >
                  Escríbenos
                </Link>{" "}
                y lo corregimos.
              </li>
            </>
          )}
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

/** «Avenida Concha y Toro N° 865 · Sector Centro». */
function shopPlace(shop: Shop, sector: string | null | undefined): string {
  return [shop.address, sector && `Sector ${sector}`, shop.note]
    .filter(Boolean)
    .join(" · ");
}

function ShopLink({
  base,
  shop,
  sector,
}: {
  base: string;
  shop: Shop;
  sector: string | null | undefined;
}) {
  return (
    <Link
      href={`${base}/mapa#${shop.id}`}
      className="group block min-h-14 px-4 py-2.5 transition-colors hover:bg-accent"
    >
      <span className="block font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
        {shop.name}
      </span>
      <span className="block text-sm text-muted-foreground">
        {[shop.address, sector && `Sector ${sector}`].filter(Boolean).join(" · ")}
      </span>
      {shop.note && (
        <span className="mt-0.5 block text-xs text-muted-foreground">
          {shop.note}
        </span>
      )}
    </Link>
  );
}

function LinkCard({
  href,
  title,
  text,
  external = false,
}: {
  href: string;
  title: string;
  text: string;
  external?: boolean;
}) {
  const Icon = external ? ArrowUpRightIcon : ArrowRightIcon;
  return (
    <li>
      <Link
        href={href}
        {...(external && { target: "_blank", rel: "noopener noreferrer" })}
        className="flex h-full items-center justify-between gap-4 rounded-lg border bg-card px-5 py-4 transition-colors hover:bg-accent"
      >
        <span>
          <span className="block font-display text-lg font-bold text-primary">
            {title}
          </span>
          <span className="block text-sm text-muted-foreground">{text}</span>
        </span>
        <Icon
          aria-hidden="true"
          className="size-5 shrink-0 text-muted-foreground"
        />
        {external && <span className="sr-only">(se abre en otra página)</span>}
      </Link>
    </li>
  );
}

/** Cuántos locales hay de cada tipo, con el paso a su lista. */
function ShopPlate({ groups, total }: { groups: ShopGroup[]; total: number }) {
  return (
    <section
      aria-labelledby="lectura"
      className="grid gap-x-12 gap-y-6 rounded-lg bg-brand-navy p-6 text-brand-ivory sm:p-8 lg:grid-cols-[minmax(0,22rem)_minmax(0,1fr)] lg:items-center"
    >
      <div>
        <h2
          id="lectura"
          className="font-display text-3xl leading-tight font-extrabold text-white sm:text-4xl"
        >
          {total} locales para lo de todos los días
        </h2>
        <p className="mt-3">
          Cada uno con su dirección y las micros que pasan cerca. Toca un grupo
          para ir a su lista.
        </p>
      </div>
      <ul className="grid gap-x-8 sm:grid-cols-2">
        {groups.map(({ kind, shops }) => (
          <li key={kind}>
            <a
              href={`#tipo-${kind}`}
              className="group flex min-h-14 items-center gap-4 border-t border-white/25 py-2"
            >
              <span className="w-12 shrink-0 text-right font-display text-3xl font-extrabold text-brand-amber tabular-nums">
                {shops.length}
              </span>
              <span className="font-semibold text-white underline decoration-white/40 underline-offset-4 group-hover:decoration-white">
                {shops.length === 1 ? shopKinds[kind].one : shopKinds[kind].many}
              </span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Lo que más se ve en las patentes municipales: cuántas son de almacenes. */
function LicencePlate({ profile }: { profile: CommerceProfile }) {
  const { licences, rubros } = profile;
  /* Los rubros reúnen las patentes comerciales y las de microempresa. */
  const businesses = licences.comercial + licences.microempresa;
  const all = businesses + licences.alcoholes + licences.industrial;
  const top = rubros[0];
  const topTotal = top.comercial + top.microempresa;
  const inTen = Math.round((topTotal / businesses) * 10);
  return (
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
  );
}

/** Patentes por rubro y por sector. */
function LicenceSections({
  base,
  profile,
  sectorNames,
  source: licenceSource,
}: {
  base: string;
  profile: CommerceProfile;
  sectorNames: Map<string, string>;
  source: DataSource | null;
}) {
  const { rubros } = profile;
  const sectors = profile.sectors
    .map((s) => ({
      ...s,
      name: sectorNames.get(s.sectorId) ?? s.sectorId,
      businesses: s.comercial + s.microempresa,
    }))
    .sort((a, b) => b.businesses - a.businesses);
  return (
    <>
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
    </>
  );
}
