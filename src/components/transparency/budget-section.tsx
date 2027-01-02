import { ExternalLinkIcon, HeartPulseIcon } from "lucide-react";

import { BarList } from "@/components/data/bar-list";
import { BudgetProgress } from "@/components/data/budget-progress";
import {
  ExecutionLegend,
  ExecutionMeter,
} from "@/components/data/execution-meter";
import { WholeBar } from "@/components/data/whole-bar";
import { SourceBadge } from "@/components/shared/source-badge";
import { PerScale, perScale } from "@/components/transparency/per-scale";
import { Card, CardContent } from "@/components/ui/card";
import { budgetWords, highlighted } from "@/lib/budget";
import {
  formatClp,
  formatClpCompact,
  formatDate,
  formatPercent,
} from "@/lib/format";
import type {
  BudgetDocumentIndexRow,
  BudgetLine,
  BudgetReading,
  DataSource,
} from "@/types";

interface BudgetSectionProps {
  lines: BudgetLine[];
  documents: BudgetDocumentIndexRow[];
  /** Qué mide el informe de esta comuna y cómo se comprobó. */
  reading: BudgetReading | null;
  source: DataSource | null;
}

/** El informe trabaja en miles de pesos; la página muestra pesos. */
const pesos = (thousands: number) => thousands * 1000;

/** Parte del año transcurrida a la fecha de corte (0–1). */
function elapsedYear(iso: string): number {
  const date = new Date(`${iso}T12:00:00Z`);
  const start = Date.UTC(date.getUTCFullYear(), 0, 1);
  const end = Date.UTC(date.getUTCFullYear() + 1, 0, 1);
  return (date.getTime() - start + 12 * 3_600_000) / (end - start);
}

/**
 * El presupuesto explicado: cuánto había, cuánto se comprometió o gastó y
 * cuánto se pagó, de dónde viene la plata y cómo va la salud municipal. Todo
 * sale del informe más reciente con cifras verificadas; sin él, no se muestra.
 */
