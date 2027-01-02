"use client";

import { useState } from "react";
import Link from "next/link";
import { ExternalLinkIcon, Share2Icon } from "lucide-react";

import { Choices } from "@/components/shared/choices";
import { perScale, SCALE } from "@/components/transparency/per-scale";
import { Button } from "@/components/ui/button";
import {
  accountYears,
  budgetYears,
  compareAccounts,
  compareBudgets,
  latestEstimate,
  measures,
  middleReading,
  readView,
  regionalMiddle,
  toggleCommune,
  type AccountsRow,
  type FinanceCommune,
  type Measure,
} from "@/lib/finances";
import {
  formatClp,
  formatClpCompact,
  formatDate,
  formatNumber,
  listInSpanish,
} from "@/lib/format";
import { shareSelection, useHashParams } from "@/lib/hash-params";
import type { RegionalFinances } from "@/types";

/* El mismo color que tiene cada ingreso en la página de transparencia. */
const parts = [
  {
    id: "own",
    label: "Recaudado por el municipio",
    short: "Recaudado",
    fill: "var(--series-2)",
  },
  {
    id: "commonFund",
    label: "Fondo Común Municipal",
    short: "Fondo Común",
    fill: "var(--series-1)",
  },
  {
    id: "other",
    label: "Transferencias y otros",
    short: "Otros",
    fill: "var(--series-3)",
  },
] as const;

/** En total, montos abreviados con el exacto para el lector de pantalla. */
function Money({ value, measure }: { value: number; measure: Measure }) {
  if (measure !== "total") return formatClp(value);
  return (
    <>
      <span aria-hidden="true">{formatClpCompact(value)}</span>
      <span className="sr-only">{formatClp(value)}</span>
    </>
  );
}

const Swatch = ({ fill }: { fill: string }) => (
  <span
    aria-hidden="true"
    className="size-3 shrink-0 rounded-sm"
    style={{ background: fill }}
  />
);

/** Nombre de la comuna, con su población cuando el monto se divide por ella. */
function CommuneName({
  commune,
  people,
}: {
  commune: FinanceCommune;
  people?: string;
}) {
  return (
    <div>
      <h3 className="text-base leading-tight font-bold">
        <Link
          href={`/${commune.id}/balance`}
          className="text-primary underline decoration-dotted underline-offset-4 hover:text-brand-teal-ink"
        >
          {commune.name}
        </Link>
      </h3>
      {people && <p className="text-xs text-muted-foreground">{people}</p>}
    </div>
  );
}

/* Nombre, barra y cifra; en el celular la barra va debajo, a todo el ancho. */
const rowClass =
  "grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 py-4 md:grid-cols-[11rem_minmax(0,1fr)_11.5rem] md:items-center md:gap-x-6";
const barClass =
  "relative order-3 col-span-2 h-5 md:order-none md:col-span-1 border-l border-input";
const valueClass =
  "text-right text-lg leading-tight font-bold text-primary tabular-nums";

/** Marca de referencia, con un borde claro para que se lea sobre la barra. */
function Mark({ at }: { at: number }) {
  return (
    <span
      className="absolute -inset-y-1.5 w-0.5 -translate-x-1/2 bg-foreground outline-2 outline-background"
      style={{ left: `${at}%` }}
    />
  );
}

function IncomeRow({
  row,
  measure,
  max,
  middle,
  people,
}: {
  row: AccountsRow;
  measure: Measure;
  max: number;
  middle: number | null;
  people?: string;
}) {
  return (
    <li className={rowClass}>
      <CommuneName commune={row.commune} people={people} />
      <div aria-hidden="true" className={barClass}>
        <div
          className="flex h-full gap-0.5 overflow-hidden rounded-r-[4px]"
          style={{ width: `${(row.income / max) * 100}%` }}
        >
          {parts.map(
            (p) =>
              row[p.id] > 0 && (
                <span
                  key={p.id}
                  title={`${row.commune.name}, ${p.label}: ${formatClp(row[p.id])}`}
                  style={{ flex: `${row[p.id]} 1 0`, background: p.fill }}
                />
              )
          )}
        </div>
        {middle !== null && <Mark at={(middle / max) * 100} />}
      </div>
      <p className={valueClass}>
        <Money value={row.income} measure={measure} />
      </p>
      <dl className="order-4 col-span-2 flex flex-wrap gap-x-5 gap-y-1 text-sm md:order-none md:col-span-2 md:col-start-2">
        {parts.map((p) => (
          <div key={p.id} className="flex items-center gap-1.5">
            <Swatch fill={p.fill} />
            <dt className="text-muted-foreground">{p.short}</dt>
            <dd className="font-semibold tabular-nums">
              <Money value={row[p.id]} measure={measure} />
            </dd>
          </div>
        ))}
      </dl>
    </li>
  );
}

