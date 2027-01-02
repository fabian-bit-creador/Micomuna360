import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowRightIcon } from "lucide-react";

import { AccountsChart } from "@/components/balance/accounts-chart";
import {
  LevelBadge,
  LevelBar,
  OverallMeter,
} from "@/components/balance/level-meter";
import { CompareDots } from "@/components/data/compare-dots";
import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { PageIndex } from "@/components/layout/page-index";
import { SectionHeader } from "@/components/layout/section-header";
import { SourceBadge } from "@/components/shared/source-badge";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import {
  accumulatedK,
  collectsLess,
  overallLabels,
  overallSummary,
  percent,
  signalAdvice,
  signalCopy,
} from "@/lib/balance";
import {
  formatClp,
  formatClpCompact,
  formatNumber,
  listInSpanish,
  sentence,
} from "@/lib/format";
import {
  financesAvailable,
  getCommuneBalance,
  getDataSource,
} from "@/lib/repositories";
import { communeMetadata } from "@/lib/seo";
import type { CommuneBalance } from "@/types";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/balance">): Promise<Metadata> {
  const { comuna } = await params;
  const balance = await getCommuneBalance(comuna);
  return communeMetadata(comuna, {
    path: "/balance",
    title: "Finanzas municipales y balance",
    description: (name) =>
      `Cómo están las finanzas del municipio de ${name}: seis señales de riesgo, ${collectionTopic(balance)} y qué se puede hacer.`,
    feature: "balance",
  });
}

/* Hay comunas que recaudan más que la del medio: en ellas no corresponde
   preguntar por qué se recauda poco. */
const collectionTopic = (balance: CommuneBalance | null) =>
  balance && !collectsLess(balance)
    ? "cuánto se recauda por habitante"
    : "por qué se recauda poco por habitante";

const partLabels: Record<
  CommuneBalance["ownIncome"]["parts"][number]["id"],
  string
> = {
  contribuciones: "Contribuciones de casas y locales",
  patentes: "Patentes de negocios",
  permisos: "Permisos de circulación",
  aseo: "Derechos de aseo",
  otros: "Otros permisos, multas y concesiones",
};

/** Preguntas para hacerle al municipio, por ley y sin explicar para qué. */
const questions = [
  "¿Cuánta plata quedó en caja al cerrar el año y cuánto se debe a proveedores?",
  "¿Qué parte del aporte a salud cubre más atención y qué parte un déficit?",
  "¿Qué programas se pagan con fondos que terminan, y qué pasa después?",
  "¿Cuántos negocios funcionan sin patente y qué ayuda hay para regularizarlos?",
];

