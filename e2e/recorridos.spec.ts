import { expect, test } from "./fixtures";

/*
 * Recorridos principales de un vecino en La Pintana. Las pruebas buscan por
 * lo que ve una persona (textos, roles y etiquetas), no por clases CSS.
 */

test.describe("Portada", () => {
  test("busca un trámite y llega a su ficha", async ({ page }) => {
    await page.goto("/la-pintana");
    await page
      .getByRole("searchbox", { name: "Buscador ciudadano" })
      .fill("licencia");
    const result = page
      .getByRole("link", { name: /licencia de conducir/i })
      .first();
    await expect(result).toBeVisible();
    await result.click();
    await expect(page).toHaveURL(/\/la-pintana\/servicios#/);
  });

  test("encuentra aunque las palabras vayan en otro orden", async ({ page }) => {
    await page.goto("/la-pintana");
    await page
      .getByRole("searchbox", { name: "Buscador ciudadano" })
      .fill("matrícula colegio");
    await expect(
      page.getByRole("link", { name: /Cómo pedir un cupo en un colegio/ })
    ).toHaveAttribute("href", "/la-pintana/colegios#postular");
  });

  test("«Lo más buscado» completa el buscador", async ({ page }) => {
    await page.goto("/la-pintana");
    await page.getByRole("button", { name: "Permiso de circulación" }).click();
    await expect(
      page.getByRole("searchbox", { name: "Buscador ciudadano" })
    ).toHaveValue("Permiso de circulación");
    await expect(
      page.getByRole("link", { name: /permiso de circulación/i }).first()
    ).toBeVisible();
  });

  test("busca un lugar y lo abre en el mapa", async ({ page }) => {
    await page.goto("/la-pintana");
    await page
      .getByRole("searchbox", { name: "Buscador ciudadano" })
      .fill("Polideportivo");
    const result = page
      .getByRole("link", { name: /Polideportivo/ })
      .filter({ hasText: "Lugares" })
      .first();
    await expect(result).toHaveAttribute("href", /\/la-pintana\/mapa#/);
  });

  test("las emergencias se llaman con un toque", async ({ page }) => {
    await page.goto("/la-pintana");
    for (const number of ["131", "132", "133"]) {
      await expect(page.locator(`a[href="tel:${number}"]`).first()).toBeVisible();
    }
  });

  test("elegir un sector en el contorno de la comuna abre el mapa con sus lugares", async ({
    page,
  }) => {
    await page.goto("/la-pintana");
    // En escritorio el contorno va en la portada; en el celular, más abajo.
    await page
      .getByRole("link", { name: "Sector Centro: ver sus lugares en el mapa" })
      .filter({ visible: true })
      .click();
    await expect(page).toHaveURL(/\/la-pintana\/mapa#sector-centro$/);
    await expect(page.getByLabel("Lugares del sector")).toHaveValue(
      "sector-centro"
    );
    await expect(page.getByText(/^Mostrando \d+ de 180 lugares$/)).toBeVisible();
  });

  test("la portada dice qué ferias hay hoy y las abre en el mapa", async ({
    page,
  }) => {
    await page.goto("/la-pintana");
    // Los lunes no funciona ninguna feria ni persa.
    const weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "America/Santiago",
    }).format(new Date());
    if (weekday === "Monday") {
      await expect(
        page.getByRole("heading", { name: /^Hoy lunes no hay ferias/ })
      ).toBeVisible();
      return;
    }
    await expect(
      page.getByRole("heading", { name: /^Hoy hay (una feria|\d+ ferias)$/ })
    ).toBeVisible();
    const first = page.locator('a[href^="/la-pintana/mapa#lp-"]').first();
    await expect(first).toBeVisible();
    await first.click();
    await expect(page).toHaveURL(/\/la-pintana\/mapa#lp-/);
    await expect(page.getByText(/^Feria libre|^Persa/).first()).toBeVisible();
  });
});

test.describe("Beneficios", () => {
  test("marca una situación y ve qué revisar, sin datos en la URL", async ({
    page,
  }) => {
    await page.goto("/la-pintana/beneficios");
    await expect(
      page.getByRole("heading", { name: "Por dónde partir" })
    ).toBeVisible();
    await page.getByLabel("Hay personas de 65 años o más").check();
    await expect(
      page.getByRole("heading", { name: /Qué revisar en tu caso \(\d+\)/ })
    ).toBeVisible();
    await expect(
      page.getByRole("heading", {
        name: "Pensiones y beneficios para personas mayores",
      })
    ).toBeVisible();
    // Privacidad: la situación del vecino nunca va en la consulta (?).
    expect(new URL(page.url()).search).toBe("");
  });

  test("llega desde un enlace con la situación ya marcada (#s=)", async ({
    page,
  }) => {
    await page.goto("/la-pintana/beneficios#s=empleo");
    await expect(
      page.getByLabel("Alguien busca trabajo o quiere capacitarse")
    ).toBeChecked();
    await expect(
      page.getByRole("heading", { name: "Bolsa Nacional de Empleo" })
    ).toBeVisible();
  });
});

test.describe("Servicios", () => {
  test("la ficha parte cerrada y se abre al presionarla", async ({ page }) => {
    await page.goto("/la-pintana/servicios");
    const card = page.locator("#svc-permiso-circulacion");
    await expect(card.getByText("Para quién", { exact: true })).toBeHidden();
    await card.getByText(/Ver ficha/).click();
    await expect(card.getByText("Para quién", { exact: true })).toBeVisible();
  });

  test("llegar con #tarjeta abre su ficha, con las cuatro casillas y el mapa", async ({
    page,
  }) => {
    await page.goto("/la-pintana/servicios#svc-licencia-conducir");
    const card = page.locator("#svc-licencia-conducir");
    for (const label of ["Para quién", "Costo", "Dónde", "Plazo"]) {
      await expect(card.getByText(label, { exact: true })).toBeVisible();
    }
    // La página oficial no publica el valor: la ficha lo dice, no lo inventa.
    await expect(card.getByText(/no lo publica/)).toBeVisible();
    await card.getByRole("link", { name: /Baldomero Lillo/ }).click();
    await expect(page).toHaveURL(/\/la-pintana\/mapa#lp-pl-transito$/);
  });
});

test.describe("Deportes", () => {
  test("filtra judo los sábados y cita las dos fuentes", async ({ page }) => {
    await page.goto("/la-pintana/deportes");
    await expect(page.getByText(/Escuelas deportivas 2027/).first()).toBeVisible();
    await expect(page.getByText(/Talleres deportivos de barrio/).first()).toBeVisible();
    await page
      .getByRole("combobox", { name: "Deporte" })
      .selectOption("Judo");
    await page.getByRole("button", { name: "sábado", exact: true }).click();
    await expect(page.getByText(/de judo los sábados/)).toBeVisible();
    const cards = page.locator("details[open] li");
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      await expect(card).toContainText(/sábado/i);
    }
  });

  test("filtrar por sector deja solo escuelas y talleres de ese sector", async ({
    page,
  }) => {
    await page.goto("/la-pintana/deportes");
    await page
      .getByRole("combobox", { name: "Sector" })
      .selectOption("Santo Tomás");
    await expect(page.getByText(/en el sector Santo Tomás/)).toBeVisible();
    const cards = page.locator("details[open] li");
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      await expect(card).toContainText("Sector Santo Tomás");
    }
  });
});

test.describe("Mapa", () => {
  test("en escritorio, elegir un lugar de la lista abre su ficha en el mapa", async ({
    page,
    isMobile,
  }) => {
    test.skip(isMobile, "En el celular la ficha va en una hoja inferior");
    await page.goto("/la-pintana/mapa");
    const list = page.getByRole("region", { name: "Lugares", exact: true });
    const first = list.getByRole("listitem").first();
    // Primera línea del botón: «Categoría: Nombre» (la categoría es solo
    // para lectores de pantalla); la segunda es la dirección.
    const label = await first.getByRole("button").first().innerText();
    const name = label.split("\n")[0].split(":").pop()!.trim();
    await first.getByRole("button").first().click();
    const popup = page.locator(".leaflet-popup");
    await expect(popup).toBeVisible();
    await expect(popup).toContainText(name);
    await expect(popup.getByRole("link", { name: /Cómo llegar/ })).toHaveAttribute(
      "href",
      /google\.com\/maps\/dir\//
    );
  });

  test("en el celular, la ficha sube desde abajo y se puede ver como lista", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Solo en el celular");
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const list = page.getByRole("region", { name: "Lugares", exact: true });
    await list.getByRole("listitem").first().getByRole("button").first().click();
    const sheet = page.locator('section[aria-labelledby="ficha-lugar"]');
    await expect(sheet).toBeVisible();
    await expect(sheet.getByRole("link", { name: /Cómo llegar/ })).toHaveAttribute(
      "href",
      /google\.com\/maps\/dir\//
    );
    await expect(sheet.getByText("Cerca de este lugar")).toBeVisible();
    await sheet.getByRole("button", { name: "Cerrar ficha" }).click();
    await expect(page.locator("#ficha-lugar")).toHaveCount(0);

    await page.getByRole("button", { name: "Lista", exact: true }).click();
    await expect(page.locator(".leaflet-container")).toBeHidden();
    await expect(list.getByRole("listitem").first()).toBeVisible();
  });

  test("«Ver en el mapa» desde una ficha abre ese lugar", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const fichas = page.getByRole("region", { name: "Ficha de cada lugar" });
    const card = fichas.locator("[id^='ficha-']").nth(3);
    const name = (await card.getByRole("heading").innerText()).trim();
    await card.getByRole("link", { name: "Ver en el mapa" }).click();
    if (isMobile) {
      await expect(page.locator("#ficha-lugar")).toHaveText(name);
    } else {
      await expect(page.locator(".leaflet-popup")).toContainText(name);
    }
  });

  test("con ahorro de datos, «Ver en el mapa» pasa de la lista al mapa", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "La vista de lista es del celular");
    await page.addInitScript(() => {
      Object.defineProperty(navigator, "connection", {
        value: { saveData: true },
      });
    });
    await page.goto("/la-pintana/mapa");
    await expect(page.getByRole("button", { name: "Lista", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true"
    );
    await expect(page.locator(".leaflet-container")).toHaveCount(0);
    const fichas = page.getByRole("region", { name: "Ficha de cada lugar" });
    const card = fichas.locator("[id^='ficha-']").first();
    const name = (await card.getByRole("heading").innerText()).trim();
    await card.getByRole("link", { name: "Ver en el mapa" }).click();
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await expect(page.locator("#ficha-lugar")).toHaveText(name);
  });

  test("«Ver en el mapa» funciona de nuevo en el mismo lugar y no vuelve al filtrar", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const fichas = page.getByRole("region", { name: "Ficha de cada lugar" });
    const card = fichas.locator("[id^='ficha-']").nth(3);
    const name = (await card.getByRole("heading").innerText()).trim();
    const opened = isMobile
      ? page.locator("#ficha-lugar")
      : page.locator(".leaflet-popup");
    const close = () =>
      isMobile
        ? page.getByRole("button", { name: "Cerrar ficha" }).click()
        : page.locator(".leaflet-popup-close-button").click();

    await card.getByRole("link", { name: "Ver en el mapa" }).click();
    await expect(opened).toContainText(name);
    await close();
    await expect(opened).toHaveCount(0);

    // Mismo enlace otra vez: el # no cambia, pero el lugar se vuelve a abrir.
    await card.getByRole("link", { name: "Ver en el mapa" }).click();
    await expect(opened).toContainText(name);
    await close();

    // Filtrar no debe reabrir el lugar que quedó en el #.
    await page.getByRole("button", { name: /^Ferias \(\d+\)$/ }).click();
    await page.waitForTimeout(500);
    await expect(opened).toHaveCount(0);
  });

  test("cambiar de filtro mientras el mapa se acerca a un lugar no bota la página", async ({
    page,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-marker-icon").first()).toBeVisible();
    const filter = page.getByRole("button", { name: /^Ferias \(\d+\)$/ });
    /* Los dos toques van desde la página: el segundo llega antes de que termine
       el acercamiento, como en un teléfono lento. */
    await page
      .getByRole("region", { name: "Ficha de cada lugar" })
      .getByRole("link", { name: "Ver en el mapa" })
      .nth(3)
      .evaluate(async (link: HTMLElement) => {
        link.click();
        await new Promise((next) => setTimeout(next, 300));
        [...document.querySelectorAll("button")]
          .find((b) => /^Ferias \(\d+\)$/.test(b.textContent ?? ""))
          ?.click();
      });
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await page.waitForTimeout(600);
    await expect(page.locator(".leaflet-container")).toBeVisible();
  });

  test("si el mapa no se puede descargar, la lista y las fichas siguen ahí", async ({
    page,
    consoleErrors,
  }) => {
    await page.route("**/_next/static/chunks/*.js", async (route) => {
      const response = await route.fetch();
      const body = await response.text();
      await (body.includes("leaflet-marker-icon")
        ? route.abort()
        : route.fulfill({ response, body }));
    });
    await page.goto("/la-pintana/mapa");
    await expect(page.getByText("No pudimos mostrar el mapa")).toBeVisible();
    const filter = page.getByRole("button", { name: /^Salud \(\d+\)$/ });
    await filter.click();
    await expect(filter).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("region", { name: "Ficha de cada lugar" })
    ).toBeVisible();
    consoleErrors.length = 0; // El navegador anota la descarga que se cortó.
  });

  test("«Ficha» en la lista lleva a la ficha completa del lugar", async ({
    page,
  }) => {
    await page.goto("/la-pintana/mapa");
    const list = page.getByRole("region", { name: "Lugares", exact: true });
    await list.getByRole("link", { name: "Ficha", exact: true }).first().click();
    await expect(page).toHaveURL(/#ficha-/);
    const id = new URL(page.url()).hash.slice(1);
    await expect(page.locator(`[id="${id}"]`)).toBeInViewport();
  });

  test("filtra los lugares de un sector y se pueden quitar los filtros", async ({
    page,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await expect(page.getByText(/^180 lugares en el mapa$/)).toBeVisible();
    const select = page.getByLabel("Lugares del sector");
    const option = await select
      .locator("option")
      .filter({ hasText: /^Centro \(/ })
      .getAttribute("value");
    await select.selectOption(option!);
    const counter = page.getByText(/^Mostrando \d+ de 180 lugares$/);
    await expect(counter).toBeVisible();
    const shown = Number((await counter.innerText()).match(/\d+/)![0]);
    expect(shown).toBeGreaterThan(0);
    expect(shown).toBeLessThan(180);
    await page.getByRole("button", { name: "Quitar filtros" }).click();
    await expect(page.getByText(/^180 lugares en el mapa$/)).toBeVisible();
    await expect(select).toHaveValue("");
  });

  test("el mapa se amplía a pantalla completa y vuelve", async ({ page }) => {
    await page.goto("/la-pintana/mapa");
    const map = page.locator("#mapa-comunal");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await page.getByRole("button", { name: "Ampliar" }).click();
    const viewport = page.viewportSize()!;
    await expect(async () => {
      const box = (await map.boundingBox())!;
      expect(box.height).toBeGreaterThan(viewport.height - 2);
      expect(box.width).toBeGreaterThan(viewport.width - 2);
    }).toPass();
    // Leaflet conserva sus clases al cambiar de tamaño (si no, el mapa se rompe).
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await expect(page.getByRole("button", { name: "Acercar" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Ver toda la comuna" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.getByRole("button", { name: "Ampliar" })).toBeVisible();
    await expect(page.locator(".leaflet-container")).toBeVisible();
    expect((await map.boundingBox())!.height).toBeLessThan(viewport.height);
  });

  test("los nombres de los sectores no se tapan entre sí ni con los marcadores", async ({
    page,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-marker-icon").first()).toBeVisible();
    await page.waitForTimeout(800);
    const result = await page.evaluate(() => {
      const box = (e: Element) => e.getBoundingClientRect();
      const labels = [...document.querySelectorAll("[data-area-label]")]
        .filter((e) => getComputedStyle(e).visibility !== "hidden")
        .map(box);
      const markers = [
        ...document.querySelectorAll(".leaflet-marker-pane .leaflet-marker-icon"),
      ].map(box);
      const hit = (a: DOMRect, b: DOMRect) =>
        a.left < b.right && a.right > b.left && a.top < b.bottom && a.bottom > b.top;
      let crashes = 0;
      labels.forEach((a, i) => {
        labels.slice(i + 1).forEach((b) => crashes += Number(hit(a, b)));
        markers.forEach((m) => crashes += Number(hit(a, m)));
      });
      return { visible: labels.length, crashes };
    });
    expect(result.visible).toBeGreaterThan(3);
    expect(result.crashes).toBe(0);
  });

  test("en el celular, bajo el mapa van 5 lugares y el resto en la lista", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "En escritorio la lista completa va al lado del mapa");
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const list = page.getByRole("region", { name: "Lugares", exact: true });
    await expect(list.getByRole("listitem")).toHaveCount(5);
    await list.getByRole("button", { name: "Ver la lista completa (180)" }).click();
    await expect(page.locator(".leaflet-container")).toBeHidden();
    await expect(list.getByRole("listitem")).toHaveCount(180);
  });

  test("los accesos directos abren el lugar, aunque haya un filtro puesto", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await page.getByRole("button", { name: /^Ferias \(\d+\)$/ }).click();
    await page
      .getByRole("group", { name: "Ir directo a" })
      .getByRole("button", { name: "Urgencia 24 h" })
      .click();
    await expect(
      isMobile ? page.locator("#ficha-lugar") : page.locator(".leaflet-popup")
    ).toContainText("Santiago de Nueva Extremadura");
    await expect(page.getByText(/^180 lugares en el mapa$/)).toBeAttached();
  });

  test("se busca un colegio sin tildes y se ven sus niveles y su costo", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await page.getByLabel("Buscar en el mapa").fill("colegio iberoamericano");
    const list = page.getByRole("region", { name: "Lugares", exact: true });
    const item = list.getByRole("listitem").filter({ hasText: "Iberoamericano" });
    await expect(item).toHaveCount(1);
    await item.getByRole("button").first().click();
    const ficha = isMobile
      ? page.locator('section[aria-labelledby="ficha-lugar"]')
      : page.locator(".leaflet-popup");
    await expect(ficha).toContainText(/Enseñanza/);
    await expect(ficha).toContainText(/gratuito|mensualidad/i);
    if (isMobile) await page.getByRole("button", { name: "Cerrar ficha" }).click();

    await page.getByLabel("Buscar en el mapa").fill("zzzz");
    await expect(list.getByText(/que calcen con «zzzz»/)).toBeVisible();
    await page.getByRole("button", { name: "Quitar filtros" }).click();
    await expect(page.getByText(/^180 lugares en el mapa$/)).toBeVisible();
  });

  test("los paraderos se descargan al elegirlos y dicen qué micros paran", async ({
    page,
    isMobile,
  }) => {
    const downloads: string[] = [];
    page.on("request", (request) => {
      const { pathname } = new URL(request.url());
      if (pathname.includes("/descargas/")) downloads.push(pathname);
    });
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    expect(downloads).toEqual([]);
    await page.getByRole("button", { name: "Paraderos (391)" }).click();
    await expect(page.getByText(/^Mostrando 391 de 391 paraderos$/)).toBeVisible();
    expect(downloads).toEqual(["/la-pintana/descargas/paraderos.geojson"]);

    await page.getByLabel("Buscar en el mapa").fill("pe632");
    const item = page.getByRole("region", { name: "Lugares", exact: true }).getByRole("listitem");
    await expect(item).toHaveCount(1);
    await item.getByRole("button").first().click();
    const ficha = isMobile
      ? page.locator('section[aria-labelledby="ficha-lugar"]')
      : page.locator(".leaflet-popup");
    await expect(ficha).toContainText("Paradero PE632");
    await expect(ficha).toContainText("E11");
    await expect(
      ficha.getByRole("link", { name: "¿Cuándo llega la micro?" })
    ).toHaveAttribute("href", /red\.cl.*codsimt=PE632$/);
    if (isMobile) await page.getByRole("button", { name: "Cerrar ficha" }).click();

    await page.getByRole("button", { name: "Quitar filtros" }).click();
    await expect(page.getByText(/^180 lugares en el mapa$/)).toBeVisible();
  });

  test("si una capa no carga, el mapa lo dice y se puede reintentar", async ({
    page,
  }) => {
    const file = "**/descargas/areas-verdes.geojson";
    await page.route(file, (route) => route.fulfill({ body: "no es JSON" }));
    await page.goto("/la-pintana/mapa#areas-verdes");
    await expect(page.getByText(/No pudimos cargar áreas verdes/)).toBeVisible();
    await page.unroute(file);
    await page.getByRole("button", { name: "Intentar de nuevo" }).click();
    await expect(
      page.getByText(/^Mostrando 353 de 353 áreas verdes$/)
    ).toBeVisible();
  });

  test("un jardín infantil muestra sus niveles y las micros cercanas", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await page.getByRole("button", { name: "Jardines infantiles (38)" }).click();
    const list = page.getByRole("region", { name: "Lugares", exact: true });
    await list.getByRole("listitem").first().getByRole("button").first().click();
    const ficha = isMobile
      ? page.locator('section[aria-labelledby="ficha-lugar"]')
      : page.locator(".leaflet-popup");
    await expect(ficha).toContainText(/Red pública (JUNJI|Integra)/);
    await expect(ficha).toContainText("Micros a menos de 300 m");
  });

  test("el mapa en 3D muestra los mismos lugares y vuelve a plano", async ({
    page,
    isMobile,
  }) => {
    // Mapa base mínimo: la prueba no depende de la red ni de las teselas.
    await page.route("https://tiles.openfreemap.org/**", (route) =>
      route.request().url().endsWith("/styles/liberty")
        ? route.fulfill({
            json: {
              version: 8,
              glyphs: "https://tiles.openfreemap.org/fonts/{fontstack}/{range}.pbf",
              sources: {},
              layers: [
                {
                  id: "fondo",
                  type: "background",
                  paint: { "background-color": "#f8f4f0" },
                },
              ],
            },
            headers: { "access-control-allow-origin": "*" },
          })
        : /* Tipografía vacía: los rótulos no importan aquí. */
          route.fulfill({
            body: "",
            contentType: "application/x-protobuf",
            headers: { "access-control-allow-origin": "*" },
          })
    );
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const tipo = page.getByRole("group", { name: "Tipo de mapa" });
    await tipo.getByRole("button", { name: "3D" }).click();
    await expect(page.locator('[data-mapa-3d="listo"]')).toBeVisible({
      timeout: 20_000,
    });
    await expect(page.getByRole("button", { name: "Girar la vista" })).toBeVisible();
    await page
      .getByRole("group", { name: "Ir directo a" })
      .getByRole("button", { name: "Municipalidad" })
      .click();
    await expect(
      isMobile ? page.locator("#ficha-lugar") : page.locator(".maplibregl-popup")
    ).toContainText("Municipalidad de La Pintana");
    if (isMobile) await page.getByRole("button", { name: "Cerrar ficha" }).click();
    await tipo.getByRole("button", { name: "Plano" }).click();
    await expect(page.locator(".leaflet-container")).toBeVisible();
  });

  test("si el 3D no se puede cargar, queda el mapa plano con un aviso", async ({
    page,
  }) => {
    await page.route("https://tiles.openfreemap.org/**", (route) =>
      route.fulfill({
        body: "fuera de servicio",
        headers: { "access-control-allow-origin": "*" },
      })
    );
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    await page.getByRole("button", { name: "3D", exact: true }).click();
    await expect(page.getByText(/No pudimos mostrar el mapa en 3D/)).toBeVisible();
    await expect(page.locator(".leaflet-container")).toBeVisible();
  });
});

