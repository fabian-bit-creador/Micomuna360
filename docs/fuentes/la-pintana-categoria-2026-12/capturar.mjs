/**
 * Consulta la Categoría de Desempeño de cada colegio en el buscador público de
 * la Agencia de Calidad, con pausa entre uno y otro, y guarda solo enseñanza,
 * año y categoría.
 *
 *   node docs/fuentes/la-pintana-categoria-2026-12/capturar.mjs <salida.jsonl>
 *
 * Después: python3 docs/fuentes/la-pintana-categoria-2026-12/generar.py <salida.jsonl>
 * Si se corta, al repetirlo sigue con los colegios que faltan.
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";

import { chromium } from "playwright";

const SITE = "https://categoriadesempeño.agenciaeducacion.cl/?rbd=";
const SCHOOLS = "docs/fuentes/la-pintana-colegios-2026-12/colegios.csv";
const STAGES = { basica: "Educación básica", media: "Educación media" };

const [output] = process.argv.slice(2);
if (!output) throw new Error("Falta el archivo de salida");
const done = new Set(
  (existsSync(output) ? readFileSync(output, "utf8").split("\n") : [])
    .filter(Boolean)
    .map((line) => JSON.parse(line).rbd)
);
const pending = readFileSync(SCHOOLS, "utf8")
  .split("\n")
  .flatMap((line) => /^lp-col-(\d+),/.exec(line)?.[1] ?? [])
  .filter((rbd) => !done.has(rbd));

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
});

/** Lee el historial de categorías de la enseñanza elegida; null si no tiene. */
const readHistory = (page) =>
  page.evaluate(() => {
    const years = [...document.querySelectorAll("span")].filter((s) =>
      /^AÑO \d{4}$/.test(s.textContent.trim())
    );
    if (years.length === 0) return null;
    return years.map((s) => {
      const lines = s
        .closest(".rounded-2xl")
        .innerText.split("\n")
        .map((line) => line.trim())
        .filter(Boolean);
      return {
        anio: Number(s.textContent.trim().slice(4)),
        categoria: lines[1],
        texto: lines.slice(2).join(" "),
      };
    });
  });

for (const rbd of pending) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 1000 } });
  await context.route(/youtube|doubleclick|ytimg|ggpht/, (route) => route.abort());
  const page = await context.newPage();
  try {
    await page.goto(SITE + rbd, { timeout: 40_000, waitUntil: "load" });
    // La página pregunta quién consulta: la familia entra por «Otros».
    await page.locator("#btnOtros").click({ timeout: 20_000 });
    await page.getByText(`RBD ${rbd}`).first().waitFor({ timeout: 18_000 });
    await page.waitForTimeout(900);
    const row = { rbd };
    for (const [stage, name] of Object.entries(STAGES)) {
      const button = page.getByRole("button", { name, exact: true });
      if (!(await button.count())) {
        row[stage] = "no imparte";
        continue;
      }
      await button.click();
      await page.waitForTimeout(700);
      row[stage] = await readHistory(page);
    }
    appendFileSync(output, `${JSON.stringify(row)}\n`);
    console.log(rbd, "listo");
  } catch (error) {
    console.log(rbd, "sin respuesta:", error.message.split("\n")[0]);
  }
  await context.close();
  await new Promise((resolve) => setTimeout(resolve, 1500));
}
await browser.close();
