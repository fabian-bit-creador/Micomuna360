import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import {
  ArrowLeftRightIcon,
  ChevronRightIcon,
  ClipboardListIcon,
  ListOrderedIcon,
  SearchIcon,
} from "lucide-react";

import { CompareDots } from "@/components/data/compare-dots";
import { WholeBar } from "@/components/data/whole-bar";
import { FeatureUnavailable } from "@/components/layout/feature-unavailable";
import { PageIndex } from "@/components/layout/page-index";
import { SectionHeader } from "@/components/layout/section-header";
import { AfterSchool } from "@/components/schools/after-school";
import { EnrollmentSection } from "@/components/schools/enrollment-section";
import { PerformanceSection } from "@/components/schools/performance-section";
import { SchoolExplorer } from "@/components/schools/school-explorer";
import { SchoolSources } from "@/components/schools/school-sources";
import { TechnicalSection } from "@/components/schools/technical-section";
import { BreadcrumbJsonLd } from "@/components/shared/json-ld";
import { getCommune } from "@/config/communes";
import { formatNumber, formatPercent, listInSpanish } from "@/lib/format";
import { getAdmission, getEnrollmentGuide } from "@/lib/repositories";
import { getSchoolCards } from "@/lib/school-cards";
import {
  compareWithSimilar,
  gradeLabels,
  regionGap,
  tens,
} from "@/lib/schools";
import { communeMetadata } from "@/lib/seo";

export async function generateMetadata({
  params,
}: PageProps<"/[comuna]/colegios">): Promise<Metadata> {
  const { comuna } = await params;
  return communeMetadata(comuna, {
    path: "/colegios",
    title: "Colegios: cupos y resultados",
    description: (name) =>
      `Colegios de ${name}: cupos, Simce, PAES, categoría de la Agencia de Calidad y especialidades técnicas, con lo que significa cada dato.`,
    feature: "schools",
  });
}

/** Qué mirar al elegir: un puntaje solo no dice si un colegio es bueno. */
const tips = [
  {
    title: "La comparación, más que el puntaje",
    body: "El puntaje depende mucho de la situación de las familias. «Más alto» frente a colegios similares dice más del trabajo del colegio que un número solo.",
  },
  {
    title: "Varios años, no uno",
    body: "Un curso chico puede subir o bajar mucho de un año a otro. Fíjate en si se mantiene.",
  },
  {
    title: "Cómo se vive",
    body: "Convivencia, participación y autoestima salen de lo que responden estudiantes, familias y docentes. Pesan tanto como la prueba.",
  },
  {
    title: "Asistencia y retiro",
    body: "Un colegio que retiene a sus estudiantes está haciendo algo bien, aunque no aparezca en el puntaje.",
  },
  {
    title: "Qué pasa después de 4° medio",
    body: "Mira cuántos siguen estudiando y, en los colegios técnicos, cuántos obtienen su título. También aquí importa la comparación con colegios similares.",
  },
  {
    title: "Apoyos y especialidades",
    body: "Si tu hija o hijo necesita apoyos para aprender, pregunta por el Programa de Integración Escolar (PIE). Si le interesa un oficio, busca los colegios por especialidad.",
  },
  {
    title: "La categoría de la Agencia",
    body: "Resume tres años y varios indicadores. Sirve para saber qué preguntarle al colegio, no para descartarlo de entrada.",
  },
  {
    title: "Conócelo",
    body: "Ninguna tabla reemplaza una visita. Pregunta cómo es un día de clases, qué hacen cuando alguien se atrasa y cómo se comunican con las familias.",
  },
];

