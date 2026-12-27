/* En qué destaca cada colegio (video 6). La misma regla para los 68, con las
   comparaciones oficiales que ya traen los datos; siempre en orden alfabético.
   Uso: npx tsx --tsconfig ../../tsconfig.json destacados.mjs */
import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { schools } from "@/data/communes/la-pintana/schools";
import { schoolResults } from "@/data/communes/la-pintana/school-results";
import { graduateOutcomes as egreso } from "@/data/communes/la-pintana/graduate-outcomes";
import { schoolCategories as categorias } from "@/data/communes/la-pintana/school-categories";

const NIVEL = { insuficiente: 0, medio_bajo: 1, medio: 2, alto: 3 };
const nombre = new Map(schools.map((s) => [s.id, s.name]));
const lista = (ids) => [...new Set(ids)].map((id) => ({ id, nombre: nombre.get(id) })).sort((a, b) => a.nombre.localeCompare(b.nombre, "es"));
const todas = (v) => v.length > 0 && v.every((x) => x === "mayor");

/* Convivencia: la comparación oficial está en el respaldo (indicador 2). */
const idps = readFileSync(new URL("../../docs/fuentes/la-pintana-resultados-escolares-2026-12/idps-colegios-2025.csv", import.meta.url), "utf8").trim().split("\n").slice(1).map((l) => l.split(","));
const convivencia = (id) => idps.filter(([, rbd, ind]) => `lp-col-${rbd}` === id && ind === "2").map((r) => (r[4].trim() === "1" ? "mayor" : "no"));
const cambio = (s) => {
  const antes = s.history.find((h) => h.year === 2019)?.category;
  return antes ? NIVEL[s.category] - NIVEL[antes] : 0;
};

export const destacados = {
  alto: lista(categorias.schools.filter((s) => s.category === "alto").map((s) => s.schoolId)),
  simce: lista(schoolResults.filter((r) => todas(r.simce.flatMap((s) => [s.reading?.vsGroup, s.math?.vsGroup]).filter(Boolean))).map((r) => r.schoolId)),
  convivencia: lista(schools.filter((s) => todas(convivencia(s.id))).map((s) => s.id)),
  paes: lista(egreso.schoolPaes.filter((s) => s.vsSimilarAverage === "mayor").map((s) => s.schoolId)),
  estudian: lista(egreso.schools.filter((s) => s.vsSimilar === "mayor").map((s) => s.schoolId)),
  titulo: lista(egreso.schools.filter((s) => s.titled?.vsSimilar === "mayor").map((s) => s.schoolId)),
  /* Subió desde 2019, hoy logra lo esperado y no bajó en su otra enseñanza. */
  avance: lista(categorias.schools.filter((s) => cambio(s) > 0 && NIVEL[s.category] >= 2 && !categorias.schools.some((o) => o.schoolId === s.schoolId && cambio(o) < 0)).map((s) => s.schoolId)),
  excelencia: lista(schoolResults.filter((r) => r.excellence).map((r) => r.schoolId)),
};

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  for (const [area, l] of Object.entries(destacados)) console.log(`\n${area} (${l.length})\n` + l.map((c) => "- " + c.nombre).join("\n"));
  const union = new Set(Object.values(destacados).flat().map((c) => c.id));
  console.log(`\nEn al menos un área: ${union.size} de ${schools.length}`);
  const subio = categorias.schools.filter((s) => cambio(s) > 0 && NIVEL[s.category] >= 2).length;
  console.log("suben y llegan a medio, sin el filtro de la otra enseñanza:", subio);
  for (const s of egreso.schools) if (s.vsSimilar === "menor" && destacados.estudian.some((x) => x.id === s.schoolId)) console.log("mixto estudian:", nombre.get(s.schoolId), s.program);
  const esp = destacados.excelencia.filter((c) => /Especial/.test(c.nombre)).length;
  console.log("excelencia, escuelas especiales:", esp);
}
