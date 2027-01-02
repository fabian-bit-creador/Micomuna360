import { formatNumber } from "@/lib/format";
import type { BalanceSignal, CommuneBalance, RiskLevel } from "@/types";

/*
 * Textos del balance de una comuna. Las cifras salen siempre de los datos:
 * al renovarlos, las frases cambian solas.
 */

export const overallLabels: Record<CommuneBalance["overall"], string> = {
  bajo: "Bajo",
  medio_bajo: "Medio-bajo",
  medio: "Medio",
  medio_alto: "Medio-alto",
  alto: "Alto",
};

/** Niveles de la lectura general, de menor a mayor riesgo. */
export const overallScale: CommuneBalance["overall"][] = [
  "bajo",
  "medio_bajo",
  "medio",
  "medio_alto",
  "alto",
];

export const levelLabels: Record<RiskLevel, string> = {
  bajo: "Bajo",
  medio: "Medio",
  alto: "Alto",
};

const decimal = (value: number) =>
  value.toLocaleString("es-CL", { maximumFractionDigits: 1 });
export const percent = (value: number) => `${decimal(value)} %`;

/** Cierre de la lectura general, según el nivel y las señales en rojo. */
export function overallSummary({ overall, signals }: CommuneBalance): string {
  const high = (id: BalanceSignal["id"]) =>
    signals.some((s) => s.id === id && s.level === "alto");
  switch (overall) {
    case "bajo":
      return "Las cuentas tienen holgura: el desafío es mantenerla.";
    case "medio_bajo":
      return "Las cuentas están ordenadas, con algunos puntos que conviene cuidar.";
    case "medio":
      return "Las cuentas están como en la mayoría de las comunas: sin alarma, con poco espacio para errores.";
    case "medio_alto": {
      const need = high("ritmo")
        ? ", que necesita ordenar el ritmo del gasto antes de que se acabe el ahorro"
        : high("recaudacion")
          ? ", que necesita que sus ingresos propios vuelvan a crecer"
          : "";
      return `No es una crisis: es una comuna con poco margen${need}.`;
    }
    case "alto":
      return "La comuna está entre las más expuestas de la región y necesita un plan para equilibrar sus cuentas.";
  }
}

/** Recauda por habitante menos que la comuna del medio de la región. */
export function collectsLess({ ownIncome }: CommuneBalance): boolean {
  return ownIncome.commune < ownIncome.median;
}

interface SignalCopy {
  /** La señal en una frase corta: cuando preocupa y cuando ayuda. */
  worry: string;
  help: string;
  question: string;
  /** La cifra, como se lee: en algunas señales el signo va al revés. */
  show: (value: number) => string;
  meaning: (signal: BalanceSignal, balance: CommuneBalance) => string;
  why: string;
}

