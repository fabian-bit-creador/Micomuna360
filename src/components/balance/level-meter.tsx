import { AlertTriangleIcon, CircleCheckIcon, CircleDotIcon } from "lucide-react";

import { levelLabels, overallLabels, overallScale } from "@/lib/balance";
import { cn } from "@/lib/utils";
import type { CommuneBalance, RiskLevel } from "@/types";

const styles: Record<
  RiskLevel,
  { icon: typeof CircleDotIcon; text: string; fill: string }
> = {
  bajo: { icon: CircleCheckIcon, text: "text-brand-teal-ink", fill: "bg-brand-teal" },
  medio: { icon: CircleDotIcon, text: "text-brand-amber-ink", fill: "bg-brand-amber" },
  alto: { icon: AlertTriangleIcon, text: "text-brand-terracotta-ink", fill: "bg-brand-terracotta" },
};

/** Nivel de una señal: ícono y palabra, nunca solo color. */
export function LevelBadge({ level }: { level: RiskLevel }) {
  const { icon: Icon, text } = styles[level];
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-bold", text)}>
      <Icon aria-hidden="true" className="size-4" />
      Riesgo {levelLabels[level].toLowerCase()}
    </span>
  );
}

/**
 * Dónde cae la comuna entre las de la región: el cuarto menos expuesto, la
 * mitad del centro y el cuarto más expuesto. El ancho de cada tramo es su
 * parte de las comunas. Es un apoyo visual: el nivel va escrito al lado.
 */
export function LevelBar({ level }: { level: RiskLevel }) {
  return (
    <div aria-hidden="true" className="flex h-2 gap-0.5">
      {(["bajo", "medio", "alto"] as const).map((l) => (
        <span
          key={l}
          className={cn(
            "rounded-sm",
            l === "medio" ? "flex-[2]" : "flex-1",
            l === level ? styles[l].fill : "bg-muted"
          )}
        />
      ))}
    </div>
  );
}

/** Lectura general sobre la placa azul, en cinco pasos. */
export function OverallMeter({ overall }: { overall: CommuneBalance["overall"] }) {
  const at = overallScale.indexOf(overall);
  return (
    <div aria-hidden="true">
      <div className="flex gap-1">
        {overallScale.map((step, i) => (
          <span
            key={step}
            className={cn(
              "h-3 flex-1 rounded-[2px]",
              i === at ? "bg-brand-amber" : "bg-white/25"
            )}
          />
        ))}
      </div>
      <div className="mt-1.5 flex justify-between text-xs text-brand-ivory/80">
        <span>{overallLabels.bajo}</span>
        <span>{overallLabels.alto}</span>
      </div>
    </div>
  );
}
