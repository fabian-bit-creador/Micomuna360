import {
  getCommune,
  isDraft,
  listPublicCommunes,
  listRegisteredCommunes,
} from "@/config/communes";
import { publicSections } from "@/config/sections";
import { siteUrl } from "@/config/site";
import { getCommuneBoundary } from "@/lib/repositories";

import { expect, expectNoOverflow, test } from "./fixtures";

/*
 * Lo que debe cumplir toda comuna que se pueda abrir. La lista sale del
 * registro: al sumar una comuna, estas pruebas la revisan sin tocar nada.
 *
 * En producción los borradores no existen, así que aquí corren con las comunas
 * publicadas. Para revisar también los borradores, se construye y se prueba con
 * MC360_BORRADORES=visibles (lo hace la revisión automática):
 *
 *   MC360_BORRADORES=visibles npm run build
 *   MC360_BORRADORES=visibles npx playwright test e2e/comunas.spec.ts
 */
const communes = listPublicCommunes();

/** Direcciones que puede tener una comuna; las apagadas responden 404. */
const everySection = [
  "servicios",
  "beneficios",
  "deportes",
  "transparencia",
  "noticias",
  "actividades",
  "tramites",
  "telefonos",
  "datos",
  "colegios",
  "balance",
  "comercio",
  "historia",
  "comunidad",
  "reportar",
  "mapa",
];

