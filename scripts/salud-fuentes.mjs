/*
 * Informe de salud de las fuentes, en Markdown:
 *
 *   node scripts/salud-fuentes.mjs             qué venció o vence en 30 días
 *   node scripts/salud-fuentes.mjs --en-linea  además abre cada página y dice
 *                                              cuáles cambiaron después de la
 *                                              última revisión, qué teléfonos ya
 *                                              no están en ellas y qué enlaces
 *                                              dejaron de existir (un minuto)
 *
 * Solo lee: no cambia datos ni fechas. Una fuente se da por revisada cuando
 * alguien la abre y confirma lo que dice, no porque su enlace responda.
 */
import { execFile } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import path from "node:path";

import "./alias.mjs";

// Las comunas en borrador también tienen fuentes que cuidar.
process.env.MC360_BORRADORES = "visibles";
const { listPublicCommunes } = await import("../src/config/communes/index.ts");
const { getCommuneData } = await import("../src/data/communes/index.ts");
const { todayInChile } = await import("../src/lib/sources.ts");

/** Páginas interiores de una fuente, si su enlace es una portada o un índice. */
const INNER_PAGES = JSON.parse(
  readFileSync(new URL("./paginas-interiores.json", import.meta.url), "utf8")
);
/** Los teléfonos de esta fuente se renuevan con su generador (`salud.py`). */
const HEALTH_REGISTRY = "cl-minsal-establecimientos";
const SOON_DAYS = 30;
const AT_ONCE = 8;
/** Se presenta como lo que es: varios sitios rechazan a quien finge ser un navegador. */
const AGENT = "Mozilla/5.0 (compatible; revision-de-enlaces/1.0)";
/** Códigos de salida de curl que conviene distinguir. */
const FAILURES = { 28: "no respondió a tiempo", 60: "su certificado está incompleto o vencido" };
const TOO_BIG = 63;

const communes = listPublicCommunes();
const today = todayInChile();
const limit = todayInChile(new Date(Date.now() + SOON_DAYS * 86_400_000));
const day = (iso) => iso.split("-").reverse().join("-");

/** Fuentes sin repetir: una nacional aparece una vez, con sus comunas. */
const sources = new Map();
/** Dirección → dónde se usa. */
const links = new Map();
/** Teléfono publicado → comuna, y dónde se muestra. */
const phones = new Map();

const pagesOf = (source) => [source.url, ...(INNER_PAGES[source.id] ?? [])];

for (const commune of communes) {
  const data = getCommuneData(commune.id);
  // Las archivadas respaldan algo que ya pasó: no se renuevan.
  const current = data.sources.filter((s) => s.status !== "archivado");
  for (const source of current) {
    const found = sources.get(source.id) ?? { ...source, communes: [] };
    found.communes.push(commune.name);
    sources.set(source.id, found);
  }

  const used = [
    ...current.flatMap((s) => pagesOf(s).map((url) => [url, `fuente «${s.pageName}»`])),
    ...data.services.map((s) => [s.externalUrl, `trámite «${s.title}»`]),
    ...data.benefits.map((b) => [b.url, `beneficio «${b.title}»`]),
  ];
  for (const [address, where] of used) {
    if (!address?.startsWith("http")) continue;
    const url = address.split("#")[0];
    links.set(url, (links.get(url) ?? new Set()).add(`${where}, ${commune.name}`));
  }

  const numbers = [
    ...data.phones.map((p) => [p.number, p.sourceId, p.name]),
    ...data.places.map((p) => [p.phone, p.sourceId, p.name]),
    ...data.services.map((s) => [s.guide?.phone, s.sourceId, s.title]),
    ...data.benefits.map((b) => [b.phone, b.sourceId, b.title]),
  ];
  for (const [number, sourceId, where] of numbers) {
    // Los de tres cifras no cambian, y los de MINSAL vienen de su planilla.
    if (!number || number.replace(/\D/g, "").length < 8 || sourceId === HEALTH_REGISTRY) continue;
    const key = `${commune.id} ${number}`;
    const found = phones.get(key) ?? { number, commune, where: new Set() };
    found.where.add(where);
    phones.set(key, found);
  }
}

