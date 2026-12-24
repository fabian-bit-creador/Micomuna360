import {
  BarChart3Icon,
  BookOpenIcon,
  CalendarDaysIcon,
  FileTextIcon,
  GaugeIcon,
  GraduationCapIcon,
  HandCoinsIcon,
  LandmarkIcon,
  MapPinnedIcon,
  PhoneIcon,
  ScaleIcon,
  StoreIcon,
  VolleyballIcon,
  type LucideIcon,
} from "lucide-react";

import { cn } from "@/lib/utils";

export type SectionIconName =
  | "agenda"
  | "balance"
  | "beneficios"
  | "colegios"
  | "comercio"
  | "datos"
  | "deportes"
  | "directorio"
  | "historia"
  | "mapa"
  | "servicios"
  | "telefonos"
  | "transparencia";

const glyphs: Record<SectionIconName, LucideIcon> = {
  agenda: CalendarDaysIcon,
  balance: GaugeIcon,
  beneficios: HandCoinsIcon,
  colegios: GraduationCapIcon,
  comercio: StoreIcon,
  datos: BarChart3Icon,
  deportes: VolleyballIcon,
  directorio: BookOpenIcon,
  historia: LandmarkIcon,
  mapa: MapPinnedIcon,
  servicios: FileTextIcon,
  telefonos: PhoneIcon,
  transparencia: ScaleIcon,
};

/**
 * Pictograma de sección, como una señal informativa de la calle: figura
 * blanca sobre una placa azul, con su filete interior. Es decorativo: el
 * título que lo acompaña ya dice qué es.
 */
export function SectionIcon({
  name,
  className,
}: {
  name: SectionIconName;
  className?: string;
}) {
  const Glyph = glyphs[name];
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative flex size-14 shrink-0 items-center justify-center rounded-md bg-brand-navy text-white",
        className
      )}
    >
      <span className="absolute inset-[3px] rounded-[3px] border border-white/45" />
      <Glyph className="size-[48%]" strokeWidth={1.75} />
    </span>
  );
}