test.describe("Ferias libres", () => {
  test("las ferias de la semana se filtran por día", async ({ page }) => {
    await page.goto("/la-pintana/mapa");
    const section = page.getByRole("region", { name: "Ferias libres y persas" });
    await section.getByRole("button", { name: "Toda la semana" }).click();
    await expect(section.getByText(/^19 ferias en la semana$/)).toBeVisible();
    // El martes hay ferias; todas las que aparecen funcionan el martes.
    await section.getByRole("button", { name: /^martes/ }).click();
    const cards = section.getByRole("listitem");
    await expect(cards.first()).toBeVisible();
    for (const card of await cards.all()) {
      await expect(card).toContainText(/martes/i);
    }
  });

  test("una feria se abre en el mapa con sus días y horario", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/mapa");
    await expect(page.locator(".leaflet-container")).toBeVisible();
    const section = page.getByRole("region", { name: "Ferias libres y persas" });
    await section.getByRole("button", { name: "Toda la semana" }).click();
    const card = section.getByRole("listitem").filter({ hasText: "John Kennedy" });
    await card.getByRole("link", { name: "Ver en el mapa" }).click();
    const ficha = isMobile
      ? page.locator('section[aria-labelledby="ficha-lugar"]')
      : page.locator(".leaflet-popup");
    await expect(ficha).toContainText("Feria libre John Kennedy");
    await expect(ficha).toContainText(/Miércoles y sábado, de 09:00 a 14:45/);
  });

  test("un enlace a la ficha de una feria la muestra aunque no sea hoy", async ({
    page,
  }) => {
    // Una feria que no funciona hoy: El Bosque (jueves y domingo) o, esos
    // días, John Kennedy (miércoles y sábado).
    const weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "America/Santiago",
    }).format(new Date());
    const id = ["Thursday", "Sunday"].includes(weekday)
      ? "ficha-lp-feria-john-kennedy"
      : "ficha-lp-feria-el-bosque";
    await page.goto(`/la-pintana/mapa#${id}`);
    // «Hoy» se calcula en el navegador: esperar a que la página esté lista.
    const section = page.getByRole("region", { name: "Ferias libres y persas" });
    await expect(section.getByRole("button", { name: /\(hoy\)/ })).toBeVisible();
    const card = page.locator(`[id='${id}']`);
    await expect(card).toBeVisible();
    await expect(card).toBeInViewport();
  });

  test("el mapa ofrece las ferias de hoy", async ({ page }) => {
    await page.goto("/la-pintana/mapa");
    const chip = page.getByRole("button", { name: /^Ferias de hoy \(\d+\)$/ });
    const ferias = page.getByRole("button", { name: /^Ferias \(19\)$/ });
    await expect(ferias).toBeVisible();
    // Los lunes no funciona ninguna feria ni persa: ese día no hay filtro.
    const weekday = new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      timeZone: "America/Santiago",
    }).format(new Date());
    if (weekday === "Monday") {
      await expect(chip).toHaveCount(0);
      return;
    }
    await chip.click();
    await expect(chip).toHaveAttribute("aria-pressed", "true");
    const list = page.getByRole("region", { name: "Lugares", exact: true });
    expect(await list.getByRole("listitem").count()).toBeGreaterThan(0);
  });
});

