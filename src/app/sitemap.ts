import type { MetadataRoute } from "next";

import { isDraft, listPublicCommunes } from "@/config/communes";
import { publicSections } from "@/config/sections";
import { siteUrl } from "@/config/site";
import {
  financesIndexable,
  getLastReviewed,
  getNews,
  getProcedures,
} from "@/lib/repositories";

/**
 * Mapa del sitio: se construye desde el registro de comunas y sus
 * funcionalidades activas, así que una comuna nueva entra sola al publicarse.
 * Solo incluye comunas con datos reales y publicadas: la comuna de
 * demostración, los borradores y las secciones desactivadas quedan fuera,
 * igual que el buscador (y llevan noindex, ver lib/seo.ts).
 */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const entries: MetadataRoute.Sitemap = [
    { url: siteUrl, changeFrequency: "weekly", priority: 1 },
    { url: `${siteUrl}/nosotros`, changeFrequency: "monthly", priority: 0.6 },
  ];
  /* El comparador existe para los buscadores con dos comunas publicadas. */
  if (financesIndexable()) {
    entries.push({
      url: `${siteUrl}/finanzas`,
      changeFrequency: "monthly",
      priority: 0.7,
    });
  }

  for (const commune of listPublicCommunes().filter((c) => !isDraft(c))) {
    const base = `${siteUrl}/${commune.id}`;
    const lastModified = new Date(
      `${await getLastReviewed(commune.id, commune.updatedAt)}T12:00:00-04:00`
    );
    const { features } = commune;

    entries.push({
      url: base,
      lastModified,
      changeFrequency: "weekly",
      priority: 0.9,
    });

    for (const { path, priority } of publicSections(commune)) {
      entries.push({
        url: `${base}/${path}`,
        lastModified,
        changeFrequency: "weekly",
        priority,
      });
    }

    if (features.news) {
      for (const article of await getNews(commune.id)) {
        entries.push({
          url: `${base}/noticias/${article.slug}`,
          lastModified: new Date(article.publishedAt),
          changeFrequency: "yearly",
          priority: 0.5,
        });
      }
    }
    if (features.procedures) {
      for (const procedure of await getProcedures(commune.id)) {
        entries.push({
          url: `${base}/tramites/${procedure.slug}`,
          lastModified,
          changeFrequency: "monthly",
          priority: 0.7,
        });
      }
    }
  }

  return entries;
}