const meta = (html: string, pattern: RegExp) =>
  (pattern.exec(html)?.[1] ?? "")
    .replace(/&amp;/g, "&")
    .replace(/&#x27;/g, "'")
    .replace(/&quot;/g, '"');

const rowsOf = (csv: string) => {
  const [head, ...rows] = csv.replace(/^\uFEFF/, "").trim().split("\r\n");
  return { head: head.split(";"), rows };
};

test.describe("Portal", () => {
  test("muestra cada comuna y abre su portada", async ({ page }) => {
    await page.goto("/");
    const main = page.getByRole("main");
    for (const commune of communes) {
      await expect(main.locator(`a[href="/${commune.id}"]`)).toBeVisible();
    }
    await expect(main.locator('a[href="/los-aromos"]')).toHaveCount(0);
    const last = communes[communes.length - 1];
    await main.locator(`a[href="/${last.id}"]`).click();
    await expect(page).toHaveURL(new RegExp(`/${last.id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(last.name);
  });

  test("no se sale por el costado", async ({ page, isMobile }) => {
    for (const path of ["/", "/nosotros"]) {
      await page.goto(path);
      await expectNoOverflow(page, path, isMobile);
    }
  });

  test("títulos y descripciones no se repiten entre comunas", async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, "No depende del dispositivo");
    const paths = ["/", "/nosotros"];
    for (const commune of communes) {
      paths.push(
        `/${commune.id}`,
        ...publicSections(commune).map(({ path }) => `/${commune.id}/${path}`)
      );
    }
    const titles = new Map<string, string>();
    const texts = new Map<string, string>();
    for (const path of paths) {
      const response = await request.get(path);
      expect(response.status(), path).toBe(200);
      const html = await response.text();
      const title = meta(html, /<title>([^<]*)<\/title>/);
      const text = meta(html, /<meta name="description" content="([^"]*)"/);
      expect(titles.get(title), `${path} repite el título`).toBeUndefined();
      expect(texts.get(text), `${path} repite la descripción`).toBeUndefined();
      expect(text.length, `${path}: ${text}`).toBeGreaterThanOrEqual(70);
      expect(text.length, `${path}: ${text}`).toBeLessThanOrEqual(165);
      titles.set(title, path);
      texts.set(text, path);
    }
  });
});

for (const commune of communes) {
  const { id, name } = commune;
  const base = `/${id}`;
  const sections = publicSections(commune);

  test.describe(name, () => {
    test("cada sección responde, nombra la comuna y declara su dirección", async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, "No depende del dispositivo");
      for (const path of [base, ...sections.map((s) => `${base}/${s.path}`)]) {
        const response = await request.get(path);
        expect(response.status(), path).toBe(200);
        const html = await response.text();
        expect(html.match(/<h1[\s>]/g)?.length, `${path}: títulos h1`).toBe(1);
        expect(meta(html, /<title>([^<]*)<\/title>/), path).toContain(name);
        expect(
          meta(html, /<meta name="description" content="([^"]*)"/),
          path
        ).toContain(name);
        expect(meta(html, /<link rel="canonical" href="([^"]*)"/), path).toBe(
          `${siteUrl}${path}`
        );
        expect(meta(html, /<meta property="og:image" content="([^"]*)"/)).toBe(
          `${siteUrl}/og/${id}`
        );
        // Un borrador se puede revisar, pero nunca se ofrece a los buscadores.
        expect(/<meta name="robots" content="noindex/.test(html), path).toBe(
          isDraft(commune)
        );
      }
      expect((await request.get(`/og/${id}`)).status()).toBe(200);
    });

    test("una sección sin datos verificados no existe", async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, "No depende del dispositivo");
      const active = new Set(sections.map((s) => s.path));
      for (const path of everySection.filter((s) => !active.has(s))) {
        const response = await request.get(`${base}/${path}`);
        expect(response.status(), path).toBe(404);
      }
    });

    test("está en el sitemap solo si está publicada", async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, "No depende del dispositivo");
      const sitemap = await (await request.get("/sitemap.xml")).text();
      expect(sitemap.includes(`${siteUrl}${base}</loc>`)).toBe(!isDraft(commune));
      for (const { path } of sections) {
        expect(sitemap.includes(`${siteUrl}${base}/${path}</loc>`), path).toBe(
          !isDraft(commune)
        );
      }
    });

    test("los teléfonos de la página, del buscador y de la planilla son los mismos", async ({
      page,
      request,
      isMobile,
    }) => {
      test.skip(isMobile, "No depende del dispositivo");
      const { head, rows } = rowsOf(
        await (await request.get(`${base}/descargas/telefonos.csv`)).text()
      );
      const column = head.indexOf("numero");
      const inFile = new Set(
        rows.map((row) => row.split(";")[column].replace(/[^\d*]/g, ""))
      );
      expect(inFile.has("133")).toBe(true);
      await page.goto(`${base}/telefonos`);
      const onPage = new Set(
        await page
          .getByRole("main")
          .locator('a[href^="tel:"]')
          .evaluateAll((links) =>
            links.map((link) =>
              link.getAttribute("href")!.replace(/^tel:(\+56)?/, "")
            )
          )
      );
      for (const number of inFile) {
        const dialed = number.replace(/^56/, "");
        expect([...onPage], `${number} está en la planilla`).toContain(dialed);
      }
    });

    test("la planilla y el mapa descargable traen los mismos lugares, dentro de la comuna", async ({
      request,
      isMobile,
    }) => {
      test.skip(isMobile, "No depende del dispositivo");
      const { head, rows } = rowsOf(
        await (await request.get(`${base}/descargas/lugares.csv`)).text()
      );
      expect(head).toContain("fuente_url");
      expect(head).toContain("verificado");
      const { features } = (await (
        await request.get(`${base}/descargas/lugares.geojson`)
      ).json()) as {
        features: {
          geometry: { coordinates: [number, number] } | null;
          properties: { nombre: string };
        }[];
      };
      expect(features).toHaveLength(rows.length);
      // Sin un punto confirmado, el lugar queda solo en el directorio.
      const latitude = head.indexOf("latitud");
      expect(features.filter((f) => !f.geometry)).toHaveLength(
        rows.filter((row) => row.split(";")[latitude] === "").length
      );

      const ring = (await getCommuneBoundary(id))!.coordinates;
      const margin = 0.001; // unos 100 m: hay estaciones justo en el límite
      const lats = ring.map(([lat]) => lat);
      const lngs = ring.map(([, lng]) => lng);
      for (const { geometry, properties } of features) {
        if (!geometry) continue;
        const [lng, lat] = geometry.coordinates;
        expect(lat, properties.nombre).toBeGreaterThan(Math.min(...lats) - margin);
        expect(lat, properties.nombre).toBeLessThan(Math.max(...lats) + margin);
        expect(lng, properties.nombre).toBeGreaterThan(Math.min(...lngs) - margin);
        expect(lng, properties.nombre).toBeLessThan(Math.max(...lngs) + margin);
      }
    });

    test("se busca un trámite, un colegio y un teléfono", async ({ page }) => {
      await page.goto(base);
      const box = page.getByRole("searchbox", { name: "Buscador ciudadano" });
      const results = page.getByRole("main");
      // Una comuna recién armada puede no tener todavía sus trámites.
      if (commune.features.services) {
        await box.fill("licencia conducir");
        await expect(
          results.getByRole("link", { name: /licencia de conducir/i }).first()
        ).toHaveAttribute("href", new RegExp(`^${base}/servicios#`));
      }
      await box.fill("matrícula colegio");
      await expect(
        results.getByRole("link", { name: /Cómo pedir un cupo en un colegio/ })
      ).toHaveAttribute("href", `${base}/colegios#postular`);
      await box.fill("carabineros");
      await expect(
        results.getByRole("link", { name: /133/ }).first()
      ).toBeVisible();
    });

    test("el orientador suma lo del Estado y lo del municipio, sin enviar la respuesta", async ({
      page,
    }) => {
      await page.goto(`${base}/beneficios`);
      await page.getByLabel("Hay personas de 65 años o más").check();
      await expect(
        page.getByRole("heading", { name: /Qué revisar en tu caso \(\d+\)/ })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", {
          name: "Pensiones y beneficios para personas mayores",
        })
      ).toBeVisible();
      expect(new URL(page.url()).search).toBe("");
    });

    test("el mapa abre con sus propios lugares y se filtra", async ({ page }) => {
      await page.goto(`${base}/mapa`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(
        `Mapa y lugares de ${name}`
      );
      const whole = page.getByText(/^\d+ lugares en el mapa$/);
      const total = /\d+/.exec((await whole.textContent())!)![0];
      const health = page
        .getByRole("group", { name: "Filtrar lugares por categoría" })
        .getByRole("button", { name: /^Salud/ });
      await health.click();
      await expect(health).toHaveAttribute("aria-pressed", "true");
      await expect(
        page.getByText(new RegExp(`^Mostrando \\d+ de ${total} lugares$`))
      ).toBeVisible();
      await page.getByRole("button", { name: "Quitar filtros" }).click();
      await expect(whole).toHaveText(`${total} lugares en el mapa`);
    });

    test("el índice de fichas lleva a cada grupo de lugares", async ({
      page,
    }) => {
      await page.goto(`${base}/mapa`);
      const index = page.getByRole("navigation", { name: "Grupos de lugares" });
      test.skip((await index.count()) === 0, "Con dos grupos no hace falta");
      await index.getByRole("link", { name: /^Salud/ }).click();
      await expect(page).toHaveURL(/#fichas-salud$/);
      await expect(page.locator("#fichas-salud")).toBeInViewport();
    });

    test("ninguna página se sale por el costado", async ({
      page,
      isMobile,
    }) => {
      test.slow();
      for (const path of [base, ...sections.map((s) => `${base}/${s.path}`)]) {
        await page.goto(path);
        await expectNoOverflow(page, path, isMobile);
      }
    });
  });
}

test.describe("Cambiar de comuna", () => {
  test.skip(communes.length < 2, "Hay una sola comuna visible");

  test("no arrastra el filtro ni los lugares de la anterior", async ({ page }) => {
    const [first, second] = communes.slice(-2);
    await page.goto(`/${first.id}/mapa`);
    await page
      .getByRole("group", { name: "Filtrar lugares por categoría" })
      .getByRole("button", { name: /^Salud/ })
      .click();
    await expect(page.getByText(/^Mostrando \d+ de \d+ lugares$/)).toBeVisible();
    await page.getByRole("button", { name: /Cambiar comuna$/ }).click();
    await page.getByRole("menuitem", { name: second.name }).click();
    await expect(page).toHaveURL(new RegExp(`/${second.id}$`));
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(second.name);
    // Sin recargar: se llega al mapa por la navegación del sitio. En el celular
    // el contorno de la portada, que también enlaza al mapa, no se muestra.
    await page
      .getByRole("main")
      .locator(`a[href="/${second.id}/mapa"]:visible`)
      .first()
      .click();
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      `Mapa y lugares de ${second.name}`
    );
    await expect(page.getByText(/^\d+ lugares en el mapa$/)).toBeVisible();
  });

  test("no arrastra lo marcado en el orientador", async ({ page }) => {
    const [first, second] = communes.slice(-2);
    await page.goto(`/${first.id}/beneficios`);
    await page.getByLabel("Hay personas de 65 años o más").check();
    await page.getByRole("button", { name: /Cambiar comuna$/ }).click();
    await page.getByRole("menuitem", { name: second.name }).click();
    await expect(page).toHaveURL(new RegExp(`/${second.id}$`));
    await page
      .getByRole("main")
      .locator(`a[href="/${second.id}/beneficios"]:visible`)
      .first()
      .click();
    await expect(page).toHaveURL(new RegExp(`/${second.id}/beneficios$`));
    await expect(
      page.getByLabel("Hay personas de 65 años o más")
    ).not.toBeChecked();
  });
});

