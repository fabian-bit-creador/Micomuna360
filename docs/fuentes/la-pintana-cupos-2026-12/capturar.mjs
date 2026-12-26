/**
 * Guarda la ficha pública de cada colegio en la vitrina de admisión del
 * Ministerio de Educación, con pausa entre una y otra. Deja fuera los nombres,
 * correos y teléfonos que trae la ficha.
 *
 *   node docs/fuentes/la-pintana-cupos-2026-12/capturar.mjs <salida.jsonl>
 *
 * Si se corta, al repetirlo sigue con los colegios que faltan.
 */
import { appendFileSync, existsSync, readFileSync } from "node:fs";

import { chromium } from "playwright";

const SITE = "https://admision.mineduc.cl/vitrina-vue/establecimiento/";
const SCHOOLS = "docs/fuentes/la-pintana-colegios-2026-12/colegios.csv";

const [output] = process.argv.slice(2);
if (!output) throw new Error("Falta el archivo de salida");
const done = new Set(
  (existsSync(output) ? readFileSync(output, "utf8").split("\n") : [])
    .filter(Boolean)
    .map((line) => String(JSON.parse(line).rbd))
);
const pending = readFileSync(SCHOOLS, "utf8")
  .split("\n")
  .flatMap((line) => /^lp-col-(\d+),/.exec(line)?.[1] ?? [])
  .filter((rbd) => !done.has(rbd));

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH,
  proxy: process.env.HTTPS_PROXY ? { server: process.env.HTTPS_PROXY } : undefined,
});
const page = await browser.newPage();

for (const rbd of pending) {
  try {
    const answer = page.waitForResponse(
      (r) => r.url().endsWith(`/establecimientos/${rbd}`),
      { timeout: 15_000 }
    );
    await page.goto(SITE + rbd, { timeout: 25_000, waitUntil: "domcontentloaded" });
    const response = await answer;
    const sheet = response.ok() ? await response.json().catch(() => null) : null;
    const about = sheet?.informacionInstitucional;
    const row = about
      ? {
          rbd,
          orientacion: about.orientacionReligiosa,
          regimen: about.regimen,
          actividades: (sheet.actividades ?? []).map((a) => [
            a.tipo,
            a.nombre.replace(/\s+/g, " ").trim(),
          ]),
        }
      : { rbd };
    appendFileSync(output, `${JSON.stringify(row)}\n`);
    console.log(rbd, about ? "listo" : "sin ficha");
  } catch (error) {
    console.log(rbd, "sin respuesta:", error.message.split("\n")[0]);
  }
  await new Promise((resolve) => setTimeout(resolve, 900));
}
await browser.close();
