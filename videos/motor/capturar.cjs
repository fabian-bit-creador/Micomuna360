/* Capturas del sitio para las escenas con teléfono. Requiere el sitio
   levantado (npm run build && npx next start -p 3100).
   Uso: node videos/motor/capturar.cjs [http://localhost:3100] [nombre ...]
   Con nombres, renueva solo esas capturas. */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const base = process.argv[2] || "http://localhost:3100";
const out = path.join(__dirname, "capturas");
const VIEW = { width: 390, height: 844 };
const solo = process.argv.slice(3);

/* Comparador: dos colegios de ejemplo con la misma categoría y los mismos
   cupos, para que ninguno quede como el mejor. */
const PAR = "/la-pintana/colegios/comparar#a=lp-col-25462&b=lp-col-9666";
/* La barra con los nombres acompaña al bajar: se guarda aparte, sin el menú
   inferior encima, y en la página larga queda en su lugar. */
const nombresFijos = (p) => p.evaluate(() => {
  for (const el of document.querySelectorAll("main .sticky")) el.style.setProperty("position", "static", "important");
  for (const el of document.querySelectorAll("body *")) if (getComputedStyle(el).position === "fixed") el.style.setProperty("opacity", "0", "important");
});

/* Ficha de un colegio de ejemplo, sola: la página entera mide 32.000 px. */
const ficha = (id) => async (p) => {
  await p.locator(`#${id} summary`).first().click();
  await p.evaluate((id) => {
    const f = document.getElementById(id);
    document.body.replaceChildren(f);
    document.body.style.cssText = "display:block;min-height:0;padding:80px 16px 24px;background:#f2f4f6";
    for (const h of f.querySelectorAll("h3, h4, h5")) if (!h.id) h.id = "f-" + h.textContent.trim().toLowerCase().normalize("NFD").replace(/[^a-z0-9]+/g, "-").slice(0, 28);
    document.body.insertAdjacentHTML("afterbegin", "<main hidden></main>");
    document.querySelector("main").replaceWith(Object.assign(document.createElement("main"), { style: "display:contents" }));
    document.querySelector("main").append(f);
  }, id);
};
const tuCalle = async (p, elige) => {
  await p.getByRole("button", { name: "Tu calle" }).click();
  await p.waitForTimeout(700);
  await p.getByPlaceholder("Ej.: Los Zorzales").fill("Paicaví");
  await p.waitForTimeout(300);
  if (elige) await p.keyboard.press("Enter");
  await p.evaluate(() => document.activeElement.blur());
  await p.waitForTimeout(400);
};

/* Cada captura: ruta, nombre, y qué hacer antes de la foto. */
const jobs = [
  ["inicio", "/la-pintana"],
  ["servicios", "/la-pintana/servicios"],
  ["beneficios", "/la-pintana/beneficios"],
  ["beneficios-marcado", "/la-pintana/beneficios", async (p) => {
    for (const t of ["Hay personas de 65", "Hay niños, niñas", "Alguien busca trabajo", "Cuesta pagar"])
      await p.locator("label", { hasText: t }).first().click();
  }],
  ["deportes", "/la-pintana/deportes"],
  ["telefonos", "/la-pintana/telefonos"],
  ["transparencia", "/la-pintana/transparencia"],
  ["colegios", "/la-pintana/colegios"],
  ["balance", "/la-pintana/balance"],
  ["datos", "/la-pintana/datos"],
  ["pobreza", "/la-pintana/datos", async (p) => {
    await p.locator("#comuna-pobreza").locator("summary, button", { hasText: "Cómo leer" }).first().click();
    await p.waitForTimeout(300);
  }],
  ["mapa", "/la-pintana/mapa"],
  ["mapa-paraderos", "/la-pintana/mapa#paraderos"],
  ["mapa-verdes", "/la-pintana/mapa#areas-verdes"],
  /* La ficha de un paradero se abre en la hoja de abajo: va la pantalla tal cual. */
  ["paradero", "/la-pintana/mapa#paraderos", async (p) => {
    await p.waitForTimeout(3000);
    await p.getByRole("button", { name: "Violeta Parra / esq. Santa Pilar" }).first().click();
  }, "pantalla"],
  ["comercio", "/la-pintana/comercio"],
  ["historia", "/la-pintana/historia"],
  ["historia-busca", "/la-pintana/historia", (p) => tuCalle(p)],
  ["historia-calle", "/la-pintana/historia", (p) => tuCalle(p, true)],
  /* Ejemplos: iguales a sus similares en la Agencia y en cuántos siguen
     estudiando, para que ninguno quede como el mejor. */
  ["ficha-cupos", "/la-pintana/colegios", ficha("lp-col-25462")],
  ["ficha-tecnico", "/la-pintana/colegios", ficha("lp-col-24946")],
  /* El ranking antes y después de elegir dato, curso y un colegio de ejemplo. */
  ["ranking", "/la-pintana/colegios/ranking#dato=lectura-4b"],
  ["ranking-elegido", "/la-pintana/colegios/ranking#dato=convivencia-8b&colegio=lp-col-9656"],
  ["colegios-inicio", "/la-pintana/colegios", null, "pantalla"],
  ["comparar-vacio", "/la-pintana/colegios/comparar"],
  ["comparar", PAR, async (p) => {
    await nombresFijos(p);
    await p.locator("main .bg-brand-navy", { hasText: "Alto Gabriela" }).last().screenshot({ path: path.join(out, "comparar-nombres.png") });
  }],
  ["comparar-dif", PAR, async (p) => {
    await p.getByLabel("Mostrar solo las diferencias").check();
    await nombresFijos(p);
  }],
  ["licencia", "/la-pintana/servicios", async (p) => {
    const card = p.locator("#svc-licencia-conducir");
    await card.locator("summary, button", { hasText: "Ver ficha" }).first().click();
    await p.waitForTimeout(400);
  }],
];

