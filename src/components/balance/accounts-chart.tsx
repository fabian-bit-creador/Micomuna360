import { formatClp, formatClpCompact } from "@/lib/format";
import type { CommuneBalance } from "@/types";

/**
 * Lo que entró y lo que se gastó cada año, con las dos barras en la misma
 * escala y la cifra escrita. La lista es también la alternativa accesible.
 */
export function AccountsChart({
  accounts,
}: {
  accounts: CommuneBalance["accounts"];
}) {
  const max = Math.max(...accounts.flatMap((a) => [a.incomeK, a.spendingK]));
  return (
    <ul className="divide-y border-y">
      {accounts.map((a) => {
        const result = (a.incomeK - a.spendingK) * 1000;
        return (
          <li key={a.year} className="py-4">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h4 className="text-lg font-bold text-primary">{a.year}</h4>
              <p className="text-sm text-muted-foreground">
                {result >= 0 ? "Quedaron" : "Faltaron"}{" "}
                <strong className="text-foreground">
                  {formatClpCompact(Math.abs(result))}
                </strong>
              </p>
            </div>
            <dl className="mt-2 space-y-1.5 text-sm">
              {[
                { label: "Entró", value: a.incomeK, fill: "bg-[var(--chart-2)]" },
                { label: "Se gastó", value: a.spendingK, fill: "bg-[var(--chart-1)]" },
              ].map((row) => (
                <div
                  key={row.label}
                  className="grid grid-cols-[4.5rem_minmax(0,1fr)] items-center gap-x-3 sm:grid-cols-[4.5rem_minmax(0,1fr)_9.5rem]"
                >
                  <dt>{row.label}</dt>
                  <dd className="contents">
                    <span aria-hidden="true" className="h-3.5">
                      <span
                        className={`block h-full rounded-r-[4px] ${row.fill}`}
                        style={{ width: `${(row.value / max) * 100}%` }}
                      />
                    </span>
                    <span className="col-start-2 text-left font-semibold text-primary tabular-nums sm:col-start-3 sm:text-right">
                      <span aria-hidden="true">
                        {formatClpCompact(row.value * 1000)}
                      </span>
                      <span className="sr-only">{formatClp(row.value * 1000)}</span>
                    </span>
                  </dd>
                </div>
              ))}
            </dl>
          </li>
        );
      })}
    </ul>
  );
}
