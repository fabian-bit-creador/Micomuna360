import { ArrowRightIcon, ArrowUpRightIcon, PhoneIcon } from "lucide-react";

import Image from "next/image";
import Link from "next/link";

import { EventCard } from "@/components/events/event-card";
import { CommuneOutline } from "@/components/home/commune-outline";
import {
  TodayMarkets,
  type TodayMarket,
} from "@/components/home/today-markets";
import { BrandIntro } from "@/components/layout/brand-intro";
import { SectionHeader } from "@/components/layout/section-header";
import { SearchBox } from "@/components/search/search-box";
import { PhotoFigure } from "@/components/shared/photo-figure";
import {
  SectionIcon,
  type SectionIconName,
} from "@/components/shared/section-icon";
import type { CommuneConfig } from "@/config/communes";
import { siteConfig } from "@/config/site";
import { collectsLess } from "@/lib/balance";
import {
  formatDate,
  formatNumber,
  listInSpanish,
  sentence,
  telHref,
} from "@/lib/format";
import { findArea } from "@/lib/maps";
import { communeOutline } from "@/lib/outline";
import {
  getBusNetwork,
  getCitizenServices,
  getCommerce,
  getCommuneBalance,
  getCommuneBoundary,
  getCommuneTerritory,
  getContextIndicators,
  getEnrollment,
  getHistory,
  getLastReviewed,
  getMapTopics,
  getNurseries,
  getOfficialSites,
  getPhoneCategories,
  getPlaces,
  getSectionPhoto,
  getSportsPrograms,
  getSectorHealth,
  getStreetMarkets,
  getUpcomingEvents,
  getUsefulPhones,
} from "@/lib/repositories";
import { buildSearchIndex, searchSuggestions } from "@/lib/search";
import { getSourceFreshness } from "@/lib/sources";
import { cn } from "@/lib/utils";
import type { CitizenService, PhoneCategory } from "@/types";

/* Cómo se nombra cada grupo de teléfonos en su casilla. */
const phoneTopics: Record<PhoneCategory, string> = {
  emergencia: "emergencias",
  municipal: "oficinas municipales",
  salud: "CESFAM",
  apoyo: "líneas de apoyo",
};

/*
 * Lo publicado se arma desde las feature flags de la comuna: cuando un módulo
 * se enciende aparece aquí solo, sin que haya que acordarse de esta lista. Las
 * bajadas que enumeran contenido salen de lo que la comuna tiene cargado.
 */
