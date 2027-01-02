import { todayInChile } from "@/lib/sources";
import type { BenefitOrientation, BenefitSituation } from "@/types";

/** Situaciones del hogar que se pueden marcar. Ninguna identifica a nadie. */
export const benefitSituations: { id: BenefitSituation; label: string }[] = [
  { id: "adulto_mayor", label: "Hay personas de 65 años o más" },
  { id: "ninos", label: "Hay niños o niñas a tu cargo, o un embarazo" },
  { id: "estudiantes", label: "Hay niños, niñas o jóvenes estudiando" },
  { id: "empleo", label: "Alguien busca trabajo o quiere capacitarse" },
  {
    id: "emprendimiento",
    label: "Tienes o quieres iniciar un emprendimiento",
  },
  {
    id: "vivienda_servicios",
    label: "Cuesta pagar los servicios básicos o el arriendo",
  },
  { id: "salud", label: "Necesitas atención de salud o medicamentos" },
  {
    id: "discapacidad",
    label: "Hay una persona con discapacidad o que necesita cuidados",
  },
];

/**
 * Beneficios que corresponde mostrar hoy: los que ya no tienen sentido salen
 * solos (`hideAfter`) y de sus fechas queda solo la próxima. Las páginas se
 * regeneran cada hora, así que no hace falta publicar nada para que cambie.
 */
export function currentBenefits(
  benefits: BenefitOrientation[],
  now: Date = new Date(),
): BenefitOrientation[] {
  const today = todayInChile(now);
  return benefits
    .filter((b) => !b.hideAfter || b.hideAfter >= today)
    .map((b) =>
      b.notices
        ? { ...b, notices: b.notices.filter((n) => n.until >= today).slice(0, 1) }
        : b,
    );
}
