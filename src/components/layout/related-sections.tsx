import Link from "next/link";

import type { CommuneConfig } from "@/config/communes";
import { communeNav } from "@/config/nav";

/**
 * Enlaces al final de una página hacia las secciones que siguen naturalmente.
 * Muestra solo las que la comuna tiene activas.
 */
export function RelatedSections({
  commune,
  paths,
}: {
  commune: CommuneConfig;
  /** Secciones, p. ej. ["mapa", "servicios"]. */
  paths: string[];
}) {
  const nav = communeNav(commune);
  const items = paths.flatMap(
    (path) => nav.find((i) => i.href === `/${commune.id}/${path}`) ?? []
  );
  if (items.length === 0) return null;
  return (
    <nav aria-label="También te puede servir" className="mt-12">
      <h2 className="text-xl font-bold">También te puede servir</h2>
      <ul className="mt-3 grid gap-x-10 md:grid-cols-2">
        {items.map((item) => (
          <li key={item.href} className="border-t py-3">
            <Link
              href={item.href}
              className="inline-flex min-h-9 items-center font-semibold text-brand-teal-ink underline underline-offset-4"
            >
              {item.title}
            </Link>
            <p className="text-sm text-muted-foreground">{item.description}</p>
          </li>
        ))}
      </ul>
    </nav>
  );
}