async function availableFor(commune: CommuneConfig) {
  const { features } = commune;
  const [mapTopics, phones, balance, services, commerce] = await Promise.all([
    getMapTopics(commune.id),
    getPhoneCategories(commune.id),
    getCommuneBalance(commune.id),
    getCitizenServices(commune.id),
    getCommerce(commune.id),
  ]);
  const has = (category: CitizenService["category"]) =>
    services.some((s) => s.category === category);
  const serviceTopics = [
    has("pagos") && "pagos",
    services.some((s) => /licencia/i.test(s.title)) ? "licencias" : "trámites",
    has("social") && "apoyos sociales",
  ].filter((t) => typeof t === "string");
  return [
    {
      title: "Servicios y trámites",
      art: "servicios" as SectionIconName,
      description: `${sentence(serviceTopics.join(", "))} y más, cada uno con su sitio oficial.`,
      href: "/servicios",
      enabled: features.services,
    },
    {
      title: "¿A qué puedo postular?",
      art: "beneficios" as SectionIconName,
      description:
        "Marca tu situación y te mostramos qué beneficios revisar. Sin RUT ni clave.",
      href: "/beneficios",
      enabled: features.benefits,
    },
    {
      title: "Deporte en tu barrio",
      art: "deportes" as SectionIconName,
      description:
        "Escuelas y talleres deportivos: qué días, a qué hora y dónde, con cómo inscribirse.",
      href: "/deportes",
      enabled: features.sports,
    },
    {
      title: "Teléfonos útiles",
      art: "telefonos" as SectionIconName,
      description: `${sentence(listInSpanish(phones.map((c) => phoneTopics[c])))}, para llamar con un toque.`,
      href: "/telefonos",
      enabled: features.phones,
    },
    {
      title: "Agenda comunal",
      art: "agenda" as SectionIconName,
      description:
        "Teatro, deporte y actividades para la familia, con fecha, lugar y cómo entrar.",
      href: "/actividades",
      enabled: features.events,
    },
    {
      title: "Transparencia municipal",
      art: "transparencia" as SectionIconName,
      description:
        "En qué se gasta la plata de la comuna y qué puedes pedirle al municipio.",
      href: "/transparencia",
      enabled: features.transparency,
    },
    {
      title: "Colegios de la comuna",
      art: "colegios" as SectionIconName,
      description:
        "Cupos, resultados, especialidades y cómo los evalúa la Agencia de Calidad. Compara dos, lado a lado.",
      href: "/colegios",
      enabled: features.schools,
    },
    {
      title: "Balance de la comuna",
      art: "balance" as SectionIconName,
      description: `Cómo está la plata del municipio, qué riesgos hay y ${
        balance && !collectsLess(balance)
          ? "cuánto se recauda por habitante"
          : "por qué se recauda poco por habitante"
      }.`,
      href: "/balance",
      enabled: features.balance,
    },
    {
      title: "Comercio de la comuna",
      art: "comercio" as SectionIconName,
      description: `Supermercados, farmacias, bancos y bencineras${
        commerce.profile
          ? ", y a qué se dedican los negocios de barrio"
          : ", con su dirección y cómo llegar"
      }.`,
      href: "/comercio",
      enabled: features.commerce,
    },
    {
      title: "Historia, calle por calle",
      art: "historia" as SectionIconName,
      description:
        "Cómo creció la comuna, qué cuentan los nombres de sus calles y cómo se llamaba antes la tuya.",
      href: "/historia",
      enabled: features.history,
    },
    {
      title: `${commune.name} en cifras`,
      art: "datos" as SectionIconName,
      description:
        "Salud, educación y finanzas municipales, comparadas con la historia de la comuna y con la región.",
      href: "/datos",
      enabled: features.dataPage,
    },
    {
      title: "Directorio territorial",
      art: "directorio" as SectionIconName,
      description:
        "Municipio, centros de salud, recintos deportivos y emergencias, con dirección verificada y cómo llegar.",
      href: "/directorio",
      /* Con mapa real, el directorio vive en la página del mapa. */
      enabled: features.directory && !features.realMap,
    },
    {
      title: "Mapa y lugares",
      art: "mapa" as SectionIconName,
      description: `${sentence(listInSpanish(mapTopics.map((t) => t.short)))} sobre el mapa, con cómo llegar a cada lugar.`,
      href: "/mapa",
      enabled: features.realMap,
    },
  ].filter((item) => item.enabled);
}

/* Cuántas cifras caben al lado de la foto. */
const MAX_FACTS = 6;

/** Los números que van en la portada; el resto, en «Teléfonos útiles». */
const MAX_EMERGENCIES = 5;

interface Fact {
  value: string;
  label: string;
  detail?: string;
  href: string;
}

/**
 * La comuna en cifras de inventario: cuánta gente vive, cómo se divide y
 * qué hay publicado en el sitio. Cada cifra sale de los mismos datos con
 * fuente que muestra su sección, y lleva a ella. Son cantidades, no notas.
 */