const pedidos = solo.length ? jobs.filter((j) => solo.includes(j[0])) : jobs;
const registro = path.join(out, "posiciones.json");
(async () => {
  const browser = await chromium.launch(require("./navegador.cjs"));
  const pos = solo.length ? JSON.parse(fs.readFileSync(registro, "utf8")) : {};
  await Promise.all([0, 1, 2, 3].map(async (w) => {
    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "es-CL", timezoneId: "America/Santiago", reducedMotion: "reduce" });
    for (let i = w; i < pedidos.length; i += 4) {
      const [name, url, prep, modo] = pedidos[i];
      const p = await ctx.newPage();
      /* Un sábado cualquiera, para que «Hoy» muestre un día con ferias que no
         sea festivo. */
      await p.clock.install({ time: new Date("2026-12-19T11:00:00-03:00") });
      try {
        await p.goto(base + url, { waitUntil: url.includes("/mapa") ? "load" : "networkidle", timeout: 20000 });
        if (prep) await prep(p);
        await p.waitForTimeout(url.includes("/mapa") ? 4500 : 500);
        if (modo === "pantalla") {
          await p.screenshot({ path: path.join(out, name + ".png") });
          pos[name] = { alto: VIEW.height };
          console.log("ok", name, "pantalla");
          await p.close();
          continue;
        }
        /* La cabecera y la barra inferior van fijas: se guardan una vez y se
           ocultan para que la página larga quede limpia. */
        if (name === "inicio") {
          await p.screenshot({ path: path.join(out, "cabecera.png"), clip: { x: 0, y: 0, width: 390, height: 65 } });
          await p.screenshot({ path: path.join(out, "barra.png"), clip: { x: 0, y: 787, width: 390, height: 57 } });
        }
        await p.evaluate(() => {
          for (const el of document.querySelectorAll("body *")) {
            const s = getComputedStyle(el);
            if (s.position === "fixed" || s.position === "sticky") el.style.setProperty("opacity", "0", "important");
          }
        });
        pos[name] = await p.evaluate(() => {
          const y = (el) => Math.round(el.getBoundingClientRect().top + scrollY);
          const r = { alto: document.documentElement.scrollHeight };
          for (const el of document.querySelectorAll("main h1, main h2, main h3, main [id]")) {
            const k = (el.id ? "#" + el.id : el.textContent.trim().slice(0, 48));
            if (k && !k.startsWith("#_R_") && !(k in r)) r[k] = y(el);
          }
          /* Controles y filas del comparador: [x, y, ancho, alto]. */
          if (document.querySelector("#grupo-basico, main select")) {
            r.cajas = {};
            for (const el of document.querySelectorAll("main label, main select, main button, main [role=row]")) {
              const c = el.getBoundingClientRect(), t = (el.tagName === "SELECT" ? "select" : el.textContent).replace(/^Primer colegio.*/, "Primer colegio").replace(/^Segundo colegio.*/, "Segundo colegio").replace(/^¿A qué curso.*/, "¿A qué curso").trim().slice(0, 28);
              if (c.width > 9 && !(t in r.cajas)) r.cajas[t] = [c.left, c.top + scrollY, c.width, c.height].map(Math.round);
            }
          }
          return r;
        });
        await p.screenshot({ path: path.join(out, name + ".png"), fullPage: true });
        console.log("ok", name, pos[name].alto);
      } catch (e) { console.log("ERROR", name, e.message.split("\n")[0]); }
      await p.close();
    }
  }));
  fs.writeFileSync(registro, JSON.stringify(pos, null, 1));
  await browser.close();
})();