export function BudgetSection({
  lines,
  documents,
  reading,
  source,
}: BudgetSectionProps) {
  if (lines.length === 0 || !reading) return null;
  const words = budgetWords(reading.basis);

  const cutoff = lines.map((l) => l.cutoffDate).sort().at(-1)!;
  const ofCutoff = lines.filter((l) => l.cutoffDate === cutoff);
  const find = (
    area: BudgetLine["area"],
    flow: BudgetLine["flow"],
    code: string
  ) =>
    ofCutoff.find((l) => l.area === area && l.flow === flow && l.code === code);
  const rowsOf = (area: BudgetLine["area"], flow: BudgetLine["flow"]) =>
    ofCutoff.filter(
      (l) => l.area === area && l.flow === flow && l.level === "subtitulo"
    );

  const spending = find("municipal", "gastos", "215");
  const income = find("municipal", "ingresos", "115");
  if (!spending || !income) return null;

  const elapsed = elapsedYear(cutoff);
  const cutoffText = formatDate(cutoff);
  const monthText = cutoffText.replace(/^\d+ de /, "");

  /* Crecimiento del presupuesto y cuánto de él es caja del año anterior. */
  const openingCash = find("municipal", "ingresos", "115-15");
  const growthK = spending.currentK - spending.initialK;
  const cashGrowthK = openingCash
    ? openingCash.currentK - openingCash.initialK
    : 0;

  const spendingItems = rowsOf("municipal", "gastos")
    .filter((l) => l.currentK > 0)
    .sort((a, b) => b.currentK - a.currentK)
    .map((l) => ({
      id: l.id,
      label: l.label,
      budgeted: pesos(l.currentK),
      committed: pesos(l.committedK),
      paid: pesos(l.paidK),
      note: l.note,
    }));

  /* Lo que se reconoce en la calle y los aportes, en una misma escala. */
  const everyday = [
    { title: "Lo que ves en la calle", rows: highlighted(ofCutoff, "calle") },
    { title: "Aportes y ayudas", rows: highlighted(ofCutoff, "aportes") },
  ].filter((g) => g.rows.length > 0);
  const everydayMax = Math.max(
    ...everyday.flatMap((g) => g.rows.map((l) => l.committedK)),
    1
  );

  /* De dónde viene: presupuesto aprobado, agrupado en lenguaje simple. */
  const fcm = find("municipal", "ingresos", "115-08-03");
  const initialOf = (code: string) =>
    find("municipal", "ingresos", code)?.initialK ?? 0;
  const origins = [
    {
      id: "fcm",
      label: "Fondo Común Municipal",
      value: fcm?.initialK ?? 0,
    },
    {
      id: "tributos",
      label: "Impuestos y derechos que se pagan en la comuna",
      value: initialOf("115-03"),
    },
    {
      id: "estado",
      label: "Transferencias del Estado",
      value: initialOf("115-05") + initialOf("115-13"),
    },
  ];
  const originsKnown = origins.reduce((sum, o) => sum + o.value, 0);
  origins.push({
    id: "resto",
    label: "Todo lo demás (multas, intereses, caja inicial y otros)",
    value: income.initialK - originsKnown,
  });
  const originItems = origins.map((o) => ({
    id: o.id,
    label: o.label,
    value: pesos(o.value),
    amount: formatClpCompact(pesos(o.value)),
    exact: formatClp(pesos(o.value)),
    detail: `${perScale(o.value, income.initialK)} de cada $100.000`,
  }));

  /* Área de salud: presupuesto propio, con su propio origen. */
  const health = find("salud", "gastos", "215");
  const healthIncome = find("salud", "ingresos", "115");
  const fromHealthService = find("salud", "ingresos", "115-05-03-006");
  const fromMunicipality = find("salud", "ingresos", "115-05-03-101");
  const healthItems = rowsOf("salud", "gastos")
    .filter((l) => l.currentK > 0)
    .sort((a, b) => b.currentK - a.currentK)
    .map((l) => ({
      id: l.id,
      label: l.label,
      budgeted: pesos(l.currentK),
      committed: pesos(l.committedK),
      paid: pesos(l.paidK),
      note: l.note,
    }));

  const docs = [...new Set(ofCutoff.map((l) => l.documentId))]
    .map((id) => documents.find((d) => d.id === id))
    .filter((d): d is BudgetDocumentIndexRow => Boolean(d));

  return (
    <section id="presupuesto" className="scroll-mt-24">
      <h2 className="text-2xl font-bold md:text-3xl">El presupuesto, en simple</h2>
      <p className="mt-2 max-w-3xl text-sm text-muted-foreground">
        Así iba la plata del municipio al {cutoffText}, cuando había pasado{" "}
        {Math.round(elapsed * 100) === 50
          ? "la mitad"
          : `el ${formatPercent(elapsed * 100)}`}{" "}
        del año. De cada $100.000 disponibles,{" "}
        <strong className="text-foreground">
          ya se habían {words.done}{" "}
          {perScale(spending.committedK, spending.currentK)}
        </strong>{" "}
        y{" "}
        <strong className="text-foreground">
          pagado {perScale(spending.paidK, spending.currentK)}
        </strong>
        .
      </p>

      {/* Cifras principales */}
      <Card className="mt-4 py-6">
        <CardContent className="px-6">
          <p className="text-sm font-semibold text-muted-foreground">
            Presupuesto municipal disponible en {spending.year}
          </p>
          <p className="mt-1 text-4xl font-semibold text-primary md:text-5xl">
            <span aria-hidden="true">
              {formatClpCompact(pesos(spending.currentK))}
            </span>
            <span className="sr-only">{formatClp(pesos(spending.currentK))}</span>
          </p>
          <p className="mt-1 text-sm text-muted-foreground">
            Aprobado al inicio del año:{" "}
            {formatClpCompact(pesos(spending.initialK))}
          </p>
          <BudgetProgress
            className="mt-6"
            budgeted={pesos(spending.currentK)}
            committed={pesos(spending.committedK)}
            paid={pesos(spending.paidK)}
            elapsed={elapsed}
            cutoffText={cutoffText}
            words={words}
          />
          {growthK > 0 && (
            <p className="mt-5 border-t pt-4 text-sm text-muted-foreground">
              ¿Por qué hay más plata que la aprobada? El presupuesto se
              modifica durante el año: esta vez creció{" "}
              {formatClpCompact(pesos(growthK))}.
              {cashGrowthK > 0 &&
                ` De ese aumento, ${formatClpCompact(pesos(cashGrowthK))} es dinero que quedó en caja al terminar el año anterior.`}
            </p>
          )}
        </CardContent>
      </Card>

      {/* En qué se fue cada $100.000 pagados */}
      <Card className="mt-4 py-6">
        <CardContent className="px-6">
          <h3 className="text-xl font-bold text-primary">
            ¿En qué se fue cada $100.000 pagados?
          </h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Entre el 1 de enero y el {cutoffText}, el municipio pagó{" "}
            {formatClpCompact(pesos(spending.paidK))}. Si hubieran sido
            $100.000, así se habrían repartido:
          </p>
          <PerScale
            className="mt-5"
            caption={`De cada $100.000 pagados por el municipio entre enero y el ${cutoffText}, cuánto fue a cada tipo de gasto.`}
            parts={rowsOf("municipal", "gastos")
              .filter((l) => l.paidK > 0)
              .map((l) => ({ id: l.id, label: l.label, value: pesos(l.paidK) }))}
          />
          <aside
            aria-labelledby="antes-de-comparar"
            className="mt-6 rounded-lg bg-accent px-4 py-3 text-sm"
          >
            <h4 id="antes-de-comparar" className="font-bold text-primary">
              Antes de comparar
            </h4>
            <ul className="mt-2 space-y-1.5 text-muted-foreground">
              <li>
                <strong className="text-foreground">Mira el período.</strong>{" "}
                Son pagos de enero a {monthText}, no del año completo: compara
                con el mismo período de otro año.
              </li>
              <li>
                <strong className="text-foreground">
                  Pagado no es lo mismo que presupuestado.
                </strong>{" "}
                El presupuesto es lo que se puede gastar; lo pagado es lo que
                ya salió de la caja.
              </li>
              <li>
                <strong className="text-foreground">
                  Revisa el documento de origen.
                </strong>{" "}
                Los informes oficiales están en{" "}
                <a
                  href="#informes-oficiales"
                  className="font-semibold text-brand-teal-ink underline underline-offset-4"
                >
                  cómo leer estas cifras
                </a>
                .
              </li>
            </ul>
          </aside>
        </CardContent>
      </Card>

      {/* En qué se está usando */}
      <Card className="mt-4 py-6">
        <CardContent className="px-6">
          <h3 className="text-xl font-bold text-primary">¿En qué se está usando?</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Cada barra es el presupuesto disponible para ese tipo de gasto.
          </p>
          <div className="mt-3">
            <ExecutionLegend showElapsed words={words} />
          </div>
          <ExecutionMeter
            className="mt-3"
            elapsed={elapsed}
            words={words}
            caption={`Presupuesto municipal ${words.done} y pagado por tipo de gasto al ${cutoffText}.`}
            items={spendingItems}
          />
        </CardContent>
      </Card>

      {/* Gastos que el vecino reconoce */}
      {everyday.length > 0 && (
        <Card className="mt-4 py-6">
          <CardContent className="px-6">
            <h3 className="text-xl font-bold text-primary">
              ¿Cuánto cuesta lo que ves todos los días?
            </h3>
            <p className="mt-1 max-w-3xl text-sm text-muted-foreground">
              Lo {words.done} entre enero y {monthText}. Bajo cada nombre,
              cuánto es de cada $100.000 que lleva {words.done} el municipio.
            </p>
            <div className="mt-5 grid items-start gap-x-10 gap-y-8 lg:grid-cols-2">
              {everyday.map((group) => (
                <div key={group.title}>
                  <h4 className="mb-2 font-bold text-foreground">
                    {group.title}
                  </h4>
                  <BarList
                    caption={`${group.title}: lo ${words.done} entre enero y ${monthText}.`}
                    max={everydayMax}
                    items={group.rows.map((l) => ({
                      id: l.id,
                      label: l.label,
                      value: l.committedK,
                      amount: formatClpCompact(pesos(l.committedK)),
                      detail: `${perScale(l.committedK, spending.committedK)} de cada $100.000`,
                    }))}
                  />
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* De dónde viene */}
      <Card className="mt-4 py-6">
        <CardContent className="px-6">
          <h3 className="text-xl font-bold text-primary">¿De dónde viene la plata?</h3>
          <p className="mt-1 text-sm text-muted-foreground">
            Origen del presupuesto aprobado para {spending.year} (
            {formatClpCompact(pesos(income.initialK))}).
          </p>
          <WholeBar
            className="mt-5"
            caption={`Origen del presupuesto municipal aprobado para ${spending.year}.`}
            parts={originItems}
          />
          {fcm && (
            <p className="mt-5 rounded-lg bg-muted px-4 py-3 text-sm text-muted-foreground">
              <strong className="text-foreground">
                ¿Qué es el Fondo Común Municipal?
              </strong>{" "}
              Es un fondo solidario entre todas las comunas de Chile: cada una
              aporta parte de lo que recauda y el fondo se reparte con
              criterios que favorecen a las que recaudan menos por su cuenta.
              Por eso las comunas con menos comercio, industria y propiedades
              con contribuciones dependen más de él.
            </p>
          )}
        </CardContent>
      </Card>

      {/* Salud municipal */}
      {health && healthIncome && (
        <Card className="mt-4 py-6">
          <CardContent className="px-6">
            <div className="flex items-start gap-4">
              <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-brand-teal/15 text-brand-teal-ink">
                <HeartPulseIcon className="size-6" />
              </span>
              <div>
                <h3 className="text-xl font-bold text-primary">
                  La salud municipal tiene su propio presupuesto
                </h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Los centros de salud que administra el municipio llevan una
                  cuenta aparte:{" "}
                  <strong className="text-foreground">
                    {formatClpCompact(pesos(health.currentK))}
                  </strong>{" "}
                  disponibles en el año, de los que al {cutoffText} se había{" "}
                  {words.done} {perScale(health.committedK, health.currentK)} y
                  pagado {perScale(health.paidK, health.currentK)} de cada $100.000.
                </p>
                {fromHealthService && fromMunicipality && (
                  <p className="mt-2 text-sm text-muted-foreground">
                    De cada $100.000 del presupuesto aprobado para salud,{" "}
                    <strong className="text-foreground">
                      {perScale(fromHealthService.initialK, healthIncome.initialK)}{" "}
                      vienen del Servicio de Salud
                    </strong>{" "}
                    (aportes del Estado) y{" "}
                    {perScale(fromMunicipality.initialK, healthIncome.initialK)}{" "}
                    los pone el municipio.
                  </p>
                )}
              </div>
            </div>
            <details className="mt-4">
              <summary className="cursor-pointer text-sm font-semibold text-brand-teal-ink">
                Ver en qué se usa el presupuesto de salud
              </summary>
              <ExecutionLegend showElapsed words={words} />
              <ExecutionMeter
                className="mt-4"
                elapsed={elapsed}
                words={words}
                caption={`Presupuesto de salud municipal ${words.done} y pagado por tipo de gasto al ${cutoffText}.`}
                items={healthItems}
              />
            </details>
          </CardContent>
        </Card>
      )}

      {reading.outside && (
        <div className="mt-4 rounded-lg border-l-4 border-brand-amber bg-card px-5 py-4 text-sm">
          <h3 className="font-bold text-primary">
            Lo que no está en este presupuesto
          </h3>
          <p className="mt-1 max-w-3xl text-muted-foreground">
            {reading.outside.text}
          </p>
          <a
            href={reading.outside.url}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-1 inline-flex min-h-11 items-center gap-1.5 font-semibold text-brand-teal-ink underline-offset-4 hover:underline"
          >
            {reading.outside.linkLabel}
            <ExternalLinkIcon aria-hidden="true" className="size-3.5" />
          </a>
        </div>
      )}

      {/* Cómo leer y cómo verificamos */}
      <details
        id="como-leer"
        className="mt-4 scroll-mt-24 rounded-lg border bg-card px-5 py-4"
      >
        <summary className="cursor-pointer text-sm font-semibold">
          Cómo leer estas cifras y cómo las verificamos
        </summary>
        <div className="mt-3 space-y-3 text-sm text-muted-foreground">
          <p>
            <strong className="text-foreground">{words.doneTitle}</strong>{" "}
            {words.meaning} <strong className="text-foreground">Pagado</strong>{" "}
            es lo que efectivamente salió de la caja. La marca vertical indica
            cuánto del año había pasado: sirve de referencia, no es una meta.
            Que una partida vaya más atrás no significa por sí solo un problema:
            las obras se pagan por avance y muchas compras se concentran hacia
            el final del año.
          </p>
          {reading.checks.map((text) => (
            <p key={text}>{text}</p>
          ))}

          <div className="overflow-x-auto">
            <table className="w-full min-w-[36rem] text-left text-xs">
              <caption className="sr-only">
                Presupuesto municipal por tipo de gasto al {cutoffText}, en
                pesos.
              </caption>
              <thead className="border-b text-muted-foreground">
                <tr>
                  <th scope="col" className="py-2 pr-3 font-semibold">
                    Tipo de gasto (subtítulo)
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">
                    Aprobado
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">
                    Disponible
                  </th>
                  <th scope="col" className="py-2 pr-3 text-right font-semibold">
                    {words.doneTitle}
                  </th>
                  <th scope="col" className="py-2 text-right font-semibold">
                    Pagado
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y tabular-nums">
                {[...rowsOf("municipal", "gastos"), spending].map((l) => (
                  <tr
                    key={l.id}
                    className={l.level === "total" ? "font-bold text-foreground" : ""}
                  >
                    <th scope="row" className="py-1.5 pr-3 font-normal">
                      {l.level === "total" ? (
                        "Total"
                      ) : (
                        <>
                          {l.officialName}{" "}
                          <span className="text-muted-foreground">
                            ({l.code.replace("215-", "")})
                          </span>
                        </>
                      )}
                    </th>
                    <td className="py-1.5 pr-3 text-right">
                      {formatClp(pesos(l.initialK))}
                    </td>
                    <td className="py-1.5 pr-3 text-right">
                      {formatClp(pesos(l.currentK))}
                    </td>
                    <td className="py-1.5 pr-3 text-right">
                      {formatClp(pesos(l.committedK))}
                    </td>
                    <td className="py-1.5 text-right">
                      {formatClp(pesos(l.paidK))}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {docs.length > 0 && (
            /* Al seguir el enlace #informes-oficiales, el navegador abre el
               desplegable que lo contiene. */
            <ul id="informes-oficiales" className="flex flex-wrap gap-2 pt-1">
              {docs.map((doc) => (
                <li key={doc.id}>
                  <a
                    href={doc.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-h-8 items-center gap-1.5 rounded-full border px-3 text-xs font-semibold hover:bg-accent"
                  >
                    {doc.flowType === "gastos" ? "Gastos" : "Ingresos"} ·{" "}
                    {doc.area === "salud" ? "Salud" : "Municipal"} ·{" "}
                    {doc.monthName}
                    <ExternalLinkIcon className="size-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          )}
        </div>
      </details>

      {source && <SourceBadge source={source} className="mt-3" />}
    </section>
  );
}
