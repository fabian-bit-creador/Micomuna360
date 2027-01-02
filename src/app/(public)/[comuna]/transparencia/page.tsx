import type { Metadata } from "next";
import { notFound } from "next/navigation";
import {
  ClockIcon,
  CoinsIcon,
  ExternalLinkIcon,
  FileSearchIcon,
  FileTextIcon,
  ShieldCheckIcon,
} from "lucide-react";

import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { PageIndex } from "@/components/layout/page-index";
import { RelatedSections } from "@/components/layout/related-sections";
import { SectionHeader } from "@/components/layout/section-header";
import { SourceBadge } from "@/components/shared/source-badge";
import { BalanceSection } from "@/components/transparency/balance-section";
import { BudgetIndexSection } from "@/components/transparency/budget-index-section";
import { BudgetSection } from "@/components/transparency/budget-section";
import { LiabilitiesPreview } from "@/components/transparency/liabilities-preview";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { siteConfig } from "@/config/site";
import { formatDate } from "@/lib/format";
import {
  getAccountingBalance,
  getBudget,
  getBudgetDocumentIndex,
  getBudgetReading,
  getDataSource,
  getSectionSource,
  getFinancialReports,
  getReportedLiabilities,
} from "@/lib/repositories";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/transparencia">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/transparencia",
    title: "Presupuesto municipal y transparencia",
    description: (name) =>
      `En qué se usa el presupuesto municipal de ${name}, de dónde viene la plata y qué información puedes pedir, explicado en simple.`,
    feature: "transparency",
  });
}

/** Pasos del derecho de acceso a la información (Ley de Transparencia). */
const rights = [
  {
    icon: FileSearchIcon,
    title: "Puedes pedir información sin explicar para qué",
    body: "Cualquier persona puede solicitar información pública a la municipalidad. No necesitas justificar el motivo ni ser vecino de la comuna.",
  },
  {
    icon: ClockIcon,
    title: "Tienen 20 días hábiles para responderte",
    body: "El plazo puede extenderse excepcionalmente por 10 días hábiles más, y el municipio debe avisarte antes de que venza, explicando por qué.",
  },
  {
    icon: CoinsIcon,
    title: "Es gratis",
    body: "La solicitud no tiene costo. Solo pueden cobrarte los costos directos de sacar copias, y deben informártelo antes.",
  },
  {
    icon: ShieldCheckIcon,
    title: "Si no responden, puedes reclamar",
    body: "Si te niegan la información o no contestan, tienes 15 días hábiles para presentar un amparo ante el Consejo para la Transparencia, que es gratuito.",
  },
];

