const TIME_ZONE = "America/Santiago";

/**
 * Los strings de solo-fecha ("2026-07-19") se interpretan como medianoche
 * UTC; anclamos al mediodía de Chile para no retroceder un día al formatear.
 */
function toDate(iso: string): Date {
  return new Date(iso.length === 10 ? `${iso}T12:00:00-04:00` : iso);
}

/** "5 de julio de 2026" */
export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    dateStyle: "long",
    timeZone: TIME_ZONE,
  }).format(toDate(iso));
}

/** "sáb 26 jul" */
export function formatShortDate(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    weekday: "short",
    day: "numeric",
    month: "short",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** Día del mes: "26" */
export function formatDay(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    day: "numeric",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** Día de la semana: "lunes" */
export function formatWeekday(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    weekday: "long",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** "diciembre de 2022" */
export function formatMonthYear(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    month: "long",
    year: "numeric",
    timeZone: TIME_ZONE,
  }).format(toDate(iso));
}

/** Mes corto: "jul" */
export function formatMonth(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    month: "short",
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** "10:00" (hora de Chile continental) */
export function formatTime(iso: string): string {
  return new Intl.DateTimeFormat("es-CL", {
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
    timeZone: TIME_ZONE,
  }).format(new Date(iso));
}

/** 98450 → "98.450" */
export function formatNumber(value: number): string {
  return new Intl.NumberFormat("es-CL").format(value);
}

/** "$310.686.761" — monto exacto en pesos chilenos. */
export function formatClp(amount: number): string {
  return new Intl.NumberFormat("es-CL", {
    style: "currency",
    currency: "CLP",
    maximumFractionDigits: 0,
  }).format(amount);
}

/**
 * "$310,7 millones" — monto redondeado para lectura rápida. El valor exacto
 * siempre debe quedar disponible en la tabla o en el título del elemento.
 */
export function formatClpCompact(amount: number): string {
  const millones = amount / 1_000_000;
  if (Math.abs(millones) >= 1000) {
    const miles = millones / 1000;
    return `$${miles.toLocaleString("es-CL", { maximumFractionDigits: 1 })} mil millones`;
  }
  if (Math.abs(millones) >= 1) {
    const shown = millones.toLocaleString("es-CL", { maximumFractionDigits: 1 });
    return `$${shown} ${shown === "1" ? "millón" : "millones"}`;
  }
  return formatClp(amount);
}

const MONTHS = [
  "enero", "febrero", "marzo", "abril", "mayo", "junio",
  "julio", "agosto", "septiembre", "octubre", "noviembre", "diciembre",
];

/**
 * "2026-07" → "julio de 2026". Los textos de las páginas derivan el período
 * del propio dato, para que no queden desfasados al cargar otro mes.
 */
export function formatPeriod(period: string): string {
  const [year, month] = period.split("-");
  const name = MONTHS[Number(month) - 1];
  return name ? `${name} de ${year}` : period;
}

/** Primera letra en mayúscula, para empezar una frase. */
export function sentence(text: string): string {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** "Gastronomía, Gráfica y Programación". */
export function listInSpanish(items: string[]): string {
  return new Intl.ListFormat("es", { type: "conjunction" }).format(items);
}

/** "56 %": sin decimales y con un espacio que no se corta entre líneas. */
export function formatPercent(value: number): string {
  return `${Math.round(value)}\u00a0%`;
}

export type IndicatorUnit = "percent" | "clp" | "people" | "index";

/**
 * Valor de un indicador en su unidad: "78,8 %", "$281.000", "188.806".
 * Los porcentajes llevan un decimal; el resto, ninguno.
 */
export function formatIndicatorValue(value: number, unit: IndicatorUnit): string {
  switch (unit) {
    case "percent":
      return `${value.toLocaleString("es-CL", { minimumFractionDigits: 1, maximumFractionDigits: 1 })} %`;
    case "clp":
      return formatClp(Math.round(value));
    case "people":
      return formatNumber(Math.round(value));
    case "index":
      return value.toLocaleString("es-CL", { maximumFractionDigits: 0 });
  }
}

/** Enlace para llamar: deja solo dígitos, «+» y «*» («*4141» funciona). */
export function telHref(number: string): string {
  return `tel:${number.replace(/[^\d+*]/g, "")}`;
}

/** Normaliza para comparar sin tildes ni mayúsculas. */
export function foldText(text: string): string {
  return text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
}