export const signalCopy: Record<BalanceSignal["id"], SignalCopy> = {
  dependencia: {
    worry: "la comuna depende mucho del Fondo Común",
    help: "depende poco del Fondo Común",
    question: "¿Cuánto depende de plata que no recauda?",
    show: percent,
    meaning: (s) =>
      `De cada $100 que suman lo recaudado aquí y el Fondo Común Municipal, $${Math.round(s.value)} vienen del fondo, que se reparte entre todas las comunas del país.`,
    why: "El monto del fondo no lo decide el municipio: si baja o se atrasa, hay poco con qué reemplazarlo.",
  },
  ritmo: {
    worry: "el gasto crece más rápido que los ingresos",
    help: "el gasto crece menos que los ingresos",
    question: "¿El gasto crece más rápido que los ingresos?",
    show: (v) => `${decimal(v)} puntos`,
    meaning: (_, { accounts }) => {
      const [first, last] = [accounts[0], accounts[accounts.length - 1]];
      const growth = (a: number, b: number) => Math.round((b / a - 1) * 100);
      return `Entre ${first.year} y ${last.year} el gasto subió ${growth(first.spendingK, last.spendingK)} % y los ingresos ${growth(first.incomeK, last.incomeK)} %.`;
    },
    why: "Si se repite varios años, se acaba el ahorro y aparecen las deudas.",
  },
  salud: {
    worry: "la salud pide cada vez más aporte propio",
    help: "la salud pide poco aporte propio",
    question: "¿Cuánto debe poner de su bolsillo en salud?",
    show: percent,
    meaning: (_, { accounts }) => {
      const [first, last] = [accounts[0], accounts[accounts.length - 1]];
      const change = `El aporte municipal a la salud pasó de $${formatNumber(Math.round(first.healthK / 1000))} millones en ${first.year} a $${formatNumber(Math.round(last.healthK / 1000))} millones en ${last.year}.`;
      /* Un cero puede ser que no hubo aporte o que se registró en otra
         cuenta: se publica lo informado y se dice. */
      return last.healthK > 0
        ? change
        : `${change} Es lo que el municipio informó al Estado: vale la pena preguntarle si no puso plata o si la registró en otra cuenta.`;
    },
    why: "Poner más plata en salud no es malo. El riesgo es que el aporte del Estado no alcance y el municipio deba cubrir cada vez más.",
  },
  resultado: {
    worry: "se gastó bastante más de lo que entró",
    help: "el año cerró mejor que en la mayoría de las comunas",
    question: "¿Gastó más de lo que recibió?",
    show: (v) => (v > 0 ? `${percent(v)} más` : `${percent(-v)} menos`),
    meaning: (s, { year, communesInDeficit, communes }) =>
      `En ${year} el gasto ${s.value > 0 ? "superó" : "quedó bajo"} los ingresos en ${percent(Math.abs(s.value))}. Fue un año difícil para casi todos: pasó en ${communesInDeficit} de ${communes} comunas de la región.`,
    why: "Un año en rojo se cubre con ahorros de años anteriores; varios seguidos, no.",
  },
  rigidez: {
    worry: "casi todo se va en gastos fijos",
    help: "los gastos fijos dejan espacio para invertir",
    question: "¿Cuánto se va en gastos fijos?",
    show: percent,
    meaning: (s) =>
      `De cada $100 que entran, $${Math.round(s.value)} se van en sueldos, servicios, aseo y otros gastos del día a día.`,
    why: "Mientras más alto, menos queda para plazas, veredas o luminarias.",
  },
  recaudacion: {
    worry: "los ingresos propios se están quedando atrás",
    help: "los ingresos propios crecen más que en la mayoría de las comunas",
    question: "¿Está recaudando más por su cuenta?",
    show: (v) => `${v > 0 ? "−" : "+"}${percent(Math.abs(v))}`,
    meaning: (s, { accounts }) =>
      `Los ingresos propios ${s.value <= 0 ? "crecieron" : "bajaron"} ${percent(Math.abs(s.value))} entre ${accounts[0].year} y ${accounts[accounts.length - 1].year}. En la comuna del medio de la región la variación fue de ${signalCopy.recaudacion.show(s.regionalMedian)}.`,
    why: "Es la mejor forma de depender menos del fondo común.",
  },
};

/** Consejo que corresponde a cada señal cuando no está en nivel bajo. */
export const signalAdvice: Record<
  BalanceSignal["id"],
  { title: string; body: string }
> = {
  dependencia: {
    title: "Ampliar los ingresos propios",
    body: "Acompañar a los negocios del barrio para que saquen su patente, ofrecer convenios de pago para el aseo atrasado y atraer comercio y servicios que den trabajo aquí.",
  },
  ritmo: {
    title: "Ponerle una regla al gasto",
    body: "Que el gasto permanente no crezca más que los ingresos permanentes. Si un programa parte con plata externa, decidir desde el inicio quién lo paga después.",
  },
  salud: {
    title: "Transparentar el costo de la salud",
    body: "Separar cuánto del aporte es más atención y cuánto cubre un déficit, y con esas cifras pedir al Estado un aporte por persona que refleje la realidad de la comuna.",
  },
  resultado: {
    title: "Reconstruir un ahorro",
    body: "Fijar un fondo mínimo de caja y contar cada trimestre cuánto queda. Es lo que permite pagar a tiempo si un ingreso se atrasa.",
  },
  rigidez: {
    title: "Proteger la inversión en barrios",
    body: "Revisar primero los contratos más grandes (aseo, alumbrado, arriendos) y reservar una parte fija para obras, con apoyo de fondos regionales.",
  },
  recaudacion: {
    title: "Revisar qué ingreso propio está cayendo",
    body: "Mirar por separado contribuciones, patentes, permisos y aseo para actuar donde se está perdiendo.",
  },
};

/** Ingresos menos gastos de todos los años, en miles de pesos. */
export function accumulatedK(balance: CommuneBalance): number {
  return balance.accounts.reduce((sum, a) => sum + a.incomeK - a.spendingK, 0);
}
