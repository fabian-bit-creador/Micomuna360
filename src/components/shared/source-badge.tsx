import {
  ArchiveIcon,
  CircleCheckIcon,
  CircleHelpIcon,
  ClockAlertIcon,
  UnlinkIcon,
} from "lucide-react";

import { formatDate } from "@/lib/format";
import { getSourceFreshness, type SourceFreshness } from "@/lib/sources";
import { cn } from "@/lib/utils";
import type { DataSource } from "@/types";

const statusConfig: Record<
  SourceFreshness,
  { label: string; icon: typeof CircleCheckIcon; className: string }
> = {
  verificado: {
    label: "Verificado",
    icon: CircleCheckIcon,
    className: "text-brand-teal-ink",
  },
  revision_vencida: {
    label: "Revisión vencida",
    icon: ClockAlertIcon,
    className: "text-brand-amber-ink",
  },
  pendiente: {
    label: "Pendiente de revisión",
    icon: CircleHelpIcon,
    className: "text-brand-amber-ink",
  },
  enlace_caido: {
    label: "Enlace caído",
    icon: UnlinkIcon,
    className: "text-brand-terracotta-ink",
  },
  archivado: {
    label: "Archivado",
    icon: ArchiveIcon,
    className: "text-muted-foreground",
  },
};

/**
 * Procedencia visible de un dato del piloto: institución, estado efectivo
 * (una verificación vencida nunca aparece como vigente) y fecha de consulta,
 * con enlace a la fuente original.
 */
export function SourceBadge({
  source,
  className,
}: {
  source: DataSource;
  className?: string;
}) {
  const config = statusConfig[getSourceFreshness(source)];
  return (
    <p className={cn("text-xs leading-5 text-muted-foreground", className)}>
      <span
        className={cn(
          "mr-1.5 font-semibold whitespace-nowrap",
          config.className
        )}
      >
        <config.icon aria-hidden="true" className="mr-1 inline size-3.5 -translate-y-px" />
        {config.label}
      </span>
      Fuente:{" "}
      <a
        href={source.url}
        target="_blank"
        rel="noopener noreferrer"
        className="underline decoration-dotted underline-offset-2 hover:text-foreground"
      >
        {source.institution} — {source.pageName}
      </a>
      , <span>consultado el {formatDate(source.verifiedAt)}</span>
    </p>
  );
}