function SpendingRow({ row, max }: { row: AccountsRow; max: number }) {
  const spent = row.spentPerPeso;
  if (spent === null) return null;
  return (
    <li className={rowClass}>
      <CommuneName commune={row.commune} />
      <div aria-hidden="true" className={barClass}>
        <div
          className="h-full rounded-r-[4px] bg-[var(--chart-1)]"
          style={{ width: `${(spent / max) * 100}%` }}
        />
        <Mark at={(1 / max) * 100} />
      </div>
      <div className="text-right">
        <p className={valueClass}>{perScale(spent, 1)}</p>
        <p className="text-sm text-muted-foreground">
          {row.result === 0 ? (
            "Cuadraron"
          ) : (
            <>
              {row.result > 0 ? "Quedaron " : "Faltaron "}
              <strong className="text-foreground">
                <Money value={Math.abs(row.result)} measure="total" />
              </strong>
            </>
          )}
        </p>
      </div>
    </li>
  );
}

/** Comunas elegidas que no tienen el dato, con su nombre y el motivo. */
function Missing({
  communes,
  children,
}: {
  communes: FinanceCommune[];
  children: (names: string) => string;
}) {
  if (communes.length === 0) return null;
  return (
    <p className="mt-4 border-l-4 border-brand-amber pl-4 text-sm text-muted-foreground">
      {children(listInSpanish(communes.map((c) => c.name)))}
    </p>
  );
}

const cellClass = "px-3 py-2.5 text-right tabular-nums";

/**
 * Comparador de finanzas municipales. Muestra lo que entró y lo que se gastó en
 * un año cerrado y, aparte, el presupuesto aprobado. Lo que el vecino elige va
 * en el fragmento de la URL (#medida=…&anio=…&comunas=…). Las comunas van en
 * orden alfabético: no hay puestos ni ganadores (ver `src/lib/finances.ts`).
 */