export default async function TransparenciaPage({
  params,
}: PageProps<"/[comuna]/transparencia">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  if (!commune.features.transparency) {
    return <FeatureUnavailable commune={commune} title="Transparencia" />;
  }

  const [
    budget,
    reading,
    reports,
    budgetIndex,
    liabilities,
    balance,
    legalSource,
    portalSource,
  ] = await Promise.all([
    getBudget(commune.id),
    getBudgetReading(commune.id),
    getFinancialReports(commune.id),
    getBudgetDocumentIndex(commune.id),
    getReportedLiabilities(commune.id),
    getAccountingBalance(commune.id),
    getSectionSource(commune.id, "transparencyAuthority"),
    getSectionSource(commune.id, "transparencyRequest"),
  ]);
  /* La fuente de cada bloque sale de sus propias filas. */
  const firstSource = (rows: { sourceId: string }[]) =>
    rows.length ? getDataSource(commune.id, rows[0].sourceId) : null;
  const [indexSource, liabilitiesSource, balanceSource] = await Promise.all([
    firstSource(budgetIndex),
    firstSource(liabilities),
    firstSource(balance),
  ]);
  const reportsSource = reports.length
    ? await getDataSource(commune.id, reports[0].sourceId)
    : null;
  const budgetSource = budget.length
    ? await getDataSource(commune.id, budget[0].sourceId)
    : null;

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/transparencia" />
      <SectionHeader
        level="h1"
        icon="transparencia"
        eyebrow="Tu derecho a saber"
        title="Transparencia, explicada en simple"
        description={`Cuánta plata tiene la Municipalidad de ${commune.name}, de dónde viene y en qué se usa, con sus informes oficiales. Y cómo pedir lo que no esté publicado.`}
      />

      <PageIndex
        items={[
          ...(budget.length > 0
            ? [{ href: "#presupuesto", label: "El presupuesto" }]
            : []),
          { href: "#pedir-informacion", label: "Pedir información" },
          { href: "#documentos", label: "Informes y documentos" },
        ]}
      />

      <BudgetSection
        lines={budget}
        documents={budgetIndex}
        reading={reading}
        source={budgetSource}
      />

      {/* Dos caminos */}
      <section id="pedir-informacion" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">
          Pide lo que falta: es tu derecho
        </h2>
        <p className="mt-2 mb-5 max-w-3xl text-sm text-muted-foreground">
          Hay información que el municipio publica solo y otra que puedes
          pedir tú.
        </p>
        <div className="grid gap-4 md:grid-cols-2">
        <Card className="gap-0 py-6">
          <CardContent className="px-6">
            <Badge className="mb-3 bg-brand-teal/15 text-brand-teal-ink">
              Ya está publicado
            </Badge>
            <h3 className="text-xl font-bold text-primary">
              Transparencia Activa
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Es la información que el municipio debe publicar y mantener
              actualizada por ley, sin que nadie la pida: quiénes trabajan y
              cuánto ganan, en qué se gasta el presupuesto, qué contratos y
              compras se hicieron, qué subsidios y beneficios se entregaron.
            </p>
            {portalSource && (
              <>
                <Button
                  asChild
                  size="sm"
                  className="mt-4 h-auto min-h-8 max-w-full py-1.5 whitespace-normal"
                >
                  <a
                    href={portalSource.url}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Ver la ficha oficial de {commune.name}
                    <ExternalLinkIcon />
                  </a>
                </Button>
                <SourceBadge source={portalSource} className="mt-3" />
              </>
            )}
          </CardContent>
        </Card>

        <Card className="gap-0 py-6">
          <CardContent className="px-6">
            <Badge className="mb-3 bg-brand-terracotta/15 text-brand-terracotta-ink">
              Lo pides tú
            </Badge>
            <h3 className="text-xl font-bold text-primary">
              Solicitud de acceso a la información
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              Si lo que buscas no está publicado, tienes derecho a pedirlo. Se
              hace en línea en el Portal de Transparencia, indicando qué
              información quieres y cómo prefieres recibirla.
            </p>
            <Button asChild size="sm" variant="outline" className="mt-4">
              <a
                href="https://www.portaltransparencia.cl/"
                target="_blank"
                rel="noopener noreferrer"
              >
                Hacer una solicitud
                <ExternalLinkIcon />
              </a>
            </Button>
          </CardContent>
        </Card>
        </div>
      </section>

      {/* Derechos y plazos */}
      <section className="mt-10">
        <h2 className="text-xl font-bold">Lo que la ley te garantiza</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          {rights.map((right) => (
            <Card key={right.title} className="gap-0 py-5">
              <CardContent className="flex items-start gap-4 px-5">
                <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-accent text-brand-teal-ink">
                  <right.icon className="size-6" />
                </span>
                <div>
                  <h3 className="font-bold text-primary">{right.title}</h3>
                  <p className="mt-0.5 text-sm text-muted-foreground">
                    {right.body}
                  </p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
        {legalSource && <SourceBadge source={legalSource} className="mt-4" />}
      </section>

      <div id="documentos" className="scroll-mt-20">
      <LiabilitiesPreview rows={liabilities} source={liabilitiesSource} />

      <BudgetIndexSection rows={budgetIndex} source={indexSource} />

      {/* Estados financieros y otros documentos de las cuentas */}
      {reports.length > 0 && (
        <section className="mt-12">
          <h2 className="text-xl font-bold">
            Las cuentas del municipio, documento por documento
          </h2>
          <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
            La municipalidad publica estos documentos en su Transparencia
            Activa. Te explicamos qué muestra cada uno y te llevamos al original.
          </p>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            {reports.map((report) => (
              <Card key={report.id} className="gap-0 py-5">
                <CardContent className="flex items-start gap-4 px-5">
                  <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-navy/10 text-brand-navy">
                    <FileTextIcon className="size-6" />
                  </span>
                  <div className="min-w-0">
                    <h3 className="font-bold text-primary">{report.name}</h3>
                    <p className="mt-0.5 text-sm text-muted-foreground">
                      {report.summary}
                    </p>
                    <p className="mt-2 text-xs text-muted-foreground">
                      Ejercicio {report.year} · documento del{" "}
                      {formatDate(report.reportDate)}
                    </p>
                    <Button
                      asChild
                      size="sm"
                      variant="outline"
                      className="mt-3 h-auto min-h-8 py-1.5 whitespace-normal"
                    >
                      <a
                        href={report.url}
                        target="_blank"
                        rel="noopener noreferrer"
                      >
                        Abrir documento oficial
                        <ExternalLinkIcon />
                      </a>
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
          {reportsSource && (
            <SourceBadge source={reportsSource} className="mt-4" />
          )}
        </section>
      )}

      <BalanceSection rows={balance} source={balanceSource} />
      </div>

      <p className="mt-12 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
        {siteConfig.name} no tramita solicitudes de información ni recibe
        reclamos: te explicamos el procedimiento y te llevamos al sitio oficial
        donde se realiza. Tampoco evaluamos la gestión municipal — presentamos
        la información pública tal como la publican las instituciones
        responsables.
      </p>
      <RelatedSections commune={commune} paths={["balance", "datos"]} />
    </div>
  );
}
