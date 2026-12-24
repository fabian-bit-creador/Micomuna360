import { formatNumber } from "@/lib/format";
import type { Nursery, NurseryLevel } from "@/types";

const levelLabels: Record<NurseryLevel, string> = {
  sala_cuna: "sala cuna",
  medio: "nivel medio",
  transicion: "transición",
};

const networkLabels: Record<Nursery["network"], string> = {
  junji: "Red pública JUNJI",
  integra: "Red pública Integra",
};

/** «Sala cuna y nivel medio». */
export function nurseryLevels(nursery: Nursery): string {
  const names = nursery.levels.map((l) => levelLabels[l]);
  const last = names.pop() ?? "";
  const text = names.length ? `${names.join(", ")} y ${last}` : last;
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Líneas de la ficha: niveles, red (y quién lo administra) e inscritos. */
export function nurseryDetails(nursery: Nursery): string[] {
  const { network, operator, children } = nursery;
  return [
    nurseryLevels(nursery),
    `${networkLabels[network]}${operator ? `, administrado por ${operator}` : ""}`,
    ...(children === null
      ? []
      : [`${formatNumber(children)} niñas y niños inscritos (agosto de 2025)`]),
  ];
}