export function FinanceComparison({
  communes,
  regions,
}: {
  communes: FinanceCommune[];
  regions: RegionalFinances[];
}) {
  const { params, update } = useHashParams();
  const [shared, setShared] = useState("");

  const view = readView(params, communes);
  const { measure, year } = view;
  const unit = measures.find((m) => m.id === measure)!.unit;
  const chosen = view.communes;
  const many = chosen.length > 1;

  const accounts =
    year === null
      ? { rows: [], missing: chosen }
      : compareAccounts(chosen, year, measure);
  const middle =
    year === null ? null : regionalMiddle(regions, chosen, year, measure);
  const incomeMax = Math.max(
    ...accounts.rows.map((r) => r.income),
    middle?.value ?? 0,
    1
  );
  const spentMax = Math.max(
    ...accounts.rows.map((r) => r.spentPerPeso ?? 0),
    1
  );
  const budgets = budgetYears(communes).map((budgetYear) => ({
    year: budgetYear,
    ...compareBudgets(chosen, budgetYear, measure),
  }));

  const estimated = (commune: FinanceCommune, population: number) =>
    measure === "total"
      ? undefined
      : measure === "censada"
        ? `${formatNumber(commune.census.population)} personas censadas`
        : `${formatNumber(population)} habitantes`;

  const choose = (changes: Record<string, string>) => {
    update(changes);
    setShared("");
  };

  return (
    <div>
      <p role="status" className="sr-only">
        {chosen.length === 0
          ? "Ninguna comuna elegida"
          : `${listInSpanish(chosen.map((c) => c.name))}: cifras de ${year}, ${unit}`}
      </p>
      <div className="space-y-4 rounded-lg border bg-card p-4 sm:p-5">
        <div className="grid gap-4 md:grid-cols-[auto_auto] md:justify-start md:gap-x-10">
          <Choices
            label="Cómo mostrar la plata"
            options={measures.map(({ id, label }) => ({ id, label }))}
            value={measure}
            onChange={(id) => choose({ medida: id })}
          />
          {year !== null && (
            <Choices
              label="Año de las cuentas"
              options={accountYears(communes).map((y) => ({
                id: String(y),
                label: String(y),
              }))}
              value={String(year)}
              onChange={(id) => choose({ anio: id })}
            />
          )}
        </div>
        <div className="border-t pt-4">
          <Choices
            label="Comunas"
            options={communes.map(({ id, name }) => ({ id, label: name }))}
            values={chosen.map((c) => c.id)}
            onChange={(id) =>
              choose({ comunas: toggleCommune(view, communes, id) })
            }
          />
        </div>
      </div>

      {chosen.length === 0 ? (
        <p className="mt-8 rounded-lg border bg-card p-6 text-center">
          <strong className="block font-display text-xl text-primary">
            Elige al menos una comuna
          </strong>
          <span className="text-muted-foreground">
            Marca arriba las que quieras mirar lado a lado.
          </span>
        </p>
      ) : (
        <>
          <section aria-labelledby="ingresos" className="mt-10">
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div className="max-w-3xl">
                <h2 id="ingresos" className="text-2xl font-bold md:text-3xl">
                  Cuánto recibió {many ? "cada municipio" : "el municipio"} y de
                  dónde vino
                </h2>
                <p className="mt-1 text-muted-foreground">
                  Lo que entró durante {year},{" "}
                  {measure === "total"
                    ? "en total. Una comuna con más vecinos mueve más plata, pero también tiene más que atender."
                    : measure === "censada"
                      ? "dividido por las personas que contó el Censo 2024."
                      : `dividido por los habitantes que el INE estimaba para ${year}.`}
                </p>
              </div>
              <div className="flex items-center gap-3 lg:flex-row-reverse">
                <Button
                  variant="outline"
                  size="lg"
                  className="px-4 text-sm"
                  onClick={async () =>
                    setShared(
                      await shareSelection("Comparar finanzas municipales")
                    )
                  }
                >
                  <Share2Icon aria-hidden="true" />
                  Compartir
                </Button>
                <p role="status" className="text-sm text-muted-foreground">
                  {shared}
                </p>
              </div>
            </div>
            <ul className="mt-4 flex flex-wrap gap-x-5 gap-y-1.5 text-sm text-muted-foreground">
              {parts.map((p) => (
                <li key={p.id} className="flex items-center gap-1.5">
                  <Swatch fill={p.fill} />
                  {p.label}
                </li>
              ))}
              {middle && (
                <li className="flex items-center gap-1.5">
                  <span aria-hidden="true" className="h-4 w-0.5 bg-foreground" />
                  Comuna del medio de la región
                </li>
              )}
            </ul>
            <ul className="mt-3 divide-y border-y">
              {accounts.rows.map((row) => (
                <IncomeRow
                  key={row.commune.id}
                  row={row}
                  measure={measure}
                  max={incomeMax}
                  middle={middle?.value ?? null}
                  people={estimated(
                    row.commune,
                    row.commune.accounts.find((a) => a.year === year)!.population
                  )}
                />
              ))}
            </ul>
            {middle && accounts.rows.length > 0 && (
              <p className="mt-4 max-w-3xl">
                <strong>
                  La comuna del medio de la {middle.region} recibió{" "}
                  {formatClp(middle.value)} {unit}.
                </strong>{" "}
                {middleReading(accounts.rows, middle.value)}{" "}
                <span className="text-muted-foreground">
                  Si se ordenan las {middle.communes} comunas de la región, es la
                  que queda justo al centro.
                </span>
              </p>
            )}
            <Missing communes={accounts.missing}>
              {(names) => `Sin cifras oficiales de ${year}: ${names}.`}
            </Missing>
          </section>

          {accounts.rows.length > 0 && (
            <section aria-labelledby="gasto" className="mt-14">
              <h2 id="gasto" className="text-2xl font-bold md:text-3xl">
                Cuánto gastó por cada {formatClp(SCALE)} que entraron
              </h2>
              <p className="mt-1 max-w-3xl text-muted-foreground">
                La marca señala {formatClp(SCALE)}: si la barra la pasa, ese año se
                gastó más de lo que entró. No es lo mismo que la deuda, porque el
                gasto incluye compromisos ya recibidos que se pagan después.
              </p>
              <ul className="mt-3 divide-y border-y">
                {accounts.rows.map((row) => (
                  <SpendingRow key={row.commune.id} row={row} max={spentMax} />
                ))}
              </ul>
            </section>
          )}

          {budgets.map((b) => {
            const max = Math.max(...b.rows.map((r) => r.value), 1);
            return (
              <section
                key={b.year}
                aria-labelledby={`presupuesto-${b.year}`}
                className="mt-14"
              >
                <h2
                  id={`presupuesto-${b.year}`}
                  className="text-2xl font-bold md:text-3xl"
                >
                  El presupuesto que se aprobó para {b.year}
                </h2>
                <p className="mt-1 max-w-3xl text-muted-foreground">
                  Es el plan con que parte el año: lo que se espera recibir y
                  gastar. Durante el año se modifica, así que no se compara con
                  las cuentas de arriba.
                </p>
                {b.rows.length > 0 && (
                  <ul className="mt-3 divide-y border-y">
                    {b.rows.map(({ commune, budget, value }) => (
                      <li key={commune.id} className={rowClass}>
                        <CommuneName
                          commune={commune}
                          people={estimated(
                            commune,
                            latestEstimate(commune)?.population ?? 0
                          )}
                        />
                        <div aria-hidden="true" className={barClass}>
                          <div
                            className="h-full rounded-r-[4px] bg-[var(--chart-2)]"
                            style={{ width: `${(value / max) * 100}%` }}
                          />
                        </div>
                        <p className={valueClass}>
                          <Money value={value} measure={measure} />
                        </p>
                        <p className="order-4 col-span-2 text-sm text-muted-foreground md:order-none md:col-span-2 md:col-start-2">
                          {measure !== "total" && (
                            <>
                              <Money value={budget.totalK * 1000} measure="total" />{" "}
                              en total ·{" "}
                            </>
                          )}
                          <a
                            href={budget.documentUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-brand-teal-ink underline-offset-4 hover:underline"
                          >
                            {budget.documentName}
                            <ExternalLinkIcon
                              aria-hidden="true"
                              className="ml-1 inline size-3.5 -translate-y-px"
                            />
                          </a>
                          {budget.documentDate &&
                            `, del ${formatDate(budget.documentDate)}`}
                        </p>
                      </li>
                    ))}
                  </ul>
                )}
                <Missing communes={b.missing}>
                  {(names) =>
                    `No encontramos en una fuente oficial el presupuesto ${b.year} de ${names}. Cuando esté publicado, aparecerá aquí.`
                  }
                </Missing>
              </section>
            );
          })}

          {accounts.rows.length > 0 && (
            <section aria-labelledby="cifras" className="mt-14">
              <h2 id="cifras" className="text-2xl font-bold md:text-3xl">
                Las cifras exactas de {year}
              </h2>
              <p className="mt-1 max-w-3xl text-muted-foreground">
                En pesos de ese año, {unit}.
              </p>
              <div
                role="region"
                aria-label="Tabla con las cifras exactas"
                tabIndex={0}
                className="mt-3 overflow-x-auto rounded-lg border bg-card focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:outline-none"
              >
                <table className="w-full min-w-[46rem] text-sm">
                  <thead>
                    <tr className="border-b text-left">
                      <th scope="col" className="px-3 py-2.5 font-semibold">
                        Comuna
                      </th>
                      {[
                        "Entró",
                        "Recaudado",
                        "Fondo Común",
                        "Otros",
                        "Se gastó",
                        measure === "censada" ? "Censo 2024" : "Habitantes",
                      ].map((title) => (
                        <th
                          key={title}
                          scope="col"
                          className="px-3 py-2.5 text-right font-semibold"
                        >
                          {title}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {accounts.rows.map((row) => (
                      <tr key={row.commune.id}>
                        <th scope="row" className="px-3 py-2.5 text-left font-semibold">
                          {row.commune.name}
                        </th>
                        {[
                          row.income,
                          row.own,
                          row.commonFund,
                          row.other,
                          row.spending,
                        ].map((value, i) => (
                          <td key={i} className={cellClass}>
                            {formatClp(value)}
                          </td>
                        ))}
                        <td className={cellClass}>
                          {formatNumber(
                            measure === "censada"
                              ? row.commune.census.population
                              : row.commune.accounts.find((a) => a.year === year)!
                                  .population
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
}