test.describe("Transparencia", () => {
  test("«de cada $100.000 pagados» suma exactamente $100.000", async ({
    page,
  }) => {
    await page.goto("/la-pintana/transparencia");
    const card = page
      .locator("div")
      .filter({ has: page.getByRole("heading", { name: "¿En qué se fue cada $100.000 pagados?" }) })
      .last();
    const figure = card.getByRole("figure");
    const amounts = await figure.locator("li > span:first-child").allInnerTexts();
    expect(amounts.length).toBeGreaterThan(2);
    const total = amounts.reduce(
      (sum, a) => sum + Number(a.replace(/[^\d]/g, "")),
      0
    );
    expect(total).toBe(100_000);
    await expect(card.getByRole("heading", { name: "Antes de comparar" })).toBeVisible();
    // Toda la página usa la misma escala.
    await expect(page.getByText(/De cada \$100\.000 disponibles/)).toBeVisible();
    await expect(page.getByText(/de cada \$100(?!\.000)/)).toHaveCount(0);
  });
});

test.describe("Agenda", () => {
  test("la agenda no muestra actividades pasadas y cita su fuente", async ({
    page,
  }) => {
    await page.goto("/la-pintana/actividades");
    const dates = await page.locator("time[datetime]").evaluateAll((els) =>
      els.map((e) => e.getAttribute("datetime")!)
    );
    if (dates.length === 0) {
      await expect(page.getByText(/No hay actividades publicadas/)).toBeVisible();
      return;
    }
    // Una actividad en curso puede haber empezado hoy, pero no antes.
    const yesterday = Date.now() - 24 * 60 * 60 * 1000;
    for (const date of dates) expect(Date.parse(date)).toBeGreaterThan(yesterday);
    await expect(page.getByText(/Fuente:/).first()).toBeVisible();
  });
});

