/* En qué destaca cada colegio (video 6). La misma regla para los 68, con las
   comparaciones oficiales que ya traen los datos; siempre en orden alfabético.
   preparar.mjs las deja en salida/datos.js. Para verlas: npx tsx destacados.mjs */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { schools } from "../../src/data/communes/la-pintana/schools.ts";
import { schoolResults } from "../../src/data/communes/la-pintana/school-results.ts";
import { graduateOutcomes as egreso } from "../../src/data/communes/la-pintana/graduate-outcomes.ts";
import { schoolCategories as categorias } from "../../src/data/communes/la-pintana/school-categories.ts";

const NIVEL = { insuficiente: 0, medio_bajo: 1, medio: 2, alto: 3 };
const nombre = new Map(schools.map((s) => [s.id, s.name]));
const lista = (ids) => [...new Set(ids)].map((id) => ({ id, nombre: nombre.get(id) })).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
const todas = (v) => v.length > 0 && v.every((x) => x === "mayor");

const conDato = (l, f) => l.map((c) => ({ ...c, ...f(c.id) }));

/* Convivencia: la comparación oficial está en el respaldo (indicador 2). */
const idps = readFileSync(new URL("../../docs/fuentes/la-pintana-resultados-escolares-2026-12/idps-colegios-2025.csv", import.meta.url), "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
const convivencia = (id) => idps.filter(([, rbd, ind]) => `lp-col-${rbd}` === id && ind === "2").map((r) => (r[4].trim() === "1" ? "mayor" : "no"));
const CURSO = { "4b": "4° básico", "8b": "8° básico", "2m": "2° medio" };
const cursos = (id) => idps.filter(([, rbd, ind]) => `lp-col-${rbd}` === id && ind === "2").map((r) => r[0]).sort((a, b) => Object.keys(CURSO).indexOf(a) - Object.keys(CURSO).indexOf(b)).map((g) => CURSO[g]);
const cambio = (s) => {
  const antes = s.history.find((h) => h.year === 2019)?.category;
  return antes ? NIVEL[s.category] - NIVEL[antes] : 0;
};

const pruebas = (r) => r.simce.flatMap((s) => [s.reading?.vsGroup, s.math?.vsGroup]).filter(Boolean);
const subio = categorias.schools.filter((s) => cambio(s) > 0 && NIVEL[s.category] >= 2);

export const destacados = {
  alto: conDato(lista(categorias.schools.filter((s) => s.category === "alto").map((s) => s.schoolId)), (id) => ({ categorias: categorias.schools.filter((s) => s.schoolId === id).map((s) => [s.stage, s.category]) })),
  simce: conDato(lista(schoolResults.filter((r) => todas(pruebas(r))).map((r) => r.schoolId)), (id) => ({ pruebas: pruebas(schoolResults.find((r) => r.schoolId === id)).length })),
  convivencia: conDato(lista(schools.filter((s) => todas(convivencia(s.id))).map((s) => s.id)), (id) => ({ cursos: cursos(id) })),
  paes: lista(egreso.schoolPaes.filter((s) => s.vsSimilarAverage === "mayor").map((s) => s.schoolId)),
  estudian: conDato(lista(egreso.schools.filter((s) => s.vsSimilar === "mayor").map((s) => s.schoolId)), (id) => ({ en: egreso.schools.filter((s) => s.schoolId === id && s.vsSimilar === "mayor").map((s) => s.program) })),
  titulo: lista(egreso.schools.filter((s) => s.titled?.vsSimilar === "mayor").map((s) => s.schoolId)),
  /* Subió desde 2019, hoy logra lo esperado y no bajó en su otra enseñanza. */
  avance: conDato(lista(subio.filter((s) => !categorias.schools.some((o) => o.schoolId === s.schoolId && cambio(o) < 0)).map((s) => s.schoolId)), (id) => ({ en: subio.filter((s) => s.schoolId === id).map((s) => [s.stage, s.category]) })),
  excelencia: conDato(lista(schoolResults.filter((r) => r.excellence).map((r) => r.schoolId)), (id) => ({ especial: schools.find((s) => s.id === id).name.startsWith("Escuela Especial") })),
};
export const enAlguna = [...new Set(Object.values(destacados).flat().map((c) => c.id))];

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [area, l] of Object.entries(destacados)) console.log(`\n${area} (${l.length})\n` + l.map((c) => "- " + c.nombre).join("\n"));
  console.log(`\nEn al menos un área: ${enAlguna.length} de ${schools.length}`);
}