async function communeFacts(commune: CommuneConfig): Promise<Fact[]> {
  const base = `/${commune.id}`;
  const { features } = commune;
  const [
    indicators,
    enrollment,
    territory,
    places,
    markets,
    sports,
    network,
    nurseries,
  ] = await Promise.all([
    features.dataPage ? getContextIndicators(commune.id) : [],
    features.dataPage ? getEnrollment(commune.id) : [],
    features.realMap ? getCommuneTerritory(commune.id) : null,
    features.realMap ? getPlaces(commune.id) : [],
    features.realMap ? getStreetMarkets(commune.id) : [],
    features.sports ? getSportsPrograms(commune.id) : [],
    features.realMap ? getBusNetwork(commune.id) : null,
    features.realMap ? getNurseries(commune.id) : [],
  ]);
  const facts: Fact[] = [];

  /* La proyección y el Censo no coinciden: se dicen las dos. */
  const lastPoint = (id: string) =>
    indicators
      .find((i) => i.id === id)
      ?.series.findLast((p) => p.value !== null);
  const projection = lastPoint("comuna-poblacion");
  const census = lastPoint("comuna-censo");
  if (projection?.value) {
    facts.push({
      value: formatNumber(projection.value),
      label: "habitantes",
      detail: `Proyección del INE para ${projection.year}${
        census?.value
          ? `; el Censo ${census.year} contó ${formatNumber(census.value)}`
          : ""
      }`,
      href: `${base}/datos`,
    });
  }
  const units = territory?.neighborhoodUnits.length ?? 0;
  if (territory?.sectors.length) {
    facts.push({
      value: String(territory.sectors.length),
      label: "sectores",
      detail: territory.sectors.every((s) => s.healthPlaceId)
        ? "cada uno con su CESFAM"
        : units
          ? `y ${units} unidades vecinales`
          : undefined,
      href: `${base}/mapa`,
    });
  } else if (units) {
    facts.push({
      value: String(units),
      label: "unidades vecinales",
      detail: "el territorio de cada junta de vecinos",
      href: `${base}/mapa`,
    });
  }
  /* La farmacia municipal va en «Salud», pero no es un centro de atención. */
  const health = places.filter(
    (p) =>
      p.category === "salud" &&
      typeof p.lat === "number" &&
      !p.name.startsWith("Farmacia")
  ).length;
  if (health) {
    facts.push({
      value: String(health),
      label: "centros de salud",
      detail: "en el mapa, con dirección y teléfono",
      href: `${base}/mapa#fichas-salud`,
    });
  }
  if (markets.length) {
    const persas = markets.filter((m) => m.kind === "persa").length;
    const ferias = markets.length - persas;
    facts.push({
      value: String(ferias),
      label: "ferias libres",
      detail: persas
        ? `y ${persas} ${persas === 1 ? "persa" : "persas"}, por día de la semana`
        : "por día de la semana",
      href: `${base}/mapa#ferias`,
    });
  }
  if (sports.length) {
    facts.push({
      value: String(sports.length),
      label: "horarios de deporte",
      detail: "de escuelas municipales y talleres de barrio",
      href: `${base}/deportes`,
    });
  }
  const school = enrollment.at(-1);
  if (school) {
    const students = Object.values(school.commune).reduce(
      (sum, n) => sum + (n ?? 0),
      0
    );
    facts.push({
      value: formatNumber(students),
      label: "estudiantes",
      detail: `en ${school.schools} colegios (matrícula ${school.year})`,
      href: features.schools ? `${base}/colegios` : `${base}/datos`,
    });
  }
  /* Las comunas sin ferias ni deporte publicados completan la lista con
     otros lugares de su mapa. */
  if (network && facts.length < MAX_FACTS) {
    facts.push({
      value: formatNumber(network.stops.length),
      label: "paraderos",
      detail: "con las micros que paran en cada uno",
      href: `${base}/mapa#paraderos`,
    });
  }
  if (nurseries.length && facts.length < MAX_FACTS) {
    facts.push({
      value: String(nurseries.length),
      label: "jardines infantiles",
      detail: "y salas cuna de la red pública",
      href: `${base}/mapa#jardines`,
    });
  }
  return facts;
}

