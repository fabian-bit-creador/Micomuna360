import { draftsVisible } from "@/config/visibility";

import { elBosque } from "./el-bosque";
import { laPintana } from "./la-pintana";
import { losAromos } from "./los-aromos";
import { puenteAlto } from "./puente-alto";
import { sanRamon } from "./san-ramon";
import type { CommuneConfig } from "./types";

export type {
  CommuneConfig,
  CommuneFeatures,
  CommuneStatus,
  EditorialState,
} from "./types";

/** En el orden en que se ofrecen: el de su incorporación. */
const registry: readonly CommuneConfig[] = [
  laPintana,
  puenteAlto,
  sanRamon,
  elBosque,
  losAromos,
];

/**
 * Registro completo, con los borradores ocultos. Solo para validar datos:
 * las páginas usan `listCommunes` o `listPublicCommunes`.
 */
export function listRegisteredCommunes(): readonly CommuneConfig[] {
  return registry;
}

/** Un borrador se puede revisar en la vista previa, pero no se indexa. */
export function isDraft(commune: CommuneConfig): boolean {
  return commune.editorial === "borrador";
}

/**
 * Comunas que existen en este sitio, incluida la de ejemplo. Los borradores
 * están solo donde se pueden revisar (`src/config/visibility.ts`): en
 * producción no aparecen en la navegación, el buscador, el sitemap, las
 * descargas ni el comparador, y su URL responde 404.
 */
export function listCommunes(): CommuneConfig[] {
  const drafts = draftsVisible();
  return registry.filter((c) => drafts || !isDraft(c));
}

/**
 * Comunas que se ofrecen al público (portal, selector, pie de página). La
 * comuna de ejemplo, con datos ficticios, queda fuera: se abre solo por su
 * URL, para probar funcionalidades.
 */
export function listPublicCommunes(): CommuneConfig[] {
  return listCommunes().filter((c) => !c.isDemo);
}

/** Comuna por slug de URL, o null si no existe o es un borrador oculto. */
export function getCommune(slug: string): CommuneConfig | null {
  return listCommunes().find((c) => c.id === slug) ?? null;
}
