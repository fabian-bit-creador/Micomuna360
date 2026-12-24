import type { ShopKind } from "@/types";

/** Tipos de local, en el orden en que se muestran. */
export const shopKinds: Record<ShopKind, { one: string; many: string }> = {
  supermercado: {
    one: "Supermercado o centro comercial",
    many: "Supermercados y centro comercial",
  },
  banco: { one: "Banco o caja", many: "Bancos y cajas" },
  servicio: { one: "Atención de público", many: "Correos, luz y atención de público" },
  farmacia: { one: "Farmacia", many: "Farmacias" },
  bencinera: { one: "Bencinera", many: "Bencineras" },
  revision: { one: "Revisión técnica", many: "Revisión técnica" },
};