const inCommunes = (names) =>
  names.length === communes.length && communes.length > 1 ? "todas" : names.join(", ");

function table(title, rows, columns) {
  if (rows.length === 0) return;
  console.log(`\n### ${title} (${rows.length})\n`);
  console.log(`| Fuente | Comunas | ${Object.keys(columns).join(" | ")} |`);
  console.log(`|---|---|${"---|".repeat(Object.keys(columns).length)}`);
  for (const s of rows) {
    const dates = Object.values(columns).map((value) => day(value(s)));
    console.log(
      `| [${s.institution}: ${s.pageName}](${s.url}) | ${inCommunes(s.communes)} | ${dates.join(" | ")} |`
    );
  }
}

const dated = [...sources.values()]
  .filter((s) => s.validUntil)
  .sort((a, b) => a.validUntil.localeCompare(b.validUntil));
const expired = dated.filter((s) => s.validUntil < today);
const soon = dated.filter((s) => s.validUntil >= today && s.validUntil <= limit);

console.log(`## Fuentes al ${day(today)}\n`);
console.log(
  `${sources.size} fuentes en ${communes.length} comunas. Vencidas: ${expired.length}. Por vencer en ${SOON_DAYS} días: ${soon.length}.`
);
table("Vencidas", expired, { Vence: (s) => s.validUntil });
table("Por vencer", soon, { Vence: (s) => s.validUntil });

if (process.argv.includes("--en-linea")) {
  const folder = mkdtempSync(path.join(tmpdir(), "fuentes-"));
  try {
    await online(folder);
  } finally {
    rmSync(folder, { recursive: true });
  }
}

