"""Ingresos municipales por habitante de la comuna del medio de la región, año por
año: la referencia del comparador de finanzas entre comunas.

    python3 docs/fuentes/generadores/finanzas_region.py

Lee los mismos extractos regionales que balance.py y escribe
src/data/national/regional-finances.ts. Se calcula con las dos poblaciones que
ofrece el comparador: la proyección del INE de cada año y el Censo 2024.
"""

from statistics import median

from balance import AÑOS, COMUNAS, proyeccion_ine, regional
from comun import ROOT

REGION = "Región Metropolitana"


def main() -> None:
    ingresos = {a: {} for a in AÑOS}
    for r in regional("finanzas-municipales-rm-2023-2025.csv"):
        if r["partida"] == "ingresos" and r["miles_de_pesos"]:
            ingresos[int(r["anio"])][r["codigo"]] = float(r["miles_de_pesos"]) * 1000
    proyeccion = proyeccion_ine()
    censo = {r["codigo"]: float(r["censo_2024"]) for r in regional("censo-poblacion-rm.csv")}

    filas = []
    for anio in AÑOS:
        montos = ingresos[anio]
        if not len(montos) == len(proyeccion[anio]) == len(censo) == COMUNAS:
            raise SystemExit(f"{anio}: se esperaban {COMUNAS} comunas")
        por = lambda gente: round(median(v / gente[k] for k, v in montos.items()))
        filas.append(f"      {{ year: {anio}, projection: {por(proyeccion[anio])}, census: {por(censo)} }},")

    destino = ROOT / "src/data/national/regional-finances.ts"
    destino.write_text("\n".join([
        'import type { RegionalFinances } from "@/types";', "", "/**",
        " * Ingresos municipales por habitante de la comuna del medio de cada región, en",
        " * pesos de cada año. Archivo generado por",
        " * docs/fuentes/generadores/finanzas_region.py: no se edita a mano.",
        " */", "export const regionalFinances: RegionalFinances[] = [", "  {",
        f'    region: "{REGION}",', f"    communes: {COMUNAS},", "    incomePerPerson: [", *filas, "    ],", "  },", "];", ""]),
        encoding="utf-8")
    print("\n".join(filas))


if __name__ == "__main__":
    main()
