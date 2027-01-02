import type { CommuneConfig } from "@/config/communes";
import { communeNav } from "@/config/nav";
import { contactChannels, siteConfig, siteUrl } from "@/config/site";

/*
 * Datos estructurados (schema.org) para los buscadores. Describen solo lo que
 * la página ya muestra. MiComuna360 se declara como organización propia e
 * independiente: nunca como organismo público ni como municipalidad.
 */
function JsonLd({ data }: { data: Record<string, unknown> }) {
  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{
        __html: JSON.stringify({
          "@context": "https://schema.org",
          ...data,
        }).replace(/</g, "\\u003c"),
      }}
    />
  );
}

/** Quién publica el sitio y cómo se llama. Va solo en la portada del portal. */
export function SiteJsonLd() {
  const organization = `${siteUrl}/#organizacion`;
  return (
    <JsonLd
      data={{
        "@graph": [
          {
            "@type": "WebSite",
            "@id": `${siteUrl}/#sitio`,
            name: siteConfig.name,
            alternateName: ["Mi Comuna 360", "micomuna360.cl"],
            url: `${siteUrl}/`,
            inLanguage: "es-CL",
            publisher: { "@id": organization },
          },
          {
            "@type": "Organization",
            "@id": organization,
            name: siteConfig.name,
            alternateName: "Mi Comuna 360",
            url: `${siteUrl}/`,
            logo: `${siteUrl}/apple-icon.png`,
            slogan: siteConfig.lema,
            description:
              "Plataforma ciudadana independiente que reúne información pública comunal en Chile. No es el sitio de ninguna municipalidad.",
            sameAs: contactChannels.filter((c) => c.external).map((c) => c.href),
          },
        ],
      }}
    />
  );
}

/** Páginas dentro de una sección, que no están en la navegación. */
const innerPages: Record<string, string> = {
  "/colegios/comparar": "Comparar",
  "/colegios/ranking": "Ranking por dato",
};

/**
 * Ruta de una sección: MiComuna360 › comuna › sección. Los nombres salen de
 * la navegación. La comuna de ejemplo no lleva: no se indexa.
 */
export function BreadcrumbJsonLd({
  commune,
  path,
}: {
  commune: CommuneConfig;
  /** Ruta dentro de la comuna, p. ej. "/colegios/comparar". */
  path: string;
}) {
  if (commune.isDemo) return null;
  const base = `/${commune.id}`;
  const nav = communeNav(commune);
  const steps = [
    { name: siteConfig.name, href: "/" },
    { name: commune.name, href: base },
    ...nav
      .filter(
        ({ href }) =>
          href !== base &&
          (href === base + path || (base + path).startsWith(`${href}/`))
      )
      .map(({ title, href }) => ({ name: title, href })),
  ];
  if (innerPages[path]) steps.push({ name: innerPages[path], href: base + path });
  return (
    <JsonLd
      data={{
        "@type": "BreadcrumbList",
        itemListElement: steps.map(({ name, href }, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name,
          item: `${siteUrl}${href}`,
        })),
      }}
    />
  );
}