test.describe("Teléfonos y descargas", () => {
  test("los teléfonos útiles se llaman con un toque", async ({ page }) => {
    await page.goto("/la-pintana/telefonos");
    await expect(page.locator('a[href="tel:131"]').first()).toBeVisible();
    expect(await page.locator('a[href^="tel:"]').count()).toBeGreaterThan(10);
  });

  test("lugares y teléfonos se descargan con su fuente", async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, "No depende del dispositivo");
    const csv = await request.get("/la-pintana/descargas/lugares.csv");
    expect(csv.status()).toBe(200);
    expect(csv.headers()["content-type"]).toContain("text/csv");
    const rows = (await csv.text()).replace(/^﻿/, "").trim().split("\r\n");
    expect(rows[0]).toContain("nombre;categoria;direccion");
    expect(rows[0]).toContain("fuente_url");
    expect(rows.length).toBeGreaterThan(10);

    const geojson = await (
      await request.get("/la-pintana/descargas/lugares.geojson")
    ).json();
    expect(geojson.type).toBe("FeatureCollection");
    expect(geojson.features.length).toBe(rows.length - 1);

    const phones = await request.get("/la-pintana/descargas/telefonos.csv");
    expect(await phones.text()).toContain(";131;");

    for (const [file, records] of [
      ["jardines", 38],
      ["comercio", 31],
      ["paraderos", 391],
      ["areas-verdes", 353],
      ["calles", 1178],
      ["cupos-colegios", 536],
    ] as const) {
      const text = await (
        await request.get(`/la-pintana/descargas/${file}.csv`)
      ).text();
      expect(text.trim().split("\r\n").length, file).toBe(records + 1);
      expect(text.split("\r\n")[0]).toContain("fuente_url");
    }

    // La comuna de ejemplo tiene datos ficticios: no se descargan.
    const demo = await request.get("/los-aromos/descargas/lugares.csv");
    expect(demo.status()).toBe(404);
  });
});

