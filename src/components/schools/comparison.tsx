import { EqualIcon, TrendingDownIcon, TrendingUpIcon } from "lucide-react";

import { comparisonLabels } from "@/lib/schools";
import { cn } from "@/lib/utils";
import type { SimceComparison } from "@/types";

const comparisonStyle: Record<
  SimceComparison,
  { icon: typeof EqualIcon; className: string }
> = {
  mayor: { icon: TrendingUpIcon, className: "text-brand-teal-ink" },
  similar: { icon: EqualIcon, className: "text-muted-foreground" },
  menor: { icon: TrendingDownIcon, className: "text-brand-terracotta-ink" },
};

/** Cómo queda un colegio frente a otros de alumnado similar. */
export function Comparison({ value }: { value: SimceComparison | null }) {
  if (!value) return <span className="text-muted-foreground">Sin comparación</span>;
  const { icon: Icon, className } = comparisonStyle[value];
  return (
    <span className={cn("inline-flex items-center gap-1 font-semibold", className)}>
      <Icon aria-hidden="true" className="size-4 shrink-0" />
      {comparisonLabels[value]}
    </span>
  );
}
