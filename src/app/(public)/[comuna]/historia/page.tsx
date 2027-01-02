import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DownloadIcon } from "lucide-react";

import { CensusChart } from "@/components/history/census-chart";
import { StreetPortrait } from "@/components/history/street-portrait";
import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { PageIndex } from "@/components/layout/page-index";
import { SectionHeader } from "@/components/layout/section-header";
import { SourceBadge } from "@/components/shared/source-badge";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { formatNumber } from "@/lib/format";
import {
  getCommuneTerritory,
  getContextIndicators,
  getDataSource,
  getHistory,
} from "@/lib/repositories";
import { communeMetadata } from "@/lib/seo";
import type { DataSource } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/historia">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/historia",
    title: "Historia y calles",
    description: (name) =>
      `Historia de ${name}: cómo creció barrio a barrio, de qué hablan los nombres de sus calles y los hitos de la comuna, con sus fuentes.`,
    feature: "history",
  });
}

export default async function HistoriaPage({
  params,
}: PageProps<"/[comuna]/historia">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  const data = await getHistory(commune.id);
  if (!commune.features.history || !data) {
    return <FeatureUnavailable commune={commune} title="Historia de la comuna" />;
  }

  const { history, map } = data;
  /* El índice de calles se descarga recién al buscar: no va en la página. */
  const { streets, ...portrait } = map;
  const territory = commune.features.realMap
    ? await getCommuneTerritory(commune.id)
    : null;
  const projection = (await getContextIndicators(commune.id))
    .find((i) => i.unit === "people")
    ?.series.findLast((p) => p.value !== null);
  const sectorHrefs = Object.fromEntries(
    (territory?.sectors ?? []).map((s) => [s.name, `/${commune.id}/mapa#${s.id}`])
  );
  const sourceIds = [
    ...new Set([
      map.sourceId,
      history.stagesSourceId,
      ...history.milestones.flatMap((m) => m.sourceIds),
      ...history.census.map((c) => c.sourceId),
    ]),
  ];
  const sources = new Map(
    (await Promise.all(sourceIds.map((id) => getDataSource(commune.id, id))))
      .filter((s): s is DataSource => s !== null)
      .map((s) => [s.id, s])
  );
  const named = map.blocks.filter((b) => b.theme !== null).length;
  const peak = history.census.reduce((a, b) => (b.population > a.population ? b : a));
  const [first, second] = history.census;
  const last = history.census[history.census.length - 1];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/historia" />
      <SectionHeader
        level="h1"
        icon="historia"
        eyebrow="Historia"
        title={`La historia de ${commune.name}, calle por calle`}
        description="Este dibujo tiene solo calles. Mira cómo creció la comuna, de qué hablan los nombres de sus barrios y busca la tuya."
      />

      <StreetPortrait
        communeName={commune.name}
        map={portrait}
        stages={history.stages}
        sectorHrefs={sectorHrefs}
        streetsHref={`/${commune.id}/descargas/calles.json`}
      />

      <div className="mt-10">
        <PageIndex
          items={[
            { href: "#hitos", label: "Lo que pasó" },
            { href: "#poblacion", label: "Cuántos somos" },
            { href: "#nombres", label: "Calles que cambiaron de nombre" },
            { href: "#metodo", label: "De dónde sale" },
          ]}
        />
      </div>

      <section id="hitos" className="scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Lo que pasó</h2>
        <ol className="mt-5 border-t">
          {history.milestones.map((m) => (
            <li
              key={m.id}
              className="grid gap-x-8 gap-y-1 border-b py-5 md:grid-cols-[11rem_minmax(0,1fr)]"
            >
              <p className="font-display text-lg leading-snug font-extrabold text-brand-teal-ink">
                {m.when}
              </p>
              <div className="max-w-2xl">
                <h3 className="text-lg leading-snug font-bold md:text-xl">
                  {m.title}
                </h3>
                <p className="mt-1.5">{m.text}</p>
                {m.note && (
                  <p className="mt-2 text-sm text-muted-foreground">{m.note}</p>
                )}
                <p className="mt-2 text-sm text-muted-foreground">
                  {m.sourceIds.length === 1 ? "Fuente: " : "Fuentes: "}
                  {m.sourceIds.map((id, i) => {
                    const source = sources.get(id);
                    if (!source) return null;
                    return (
                      <span key={id}>
                        {i > 0 && "; "}
                        <a
                          href={source.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="underline decoration-dotted underline-offset-2 hover:text-foreground"
                        >
                          {source.institution} — {source.pageName}
                        </a>
                      </span>
                    );
                  })}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </section>

      <section id="poblacion" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Cuántos somos</h2>
        <div className="mt-5 grid items-center gap-x-12 gap-y-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,20rem)]">
          <CensusChart
            census={history.census}
            caption={`Población de ${commune.name} en cada censo`}
          />
          <div className="space-y-3">
            <p>
              Entre {first.year} y {second.year} la población pasó de{" "}
              {formatNumber(first.population)} a{" "}
              {formatNumber(second.population)} personas:{" "}
              {(second.population / first.population).toLocaleString("es-CL", {
                maximumFractionDigits: 1,
              })}{" "}
              veces en diez años.
            </p>
            <p>
              El censo con más habitantes fue el de {peak.year}. En {last.year}{" "}
              se contaron {formatNumber(last.population)}.
            </p>
            {projection?.value && (
              <p className="text-sm text-muted-foreground">
                En otras páginas usamos la proyección del INE para{" "}
                {projection.year}, {formatNumber(projection.value)} habitantes.
                Es una estimación; el censo es un conteo.
              </p>
            )}
          </div>
        </div>
      </section>

      <section id="nombres" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">
          Calles que cambiaron de nombre
        </h2>
        <p className="mt-1 mb-5 max-w-3xl text-muted-foreground">
          El registro municipal guarda cómo se llamaban antes algunas calles.
          No dice cuándo ni por qué cambiaron, salvo donde lo contamos.
        </p>
        <ul className="grid grid-cols-2 gap-x-3 gap-y-5 md:grid-cols-3 lg:grid-cols-4">
          {history.renamed.map((street) => (
            <li key={`${street.name}-${street.former}`}>
              {/* Como la placa de la esquina. */}
              <p className="relative flex min-h-16 items-center justify-center rounded-md bg-brand-navy px-3 py-2.5 text-center font-display text-base leading-tight font-bold text-white">
                <span
                  aria-hidden="true"
                  className="absolute inset-[3px] rounded-[3px] border border-white/45"
                />
                {street.name}
              </p>
              <p className="mt-1.5 text-sm">
                <span className="text-muted-foreground">Antes:</span>{" "}
                {street.former}
              </p>
              {street.note && (
                <p className="mt-0.5 text-sm text-muted-foreground">{street.note}</p>
              )}
            </li>
          ))}
        </ul>
      </section>

      <section id="metodo" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">De dónde sale</h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-2 pl-5 text-sm">
          <li>
            Las calles y los {map.blocks.length} barrios (poblaciones, villas y
            condominios con viviendas) son capas del geoportal municipal, con{" "}
            {formatNumber(streets.length)} calles y pasajes con nombre.
          </li>
          <li>
            Las etapas salen del plano de poblamiento del Ministerio de
            Vivienda, que llega hasta 2006. Si un barrio aparece ahí dividido
            entre dos etapas, no le pusimos fecha.
          </li>
          <li>
            Los temas de los nombres son una lectura de MiComuna360:{" "}
            {named} barrios tienen un tema claro y {map.blocks.length - named}{" "}
            no.
          </li>
          <li>
            Las viviendas son las que registra hoy el municipio, no las que
            había en cada época.
          </li>
          <li>
            Cuando dos fuentes no coinciden, contamos las dos versiones. Lo
            que solo aparece en sitios sin respaldo quedó fuera, como el origen
            del nombre de la comuna.
          </li>
        </ul>
        <a
          href={`/${commune.id}/descargas/calles.csv`}
          download
          className="mt-4 inline-flex min-h-10 items-center gap-2 text-sm font-semibold text-brand-teal-ink underline underline-offset-4"
        >
          <DownloadIcon aria-hidden="true" className="size-4" />
          Descargar las calles y sus barrios (CSV)
        </a>
        <h3 className="mt-6 text-base font-bold">Fuentes</h3>
        <ul className="mt-2 grid gap-x-10 gap-y-2 md:grid-cols-2">
          {[...sources.values()].map((source) => (
            <li key={source.id}>
              <SourceBadge source={source} />
            </li>
          ))}
        </ul>
      </section>
    </div>
  );
}
