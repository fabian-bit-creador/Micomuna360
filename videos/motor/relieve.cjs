/* Graba el paso del plano al 3D en el mapa del sitio, cuadro a cuadro, para la
   escena «relieve» del video 3. Mueve la cámara del mismo mapa que usa la
   página; los edificios, lugares y rótulos son los que se ven en el sitio.
   Uso: node relieve.cjs [http://localhost:3100]   → capturas/relieve/NN.jpg */
const { chromium } = require("playwright");
const fs = require("fs");
const path = require("path");
const base = process.argv[2] || "http://localhost:3100";
const out = path.join(__dirname, "capturas", "relieve");
const CUADROS = 48;
const EQUIPO = 3;
const mezcla = (a, b, u) => a + (b - a) * u;
/* Centro cívico: la municipalidad y la avenida Santa Rosa. */
const camara = (u) => ({ center: [mezcla(-70.6312, -70.6301, u), mezcla(-33.5852, -33.5846, u)], zoom: mezcla(15.1, 16.45, u), pitch: mezcla(0, 62, u), bearing: mezcla(0, -28, u) });
/* El mapa vive en una referencia de React: se busca desde su contenedor. */
const busca = ([sel, metodo]) => {
  const el = document.querySelector(sel);
  let f = el && el[Object.keys(el).find((k) => k.startsWith("__reactFiber"))];
  for (; f; f = f.return) for (let h = f.memoizedState; h && typeof h === "object" && "next" in h; h = h.next) {
    const v = h.memoizedState?.current;
    if (v && typeof v[metodo] === "function") { window.__mapa = v; return true; }
  }
  return false;
};
(async () => {
  fs.mkdirSync(out, { recursive: true });
  const b = await chromium.launch(require("./navegador.cjs"));
  await Promise.all(Array.from({ length: EQUIPO }, async (_, w) => {
    const ctx = await b.newContext({ viewport: { width: 390, height: 560 }, deviceScaleFactor: 2.25, isMobile: true, hasTouch: true, locale: "es-CL", timezoneId: "America/Santiago", reducedMotion: "reduce" });
    const p = await ctx.newPage();
    await p.goto(base + "/la-pintana/mapa", { waitUntil: "load" });
    await p.waitForTimeout(1500);
    await p.getByRole("button", { name: "Ampliar" }).last().click();
    if (w === 0) {
      if (!(await p.evaluate(busca, [".leaflet-container", "setView"]))) throw new Error("No se encontró el mapa plano");
      await p.evaluate(() => window.__mapa.setView([-33.5852, -70.6312], 16, { animate: false }));
      await p.waitForTimeout(2500);
      await p.screenshot({ path: path.join(out, "plano.jpg"), type: "jpeg", quality: 92 });
    }
    await p.getByRole("button", { name: "3D", exact: true }).last().click();
    await p.waitForSelector(".maplibregl-canvas");
    await p.waitForTimeout(3000);
    if (!(await p.evaluate(busca, [".maplibregl-map", "setPitch"]))) throw new Error("No se encontró el mapa 3D");
    for (let i = w; i < CUADROS; i += EQUIPO) {
      await p.evaluate((c) => new Promise((ok) => { window.__mapa.once("idle", ok); window.__mapa.jumpTo(c); setTimeout(ok, 6000); }), camara(i / (CUADROS - 1)));
      await p.screenshot({ path: path.join(out, String(i).padStart(2, "0") + ".jpg"), type: "jpeg", quality: 90 });
    }
  }));
  await b.close();
  console.log("relieve", fs.readdirSync(out).length, "imágenes");
})().catch((e) => { console.error(e.message); process.exit(1); });
