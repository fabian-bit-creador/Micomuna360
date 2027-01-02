import type { Page } from "@playwright/test";

import { expect, test } from "./fixtures";

/*
 * Medición voluntaria de visitas. El sitio construido se abre como si fuera el
 * dominio oficial y todo lo que va a Google se intercepta: las pruebas no
 * generan visitas.
 */
const official = "https://micomuna360.cl";

/** Abre `https://micomuna360.cl` desde el servidor local; anota a Google. */
async function serveAsOfficial(page: Page, baseURL: string | undefined) {
  const google: string[] = [];
  await page.route(`${official}/**`, async (route) => {
    const { pathname, search } = new URL(route.request().url());
    await route.fulfill({
      response: await route.fetch({ url: `${baseURL}${pathname}${search}` }),
    });
  });
  await page.route(
    /googletagmanager\.com|google-analytics\.com|analytics\.google\.com/,
    (route) => {
      google.push(route.request().url());
      return route.fulfill({ contentType: "text/javascript", body: "" });
    }
  );
  return google;
}

/**
 * Lo que la página técnica le entregó a Google, o null si no llegó a nada. Va en
 * «set» y antes de «js»: la etiqueta de Google omite lo que llega en «config»
 * (docs/medicion.md).
 */
async function sent(page: Page): Promise<Record<string, unknown> | null> {
  const frame = page.frames().find((f) => f.url().endsWith("/medicion.html"));
  if (!frame) return null;
  const read = frame.evaluate(() => {
    const layer = (window as unknown as { dataLayer?: ArrayLike<unknown>[] })
      .dataLayer;
    const names = Array.from(layer ?? [], (entry) => String(entry[0]));
    const set = names.indexOf("set");
    if (!layer || set < 0 || set > names.indexOf("js")) return null;
    return layer[set][1] as Record<string, unknown>;
  });
  /* Al cambiar de página el marco se reemplaza: se vuelve a mirar. */
  return read.catch(() => null);
}

const accept = (page: Page) =>
  page.addInitScript(() => localStorage.setItem("mc360:medicion:v1", "yes"));

test.describe("Medición de visitas", () => {
  /* Una prueba puede terminar con archivos aún en camino. */
  test.afterEach(({ page }) => page.unrouteAll({ behavior: "ignoreErrors" }));

  test("sin una decisión no se carga nada de Google", async ({ page, baseURL }) => {
    const google = await serveAsOfficial(page, baseURL);
    await page.goto(`${official}/la-pintana`);
    await expect(
      page.getByRole("button", { name: "Aceptar medición" })
    ).toBeVisible();
    await expect(page.locator('iframe[src="/medicion.html"]')).toHaveCount(0);
    await page.getByRole("button", { name: "Rechazar" }).click();
    await expect(
      page.getByRole("button", { name: "Cambiar preferencias de medición" })
    ).toBeVisible();
    await expect(page.locator('iframe[src="/medicion.html"]')).toHaveCount(0);
    expect(google).toEqual([]);
  });

  test("al aceptar cuenta la página, sin parámetros, respuestas ni fragmento", async ({
    page,
    baseURL,
  }) => {
    const google = await serveAsOfficial(page, baseURL);
    await page.goto(
      `${official}/la-pintana/beneficios?rut=1-9&utm_source=instagram&utm_medium=correo&utm_campaign=bio#s=empleo`
    );
    await page.getByRole("button", { name: "Aceptar medición" }).click();
    await expect.poll(() => google).toEqual([
      "https://www.googletagmanager.com/gtag/js?id=G-JMMGQSPWZZ",
    ]);
    const visit = await sent(page);
    expect(visit).toMatchObject({
      page_location: `${official}/la-pintana/beneficios?utm_source=instagram&utm_medium=social&utm_campaign=bio`,
      page_title: "la-pintana · beneficios",
      allow_google_signals: false,
      allow_ad_personalization_signals: false,
    });
    expect(JSON.stringify(visit)).not.toMatch(/rut|empleo|correo/);
  });

  test("una campaña desconocida no viaja", async ({ page, baseURL }) => {
    await serveAsOfficial(page, baseURL);
    await accept(page);
    await page.goto(`${official}/?utm_source=juan-perez&utm_campaign=bio`);
    await expect
      .poll(() => sent(page))
      .toMatchObject({ page_location: `${official}/`, page_title: "MiComuna360" });
  });

  test("cambiar de página cuenta la nueva", async ({ page, baseURL }) => {
    await serveAsOfficial(page, baseURL);
    await accept(page);
    await page.goto(`${official}/nosotros`);
    await expect
      .poll(() => sent(page))
      .toMatchObject({ page_location: `${official}/nosotros` });
    await page
      .getByRole("navigation", { name: "Secciones" })
      .getByRole("link", { name: "La Pintana" })
      .click();
    await expect
      .poll(() => sent(page))
      .toMatchObject({ page_location: `${official}/la-pintana` });
  });

  test("se puede dejar de medir, y se borran las cookies", async ({
    page,
    baseURL,
  }) => {
    await serveAsOfficial(page, baseURL);
    await page.goto(`${official}/la-pintana`);
    await page.getByRole("button", { name: "Aceptar medición" }).click();
    await expect(page.locator('iframe[src="/medicion.html"]')).toHaveCount(1);
    await page.evaluate(() => {
      document.cookie = "_ga=GA1.1.1; Path=/; Domain=micomuna360.cl; Secure";
    });
    await page
      .getByRole("button", { name: "Cambiar preferencias de medición" })
      .click();
    await page.getByRole("button", { name: "Rechazar" }).click();
    await expect(page.locator('iframe[src="/medicion.html"]')).toHaveCount(0);
    expect(await page.evaluate(() => document.cookie)).not.toContain("_ga");
  });

  test("el buscador no se cuenta, ni con permiso", async ({ page, baseURL }) => {
    const google = await serveAsOfficial(page, baseURL);
    await accept(page);
    await page.goto(`${official}/la-pintana/buscar?q=ayuda`);
    await expect(page.locator('iframe[src="/medicion.html"]')).toHaveCount(1);
    await page.waitForLoadState("networkidle");
    expect(await sent(page)).toBeNull();
    expect(google).toEqual([]);
  });

  test("la comuna de ejemplo no pregunta ni mide", async ({ page, baseURL }) => {
    const google = await serveAsOfficial(page, baseURL);
    await accept(page);
    await page.goto(`${official}/los-aromos`);
    await expect(page.locator('iframe[src="/medicion.html"]')).toHaveCount(0);
    expect(google).toEqual([]);
  });

  test("fuera del dominio oficial no se pregunta ni se mide", async ({ page }) => {
    await page.goto("/la-pintana");
    await expect(
      page.getByRole("button", { name: "Aceptar medición" })
    ).toHaveCount(0);
    await expect(page.locator('iframe[src="/medicion.html"]')).toHaveCount(0);
  });

  test("se cuentan las mismas páginas que se ofrecen a los buscadores", async ({
    request,
  }) => {
    const technical = await request.get("/medicion.html");
    expect(technical.headers()["content-security-policy"]).toContain(
      "default-src 'none'"
    );
    const list = /const pages = (\[.*?\]);/.exec(await technical.text());
    const measured = JSON.parse(list![1]) as string[];
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const offered = [...sitemap.matchAll(/<loc>([^<]+)<\/loc>/g)].map(
      ([, url]) => new URL(url).pathname
    );
    expect(measured.sort()).toEqual(offered.sort());
  });
});