test.describe("Navegación", () => {
  const sections = [
    "",
    "/servicios",
    "/beneficios",
    "/deportes",
    "/actividades",
    "/telefonos",
    "/mapa",
    "/transparencia",
    "/colegios",
    "/colegios/comparar",
    "/colegios/ranking",
    "/balance",
    "/comercio",
    "/historia",
    "/datos",
  ];

  for (const path of sections) {
    test(`/la-pintana${path} responde y tiene título`, async ({ page }) => {
      const response = await page.goto(`/la-pintana${path}`);
      expect(response?.status()).toBe(200);
      await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
    });
  }

  test("el directorio quedó dentro del mapa: su dirección redirige", async ({
    page,
    request,
  }) => {
    const response = await request.get("/la-pintana/directorio", {
      maxRedirects: 0,
    });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toMatch(/\/la-pintana\/mapa$/);
    await page.goto("/la-pintana/directorio");
    await expect(page).toHaveURL(/\/la-pintana\/mapa$/);
  });

  test("una sección apagada responde 404", async ({ request }) => {
    const response = await request.get("/la-pintana/noticias");
    expect(response.status()).toBe(404);
  });

  test("en el celular, la barra inferior lleva a Teléfonos", async ({
    page,
    isMobile,
  }) => {
    test.skip(!isMobile, "Solo en el celular");
    await page.goto("/la-pintana");
    await page
      .getByRole("navigation", { name: "Accesos rápidos" })
      .getByRole("link", { name: "Teléfonos" })
      .click();
    await expect(page).toHaveURL(/\/la-pintana\/telefonos$/);
    await expect(
      page
        .getByRole("navigation", { name: "Accesos rápidos" })
        .getByRole("link", { name: "Teléfonos" })
    ).toHaveAttribute("aria-current", "page");
  });
});

