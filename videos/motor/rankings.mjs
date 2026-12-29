/* ¿Qué colegio va primero? (video 10). Las listas las arma el mismo código del
   sitio (src/lib/school-ranking.ts), así que el video dice lo que dice la
   página. preparar.mjs las deja en salida/datos.js. Para verlas:
   npx tsx --tsconfig ../../tsconfig.json rankings.mjs */
import { fileURLToPath } from "node:url";
import { getSchoolCards } from "../../src/lib/school-cards.ts";
import { buildRankings, rankEntries } from "../../src/lib/school-ranking.ts";

const datos = await getSchoolCards("la-pintana");
const fuentes = datos.outcomes.sourceIds;
const listas = buildRankings(datos.cards, datos.years, {
  simce: datos.reference.simceSourceId, paes: fuentes.paes, graduates: fuentes.graduates, titled: fuentes.titled,
}).map((r) => ({ ...r, entries: rankEntries(r.entries) }));
const distintos = (l) => [...new Set(l)].sort((a, b) => a.localeCompare(b, "es"));

/* Los cuatro ejemplos del guion: una prueba en cada etapa, la convivencia y lo
   que pasa después de 4° medio. */
const EJEMPLOS = ["matematica-2m", "lectura-4b", "convivencia-8b", "estudian-ch"];
export const rankings = {
  listas: listas.length,
  colegios: distintos(listas.flatMap((r) => r.entries.map((e) => e.name))).length,
  total: datos.cards.length,
  primeros: distintos(listas.flatMap((r) => r.entries.filter((e) => e.place === 1).map((e) => e.name))),
  ejemplos: Object.fromEntries(EJEMPLOS.map((id) => {
    const r = listas.find((x) => x.id === id);
    return [id, { cuando: r.when, colegios: r.entries.length, tres: r.entries.slice(0, 3).map((e) => ({ lugar: e.place, nombre: e.name, valor: e.value, similares: e.versus ?? null })) }];
  })),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) console.log(JSON.stringify(rankings, null, 1));
