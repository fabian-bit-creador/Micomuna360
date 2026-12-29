/* Reúne en salida/datos.js todo lo que las escenas dibujan: contorno, lugares,
   ferias y series salen de los mismos datos del sitio, para que ninguna cifra
   se copie a mano. También parte las capturas en trozos livianos.
   Uso: npx tsx videos/motor/preparar.mjs */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import { boundary } from "../../src/data/communes/la-pintana/boundary.ts";
import { busNetwork } from "../../src/data/communes/la-pintana/bus-network.ts";
import { shops } from "../../src/data/communes/la-pintana/commerce.ts";
import { greenAreas } from "../../src/data/communes/la-pintana/green-areas.ts";
import { contextIndicators } from "../../src/data/communes/la-pintana/indicators.ts";
import { nurseries } from "../../src/data/communes/la-pintana/nurseries.ts";
import { places } from "../../src/data/communes/la-pintana/places.ts";
import { schools } from "../../src/data/communes/la-pintana/schools.ts";
import { streetMarkets } from "../../src/data/communes/la-pintana/street-markets.ts";
import { streetMap } from "../../src/data/communes/la-pintana/street-map.ts";
import { territory } from "../../src/data/communes/la-pintana/territory.ts";
import { communeOutline } from "../../src/lib/outline.ts";
import { destacados, enAlguna } from "./destacados.mjs";
import { rankings } from "./rankings.mjs";

const aqui = path.dirname(fileURLToPath(import.meta.url));
const raiz = path.join(aqui, "../..");
const salida = path.join(aqui, "salida");
fs.mkdirSync(salida, { recursive: true });

const ANCHO = 1000;
const MARGEN = 6;
const contorno = communeOutline(boundary, territory, ANCHO, MARGEN);
/* La misma proyección de communeOutline, para los puntos. */
const lats = boundary.coordinates.map((c) => c[0]);
const lngs = boundary.coordinates.map((c) => c[1]);
const norte = Math.max(...lats);
const oeste = Math.min(...lngs);
const k = Math.cos((((norte + Math.min(...lats)) / 2) * Math.PI) / 180);
const esc = (ANCHO - MARGEN * 2) / ((Math.max(...lngs) - oeste) * k);
const xy = (lat, lng) => [
  +(MARGEN + (lng - oeste) * k * esc).toFixed(1),
  +(MARGEN + (norte - lat) * esc).toFixed(1),
];

const NOMBRES = `accessibility arrow-down arrow-right arrow-up baby badge-check banknote bell bike bot
book-open briefcase building-2 bus calendar-check calendar-days chart-column chart-line check
circle-check circle-help clipboard-list clock coins compass door-open dumbbell eye eye-off file-text
flame gauge gift globe graduation-cap hand-coins hand-heart handshake heart-handshake heart-pulse
hospital house id-card key-round landmark layers library-big lightbulb link list-checks lock-keyhole
map map-pin map-pinned medal megaphone message-circle message-circle-question message-square-text
minus navigation newspaper notebook-pen phone phone-call piggy-bank plus presentation
radar receipt-text scale school search send share-2 shield shield-check shopping-basket
siren signpost smartphone smile sparkles store sun target ticket trees trending-down trending-up
triangle-alert trophy user user-round user-x users users-round volleyball wallet x zap ruler history
circle-x locate-fixed square-check percent ambulance hand circle-dollar-sign heart banknote-arrow-down split
list-ordered bus-front hammer chef-hat wrench circuit-board code-xml stethoscope box mail user-check pen-line pencil
shopping-bag log-in arrow-right save bell-ring clock-alert tree-pine languages refresh-cw calendar-x door-closed trending-up hand-helping timer pointer
sprout hourglass route milestone signpost-big university fuel pill vote`.split(/\s+/);
const iconos = {};
const faltan = [];
for (const n of NOMBRES) {
  let f = path.join(raiz, "node_modules/lucide-react/dist/esm/icons", n + ".mjs");
  if (!fs.existsSync(f)) { faltan.push(n); continue; }
  /* Los nombres antiguos solo reexportan el ícono nuevo. */
  const alias = fs.readFileSync(f, "utf8").match(/from ['"](\.\/[^'"]+)['"]/);
  if (alias) f = path.join(path.dirname(f), alias[1]);
  const src = fs.readFileSync(f, "utf8").replace(/^import.*$/gm, "").replace(/^export .*$/gm, "")
    .replace(/const \w+ = createLucideIcon[^;]*;/g, "") + "\nexport default __iconNode;";
  const nodo = (await import("data:text/javascript," + encodeURIComponent(src))).default;
  iconos[n] = nodo.map(([t, a]) =>
    `<${t} ${Object.entries(a).filter(([q]) => q !== "key").map(([q, v]) => `${q}="${v}"`).join(" ")}/>`).join("");
}
if (faltan.length) throw new Error("Íconos que no existen: " + faltan.join(", "));

