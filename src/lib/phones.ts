import type { CommuneData } from "@/data/communes/types";
import { foldText } from "@/lib/format";
import type { UsefulPhone } from "@/types";

/*
 * Los teléfonos de una comuna salen de dos partes: la lista de números útiles
 * y los centros de salud del directorio. Aquí se juntan una sola vez, y la
 * página, el buscador y la descarga muestran lo mismo.
 */

/** Prefijo de los que vienen del directorio. */
const fromPlace = "dir-";

/** El número sin espacios ni código del país: «+56 2 2810 1600» = «22 810 1600». */
export function phoneKey(number: string): string {
  const digits = number.replace(/[^\d*]/g, "");
  return digits.length === 11 && digits.startsWith("56") ? digits.slice(2) : digits;
}

/* «CESFAM San Rafael» y «Centro de Salud Familiar San Rafael» son el mismo. */
const entityKey = (name: string) =>
  foldText(name)
    .replace(/centros? de salud familiar/g, "cesfam")
    .replace(/centros? comunitarios? de salud familiar/g, "cecosf")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();

/**
 * Números útiles y centros de salud, sin repetir. Se quita una fila solo si
 * coinciden el nombre y el número: dos oficinas con la misma mesa central, o
 * una con dos anexos, siguen siendo filas distintas.
 */
export function communePhones(data: CommuneData): UsefulPhone[] {
  const directory = data.places.flatMap((p): UsefulPhone[] =>
    p.category === "salud" && p.phone
      ? [
          {
            id: `${fromPlace}${p.id}`,
            name: p.name,
            number: p.phone,
            description: p.address ?? p.description,
            category: "salud",
            available: p.schedule,
            sourceId: p.sourceId ?? null,
          },
        ]
      : []
  );
  const seen = new Set<string>();
  return [...data.phones, ...directory].filter((p) => {
    const key = `${entityKey(p.name)}|${phoneKey(p.number)}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

/** Viene del directorio: su ficha en el mapa ya muestra el número. */
export function isDirectoryPhone(phone: UsefulPhone): boolean {
  return phone.id.startsWith(fromPlace);
}