export default async function ColegiosPage({
  params,
}: PageProps<"/[comuna]/colegios">) {
  const { comuna } = await params;
  const commune = getCommune(comuna);
  if (!commune) notFound();
  const [data, admission, guide] = await Promise.all([
    getSchoolCards(commune.id),
    getAdmission(commune.id),
    getEnrollmentGuide(commune.id),
  ]);
  if (!data) return <FeatureUnavailable commune={commune} title="Colegios" />;

  const { cards, results, reference, outcomes, performance, profiles } = data;
  const schools = cards.map((c) => c.school);
  const bySector = cards.some((c) => c.sector);
  const base = `/${commune.id}`;
  const actions = [
    {
      href: "#buscar",
      icon: SearchIcon,
      title: "Busca tu colegio",
      detail: bySector
        ? "Por nombre, curso, sector o taller"
        : "Por nombre, calle, curso o taller",
    },
    {
      href: `${base}/colegios/comparar`,
      icon: ArrowLeftRightIcon,
      title: "Compara dos colegios",
      detail: "Sus datos, lado a lado",
    },
    {
      href: `${base}/colegios/ranking`,
      icon: ListOrderedIcon,
      title: "Mira el ranking",
      detail: "Por Simce, PAES, convivencia y más",
    },
    ...(guide
      ? [
          {
            href: "#postular",
            icon: ClipboardListIcon,
            title: `Pide un cupo para ${guide.year}`,
            detail: "Paso a paso y con los enlaces oficiales",
          },
        ]
      : []),
  ];

  const students = results.reduce((sum, r) => sum + r.students, 0);
  const free = schools.filter((s) => s.monthlyFee === "gratuito").length;
  const awarded = results.filter((r) => r.excellence).length;
  const similar = compareWithSimilar(results);
  const measured = similar.mayor + similar.similar + similar.menor;
  const gaps = reference.simce.map((s) => s.region - s.commune);
  const scale = tens(
    reference.simce.flatMap((s) => [s.commune, s.region]),
    200,
    300
  );
  /* La comuna va bajo la región, pero no frente a familias parecidas. */
  const changes =
    gaps.every((g) => g > 0) && similar.mayor + similar.similar > similar.menor;
  const technical = schools.filter((s) => s.specialties.length > 0);
  const specialties = [...new Set(technical.flatMap((s) => s.specialties))].sort(
    (a, b) => a.localeCompare(b, "es")
  );

  return (
    <div className="mx-auto max-w-6xl px-4 py-12">
      <BreadcrumbJsonLd commune={commune} path="/colegios" />
      <SectionHeader
        level="h1"
        icon="colegios"
        eyebrow="Educación"
        title={`Los colegios de ${commune.name}`}
        description="Qué cupos tienen, cómo les va y cómo se vive en cada uno, con los datos oficiales y lo que significan."
      />
      <ul className="mb-6 grid gap-px overflow-hidden rounded-lg border bg-border sm:grid-cols-2">
        {actions.map(({ href, icon: Icon, title, detail }) => (
          <li key={href} className="sm:last:odd:col-span-2">
            <Link
              href={href}
              className="group flex h-full min-h-16 items-center gap-3 bg-card px-4 py-3 hover:bg-accent"
            >
              <span className="flex size-10 shrink-0 items-center justify-center rounded-md bg-primary text-primary-foreground">
                <Icon aria-hidden="true" className="size-5" />
              </span>
              <span className="min-w-0 flex-1">
                <span className="block font-display text-lg leading-tight font-bold text-primary group-hover:underline">
                  {title}
                </span>
                <span className="block text-sm text-muted-foreground">
                  {detail}
                </span>
              </span>
              <ChevronRightIcon
                aria-hidden="true"
                className="size-5 shrink-0 text-muted-foreground"
              />
            </Link>
          </li>
        ))}
      </ul>
      <PageIndex
        items={[
          { href: "#resumen", label: "La comuna completa" },
          { href: "#categoria", label: "Agencia de Calidad" },
          { href: "#despues", label: "Después de 4° medio" },
          ...(admission
            ? [{ href: "#fechas", label: "Fechas de admisión" }]
            : []),
          { href: "#tecnicos", label: "Colegios técnicos" },
          { href: "#que-mirar", label: "Qué mirar" },
          { href: "#fuentes", label: "Fuentes y límites" },
        ]}
      />

      <section id="resumen" className="scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">La comuna completa</h2>
        <dl className="mt-4 -mb-px grid grid-cols-2 overflow-hidden rounded-lg border bg-card lg:grid-cols-4">
          {[
            [formatNumber(students), "estudiantes en 2026"],
            [String(schools.length), "colegios funcionando"],
            [String(free), "gratuitos"],
            [String(awarded), "con excelencia académica"],
          ].map(([value, label], i) => (
            <div
              key={label}
              className={`flex flex-col-reverse justify-end px-5 py-4 ${i % 2 ? "" : "border-r"} ${i < 2 ? "border-b lg:border-b-0" : ""} lg:border-r lg:last:border-r-0`}
            >
              <dt className="text-sm text-muted-foreground">{label}</dt>
              <dd className="text-3xl font-semibold text-primary">{value}</dd>
            </div>
          ))}
        </dl>

        <div className="mt-6 grid grid-cols-1 items-start gap-6 lg:grid-cols-2">
          <div className="rounded-lg border bg-card p-5 sm:p-6">
            <h3 className="text-xl font-bold text-primary">
              ¿Cómo le va a la comuna en el Simce?
            </h3>
            <p className="mt-2 text-sm text-muted-foreground">
              En {reference.simceYear} {regionGap(gaps, commune.region)}.
            </p>
            <CompareDots
              className="mt-3"
              rowHeader="Curso y prueba"
              communeName={commune.name}
              regionLabel="Región"
              caption={`Puntaje Simce ${reference.simceYear} de ${commune.name} y de la ${commune.region}.`}
              format={(v) => String(v)}
              min={scale.min}
              max={scale.max}
              rows={reference.simce.map((s) => ({
                id: `${s.grade}-${s.subject}`,
                label: `${s.subject === "reading" ? "Lectura" : "Matemática"} ${gradeLabels[s.grade]}`,
                commune: s.commune,
                region: s.region,
              }))}
            />
            <p className="mt-2 text-xs text-muted-foreground">
              La escala del dibujo va de {scale.min} a {scale.max} puntos.
            </p>
          </div>

          <div className="space-y-6">
            <div className="rounded-lg border bg-card p-5 sm:p-6">
              <h3 className="text-xl font-bold text-primary">
                ¿Y frente a colegios con familias parecidas?
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                {changes && "Aquí la foto cambia. "}
                Hay colegios que logran más que otros en la misma situación, y
                otros que necesitan apoyo.
              </p>
              <WholeBar
                className="mt-4"
                caption={`Resultados Simce ${reference.simceYear} de los colegios de la comuna frente a colegios del mismo grupo socioeconómico.`}
                parts={[
                  { id: "mayor", label: "Más alto que colegios similares", value: similar.mayor, amount: `${similar.mayor} resultados` },
                  { id: "similar", label: "Similar", value: similar.similar, amount: `${similar.similar} resultados` },
                  { id: "menor", label: "Más bajo", value: similar.menor, amount: `${similar.menor} resultados` },
                ]}
              />
              <p className="mt-2 text-xs text-muted-foreground">
                {measured} resultados: cada curso y prueba de cada colegio cuenta
                por separado. La comparación la hace la Agencia de Calidad.
              </p>
            </div>
            <div className="rounded-lg border bg-card p-5 sm:p-6">
              <h3 className="text-xl font-bold text-primary">
                Apoyos y especialidades
              </h3>
              <p className="mt-2 text-sm text-muted-foreground">
                <strong className="text-foreground">
                  {schools.filter((s) => s.integration).length} colegios
                </strong>{" "}
                tienen Programa de Integración Escolar (PIE), con apoyos para
                aprender.{" "}
                <strong className="text-foreground">{technical.length}</strong>{" "}
                enseñan una especialidad técnica: {listInSpanish(specialties)}.
              </p>
              <a
                href="#tecnicos"
                className="mt-2 inline-flex min-h-11 items-center text-sm font-semibold text-brand-teal-ink underline underline-offset-4"
              >
                Ver qué enseña cada colegio técnico
              </a>
            </div>
          </div>
        </div>
      </section>

      <PerformanceSection
        performance={performance}
        communeName={commune.name}
      />

      <AfterSchool
        outcomes={outcomes}
        schools={schools}
        admission={admission}
        communeName={commune.name}
        regionName={commune.region}
      />

      <TechnicalSection cards={cards} links={data.technicalLinks} />

      {guide && (
        <EnrollmentSection
          guide={guide}
          profiles={profiles}
          communeName={commune.name}
          regionName={commune.region}
        />
      )}

      <section id="que-mirar" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">
          Qué mirar para saber si es un buen colegio
        </h2>
        <ul className="mt-4 grid gap-x-10 gap-y-5 sm:grid-cols-2">
          {tips.map((tip) => (
            <li key={tip.title} className="border-l-4 border-brand-amber pl-4">
              <h3 className="font-bold text-primary">{tip.title}</h3>
              <p className="mt-1 text-sm text-muted-foreground">{tip.body}</p>
            </li>
          ))}
        </ul>
      </section>

      <section id="buscar" className="mt-14 scroll-mt-24">
        <h2 className="mb-4 text-2xl font-bold md:text-3xl">Busca tu colegio</h2>
        {commune.features.realMap && (
          <p className="-mt-2 mb-4 text-muted-foreground">
            ¿Prefieres uno cerca de tu casa?{" "}
            <Link
              href={`${base}/mapa#colegios`}
              className="inline-flex min-h-9 items-center font-semibold text-brand-teal-ink underline underline-offset-4"
            >
              Mira los colegios en el mapa
            </Link>
          </p>
        )}
        <SchoolExplorer
          cards={cards}
          years={data.years}
          base={base}
          hasMap={commune.features.realMap}
        />
      </section>

      <section id="fuentes" className="mt-14 scroll-mt-24">
        <h2 className="text-2xl font-bold md:text-3xl">Fuentes y límites</h2>
        <ul className="mt-3 max-w-3xl list-disc space-y-1.5 pl-5 text-sm text-muted-foreground">
          <li>
            El ranking ordena por un dato a la vez. No los sumamos en un puntaje
            total ni ordenamos por categoría. La lectura de los datos es de MiComuna360 y no
            compromete a la Agencia de Calidad ni al Ministerio de Educación.
          </li>
          <li>
            Un puntaje no aparece si lo rindieron muy pocos estudiantes o si la
            Agencia lo marcó como no representativo. La PAES se muestra desde
            10 egresados.
          </li>
          <li>
            Cuántos siguen estudiando es un cálculo de MiComuna360 con las
            bases públicas del ministerio y el método del informe oficial del
            SIES; no es una cifra oficial por colegio. Cuenta a quienes se
            matricularon en una carrera al año siguiente de egresar, y se
            publica desde 30 egresados.
          </li>
          <li>
            Ahí «más alto» y «más bajo» se comparan con colegios de la región
            con la misma enseñanza y el mismo grupo socioeconómico, y aparecen
            solo si la diferencia es mayor que la que daría el azar.
          </li>
          <li>
            La educación de adultos va aparte: de quienes egresaron en{" "}
            {outcomes.cohort}, siguió estudiando el{" "}
            {formatPercent(outcomes.adults.commune)} (
            {formatPercent(outcomes.adults.region)} en la región).
          </li>
          <li>
            «Excelencia académica» es el reconocimiento SNED del ministerio
            para 2026-2027. «Estudiantes prioritarios» son los que reciben la
            subvención preferencial por la situación de su familia.
          </li>
          <li>
            Los cupos son de la postulación para {profiles.year} y las listas de
            espera, de {profiles.listYear}: lo último publicado. No restamos
            quienes entraron de los cupos, porque hay cupos reservados.
          </li>
          <li>
            Talleres, deportes y apoyos los declara cada colegio. En los colegios
            técnicos nombramos solo empresas e instituciones que recibieron a
            tres estudiantes o más, nunca a personas. Lo que cuentan sus sitios
            web va con su enlace; si no encontramos nada publicado, no quiere
            decir que no exista.
          </li>
        </ul>
        <div className="mt-5">
          <SchoolSources communeId={commune.id} data={data} />
        </div>
        <p className="mt-3 flex flex-wrap gap-x-6">
          {[
            ["colegios.csv", "Descargar todos los colegios (CSV)"],
            ["cupos-colegios.csv", "Descargar los cupos por curso (CSV)"],
          ].map(([file, label]) => (
            <a
              key={file}
              href={`${base}/descargas/${file}`}
              download
              className="inline-flex min-h-11 items-center text-sm font-semibold text-brand-teal-ink underline underline-offset-4"
            >
              {label}
            </a>
          ))}
        </p>
      </section>
    </div>
  );
}