const anillo = (r) => r.map((v, i) => (i ? "L" : "M") + xy(...v).join(" ")).join("") + "Z";
const fcm = contextIndicators.find((i) => i.id === "finanzas-dependencia-fcm");
const datos = {
  contorno,
  puntos: [
    ...places.filter((p) => p.lat != null).map((p) => ({ c: p.category, n: p.name, p: xy(p.lat, p.lng) })),
    ...schools.filter((p) => p.lat != null).map((p) => ({ c: "colegios", n: p.name, p: xy(p.lat, p.lng) })),
    ...nurseries.map((p) => ({ c: "jardines", n: p.name, p: xy(p.lat, p.lng) })),
    ...shops.map((p) => ({ c: "comercio", n: p.name, p: xy(p.lat, p.lng) })),
    ...streetMarkets.map((m) => ({ c: "ferias", n: m.name, tipo: m.kind, dias: m.days, p: xy(...m.label), d: anillo(m.ring) })),
  ],
  paraderos: busNetwork.stops.map((s) => xy(s.lat, s.lng)),
  verdes: greenAreas.map((a) => ({ p: xy(...a.label), d: a.rings.map(anillo).join("") })),
  /* El dibujo de las calles tiene su propia escala (street-map.ts). */
  calles: {
    ancho: streetMap.width, alto: streetMap.height, borde: streetMap.outline, ejes: streetMap.base, total: streetMap.streets.length,
    barrios: streetMap.blocks.map((b) => ({ n: b.name, s: b.sector, e: b.stage, d: b.path })),
    paicavi: streetMap.streets.find((s) => s.name === "Paicaví").path,
    violeta: streetMap.streets.find((s) => s.name === "Violeta Parra").path,
  },
  fcm,
  destacados,
  rankings,
  /* Puntos del mapa de los colegios que aparecen en al menos una lista. */
  enAlguna: schools.filter((s) => enAlguna.includes(s.id)).map((s) => s.name),
  iconos,
  pos: JSON.parse(fs.readFileSync(path.join(aqui, "capturas/posiciones.json"), "utf8")),
  guion: JSON.parse(fs.readFileSync(path.join(aqui, "../guiones/guiones.json"), "utf8")),
  tiempos: JSON.parse(fs.readFileSync(path.join(aqui, "tiempos.json"), "utf8")),
};
fs.writeFileSync(path.join(salida, "datos.js"), "window.DATOS=" + JSON.stringify(datos));

execFileSync("python3", ["-c", `
import sys,glob,os
from PIL import Image
src,out=sys.argv[1:]
os.makedirs(out,exist_ok=True)
for f in glob.glob(src+'/*.png'):
    n=os.path.basename(f)[:-4]; im=Image.open(f).convert('RGB')
    if n in('cabecera','barra','comparar-nombres'): im.save(f'{out}/{n}.png'); continue
    for i,y in enumerate(range(0,im.height,1500)): im.crop((0,y,1170,min(y+1500,im.height))).save(f'{out}/{n}-{i:02d}.png')
`, path.join(aqui, "capturas"), path.join(salida, "trozos")]);
fs.cpSync(path.join(aqui, "capturas/relieve"), path.join(salida, "relieve"), { recursive: true });
const cuenta = {};
for (const p of datos.puntos) cuenta[p.c] = (cuenta[p.c] || 0) + 1;
console.log("puntos", datos.puntos.length, cuenta, "alto contorno", contorno.height, "sectores", contorno.sectors.length);
console.log("paraderos", datos.paraderos.length, "áreas verdes", datos.verdes.length, "calles", datos.calles.total);
console.log("fcm", JSON.stringify(fcm).slice(0, 200));
const dias = {};
for (const m of streetMarkets) for (const d of m.days) dias[d] = (dias[d] || 0) + 1;
console.log("ferias por día", dias, pathToFileURL(salida).href);
