/* Capturas del sitio para las escenas con teléfono. Requiere el sitio
   levantado (npm run build && npx next start -p 3100).
   Uso: node videos/motor/capturar.cjs [http://localhost:3100] */
const { chromium } = require("playwright");
const path = require("path");
const base = process.argv[2] || "http://localhost:3100";
const out = path.join(__dirname, "capturas");
const VIEW = { width: 390, height: 844 };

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
  ["licencia", "/la-pintana/servicios", async (p) => {
    const card = p.locator("#svc-licencia-conducir");
    await card.locator("summary, button", { hasText: "Ver ficha" }).first().click();
    await p.waitForTimeout(400);
  }],
];

(async () => {
  const browser = await chromium.launch(require("./navegador.cjs"));
  const pos = {};
  await Promise.all([0, 1, 2, 3].map(async (w) => {
    const ctx = await browser.newContext({ viewport: VIEW, deviceScaleFactor: 3, isMobile: true, hasTouch: true, locale: "es-CL", timezoneId: "America/Santiago", reducedMotion: "reduce" });
    for (let i = w; i < jobs.length; i += 4) {
      const [name, url, prep] = jobs[i];
      const p = await ctx.newPage();
      /* Un sábado cualquiera, para que «Hoy» muestre un día con ferias que no
         sea festivo. */
      await p.clock.install({ time: new Date("2026-12-19T11:00:00-03:00") });
      try {
        await p.goto(base + url, { waitUntil: "networkidle", timeout: 20000 });
        if (prep) await prep(p);
        await p.waitForTimeout(name === "mapa" ? 2500 : 500);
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
            if (k && !(k in r)) r[k] = y(el);
          }
          return r;
        });
        await p.screenshot({ path: path.join(out, name + ".png"), fullPage: true });
        console.log("ok", name, pos[name].alto);
      } catch (e) { console.log("ERROR", name, e.message.split("\n")[0]); }
      await p.close();
    }
  }));
  require("fs").writeFileSync(path.join(out, "posiciones.json"), JSON.stringify(pos, null, 1));
  await browser.close();
})();
