import type { BipKind } from "@/types";

/** Qué se puede hacer en cada lugar de carga, según las listas de Metro. */
export const bipKinds: Record<BipKind, { one: string; services: string }> = {
  metro: {
    one: "Boletería de Metro",
    services: "Vende y carga tarjetas",
  },
  centro: {
    one: "Centro bip!",
    services: "Vende y carga tarjetas, da el saldo y activa cargas hechas por internet",
  },
  supermercado: {
    one: "Supermercado",
    services: "Carga tarjetas, da el saldo y activa cargas hechas por internet",
  },
  punto: {
    one: "Punto bip! en un negocio de barrio",
    services: "Carga tarjetas y da el saldo",
  },
};