async function online(folder) {
  let files = 0;

  /* Con curl, que sigue redirecciones y dice por qué falló la conexión. */
  const ask = (url) =>
    new Promise((done) => {
      const file = path.join(folder, String(files++));
      execFile(
        "curl",
        ["-sSL", "--compressed", "-m", "30", "--max-filesize", "30000000", "-A", AGENT]
          .concat(["-o", file, "-w", "%{http_code}\\t%header{last-modified}", url]),
        (error, out) => {
          const [code, lastModified] = out.split("\t");
          const failure = error?.code === TOO_BIG ? undefined : error?.code;
          done({ code: Number(code), lastModified, failure, file: error ? null : file });
        }
      );
    });

  const unzip = (file) =>
    new Promise((done) =>
      execFile("unzip", ["-p", file, "xl/*.xml"], { maxBuffer: 5e7 }, (error, out) =>
        done(error ? "" : out)
      )
    );

  const site = (url) => new URL(url).hostname.split(".").slice(-2).join(".");
  const withoutTags = (html) => html.replace(/<[^>]+>/g, " ");

  /** Qué dice la página y cuándo la cambiaron, si lo informa. */
  async function read(url) {
    const answer = await ask(url);
    if (!answer.file || answer.failure || answer.code >= 400) return answer;
    const raw = readFileSync(answer.file, "latin1");
    const fileDate = answer.lastModified ? new Date(answer.lastModified) : null;
    const modified = fileDate && !Number.isNaN(+fileDate) ? todayInChile(fileDate) : null;
    if (raw.startsWith("PK")) return { ...answer, text: withoutTags(await unzip(answer.file)), modified };
    if (!/<html/i.test(raw.slice(0, 5000))) return { ...answer, text: withoutTags(raw), modified };

    // Algunos directorios vienen en un marco del mismo sitio.
    const frames = [...raw.matchAll(/<iframe[^>]+src="(https?:[^"]+)"/gi)]
      .map((m) => m[1].replaceAll("&amp;", "&"))
      .filter((frame) => site(frame) === site(url));
    const framed = await Promise.all(frames.map(ask));
    const inside = framed.map((f) => (f.file ? readFileSync(f.file, "latin1") : ""));
    return {
      ...answer,
      text: [raw, ...inside].flatMap((html) => [withoutTags(html), html]).join("\n"),
      modified: await pageDate(raw),
    };
  }

  /*
   * La fecha de una página: la de sus metadatos o la que entrega WordPress. La
   * del servidor no sirve: en las páginas que se arman al pedirlas es la de hoy.
   */
  async function pageDate(html) {
    const meta = html.match(/article:modified_time"\s+content="(\d{4}-\d{2}-\d{2})/);
    if (meta) return meta[1];
    const api = html.match(/href="(https?:[^"]*wp\/v2\/(?:pages|posts)\/\d+)"/);
    if (!api) return null;
    const { file } = await ask(`${api[1]}${api[1].includes("?") ? "&" : "?"}_fields=modified`);
    return file ? (readFileSync(file, "latin1").match(/"modified":"(\d{4}-\d{2}-\d{2})/)?.[1] ?? null) : null;
  }

  const pages = new Map();
  const queue = [...links.keys()];
  await Promise.all(
    Array.from({ length: AT_ONCE }, async () => {
      for (let url = queue.pop(); url; url = queue.pop()) pages.set(url, await read(url));
    })
  );
  const pageOf = (url) => pages.get(url.split("#")[0]) ?? {};

  // ── Páginas que cambiaron ──
  const changed = [...sources.values()].flatMap((s) => {
    const dates = pagesOf(s).flatMap((url) => pageOf(url).modified ?? []);
    const modified = dates.sort().at(-1);
    return modified && modified > s.verifiedAt ? [{ ...s, modified }] : [];
  });
  const known = [...sources.values()].filter((s) => pagesOf(s).some((url) => pageOf(url).modified));
  console.log("\n## Páginas que cambiaron\n");
  console.log(
    `${known.length} de las ${sources.size} fuentes dicen cuándo se modificaron. Cambiaron después de la última revisión: ${changed.length}.`
  );
  table(
    "Por releer",
    changed.sort((a, b) => b.modified.localeCompare(a.modified)),
    { Revisada: (s) => s.verifiedAt, Cambió: (s) => s.modified }
  );

  // ── Teléfonos ──
  const missing = [...phones.values()].filter(({ number, commune }) => {
    const pattern = new RegExp([...number.replace(/\D/g, "").slice(-8)].join("\\D{0,4}"));
    return !getCommuneData(commune.id)
      .sources.flatMap(pagesOf)
      .some((url) => pattern.test(pageOf(url).text ?? ""));
  });
  console.log("\n## Teléfonos\n");
  console.log(
    `${phones.size} teléfonos publicados, buscados en las páginas de sus fuentes. Ya no aparecen: ${missing.length}.`
  );
  if (missing.length > 0) {
    console.log("\nAbre la página antes de cambiar el dato: puede haberse movido a otra.\n");
    for (const { number, commune, where } of missing) {
      console.log(`- ${number}: ${[...where].join("; ")}, ${commune.name}`);
    }
  }

  // ── Enlaces ──
  const gone = [];
  const unknown = [];
  for (const [url, { code, failure }] of [...pages].sort()) {
    if ([404, 410].includes(code)) gone.push(`- ${url}: ${[...links.get(url)].join("; ")}`);
    else if (failure) unknown.push(`- ${url} (${FAILURES[failure] ?? "sin conexión"})`);
    else if (code >= 400) unknown.push(`- ${url} (responde ${code})`);
  }
  console.log("\n## Enlaces\n");
  console.log(
    `${links.size} direcciones. Responden: ${links.size - gone.length - unknown.length}. Ya no existen: ${gone.length}. Sin comprobar: ${unknown.length}.`
  );
  if (gone.length > 0) console.log(`\n### Ya no existen\n\n${gone.join("\n")}`);
  if (unknown.length > 0) {
    console.log(
      `\n### Sin comprobar\n\nVarios sitios públicos rechazan conexiones desde fuera de Chile. Ábrelos en un navegador antes de cambiar algo.\n\n${unknown.join("\n")}`
    );
  }
}
