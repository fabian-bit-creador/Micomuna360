import Image from "next/image";
import Link from "next/link";

import { cn } from "@/lib/utils";

interface LogoProps {
  className?: string;
  /** Muestra solo el isotipo, sin el nombre. */
  iconOnly?: boolean;
  /** Sobre fondos oscuros (footer, panel) usa el wordmark claro. */
  variant?: "default" | "inverse";
  /** Destino del enlace (por defecto, el portal raíz). */
  href?: string;
  /** En pantallas angostas muestra solo el isotipo (deja espacio a la comuna). */
  compactOnMobile?: boolean;
}

/** Logo de MiComuna360: isotipo (círculo 360° + pin) y wordmark. */
export function Logo({
  className,
  iconOnly = false,
  variant = "default",
  href = "/",
  compactOnMobile = false,
}: LogoProps) {
  return (
    <Link
      href={href}
      className={cn("flex items-center gap-2", className)}
      aria-label="MiComuna360 — Inicio"
    >
      <Image
        src="/isotipo.svg"
        alt=""
        width={36}
        height={36}
        priority
        className={cn(
          "size-9",
          /* Sobre fondos oscuros el pin azul necesita su círculo claro. */
          variant === "inverse"
            ? "rounded-full bg-brand-ivory p-0.5"
            : ""
        )}
      />
      {!iconOnly && (
        <span
          className={cn(
            "font-display text-xl font-extrabold",
            compactOnMobile && "hidden sm:inline"
          )}
        >
          <span
            className={
              variant === "inverse"
                ? "text-brand-ivory"
                : "text-brand-navy"
            }
          >
            MiComuna
          </span>
          <span
            className={
              variant === "inverse" ? "text-brand-amber" : "text-brand-teal-ink"
            }
          >
            360
          </span>
        </span>
      )}
    </Link>
  );
}
