import Image from "next/image";

import { cn } from "@/lib/utils";

const layer = {
  src: "/brand/isotipo-3d-960.webp",
  alt: "",
  width: 960,
  height: 960,
};

/**
 * Isotipo en relieve con su entrada: el anillo da una vuelta (los 360°) y el
 * pin cae en su lugar. Se reproduce una vez al cargar y queda quieto; con
 * «reducir movimiento» aparece directo en su posición final. Son dos capas de
 * la misma imagen, recortadas en globals.css (`brand-ring`, `brand-pin`).
 * Va sobre un círculo marfil para que el pin azul se lea sobre la placa.
 */
export function BrandIntro({
  className,
  sizes = "96px",
}: {
  className?: string;
  sizes?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={cn(
        "relative block aspect-square shrink-0 rounded-full bg-brand-ivory select-none",
        className
      )}
    >
      <Image
        {...layer}
        alt=""
        sizes={sizes}
        priority
        className="brand-ring absolute inset-0 size-full p-[7%]"
      />
      <Image
        {...layer}
        alt=""
        sizes={sizes}
        priority
        className="brand-pin absolute inset-0 size-full p-[7%]"
      />
    </span>
  );
}