/** Portada de una comuna con datos reales: solo información verificada, con fuentes. */
export async function PilotoHome({ commune }: { commune: CommuneConfig }) {
  const { features } = commune;
  const base = `/${commune.id}`;
  const searchEntries = buildSearchIndex(commune);
  const [
    officialSites,
    homePhoto,
    nextEvents,
    emergencies,
    boundary,
    territory,
    markets,
    facts,
    streets,
    lastReviewed,
    sectorHealth,
  ] = await Promise.all([
    getOfficialSites(commune.id),
    getSectionPhoto(commune.id, "home"),
    features.events ? getUpcomingEvents(commune.id, 2) : [],
    features.phones ? getUsefulPhones(commune.id, "emergencia") : [],
    features.realMap ? getCommuneBoundary(commune.id) : null,
    features.realMap ? getCommuneTerritory(commune.id) : null,
    features.realMap ? getStreetMarkets(commune.id) : [],
    communeFacts(commune),
    features.history ? getHistory(commune.id) : null,
    getLastReviewed(commune.id, commune.updatedAt),
    features.realMap ? getSectorHealth(commune.id) : [],
  ]);
  const sections = await availableFor(commune);
  const outline = boundary
    ? communeOutline(boundary, territory, {
        healthOf: new Map(
          sectorHealth.map(({ sector, place }) => [sector.id, place.name])
        ),
      })
    : null;
  const todayMarkets: TodayMarket[] = markets.map((m) => ({
    id: m.id,
    name: m.name,
    kind: m.kind,
    days: m.days,
    startTime: m.startTime,
    endTime: m.endTime,
    sector: territory
      ? (findArea({ lat: m.label[0], lng: m.label[1] }, territory.sectors)
          ?.name ?? null)
      : null,
  }));
  const hasToday = todayMarkets.length > 0 || nextEvents.length > 0;

  return (
    <>
      {/* Placa de la comuna: su nombre, el buscador y su contorno oficial */}
      <section className="bg-brand-navy text-brand-ivory">
        <div className="mx-auto grid max-w-6xl grid-cols-1 items-center gap-x-14 gap-y-10 px-4 pt-9 pb-10 md:pt-14 md:pb-14 lg:grid-cols-[minmax(0,1fr)_minmax(0,21rem)]">
          <div className="min-w-0">
            <div className="flex items-center gap-3">
              <BrandIntro className="size-14 md:size-16" sizes="64px" />
              <p className="text-sm leading-snug font-semibold text-brand-ivory/80">
                <span className="block font-display text-lg font-extrabold text-white">
                  MiComuna<span className="text-brand-amber">360</span>
                </span>
                {commune.region}
              </p>
            </div>
            <h1 className="mt-4 text-[clamp(3rem,13vw,6.5rem)] leading-[0.92] font-extrabold tracking-[-0.02em] text-white [font-stretch:76%]">
              {commune.name}
            </h1>
            <span
              aria-hidden="true"
              className="mt-5 block h-1.5 w-16 bg-brand-amber"
            />
            <p className="mt-5 max-w-xl text-lg text-brand-ivory/90">
              {features.services ? "Trámites, beneficios" : "Beneficios"},{" "}
              {features.sports ? "deporte" : "colegios"} y lugares de la comuna
              en un solo lugar, con la fuente y la fecha de cada dato.
            </p>
            <div className="mt-6">
              <SearchBox
                onPlate
                entries={searchEntries}
                limit={6}
                suggestions={searchSuggestions(searchEntries)}
                placeholder={`¿Qué necesitas? Ej.: ${features.services ? "licencia" : "colegio"}, CESFAM…`}
              />
            </div>
            <p className="mt-6 max-w-xl text-sm text-brand-ivory/80">
              <strong className="font-semibold text-white">
                Sitio ciudadano independiente:
              </strong>{" "}
              no es el portal de la Municipalidad de {commune.name}. Cada{" "}
              {features.services
                ? "trámite te lleva a su sitio oficial"
                : "dato dice de qué fuente viene"}
              .{" "}
              <Link
                href="/nosotros#como-trabajamos"
                className="font-semibold whitespace-nowrap text-white underline underline-offset-4"
              >
                Cómo trabajamos
              </Link>
            </p>
          </div>
          {outline && (
            <CommuneOutline
              shape={outline}
              mapHref={`${base}/mapa`}
              communeName={commune.name}
              className="hidden lg:block"
            />
          )}
        </div>
      </section>

      {/* Emergencias a un toque, sin alarmar */}
      {emergencies.length > 0 && (
        <section aria-labelledby="emergencias" className="border-b bg-card">
          <div className="mx-auto max-w-6xl px-4 py-5">
            <div className="flex flex-wrap items-center justify-between gap-x-4 gap-y-1">
              <h2
                id="emergencias"
                className="flex items-center gap-2 text-base font-bold"
              >
                <PhoneIcon
                  aria-hidden="true"
                  className="size-4 text-brand-terracotta-ink"
                />
                ¿Una emergencia? Llama con un toque
              </h2>
              <Link
                href={`${base}/telefonos`}
                className="inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-brand-teal-ink underline-offset-4 hover:underline"
              >
                Todos los teléfonos útiles
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            </div>
            <ul className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-5">
              {emergencies.slice(0, MAX_EMERGENCIES).map((phone) => (
                <li
                  key={phone.id}
                  /* Un número largo ocupa la fila completa en el celular. */
                  className={cn(
                    phone.number.length > 4 && "col-span-2 sm:col-span-1"
                  )}
                >
                  <a
                    href={telHref(phone.number)}
                    className="flex min-h-14 items-center gap-3 rounded-md border px-3 py-2 transition-colors hover:border-brand-terracotta hover:bg-brand-terracotta/5 max-[359px]:gap-2 max-[359px]:px-2"
                  >
                    <span
                      className={cn(
                        "font-display leading-none font-extrabold whitespace-nowrap text-brand-terracotta-ink",
                        phone.number.length > 4 ? "text-lg" : "text-2xl"
                      )}
                    >
                      {phone.number}
                    </span>
                    <span className="text-sm leading-tight font-semibold text-foreground">
                      {phone.name}
                    </span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </section>
      )}

      {/* Tablero de secciones, como el directorio a la entrada de un edificio */}
      <section className="mx-auto max-w-6xl px-4 pt-12 md:pt-16">
        <SectionHeader
          eyebrow={`Disponible hoy en ${commune.name}`}
          title="¿Por dónde quieres empezar?"
        />
        <div className="overflow-hidden rounded-lg border bg-card">
          {/* Filetes entre casillas; el -mb-px esconde los de la última fila. */}
          <ul className="-mb-px grid sm:grid-cols-2">
            {sections.map((item) => (
              <li
                key={item.title}
                className="border-b sm:odd:border-r sm:last:odd:col-span-2 sm:last:odd:border-r-0"
              >
              <Link
                href={`${base}${item.href}`}
                className="group flex h-full items-center gap-4 px-4 py-3 transition-colors hover:bg-accent sm:px-5 sm:py-4"
              >
                <SectionIcon name={item.art} className="size-12 sm:size-14" />
                <span className="min-w-0 flex-1">
                  <span className="block font-display text-lg leading-snug font-bold text-primary group-hover:underline group-hover:underline-offset-4">
                    {item.title}
                  </span>
                  <span className="mt-0.5 hidden text-sm text-muted-foreground sm:block">
                    {item.description}
                  </span>
                </span>
                <ArrowRightIcon
                  aria-hidden="true"
                  className="size-5 shrink-0 text-muted-foreground transition-transform group-hover:translate-x-0.5 group-hover:text-primary"
                />
              </Link>
            </li>
          ))}
          </ul>
        </div>
      </section>

      {/* Hoy: ferias del día y lo que viene en la agenda */}
      {hasToday && (
        <section className="mx-auto max-w-6xl px-4 pt-14 md:pt-20">
          <SectionHeader
            eyebrow="Para salir de la casa"
            title={`Hoy en ${commune.name}`}
          />
          <div
            className={
              nextEvents.length > 0 && todayMarkets.length > 0
                ? "grid gap-x-12 gap-y-10 lg:grid-cols-2"
                : undefined
            }
          >
            {todayMarkets.length > 0 && (
              <TodayMarkets
                markets={todayMarkets}
                mapHref={`${base}/mapa`}
                wide={nextEvents.length === 0}
              />
            )}
            {nextEvents.length > 0 && (
              <div>
                <p className="text-sm font-semibold text-muted-foreground">
                  Agenda comunal
                </p>
                <h3 className="mt-1 text-xl font-bold md:text-2xl">
                  Lo que viene en la comuna
                </h3>
                <div className="mt-3 grid gap-3">
                  {nextEvents.map((event) => (
                    <EventCard
                      key={event.id}
                      event={event}
                      communeId={commune.id}
                    />
                  ))}
                </div>
                <Link
                  href={`${base}/actividades`}
                  className="mt-3 inline-flex min-h-9 items-center gap-1 text-sm font-semibold text-brand-teal-ink underline-offset-4 hover:underline"
                >
                  Ver toda la agenda
                  <ArrowRightIcon aria-hidden="true" className="size-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}

      {/* La comuna de un vistazo: foto real, cifras de inventario y sectores */}
      {(homePhoto || facts.length > 0) && (
        <section className="mx-auto max-w-6xl px-4 pt-14 md:pt-20">
          <SectionHeader
            eyebrow="La comuna"
            title={`${commune.name} de un vistazo`}
            description="Cuánta gente vive aquí, cómo se divide la comuna y qué encuentras en este sitio. Cada cifra lleva a su detalle, con la fuente."
          />
          <div className="grid items-start gap-x-12 gap-y-8 lg:grid-cols-2">
            {homePhoto && (
              <div className="relative">
                <PhotoFigure
                  photo={homePhoto}
                  sizes="(min-width: 1024px) 540px, 100vw"
                  imageClassName="aspect-[16/10] rounded-lg"
                />
                {homePhoto.caption && (
                  <p className="pointer-events-none absolute top-3 left-3 rounded-sm bg-brand-navy px-2.5 py-1 text-sm font-semibold text-white">
                    {homePhoto.caption}
                  </p>
                )}
              </div>
            )}
            {facts.length > 0 && (
              <ul className="divide-y border-y">
                {facts.map((fact) => (
                  <li key={fact.label}>
                    <Link
                      href={fact.href}
                      className="group flex min-h-16 items-center gap-4 py-3"
                    >
                      <span className="order-2 min-w-0 flex-1">
                        <span className="font-semibold text-foreground group-hover:underline group-hover:underline-offset-4">
                          {fact.label}
                        </span>
                        {fact.detail && (
                          <span className="block text-sm text-muted-foreground">
                            {fact.detail}
                          </span>
                        )}
                      </span>
                      <span className="order-1 w-[4.1em] shrink-0 font-display text-2xl leading-none font-extrabold text-primary sm:text-right sm:text-3xl md:text-4xl">
                        {fact.value}
                      </span>
                      <ArrowRightIcon
                        aria-hidden="true"
                        className="order-3 size-4 shrink-0 self-center text-muted-foreground"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            )}
          </div>
          {/* En el celular el contorno va aquí, con los sectores en lista */}
          {outline && (
            <div className="mt-10 lg:hidden">
              <h3 className="text-xl font-bold">
                {outline.sectors.length > 0
                  ? "¿En qué sector vives?"
                  : "¿Cuál es tu unidad vecinal?"}
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                {outline.sectors.length === 0
                  ? "Toca «Cerca de mí» en el mapa y te decimos en cuál estás y qué hay alrededor. Tu ubicación no sale de tu teléfono."
                  : sectorHealth.length > 0
                    ? "Cada sector tiene su CESFAM. Elige el tuyo y verás en el mapa qué hay cerca."
                    : markets.length > 0
                      ? "Elige tu sector y verás en el mapa sus centros de salud, ferias y recintos."
                      : "Elige tu sector y verás en el mapa qué lugares tiene."}
              </p>
              <CommuneOutline
                tone="paper"
                shape={outline}
                mapHref={`${base}/mapa`}
                communeName={commune.name}
                className="mt-4 [&>svg]:mx-auto [&>svg]:max-w-64"
              />
            </div>
          )}
        </section>
      )}

      {/* La comuna dibujada solo con sus calles: adelanto de la historia */}
      {streets && (
        <section className="mx-auto max-w-6xl px-4 pt-14 md:pt-20">
          <Link
            href={`${base}/historia`}
            className="group grid items-center overflow-hidden rounded-lg bg-brand-navy text-brand-ivory focus-visible:ring-[3px] focus-visible:ring-ring focus-visible:outline-none md:grid-cols-2"
          >
            <div className="p-6 sm:p-8 lg:p-10">
              <h2 className="text-[1.7rem] leading-[1.12] font-bold text-white md:text-4xl">
                {commune.name}, calle por calle
              </h2>
              <p className="mt-3 text-lg">
                {formatNumber(streets.map.streets.length)} calles y pasajes en{" "}
                {streets.map.blocks.length} barrios. Mira cómo creció la comuna
                y qué cuenta el nombre de tu calle.
              </p>
              <span className="mt-5 inline-flex min-h-11 items-center gap-2 rounded-md bg-white px-4 text-sm font-semibold text-brand-navy transition-colors group-hover:bg-brand-ivory">
                Ver la historia
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </span>
            </div>
            <Image
              src={`${base}/descargas/calles.svg`}
              alt=""
              width={streets.map.width}
              height={streets.map.height}
              className="h-64 w-full object-cover object-[50%_4%] md:h-96"
            />
          </Link>
        </section>
      )}

      {/* Sitios oficiales */}
      <section className="mx-auto max-w-6xl px-4 pt-14 md:pt-20">
        {/* ChileAtiende está en todas: sin otro sitio, aún no hay de la comuna */}
        {officialSites.length > 1 && (
          <>
        <SectionHeader
          eyebrow="Enlaces verificados"
          title="Los sitios oficiales de la comuna"
          description={`${
            officialSites.length > 2
              ? `El ecosistema digital de ${commune.name} está repartido en varios sitios. Aquí están los principales`
              : "Aquí está la información municipal"
          }, con la fecha en que revisamos cada enlace.`}
        />
        <div className="overflow-hidden rounded-lg border bg-card">
        <ul className="-mb-px grid md:grid-cols-2">
          {officialSites.map((source) => {
            const freshness = getSourceFreshness(source);
            return (
              <li key={source.id} className="border-b md:odd:border-r">
                <a
                  href={source.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex h-full items-start gap-3 px-4 py-3.5 transition-colors hover:bg-accent sm:px-5"
                >
                  <span className="min-w-0 flex-1">
                    <span className="block leading-snug font-semibold text-primary group-hover:underline group-hover:underline-offset-4">
                      {source.pageName}
                    </span>
                    <span className="mt-0.5 block text-sm text-muted-foreground">
                      {source.description}
                    </span>
                    <span className="mt-1 block text-xs text-muted-foreground">
                      Sitio oficial externo ·{" "}
                      {freshness === "verificado"
                        ? `Enlace verificado el ${formatDate(source.verifiedAt)}`
                        : freshness === "revision_vencida"
                          ? `Revisión vencida — última verificación el ${formatDate(source.verifiedAt)}`
                          : `Pendiente de revisión — consultado el ${formatDate(source.verifiedAt)}`}
                    </span>
                  </span>
                  <ArrowUpRightIcon
                    aria-hidden="true"
                    className="mt-0.5 size-4 shrink-0 text-muted-foreground group-hover:text-primary"
                  />
                </a>
              </li>
            );
          })}
        </ul>
        </div>
          </>
        )}
        <p className="mt-4 max-w-3xl text-sm text-muted-foreground">
          {siteConfig.name} no administra estos trámites ni servicios: cada
          enlace te lleva al sitio de la institución responsable. Si un
          enlace deja de funcionar, lo marcamos como pendiente de revisión.
          Última revisión de datos: {formatDate(lastReviewed)}.
        </p>
      </section>
    </>
  );
}
