import type { Metadata } from "next";
import { getImageProps } from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { DownloadIcon, MapPinnedIcon } from "lucide-react";

import { ComingSoon } from "@/components/layout/coming-soon";
import { SectionHeader } from "@/components/layout/section-header";
import { CommuneMap } from "@/components/map/commune-map";
import type { MapLayer } from "@/components/map/map-layers";
import type { MapPlace, PlacePhoto } from "@/components/map/map-shared";
import { MarketWeek, type MarketCard } from "@/components/places/market-week";
import {
  PlaceDirectory,
  placeCardId,
} from "@/components/places/place-directory";
import { SourceBadge } from "@/components/shared/source-badge";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { routesNear } from "@/lib/buses";
import { shopKinds } from "@/lib/commerce";
import {
  formatMonthYear,
  formatNumber,
  listInSpanish,
  telHref,
} from "@/lib/format";
import { findArea } from "@/lib/maps";
import { nurseryDetails } from "@/lib/nurseries";
import { schoolCost, schoolLevels } from "@/lib/schools";
import { formatMarketSchedule } from "@/lib/weekdays";
import {
  getBipNetwork,
  getBusNetwork,
  getCommerce,
  getCommuneBoundary,
  getCommuneTerritory,
  getDataSource,
  getGreenAreas,
  getKeyPlaces,
  getMapTopics,
  getNurseries,
  getPhotos,
  getPlaces,
  getSchools,
  getSectorHealth,
  getStreetMarkets,
} from "@/lib/repositories";
import { communeMetadata } from "@/lib/seo";
import type { Photo } from "@/types";

/** La foto en el tamaño de la ficha del mapa, que la pide recién al abrirse. */
function placePhoto(photo: Photo): PlacePhoto {
  const { src, srcSet } = getImageProps({
    src: photo.src,
    alt: photo.alt,
    width: 320,
    height: 160,
  }).props;
  const { alt, author, sourceUrl, license, licenseUrl } = photo;
  return { src, srcSet, alt, author, sourceUrl, license, licenseUrl };
}

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/mapa">): Promise<Metadata> {
  const { comuna } = await params;
  const topics = (await getMapTopics(comuna)).map((t) => t.long);
  return communeMetadata(comuna, {
    path: "/mapa",
    title: topics.includes("ferias libres")
      ? "Mapa, ferias libres y lugares"
      : "Mapa y lugares",
    description: (name) =>
      topics.length > 0
        ? `Mapa de ${name}: ${listInSpanish(topics)}, con su fuente y cómo llegar.`
        : `Mapa de ${name} con sus lugares, su fuente y cómo llegar a cada uno.`,
    feature: "realMap",
  });
}

