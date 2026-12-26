import { todayInChile } from "@/lib/sources";
import { cn } from "@/lib/utils";
import type { AdmissionProcess } from "@/types";

/* Son fechas sin hora: se leen en UTC para no correrlas un día. */
const month = (iso: string) =>
  new Intl.DateTimeFormat("es-CL", { month: "short", timeZone: "UTC" }).format(
    new Date(iso)
  );
const day = (iso: string) => String(Number(iso.slice(8, 10)));

/**
 * Próximas fechas de la admisión, en orden, y qué se pide para postular. La
 * página se regenera cada hora, así que las pasadas salen solas y la que está
 * en curso queda señalada.
 */
export function AdmissionDates({ admission }: { admission: AdmissionProcess }) {
  const today = todayInChile();
  return (
    <div
      id="fechas"
      className="mt-5 scroll-mt-24 rounded-lg border bg-card p-5 sm:p-6"
    >
      <h3 className="text-xl font-bold text-primary">
        Fechas de la admisión {admission.year}
      </h3>
      <ol className="mt-4 grid gap-x-8 sm:grid-cols-2">
        {admission.dates.map((d) => {
          const now = d.start <= today;
          return (
            <li key={d.id} className="flex items-center gap-4 border-t py-3">
              <time
                dateTime={d.start}
                className={cn(
                  "flex h-14 w-[4.5rem] shrink-0 flex-col items-center justify-center rounded-lg",
                  now
                    ? "bg-brand-amber text-brand-navy"
                    : "bg-accent text-accent-foreground"
                )}
              >
                <span className="font-display text-xl leading-none font-bold tabular-nums">
                  {d.start === d.end ? day(d.start) : `${day(d.start)}–${day(d.end)}`}
                </span>
                <span className="text-xs font-semibold uppercase">
                  {month(d.end)}
                </span>
              </time>
              <p className="min-w-0 text-sm">
                <span className="block font-semibold text-foreground">
                  {d.title}
                  {now && (d.start === d.end ? " (hoy)" : " (en curso)")}
                </span>
                {d.detail && (
                  <span className="text-muted-foreground">{d.detail}</span>
                )}
              </p>
            </li>
          );
        })}
      </ol>
      <p className="border-t pt-4 text-sm text-muted-foreground">
        {admission.requirement}
      </p>
    </div>
  );
}