test.describe("Borradores", () => {
  const hidden = listRegisteredCommunes().filter((c) => !getCommune(c.id));
  test.skip(hidden.length === 0, "No hay comunas ocultas en este sitio");

  test("no existen por dirección directa, descarga ni imagen", async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, "No depende del dispositivo");
    for (const commune of hidden) {
      const paths = [
        `/${commune.id}`,
        ...publicSections(commune).map(({ path }) => `/${commune.id}/${path}`),
        `/${commune.id}/buscar`,
        `/${commune.id}/descargas/lugares.csv`,
        `/${commune.id}/descargas/lugares.geojson`,
        `/${commune.id}/descargas/telefonos.csv`,
        `/og/${commune.id}`,
      ];
      for (const path of paths) {
        expect((await request.get(path)).status(), path).toBe(404);
      }
    }
  });

  test("no se nombran en la portada, el sitemap ni las páginas publicadas", async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, "No depende del dispositivo");
    const paths = ["/", "/nosotros", "/sitemap.xml", "/medicion.html"];
    for (const commune of communes) {
      paths.push(`/${commune.id}`, `/${commune.id}/buscar`, `/${commune.id}/balance`);
    }
    for (const path of paths) {
      const body = await (await request.get(path)).text();
      for (const commune of hidden) {
        expect(body.includes(`/${commune.id}`), `${path} → ${commune.id}`).toBe(
          false
        );
      }
    }
  });
});
