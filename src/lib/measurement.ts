import { isDraft, listPublicCommunes } from "@/config/communes";
import { publicSections } from "@/config/sections";
import { siteConfig } from "@/config/site";
import { financesIndexable } from "@/lib/repositories/finances";

/*
 * Medición voluntaria de visitas (Google Analytics). Solo se cuentan las
 * páginas de esta lista, que sale del registro de comunas: una comuna entra al
 * publicarse, y un borrador, la comuna de ejemplo o una sección apagada no se
 * miden. Tampoco el buscador ni los formularios. Reglas en
 * docs/medicion.md.
 */

/** Páginas donde el vecino escribe algo suyo. */
const unmeasured = ["reportar"];

/** Direcciones que se pueden contar. */
export function measuredPages(): string[] {
  return [
    "/",
    "/nosotros",
    ...(financesIndexable() ? ["/finanzas"] : []),
    ...listPublicCommunes()
      .filter((c) => !isDraft(c))
      .flatMap((c) => [
        `/${c.id}`,
        ...publicSections(c)
          .filter(({ path }) => !unmeasured.includes(path))
          .map(({ path }) => `/${c.id}/${path}`),
      ]),
  ];
}

/**
 * Página técnica que carga Google dentro de un marco oculto, con su propia
 * política de seguridad (next.config.ts). Se abre solo si el vecino aceptó
 * (components/layout/measurement.tsx).
 */
export const measurementPage = (): string => `<!doctype html>
<html lang="es">
<meta charset="utf-8">
<meta name="robots" content="noindex">
<title>Medición de visitas</title>
<script>
// El flujo con medición mejorada se ejecuta sin formularios ni enlaces.
// No cargar Google fuera del dominio oficial o sin una decisión afirmativa.
(() => {
  if (parent === window || location.origin !== "https://micomuna360.cl" ||
      location.search || location.hash || localStorage.getItem("mc360:medicion:v1") !== "yes") return;
  const path = parent.location.pathname;
  const pages = ${JSON.stringify(measuredPages())};
  if (!pages.includes(path)) return;

  // Solo fuentes conocidas. No pasar parámetros libres, anclas ni el referente completo.
  const query = new URLSearchParams(parent.location.search);
  const source = query.get("utm_source");
  const page = new URL(path, location.origin);
  if (["instagram", "facebook", "youtube", "tiktok"].includes(source)) {
    page.searchParams.set("utm_source", source);
    page.searchParams.set("utm_medium", "social");
    if (["bio","perfil"].includes(query.get("utm_campaign"))) {
      page.searchParams.set("utm_campaign", query.get("utm_campaign"));
    }
  }
  let ref = "";
  try {
    const url = new URL(parent.document.referrer);
    if (/(^|\\.)(google\\.cl|google\\.com|instagram\\.com|facebook\\.com|bing\\.com|youtube\\.com|tiktok\\.com)$/.test(url.hostname))
      ref = url.origin + "/";
  } catch { /* Entrada directa */ }

  const id = "G-JMMGQSPWZZ";
  window.dataLayer = [];
  function gtag() { window.dataLayer.push(arguments); }
  gtag("consent", "default", {
    analytics_storage: "granted", ad_storage: "denied",
    ad_user_data: "denied", ad_personalization: "denied"
  });
  // Antes de «js»: la etiqueta de Google trae su propia configuración y omite la
  // de la página, así que lo que va en «config» no se usa. Con «set» la visita
  // se anota en la página que se está viendo y no en esta.
  gtag("set", {
    page_location: page.href, page_referrer: ref,
    page_title: path === "/" ? "${siteConfig.name}" : path.slice(1).replaceAll("/", " · "),
    allow_google_signals: false, allow_ad_personalization_signals: false,
    cookie_domain: "micomuna360.cl", cookie_expires: 15552000
  });
  gtag("js", new Date());
  gtag("config", id);
  const tag = document.createElement("script");
  tag.async = true;
  tag.src = "https://www.googletagmanager.com/gtag/js?id=" + id;
  document.head.appendChild(tag);
})();
</script>
</html>
`;