test.describe("Colegios", () => {
  test("se busca uno y se ven sus estudiantes y resultados", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/colegios");
    const main = page.getByRole("main");
    await expect(main.getByText("31.849")).toBeVisible();
    await page.getByLabel("Buscar un colegio").fill("marcelino");
    const cards = main.locator("details[id^='lp-col-']");
    await expect(cards).toHaveCount(1);
    await cards.first().locator("summary").click();
    const simce = cards.first().getByRole("table", { name: /Simce 2025/ });
    await expect(simce.getByRole("row")).not.toHaveCount(1);
    await expect(simce).toContainText(/Más alto|Similar|Más bajo/);
    await expect(cards.first()).toContainText("Asistencia promedio (2025)");

    await page.getByRole("button", { name: "Quitar filtros" }).click();
    await expect(cards).toHaveCount(68);
    if (isMobile) await page.getByRole("button", { name: "Más filtros" }).click();
    await page.getByRole("button", { name: "Especial" }).click();
    await expect(cards).not.toHaveCount(68);
  });

  test("un enlace directo abre la ficha y lleva al mapa", async ({
    page,
  }) => {
    await page.goto("/la-pintana/colegios#lp-col-9634");
    const card = page.locator("#lp-col-9634");
    await expect(card).toHaveAttribute("open", "");
    await expect(
      card.getByRole("link", { name: /Ver en el mapa/ })
    ).toHaveAttribute("href", "/la-pintana/mapa#lp-col-9634");
  });

  test("cuántos siguen estudiando, en la comuna y en cada colegio", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/colegios#despues");
    const section = page.locator("#despues");
    await expect(section).toContainText("56 entraron a la educación superior");
    await expect(section).toContainText("577 puntos");
    const technical = section.getByRole("figure", {
      name: /enseñanza técnico-profesional/,
    });
    await expect(technical.getByRole("listitem")).toHaveCount(14);

    /* Las fechas de la admisión 2027 salen solas al pasar la última. */
    await expect(page.locator("#fechas")).toHaveCount(
      new Date() < new Date("2027-03-10T03:00:00Z") ? 1 : 0
    );

    /* Un filtro puede esconder la ficha: el enlace lo quita y la abre. */
    const cards = page.locator("details[id^='lp-col-']");
    if (isMobile) await page.getByRole("button", { name: "Más filtros" }).click();
    await page.getByLabel("Especialidad técnica").selectOption("Gastronomía");
    await expect(cards).toHaveCount(4);
    await technical
      .getByRole("link", { name: "Colegio Técnico Profesional Nocedal" })
      .click();
    await expect(cards).toHaveCount(68);
    const card = page.locator("#lp-col-24956");
    await expect(card).toHaveAttribute("open", "");
    const outcomes = card.getByRole("table", { name: /después de 4° medio/ });
    await expect(outcomes).toContainText("73 %");
    await expect(outcomes).toContainText("Obtuvo su título técnico");
    await expect(outcomes).toContainText("Promedio PAES 2026");
  });

  test("al elegir un curso, cada colegio muestra sus cupos", async ({ page }) => {
    await page.goto("/la-pintana/colegios");
    await page.getByLabel("¿A qué curso entraría?").selectOption("1° medio");
    const cards = page.locator("details[id^='lp-col-']");
    await expect(cards).not.toHaveCount(68);
    const card = page.locator("#lp-col-9583");
    await expect(card.locator("summary").first()).toContainText(
      "1° medio en 2026: 172 cupos, postularon 103 y quedaron 117"
    );
    await card.locator("summary").first().click();
    const places = card.getByRole("table", { name: /Cupos por curso/ });
    await expect(places.getByRole("row", { name: /^1° medio/ })).toContainText(
      "Lo pusieron primero 43 y entraron 43"
    );
    await expect(card).toContainText("Medio-Bajo");
    await expect(card).toContainText("Practicaron en 34 empresas e instituciones");
    /* Una escuela especial no postula por el sistema de admisión. */
    await page.goto("/la-pintana/colegios#lp-col-25415");
    await expect(page.locator("#lp-col-25415")).toContainText(
      "No recibe postulaciones por el sistema de admisión"
    );
  });

  test("explica la categoría de la Agencia, los colegios técnicos y cómo pedir un cupo", async ({
    page,
  }) => {
    await page.goto("/la-pintana/colegios");
    const category = page.locator("#categoria");
    await expect(category).toContainText("24 de 45 colegios con enseñanza básica");
    await expect(category).toContainText("17 de 23 con enseñanza media");
    await expect(
      category.getByRole("table", { name: /entre 2019 y 2026/ })
    ).toContainText("10 de 45 colegios");

    const technical = page.locator("#tecnicos");
    await expect(technical).toContainText("424 empresas e instituciones");
    await expect(
      technical.getByRole("figure", { name: /dónde hicieron su práctica/ })
    ).toContainText("Municipalidad de La Pintana");

    const enroll = page.locator("#postular");
    await expect(
      enroll.getByRole("link", { name: "Ver los cupos de hoy" })
    ).toHaveAttribute("href", /^https:\/\/vacantes\.mineduc\.cl/);
    await expect(
      enroll.getByRole("figure", { name: /pusieron en primer lugar/ })
    ).toContainText("304 de 698 estudiantes");

    await technical
      .getByRole("link", { name: "Colegio Técnico Profesional Nocedal" })
      .first()
      .click();
    await expect(page.locator("#lp-col-24956")).toHaveAttribute("open", "");
  });

  test("compara dos colegios y el enlace guarda lo elegido", async ({ page }) => {
    await page.goto("/la-pintana/colegios/comparar");
    await page
      .getByLabel("Primer colegio")
      .selectOption("Colegio Técnico Profesional Nocedal");
    await page
      .getByLabel("Segundo colegio")
      .selectOption("Centro Educacional Municipal Mariano Latorre");
    const row = (table: string, name: string | RegExp) =>
      page
        .getByRole("table", { name: table })
        .getByRole("row")
        .filter({ has: page.getByRole("rowheader", { name }) })
        .getByRole("cell");
    /* Parte con el curso de entrada que los dos tienen. */
    await expect(page.getByLabel("¿A qué curso entraría?")).toHaveValue("9");
    await expect(row("Entrar a 1° medio", "Cupos que ofreció")).toHaveText([
      "5",
      "172",
    ]);
    await expect(
      row("Cómo lo evalúa la Agencia de Calidad", "Enseñanza media")
    ).toHaveText([/^Alto/, /^Medio-Bajo/]);
    await expect(row("Enseñanza técnica y trabajo", "Especialidades")).toHaveText([
      "Electrónica y Telecomunicaciones",
      /Gastronomía/,
    ]);

    /* Lo elegido va en el fragmento, que no llega al servidor. */
    const url = new URL(page.url());
    expect(url.hash).toBe("#a=lp-col-24956&b=lp-col-9583");
    expect(url.search).toBe("");
    await page.reload();
    await expect(page.getByLabel("Segundo colegio")).toHaveValue("lp-col-9583");

    const basics = page.getByRole("table", { name: "Lo básico" });
    await expect(basics).toContainText("Mensualidad");
    await page.getByLabel("Mostrar solo las diferencias").check();
    await expect(basics).not.toContainText("Mensualidad");
    await expect(basics).toContainText("Solo hombres");
    /* Cada uno cuenta algo distinto: esa fila también es una diferencia. */
    await expect(
      row("Enseñanza técnica y trabajo", /^Lo que cuentan el colegio/)
    ).toHaveText([/luminarias/, /liceos duales/]);

    /* «Saltar al contenido» cambia el fragmento sin borrar lo elegido. */
    await page.getByRole("link", { name: "Saltar al contenido" }).focus();
    await page.keyboard.press("Enter");
    await expect(page).toHaveURL(/#contenido$/);
    await expect(page.getByLabel("Segundo colegio")).toHaveValue("lp-col-9583");
  });

  test("desde una ficha se compara con un colegio cercano", async ({ page }) => {
    await page.goto("/la-pintana/colegios#lp-col-9634");
    await page
      .locator("#lp-col-9634")
      .getByRole("link", { name: "Comparar con otro colegio" })
      .click();
    await expect(page).toHaveURL(/\/colegios\/comparar#a=lp-col-9634$/);
    await expect(page.getByLabel("Primer colegio")).toHaveValue("lp-col-9634");
    await page.getByLabel("¿A qué curso entraría?").selectOption("7° básico");
    await expect(page.getByText("Los más cercanos con 7° básico")).toBeVisible();
    await page.getByRole("button", { name: /a \d+ m$/ }).first().click();
    await expect(page.getByLabel("Segundo colegio")).not.toHaveValue("");
    await expect(
      page
        .getByRole("table", { name: "Entrar a 7° básico" })
        .getByRole("columnheader")
    ).toHaveCount(3);
  });

  test("el ranking ordena por el dato elegido y ubica un colegio", async ({
    page,
  }) => {
    await page.goto("/la-pintana/colegios");
    await page.getByRole("link", { name: /Mira el ranking/ }).click();
    await expect(page).toHaveURL(/\/colegios\/ranking$/);
    const list = page.getByRole("list", { name: /^Simce|^PAES|^Convivencia/ });
    await expect(list.getByRole("listitem")).toHaveCount(10);

    /* Cambiar de dato conserva el curso. */
    await page.getByRole("button", { name: "2° medio" }).click();
    await page.getByRole("button", { name: "Simce Matemática" }).click();
    await expect(
      page.getByRole("heading", { name: "Simce Matemática, 2° medio" })
    ).toBeVisible();
    await expect(list.getByRole("listitem").first()).toContainText(/Lugar 1.*Nocedal/);
    await page.getByRole("button", { name: "Ver los 23 colegios" }).click();
    await expect(list.getByRole("listitem")).toHaveCount(23);

    /* Los empates comparten lugar. */
    await page.getByRole("button", { name: "Convivencia" }).click();
    await page.getByRole("button", { name: "8° básico" }).click();
    await expect(list.getByRole("listitem").nth(1)).toContainText(/Lugar 1/);
    await expect(list.getByRole("listitem").nth(2)).toContainText(/Lugar 3/);

    /* Tu colegio: su lugar en la lista y en cada ranking. */
    await page
      .getByLabel("Busca tu colegio en la lista")
      .selectOption("Liceo Víctor Jara");
    await expect(list.getByText("Tu colegio")).toBeVisible();
    const places = page.getByRole("region", { name: /en cada ranking/ });
    await places.getByRole("button", { name: "Convivencia, 4° básico" }).click();
    await expect(page.getByText("Liceo Víctor Jara: lugar 2 de 45")).toBeVisible();

    /* El enlace guarda lo elegido y nada llega al servidor. */
    const url = new URL(page.url());
    expect(url.search).toBe("");
    expect(url.hash).toContain("dato=convivencia-4b");
    await page.reload();
    await expect(page.getByText("Liceo Víctor Jara: lugar 2 de 45")).toBeVisible();

    /* Solo entre familias del mismo grupo, el lugar se cuenta de nuevo. */
    await page
      .getByLabel("Entre colegios con familias de grupo")
      .selectOption({ label: "Socioeconómico medio bajo" });
    await expect(page.getByRole("main")).toContainText(
      "con familias de grupo socioeconómico medio bajo"
    );
  });
});