export default async function BalancePage({
  params,
}: PageProps<"/[comuna]/balance">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  const balance = await getCommuneBalance(commune.id);
  if (!commune.features.balance || !balance) {
    return <FeatureUnavailable commune={commune} title="Balance de la comuna" />;
  }

  const sources = await Promise.all(
    Object.values(balance.sourceIds).map((id) => getDataSource(commune.id, id))
  );
  const { ownIncome, commonFund, totalIncome, economy, commuting } = balance;
  const part = new Map(ownIncome.parts.map((p) => [p.id, p]));
  const now = commuting[commuting.length - 1];
  const before = commuting[0];
  const saved = accumulatedK(balance) * 1000;
  const high = balance.signals.filter((s) => s.level === "alto");
  const low = balance.signals.filter((s) => s.level === "bajo");
  const advice = balance.signals.filter((s) => s.level !== "bajo");
  const share = Math.round((totalIncome.commune / totalIncome.region) * 100);
  const healthGap =
    balance.communes -
    (balance.signals.find((s) => s.id === "salud")?.communes ?? balance.communes);
  const accumulated = `si se suman los años entre ${balance.accounts[0].year} y ${balance.year}, entraron ${formatClpCompact(Math.abs(saved))} ${saved >= 0 ? "más" : "menos"} de lo que se gastó.`;
  const less = collectsLess(balance);
  const below = (id: CommuneBalance["ownIncome"]["parts"][number]["id"]) =>
    part.get(id)!.commune < part.get(id)!.region;

  /* Solo las razones que se cumplen en esta comuna. */
  const reasons = [
    below("contribuciones") && {
      title: "La mayoría de las casas no paga contribuciones",
      body: `En el país, el ${balance.exemptHomesPct} % de las viviendas está exento porque su avalúo es bajo. Es una protección para las familias, pero deja menos ingresos en las comunas con viviendas de menor valor: aquí son ${formatClp(part.get("contribuciones")!.commune)} por habitante al año y el promedio regional es ${formatClp(part.get("contribuciones")!.region)}.`,
    },
    economy.companiesPer1000.commune < economy.companiesPer1000.median && {
      title: "Hay pocas empresas y son chicas",
      body: `La comuna tiene ${percent(economy.companiesPer1000.commune).replace(" %", "")} empresas por cada mil habitantes; la comuna del medio de la región, ${percent(economy.companiesPer1000.median).replace(" %", "")}. La patente depende del capital de cada negocio: una comuna de almacenes y talleres recauda menos que una de oficinas y grandes tiendas.`,
    },
    now.outsidePct >= 50 && {
      title: "Se trabaja en otra parte",
      body: `De ${formatNumber(now.workers)} personas con trabajo, el ${percent(now.outsidePct)} trabaja en otra comuna, sobre todo en ${listInSpanish(balance.destinations.map((d) => d.name))}. Lo que producen deja patentes y contribuciones allá, no aquí.`,
    },
    {
      title: "Parte del trabajo es informal",
      body: `En la región, el ${percent(balance.informality.region)} de las personas ocupadas trabaja sin cotizaciones o en negocios sin registro (${balance.informality.period}). No hay cifra oficial por comuna. Un negocio que no puede formalizarse tampoco paga patente, y su dueño queda sin protección.`,
    },
    below("permisos") && {
      title: "Los permisos de circulación rinden menos",
      body: `El permiso se calcula según el valor del vehículo y se puede pagar en cualquier comuna. Aquí deja ${formatClp(part.get("permisos")!.commune)} por habitante y en el promedio regional ${formatClp(part.get("permisos")!.region)}.`,
    },
  ].filter((r) => r !== false);

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/balance" />
      <SectionHeader
        level="h1"
        icon="balance"
        eyebrow="Análisis"
        title={`Balance de ${commune.name}`}
        description={`Cómo está la plata del municipio, qué la pone en riesgo, ${collectionTopic(balance)} y qué se puede hacer.`}
      />
      <PageIndex
        items={[
          { href: "#senales", label: "Señales de riesgo" },
          { href: "#cuentas", label: "Entró y se gastó" },
          {
            href: "#recaudacion",
            label: less ? "Por qué se recauda poco" : "Cuánto se recauda",
          },
          { href: "#consejos", label: "Qué se aconseja" },
          { href: "#metodo", label: "Cómo se calculó" },
        ]}
      />

      <section
        aria-labelledby="lectura"
        className="grid gap-x-12 gap-y-8 rounded-lg bg-brand-navy p-6 text-brand-ivory sm:p-8 lg:grid-cols-[minmax(0,20rem)_minmax(0,1fr)]"
      >
        <div>
          <h2 id="lectura" className="text-sm font-semibold text-brand-ivory/80">
            Riesgo financiero del municipio
          </h2>
          <p className="mt-1 mb-4 font-display text-5xl leading-none font-extrabold text-white">
            {overallLabels[balance.overall]}
          </p>
          <OverallMeter overall={balance.overall} />
          <p className="mt-4 text-sm text-brand-ivory/80">
            Lectura de MiComuna360 con datos oficiales de {balance.year}. No es
            una clasificación del Estado ni evalúa a personas.
          </p>
        </div>
        <div className="space-y-4 text-base">
          <p>
            <strong className="text-white">Lo que preocupa.</strong>{" "}
            {high.length === 0
              ? `Ninguna de las ${balance.signals.length} señales está`
              : `${high.length} de ${balance.signals.length} señales ${high.length === 1 ? "está" : "están"}`}{" "}
            en el cuarto más expuesto de la región
            {high.length > 0 &&
              `: ${listInSpanish(high.map((s) => signalCopy[s.id].worry))}`}
            .{saved < 0 && ` Además, ${accumulated}`}
          </p>
          {(low.length > 0 || saved >= 0) && (
            <p>
              <strong className="text-white">Lo que ayuda.</strong>{" "}
              {low.length > 0 &&
                `${sentence(listInSpanish(low.map((s) => signalCopy[s.id].help)))}.`}
              {saved >= 0 &&
                (low.length > 0
                  ? ` Además, ${accumulated}`
                  : sentence(accumulated))}
            </p>
          )}
          <p>
            <strong className="text-white">En una frase.</strong>{" "}
            {overallSummary(balance)}
          </p>
        </div>
      </section>

      <section id="senales" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">
          Seis señales, una misma regla
        </h2>
        <p className="mt-1 mb-5 max-w-3xl text-sm text-muted-foreground">
          Cada señal compara a la comuna con las demás de la {commune.region}.
          Riesgo alto es estar en el cuarto de comunas más expuesto; bajo, en el
          cuarto menos expuesto.
        </p>
        <ul className="grid gap-4 md:grid-cols-2">
          {balance.signals.map((s) => {
            const copy = signalCopy[s.id];
            return (
              <li key={s.id} className="flex flex-col rounded-lg border bg-card p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <LevelBadge level={s.level} />
                  <span className="text-xs text-muted-foreground">
                    Comuna del medio: {copy.show(s.regionalMedian)}
                  </span>
                </div>
                <div className="mt-2">
                  <LevelBar level={s.level} />
                </div>
                <h3 className="mt-4 text-lg leading-snug font-bold text-primary">
                  {copy.question}
                </h3>
                <p className="mt-1 text-3xl font-semibold text-primary">
                  {copy.show(s.value)}
                </p>
                <p className="mt-2 text-sm">{copy.meaning(s, balance)}</p>
                <p className="mt-2 text-sm text-muted-foreground">{copy.why}</p>
              </li>
            );
          })}
        </ul>
      </section>

      <section id="cuentas" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">
          Lo que entró y lo que se gastó
        </h2>
        <p className="mt-1 mb-4 max-w-3xl text-sm text-muted-foreground">
          Montos de cada año, sin corregir por inflación. El gasto incluye
          compromisos ya recibidos aunque se paguen después, así que la
          diferencia no es lo mismo que la deuda.
        </p>
        <AccountsChart accounts={balance.accounts} />
        <div className="mt-3 flex flex-wrap gap-x-8">
          {commune.features.transparency && (
            <Link
              href={`/${commune.id}/transparencia#presupuesto`}
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-teal-ink underline-offset-4 hover:underline"
            >
              Ver en qué se usa el presupuesto de este año
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Link>
          )}
          {financesAvailable() && !commune.isDemo && (
            <Link
              href="/finanzas"
              className="inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-teal-ink underline-offset-4 hover:underline"
            >
              Comparar con otras comunas
              <ArrowRightIcon aria-hidden="true" className="size-4" />
            </Link>
          )}
        </div>
      </section>

      <section id="recaudacion" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">
          {less
            ? "¿Por qué se recauda tan poco por habitante?"
            : "¿Cuánto se recauda por habitante?"}
        </h2>
        <p className="mt-2 max-w-3xl">
          En {balance.year} el municipio recaudó por su cuenta{" "}
          <strong>{formatClp(ownIncome.commune)} por habitante</strong>. El
          promedio de las comunas de la región fue {formatClp(ownIncome.region)}{" "}
          y la comuna del medio llegó a {formatClp(ownIncome.median)}.{" "}
          <strong>
            No es lo que gana cada vecino: es lo que el municipio alcanza a
            cobrar.
          </strong>
        </p>
        <div className="mt-5 grid items-start gap-6 lg:grid-cols-2">
          <div className="rounded-lg border bg-card p-5 sm:p-6">
            <h3 className="text-xl font-bold text-primary">
              De dónde sale, por habitante al año
            </h3>
            <CompareDots
              className="mt-2"
              rowHeader="Ingreso"
              communeName={commune.name}
              regionLabel="Región"
              caption={`Ingresos propios por habitante en ${balance.year}: ${commune.name} y promedio de las comunas de la región.`}
              format={formatClp}
              max={Math.max(...ownIncome.parts.map((p) => p.region)) * 1.05}
              rows={ownIncome.parts.map((p) => ({
                id: p.id,
                label: partLabels[p.id],
                commune: p.commune,
                region: p.region,
              }))}
            />
          </div>
          <ol className="space-y-5">
            {reasons.map((r, i) => (
              <li key={r.title} className="flex gap-4">
                <span
                  aria-hidden="true"
                  className="flex size-8 shrink-0 items-center justify-center rounded-md bg-brand-navy font-display text-base font-bold text-white"
                >
                  {i + 1}
                </span>
                <div>
                  <h3 className="font-bold text-primary">{r.title}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{r.body}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <div className="mt-6 grid gap-4 md:grid-cols-2">
          {less && commonFund.commune > commonFund.region && (
            <div className="border-l-4 border-brand-amber pl-4">
              <h3 className="font-bold text-primary">
                Lo que compensa, en parte
              </h3>
              <p className="mt-1 text-sm text-muted-foreground">
                El Fondo Común Municipal entrega aquí{" "}
                {formatClp(commonFund.commune)} por habitante, más que el
                promedio regional ({formatClp(commonFund.region)}). Aun así,
                sumando todo, el municipio cuenta con{" "}
                {formatClp(totalIncome.commune)} por habitante: el {share} %
                del promedio.
              </p>
            </div>
          )}
          {now.jobs > before.jobs && now.outsidePct < before.outsidePct && (
            <div className="border-l-4 border-brand-amber pl-4">
              <h3 className="font-bold text-primary">Una buena señal</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Los puestos de trabajo dentro de la comuna pasaron de{" "}
                {formatNumber(before.jobs)} en {before.year} a{" "}
                {formatNumber(now.jobs)} en {now.year}, y quienes trabajan fuera
                bajaron de {percent(before.outsidePct)} a{" "}
                {percent(now.outsidePct)}.
              </p>
            </div>
          )}
        </div>
      </section>

      <section id="consejos" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Qué se aconseja</h2>
        <div className="mt-4 grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
          <div>
            <h3 className="text-xl font-bold text-primary">Al municipio</h3>
            <ul className="mt-2 divide-y border-y">
              {advice.map((s) => (
                <li key={s.id} className="py-4">
                  <h4 className="font-bold text-foreground">
                    {signalAdvice[s.id].title}
                  </h4>
                  <p className="mt-1 text-sm text-muted-foreground">
                    {signalAdvice[s.id].body}
                  </p>
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h3 className="text-xl font-bold text-primary">
              A los vecinos: qué preguntar
            </h3>
            <ul className="mt-2 divide-y border-y">
              {questions.map((q) => (
                <li key={q} className="py-3 text-sm">{q}</li>
              ))}
            </ul>
            <p className="mt-3 text-sm text-muted-foreground">
              Y una ayuda concreta: el permiso de circulación se puede pagar en
              la comuna que elijas. Si lo pagas en {commune.name}, una parte
              queda aquí.
            </p>
            {commune.features.transparency && (
              <Link
                href={`/${commune.id}/transparencia#pedir-informacion`}
                className="mt-2 inline-flex min-h-11 items-center gap-1.5 text-sm font-semibold text-brand-teal-ink underline-offset-4 hover:underline"
              >
                Cómo pedir esta información, gratis
                <ArrowRightIcon aria-hidden="true" className="size-4" />
              </Link>
            )}
          </div>
        </div>
      </section>

      <section id="metodo" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Cómo se calculó</h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>
            Se calcula lo mismo para las {balance.communes} comunas de la{" "}
            {commune.region} y se mira en qué cuarto queda {commune.name}.
            {healthGap > 0 &&
              ` ${healthGap} comunas no informan su aporte a salud y quedan fuera de esa señal.`}
          </li>
          <li>
            Las seis señales pesan igual. Para el resultado general se repite el
            cálculo quitando una señal cada vez: si cambia, se informa el nivel
            intermedio. Por eso dice «
            {overallLabels[balance.overall].toLowerCase()}».
          </li>
          <li>
            Es una lectura de las finanzas, no de la calidad de los servicios ni
            de la honestidad de nadie. No usa el saldo de caja ni la deuda con
            proveedores, que se pueden revisar en Transparencia.
          </li>
          <li>
            «Por habitante» usa la población que estima el INE para{" "}
            {balance.year}, la misma de SINIM. Las empresas se cuentan en la
            comuna de su casa matriz.
          </li>
          {low.length > 0 && (
            <li>
              Una señal en bajo no borra el riesgo de las otras: indica dónde
              hay un punto de apoyo.
            </li>
          )}
        </ul>
        <div className="mt-4 space-y-1">
          {sources.map((s) => s && <SourceBadge key={s.id} source={s} />)}
        </div>
      </section>
    </div>
  );
}
