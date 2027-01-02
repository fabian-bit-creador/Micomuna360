import type { CommuneConfig } from "./communes";

/**
 * Secciones activas de una comuna con dirección propia, y su prioridad en el
 * sitemap. De aquí salen lo que se ofrece a los buscadores (`app/sitemap.ts`)
 * y lo que se puede medir (`lib/measurement.ts`): una sección nueva se anota
 * una vez. El buscador queda fuera de las dos.
 */
export function publicSections({
  features,
}: CommuneConfig): { path: string; priority: number }[] {
  const sections: [boolean, string, number][] = [
    [features.services, "servicios", 0.9],
    [features.benefits, "beneficios", 0.9],
    [features.sports, "deportes", 0.8],
    [features.directory && !features.realMap, "directorio", 0.8],
    [features.transparency, "transparencia", 0.8],
    [features.news, "noticias", 0.8],
    [features.events, "actividades", 0.8],
    [features.procedures, "tramites", 0.8],
    [features.phones, "telefonos", 0.8],
    [features.dataPage, "datos", 0.6],
    [features.schools, "colegios", 0.8],
    [features.schools, "colegios/comparar", 0.7],
    [features.schools, "colegios/ranking", 0.7],
    [features.balance, "balance", 0.7],
    [features.commerce, "comercio", 0.8],
    [features.history, "historia", 0.8],
    [features.community, "comunidad", 0.7],
    [features.community, "comunidad/organizaciones", 0.6],
    [features.reports, "reportar", 0.6],
    [features.realMap, "mapa", 0.8],
  ];
  return sections
    .filter(([enabled]) => enabled)
    .map(([, path, priority]) => ({ path, priority }));
}