test.describe("Aspecto y gráficos", () => {
  test.use({ colorScheme: "dark" });

  test("con el teléfono en modo oscuro, el sitio sigue claro", async ({
    page,
  }) => {
    for (const path of ["/", "/la-pintana", "/la-pintana/datos"]) {
      await page.goto(path);
      await expect(page.locator("body")).toHaveCSS(
        "background-color",
        "rgb(242, 244, 246)"
      );
    }
  });

  test("Balance explica el riesgo, la recaudación y los consejos", async ({
    page,
  }) => {
    await page.goto("/la-pintana/balance");
    const main = page.getByRole("main");
    await expect(main.getByText("Medio-alto", { exact: true })).toBeVisible();
    await expect(main.locator("#senales li")).toHaveCount(6);
    await expect(main.locator("#recaudacion")).toContainText(
      "$42.480 por habitante"
    );
    await expect(main.locator("#recaudacion")).toContainText(
      "No es lo que gana cada vecino"
    );
    await expect(
      main.getByRole("heading", { name: "Ponerle una regla al gasto" })
    ).toBeVisible();
    await expect(main.locator("#metodo")).toContainText("SINIM");
  });

  test("con conexión lenta, el lugar abierto en el mapa no se cierra solo", async ({
    page,
    isMobile,
  }) => {
    /* Si se toca el enlace mientras la página se precarga, Next la entrega dos
       veces: la precarga y, más tarde, la respuesta completa. Aquí se fuerza
       ese orden; la segunda entrega no debe rehacer el mapa. */
    let release = () => {};
    const clicked = new Promise<void>((done) => (release = done));
    let whole = false;
    await page.route(
      (url) => url.pathname === "/la-pintana/mapa" && url.searchParams.has("_rsc"),
      async (route) => {
        const segment = route.request().headers()["next-router-segment-prefetch"];
        if (segment?.includes("__PAGE__")) await clicked;
        if (!segment) {
          await expect(page.locator(".leaflet-map-pane")).toBeAttached();
          whole = true;
        }
        await route.continue();
      }
    );
    const prefetch = page.waitForRequest((request) =>
      Boolean(
        request.headers()["next-router-segment-prefetch"]?.includes("__PAGE__") &&
          request.url().includes("/la-pintana/mapa")
      )
    );
    await page.goto("/la-pintana/comercio");
    await prefetch;
    await page
      .getByRole("main")
      .getByRole("region", { name: "Farmacias" })
      .getByRole("link", { name: /Cruz Verde/ })
      .click();
    release();
    const canvas = page.locator(".leaflet-map-pane");
    await canvas.evaluate((node) => node.setAttribute("data-first", "true"));
    await expect.poll(() => whole).toBe(true);
    await page.waitForLoadState("networkidle");
    await expect(canvas).toHaveAttribute("data-first", "true");
    const ficha = isMobile
      ? page.locator('section[aria-labelledby="ficha-lugar"]')
      : page.locator(".leaflet-popup");
    await expect(ficha).toContainText("Farmacia Cruz Verde");
  });

  test("Comercio: un local lleva a su ficha en el mapa", async ({
    page,
    isMobile,
  }) => {
    await page.goto("/la-pintana/comercio");
    const main = page.getByRole("main");
    await expect(main.locator("#rubros")).toContainText("Almacenes y abarrotes");
    const pharmacies = main.getByRole("region", { name: "Farmacias" });
    await expect(pharmacies.getByRole("link")).toHaveCount(11);
    await pharmacies.getByRole("link", { name: /Cruz Verde/ }).click();
    await expect(page).toHaveURL(/\/la-pintana\/mapa#/);
    const ficha = isMobile
      ? page.locator('section[aria-labelledby="ficha-lugar"]')
      : page.locator(".leaflet-popup");
    await expect(ficha).toContainText("Farmacia Cruz Verde");
    await expect(ficha).toContainText("Micros a menos de 300 m");
  });

  test("Historia: el dibujo muestra cada etapa y los temas de los nombres", async ({
    page,
  }) => {
    await page.goto("/la-pintana");
    await page.getByRole("link", { name: /Ver la historia/ }).click();
    await expect(page).toHaveURL(/\/la-pintana\/historia$/);
    const main = page.getByRole("main");
    const drawing = main.getByRole("img", { name: /dibujado con sus calles/ });
    await main.getByRole("button", { name: /^1946 a 1961/ }).click();
    await expect(drawing).toHaveAccessibleName(/En amarillo, 1946 a 1961/);
    await expect(main.getByRole("heading", { name: "Los huertos", exact: true })).toBeVisible();

    await main.getByRole("button", { name: "Sus nombres" }).click();
    await main.getByRole("button", { name: "Aves", exact: true }).click();
    await expect(drawing).toHaveAccessibleName(/En amarillo, Aves/);
    await expect(main.getByText("Villa El Observatorio", { exact: true })).toBeVisible();

    await main.getByText("Ver los 138 barrios en una tabla").click();
    await expect(main.getByRole("table").getByRole("row")).toHaveCount(139);
  });

  test("Historia: se encuentra una calle por su nombre antiguo", async ({
    page,
  }) => {
    await page.goto("/la-pintana/historia");
    const main = page.getByRole("main");
    await main.getByRole("button", { name: "Tu calle" }).click();
    await main
      .getByLabel("Escribe tu calle, pasaje o población")
      .fill("carlos marx");
    await main.getByRole("button", { name: /^Patagonia/ }).click();
    await expect(
      main.getByRole("heading", { name: "Patagonia", exact: true })
    ).toBeVisible();
    await expect(main.getByText(/^Antes se llamó/)).toContainText("Carlos Marx");
    await expect(
      main.getByRole("link", { name: "Ver qué hay cerca en el mapa" })
    ).toHaveAttribute("href", /^\/la-pintana\/mapa#/);
  });

  test("Datos resume sus cifras y cada una baja a su detalle", async ({
    page,
  }) => {
    await page.goto("/la-pintana/datos");
    const summary = page.getByRole("region", { name: "De un vistazo" });
    await expect(summary.getByRole("listitem")).toHaveCount(8);
    await summary.getByRole("link", { name: /Pobreza por ingresos/ }).click();
    await expect(page).toHaveURL(/#comuna-pobreza$/);
    await expect(page.locator("#comuna-pobreza")).toBeInViewport();
  });

  test("el gráfico de evolución se recorre con el teclado", async ({
    page,
  }) => {
    await page.goto("/la-pintana/datos");
    const card = page.locator("#salud-cobertura");
    const chart = card.getByRole("img", { name: /por año/ });
    const label = card.locator("div.pointer-events-none");
    await expect(async () => {
      await chart.focus();
      await page.keyboard.press("ArrowLeft");
      await expect(label).toBeVisible({ timeout: 500 });
    }).toPass();
    await page.keyboard.press("Escape");
    await expect(label).toHaveCount(0);
  });
});

test.describe("Dominio y canales oficiales", () => {
  test("las redes y el correo están en el pie y en Nosotros", async ({
    page,
  }) => {
    const channels = [
      "https://www.facebook.com/micomuna360",
      "https://www.instagram.com/micomuna360/",
      "mailto:micomuna360@gmail.com",
    ];
    await page.goto("/la-pintana");
    const footer = page.getByRole("contentinfo");
    for (const href of channels) {
      await expect(footer.locator(`a[href="${href}"]`)).toBeVisible();
    }
    await page.goto("/nosotros");
    for (const href of channels) {
      await expect(
        page.locator("#contacto").locator(`a[href="${href}"]`)
      ).toBeVisible();
    }
  });

  test("las vistas previas, el sitemap y robots usan el dominio oficial", async ({
    page,
    request,
  }) => {
    const site = "https://micomuna360.cl";
    await page.goto("/la-pintana");
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      "href",
      `${site}/la-pintana`
    );
    await expect(page.locator('meta[property="og:url"]')).toHaveAttribute(
      "content",
      `${site}/la-pintana`
    );
    await expect(page.locator('meta[property="og:image"]')).toHaveAttribute(
      "content",
      `${site}/og/la-pintana`
    );
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap).toContain(`<loc>${site}/la-pintana</loc>`);
    expect(sitemap).not.toContain("vercel.app");
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain(`Sitemap: ${site}/sitemap.xml`);
  });

  test("cada página tiene título y descripción propios para los buscadores", async ({
    request,
  }) => {
    const sitemap = await (await request.get("/sitemap.xml")).text();
    const paths = [...sitemap.matchAll(/<loc>https:\/\/[^/<]+([^<]*)<\/loc>/g)].map(
      (m) => m[1] || "/"
    );
    expect(paths.length).toBeGreaterThan(10);
    expect(paths).not.toContain("/la-pintana/buscar");
    const titles = new Set<string>();
    const descriptions = new Set<string>();
    for (const path of paths) {
      const html = await (await request.get(path)).text();
      titles.add(html.match(/<title>([^<]+)/)?.[1] ?? "");
      const description =
        html.match(/<meta name="description" content="([^"]+)/)?.[1] ?? "";
      expect(description.length, path).toBeGreaterThan(70);
      expect(description.length, path).toBeLessThanOrEqual(165);
      descriptions.add(description);
      expect(html, path).not.toContain('content="noindex');
    }
    expect(titles.size).toBe(paths.length);
    expect(descriptions.size).toBe(paths.length);
    const search = await (await request.get("/la-pintana/buscar")).text();
    expect(search).toContain('content="noindex');
  });

  test("los datos estructurados describen el sitio y la ruta de cada sección", async ({
    page,
  }) => {
    const read = async () =>
      JSON.parse(
        (await page
          .locator('script[type="application/ld+json"]')
          .textContent()) ?? "{}"
      );
    await page.goto("/");
    const types = (await read())["@graph"].map(
      (node: { "@type": string }) => node["@type"]
    );
    expect(types).toEqual(["WebSite", "Organization"]);
    await page.goto("/la-pintana/colegios/comparar");
    const steps = (await read()).itemListElement.map(
      (step: { name: string }) => step.name
    );
    expect(steps).toEqual(["MiComuna360", "La Pintana", "Colegios", "Comparar"]);
  });

  test("la dirección antigua de Vercel lleva a la oficial", async ({
    request,
  }) => {
    const response = await request.get("/la-pintana/mapa", {
      headers: { host: "micomuna360.vercel.app" },
      maxRedirects: 0,
    });
    expect(response.status()).toBe(308);
    expect(response.headers()["location"]).toBe(
      "https://micomuna360.cl/la-pintana/mapa"
    );
  });
});