export default async function MapaPage({
  params,
}: PageProps<"/[comuna]/mapa">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();

  if (commune.isDemo) {
    return (
      <ComingSoon
        title="Mapa interactivo comunal"
        description="Reportes geolocalizados, puntos verdes, obras y espacios comunitarios en un mapa territorial."
        fase="Fase 2"
      />
    );
  }

  /* Solo entran al mapa los lugares con coordenadas verificadas. */
  const [
    places,
    boundary,
    territory,
    markets,
    schools,
    keyPlaces,
    nurseries,
    { shops },
    network,
    bipNetwork,
    greenAreas,
    sectorHealth,
    photos,
  ] = await Promise.all([
    getPlaces(commune.id),
    getCommuneBoundary(commune.id),
    getCommuneTerritory(commune.id),
    getStreetMarkets(commune.id),
    getSchools(commune.id),
    getKeyPlaces(commune.id),
    getNurseries(commune.id),
    getCommerce(commune.id),
    getBusNetwork(commune.id),
    getBipNetwork(commune.id),
    getGreenAreas(commune.id),
    getSectorHealth(commune.id),
    getPhotos(commune.id),
  ]);
  const photoOf = new Map(photos.map((p) => [p.placeId, p]));
  const sourceOf = async (record: { sourceId: string } | null | undefined) =>
    record ? ((await getDataSource(commune.id, record.sourceId)) ?? null) : null;
  const marketsSource = await sourceOf(markets[0]);
  const territorySource = await sourceOf(territory);
  /* Los sectores pueden venir de otra institución que las unidades. */
  const sectorsSource = territory?.sectorsSourceId
    ? await sourceOf({ sourceId: territory.sectorsSourceId })
    : territorySource;
  const unitsText =
    "unidades vecinales, el territorio de cada junta de vecinos";
  const credit = (source: typeof territorySource) =>
    source ? ` (${source.institution})` : "";
  const territoryCredit = !territory?.sectors.length
    ? `Las ${unitsText}, son una capa oficial${credit(territorySource)}.`
    : sectorsSource?.institution !== territorySource?.institution
      ? `Los sectores${credit(sectorsSource)} y las ${unitsText}${credit(territorySource)}, son capas oficiales.`
      : `Los sectores y las ${unitsText}, son capas oficiales${credit(territorySource)}.`;
  /* De dónde sale la ubicación de los lugares del directorio. */
  const pointSources = new Set<string>();
  for (const id of new Set(
    places
      .filter((p) => typeof p.lat === "number")
      .map((p) => p.coordsSourceId ?? p.sourceId)
  )) {
    const source = id ? await getDataSource(commune.id, id) : null;
    if (source) pointSources.add(source.institution);
  }
  const areasOf = (point: { lat: number; lng: number }) => ({
    sector: territory ? (findArea(point, territory.sectors)?.name ?? null) : null,
    unit: territory
      ? (findArea(point, territory.neighborhoodUnits)?.name ?? null)
      : null,
  });
  const mapPlaces: MapPlace[] = places
    .filter((p) => typeof p.lat === "number" && typeof p.lng === "number")
    .map((p) => {
      const point = { lat: p.lat as number, lng: p.lng as number };
      const photo = photoOf.get(p.id);
      return {
        id: p.id,
        name: p.name,
        address: p.address,
        category: p.category,
        ...point,
        href: `#${placeCardId(p.id)}`,
        phone: p.phone,
        buses: routesNear(point, network),
        ...(photo && { photo: placePhoto(photo) }),
        ...areasOf(point),
      };
    });
  /* Las ferias van en el mismo mapa: marcador en su tramo y la franja de
     calle que ocupan. */
  const marketPlaces: MapPlace[] = markets.map((m) => {
    const point = { lat: m.label[0], lng: m.label[1] };
    return {
      id: m.id,
      name: `${m.kind === "feria" ? "Feria libre" : "Persa"} ${m.name}`,
      address: m.location,
      category: "feria",
      ...point,
      href: `#${placeCardId(m.id)}`,
      phone: null,
      schedule: formatMarketSchedule(m),
      days: m.days,
      shape: [m.ring],
      buses: routesNear(point, network),
      ...areasOf(point),
    };
  });
  /* La ficha de cada colegio, con sus resultados, vive en su propia página. */
  const schoolPlaces: MapPlace[] = schools.map((s) => ({
    id: s.id,
    name: s.name,
    address: s.address,
    category: "educacion",
    lat: s.lat,
    lng: s.lng,
    href: commune.features.schools
      ? `/${commune.id}/colegios#${s.id}`
      : null,
    details: [schoolLevels(s), schoolCost(s)],
    buses: routesNear(s, network),
    ...areasOf(s),
  }));
  const nurseryPlaces: MapPlace[] = nurseries.map((n) => ({
    id: n.id,
    name: n.name,
    address: n.address,
    category: "jardin",
    lat: n.lat,
    lng: n.lng,
    href: null,
    details: nurseryDetails(n),
    buses: routesNear(n, network),
    ...areasOf(n),
  }));
  const shopPlaces: MapPlace[] = shops.map((s) => ({
    id: s.id,
    name: s.name,
    address: s.address,
    category: "comercio",
    lat: s.lat,
    lng: s.lng,
    href: null,
    phone: s.phone,
    details: [shopKinds[s.kind].one, ...(s.note ? [s.note] : [])],
    buses: routesNear(s, network),
    ...areasOf(s),
  }));
  /* Cientos de puntos que se descargan recién al elegir la capa. */
  const layers: MapLayer[] = [];
  if (network) {
    layers.push({
      category: "paradero",
      count: network.stops.length,
      href: `/${commune.id}/descargas/paraderos.geojson`,
      hash: "paraderos",
    });
  }
  if (bipNetwork) {
    layers.push({
      category: "bip",
      count: bipNetwork.points.length,
      href: `/${commune.id}/descargas/carga-bip.geojson`,
      hash: "carga-bip",
    });
  }
  if (greenAreas.length > 0) {
    layers.push({
      category: "verde",
      count: greenAreas.length,
      href: `/${commune.id}/descargas/areas-verdes.geojson`,
      hash: "areas-verdes",
    });
  }
  /* Qué se muestra de cada grupo y de dónde sale. Lo que anotan voluntarios
     puede estar incompleto, y se dice. */
  const base = `/${commune.id}`;
  const volunteers = (records: { sourceId: string }[]) =>
    records.some((r) => r.sourceId.startsWith("osm-"));
  const groups = (
    await Promise.all([
      {
        count: schools.length,
        text: `${schools.length} colegios en funcionamiento, con sus niveles y su mensualidad.`,
        records: schools.slice(0, 1),
        link: commune.features.schools
          ? { href: `${base}/colegios`, label: "Ver sus cupos y resultados" }
          : null,
      },
      {
        count: nurseries.length,
        text: `${nurseries.length} jardines infantiles y salas cuna de la red pública, con sus niveles.`,
        records: nurseries.slice(0, 1),
        link: null,
      },
      {
        count: shops.length,
        text: volunteers(shops)
          ? `${shops.length} supermercados, farmacias, bancos, bencineras y otros servicios. Los de OpenStreetMap los anotan voluntarios: puede faltar un local o haber uno que ya cerró.`
          : `${shops.length} supermercados, farmacias, bancos, bencineras y otros servicios del registro municipal.`,
        records: shops,
        link: commune.features.commerce
          ? { href: `${base}/comercio`, label: "Ver el comercio de la comuna" }
          : null,
      },
      {
        count: network?.stops.length ?? 0,
        text: `${network?.stops.length} paraderos, con las micros que paran en cada uno y su destino.`,
        records: network ? [network] : [],
        link: null,
      },
      {
        count: bipNetwork?.points.length ?? 0,
        text: `${bipNetwork?.points.length} lugares para cargar la tarjeta bip!: negocios de barrio, supermercados y estaciones de Metro.`,
        records: bipNetwork ? [bipNetwork] : [],
        link: null,
      },
      {
        count: greenAreas.length,
        text: volunteers(greenAreas)
          ? `${formatNumber(greenAreas.length)} plazas y parques con nombre, con su superficie. Los dibujan voluntarios de OpenStreetMap: no es un catastro municipal y puede faltar alguno.`
          : `${formatNumber(greenAreas.length)} plazas, parques y otras áreas verdes, con su superficie.`,
        records: greenAreas.slice(0, 1),
        link: null,
      },
    ].map(async (group) => {
      const ids = [...new Set(group.records.map((r) => r.sourceId))];
      const sources = await Promise.all(
        ids.map((sourceId) => sourceOf({ sourceId }))
      );
      return { ...group, sources: sources.filter((s) => s !== null) };
    }))
  ).filter((group) => group.count > 0);
  const downloads = [
    { file: "lugares.csv", label: "Lugares (CSV)", on: true },
    { file: "lugares.geojson", label: "Lugares (GeoJSON)", on: true },
    { file: "colegios.csv", label: "Colegios (CSV)", on: schools.length > 0 },
    { file: "jardines.csv", label: "Jardines (CSV)", on: nurseries.length > 0 },
    {
      file: "comercio.csv",
      label: "Comercio (CSV)",
      on: commune.features.commerce && shops.length > 0,
    },
    { file: "paraderos.csv", label: "Paraderos (CSV)", on: network !== null },
    { file: "paraderos.geojson", label: "Paraderos (GeoJSON)", on: network !== null },
    { file: "carga-bip.csv", label: "Carga bip! (CSV)", on: bipNetwork !== null },
    { file: "carga-bip.geojson", label: "Carga bip! (GeoJSON)", on: bipNetwork !== null },
    { file: "areas-verdes.csv", label: "Áreas verdes (CSV)", on: greenAreas.length > 0 },
    {
      file: "areas-verdes.geojson",
      label: "Áreas verdes (GeoJSON)",
      on: greenAreas.length > 0,
    },
    {
      file: "telefonos.csv",
      label: "Teléfonos útiles (CSV)",
      on: commune.features.phones,
    },
  ].filter((d) => d.on);
  /* Sin la franja ni la fuente: la tarjeta no las necesita en el cliente. */
  const marketCards: MarketCard[] = markets.map((m) => ({
    id: m.id,
    name: m.name,
    kind: m.kind,
    days: m.days,
    holidays: m.holidays,
    startTime: m.startTime,
    endTime: m.endTime,
    stalls: m.stalls,
    location: m.location,
    note: m.note,
    label: m.label,
    sector: areasOf({ lat: m.label[0], lng: m.label[1] }).sector,
    cardId: placeCardId(m.id),
  }));

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/mapa" />
      <SectionHeader
        level="h1"
        icon="mapa"
        eyebrow="Territorio"
        title={`Mapa y lugares de ${commune.name}`}
        description="Busca un lugar, tócalo y mira cómo llegar. En plano o en 3D."
      />

      {mapPlaces.length > 0 ? (
        <>
          <CommuneMap
            places={[
              ...mapPlaces,
              ...marketPlaces,
              ...schoolPlaces,
              ...nurseryPlaces,
              ...shopPlaces,
            ]}
            layers={layers}
            keyPlaces={keyPlaces}
            center={commune.center}
            zoom={commune.zoom}
            boundary={boundary?.coordinates ?? null}
            territory={territory}
          />
          {groups.length > 0 && (
            <section aria-labelledby="fuentes-mapa" className="mt-6">
              <h2 id="fuentes-mapa" className="text-base font-bold">
                De dónde sale cada grupo de lugares
              </h2>
              <ul className="mt-2 grid gap-x-10 md:grid-cols-2">
                {groups.map(({ text, link, sources }) => (
                  <li key={text} className="border-t py-3">
                    <p className="text-sm">
                      {text}
                      {link && (
                        <>
                          {" "}
                          <Link
                            href={link.href}
                            className="font-semibold text-brand-teal-ink underline underline-offset-4"
                          >
                            {link.label}
                          </Link>
                        </>
                      )}
                    </p>
                    {sources.map((source) => (
                      <SourceBadge
                        key={source.id}
                        source={source}
                        className="mt-1"
                      />
                    ))}
                  </li>
                ))}
              </ul>
            </section>
          )}
          <section
            aria-labelledby="guardar"
            className="mt-6 rounded-xl border bg-card px-5 py-4"
          >
            <h2 id="guardar" className="flex items-center gap-2 text-base font-bold">
              <DownloadIcon aria-hidden="true" className="size-4 text-brand-teal-ink" />
              Guarda los lugares para usarlos sin internet
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Nombre, dirección, coordenadas, sector y fuente de cada lugar.
              Las planillas (CSV) se abren en Excel o Google Sheets; los mapas
              (GeoJSON), en una app de mapas.
            </p>
            <ul className="mt-3 flex flex-wrap gap-x-5 gap-y-1 text-sm font-semibold">
              {downloads.map(({ file, label }) => (
                <li key={file}>
                  <a
                    href={`${base}/descargas/${file}`}
                    download
                    className="inline-flex min-h-9 items-center text-brand-teal-ink underline underline-offset-4"
                  >
                    {label}
                  </a>
                </li>
              ))}
            </ul>
          </section>

          {sectorHealth.length > 0 && (
            <section aria-labelledby="cesfam" className="mt-14">
              <h2
                id="cesfam"
                className="scroll-mt-24 text-2xl font-bold md:text-3xl"
              >
                ¿Qué CESFAM te corresponde?
              </h2>
              <p className="mt-2 mb-5 max-w-2xl text-muted-foreground">
                {commune.name} se divide en {sectorHealth.length} sectores y
                cada uno tiene su centro de salud familiar. Si no sabes cuál es
                el tuyo, toca «Cerca de mí» en el mapa.
              </p>
              <ul className="grid gap-x-10 md:grid-cols-2">
                {sectorHealth.map(({ sector, place }) => (
                  <li key={sector.id} className="flex gap-4 border-t py-3">
                    <a
                      href={`#${sector.id}`}
                      className="inline-flex min-h-11 w-20 shrink-0 items-center font-display text-lg font-bold text-brand-teal-ink underline underline-offset-4"
                    >
                      {sector.shortName ?? sector.name}
                      <span className="sr-only">: ver en el mapa</span>
                    </a>
                    <div className="min-w-0">
                      <a
                        href={`#${placeCardId(place.id)}`}
                        className="inline-flex min-h-6 items-center font-semibold text-primary underline-offset-4 hover:underline"
                      >
                        {place.name}
                      </a>
                      <p className="text-sm text-muted-foreground">
                        {place.address}
                        {place.phone && (
                          <>
                            {" · "}
                            <a
                              href={telHref(place.phone)}
                              className="font-semibold text-brand-teal-ink"
                            >
                              {place.phone}
                            </a>
                          </>
                        )}
                      </p>
                    </div>
                  </li>
                ))}
              </ul>
              {sectorsSource && (
                <SourceBadge source={sectorsSource} className="mt-3" />
              )}
            </section>
          )}

          {marketCards.length > 0 && (
            <section aria-labelledby="ferias" className="mt-14">
              <h2
                id="ferias"
                className="scroll-mt-24 text-2xl font-bold md:text-3xl"
              >
                Ferias libres y persas
              </h2>
              <p className="mt-2 mb-5 max-w-2xl text-muted-foreground">
                Qué feria hay cada día, dónde se instala y su horario. Son los
                datos del registro municipal
                {marketsSource?.publishedAt &&
                  `, actualizado en ${formatMonthYear(marketsSource.publishedAt)}`}
                : pueden cambiar en festivos o por decisión municipal.
              </p>
              <MarketWeek markets={marketCards} />
              {marketsSource && (
                <SourceBadge source={marketsSource} className="mt-5" />
              )}
            </section>
          )}

          {commune.features.directory && (
            <section aria-labelledby="fichas" className="mt-14">
              <h2
                id="fichas"
                className="mb-6 scroll-mt-24 text-2xl font-bold md:text-3xl"
              >
                Ficha de cada lugar
              </h2>
              <PlaceDirectory commune={commune} withMap headingLevel="h3" />
            </section>
          )}

          <p className="mt-10 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
            Mapa base: © colaboradores de OpenStreetMap; la vista 3D usa los
            mismos datos, servidos por OpenFreeMap.
            {pointSources.size > 0 &&
              ` La ubicación de los lugares viene de ${listInSpanish([...pointSources])}; cuando no es la misma fuente de la ficha, ahí se indica.`}
            {network &&
              " «Micros a menos de 300 m» se mide en línea recta desde cada lugar."}
            {territory && ` ${territoryCredit}`}{" "}
            En una emergencia llama al 131 (ambulancia), 132 (bomberos) o 133
            (Carabineros).
          </p>
        </>
      ) : (
        <Card className="border-brand-sky/40 bg-brand-sky/5 py-6">
          <CardContent className="flex items-start gap-4 px-6">
            <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-sky/20 text-brand-navy">
              <MapPinnedIcon className="size-6" />
            </span>
            <div>
              <Badge variant="secondary" className="mb-2">
                En preparación
              </Badge>
              <p className="text-sm text-muted-foreground">
                El mapa está construido y listo, pero todavía no publicamos
                marcadores: solo ubicamos lugares con coordenadas tomadas de
                una fuente geográfica oficial —el geoportal comunal— y esa
                carga aún no está incorporada.
              </p>
              <p className="mt-3 text-sm text-muted-foreground">
                Preferimos un mapa vacío antes que un mapa con ubicaciones
                aproximadas: un pin en la cuadra equivocada hace perder un
                viaje.
              </p>
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
