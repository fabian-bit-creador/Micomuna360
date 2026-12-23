import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { NewsType } from "@/types";

const typeConfig: Record<NewsType, { label: string; className: string }> = {
  noticia: {
    label: "Noticia",
    className: "bg-brand-navy/10 text-brand-navy",
  },
  anuncio: {
    label: "Anuncio",
    className: "bg-brand-sky/20 text-brand-navy",
  },
  taller: {
    label: "Taller",
    className: "bg-brand-teal/15 text-brand-teal-ink",
  },
  beneficio: {
    label: "Beneficio",
    className: "bg-brand-amber/25 text-yellow-800",
  },
  buena_noticia: {
    label: "Buena noticia",
    className: "bg-emerald-600/15 text-emerald-800",
  },
};

export function NewsTypeBadge({ type }: { type: NewsType }) {
  const config = typeConfig[type];
  return (
    <Badge variant="secondary" className={cn("border-transparent", config.className)}>
      {config.label}
    </Badge>
  );
}
