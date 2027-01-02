"""Categoría de Desempeño de los colegios de una comuna (Agencia de Calidad).

    python3 docs/fuentes/generadores/categorias.py <comuna> [originales]

Originales (Agencia de Calidad, bases de datos públicas): CDB<año>.xlsx
(básica, 2016 a 2019 y 2026) y CDM<año>.xlsx (media, 2017 a 2019 y 2026).
La de 2020 no se calculó: la Agencia repitió la de 2019 por la pandemia.

Escribe `categorias.csv` en los respaldos y `school-categories.ts`. La
categoría se publica como la informa la Agencia: no ordena ni agrupa colegios.
"""

import json
import sys
import warnings
from collections import Counter

from comun import a_ts, argumentos, encabezado, escribir, leer, uno

warnings.filterwarnings("ignore", module="openpyxl")

ACTUAL = 2026
ANTERIOR = 2019
ENSENANZAS = {"basica": "CDB", "media": "CDM"}
CATEGORIAS = {"ALTO": "alto", "MEDIO": "medio", "MEDIO-BAJO": "medio_bajo", "INSUFICIENTE": "insuficiente"}


def categoria(texto: str) -> str:
    """Nombre oficial, sin el encabezado que cambia entre un año y otro ni la
    marca «(NUEVO)» de los que se clasificaban por primera vez."""
    t = " ".join(texto.upper().replace("CATEGORÍA DE DESEMPEÑO", "").replace("(NUEVO)", "").split())
    return t or "SIN CATEGORÍA"


def extraer(c, carpeta) -> None:
    colegios = {r["id"].rsplit("-", 1)[1] for r in leer(c.respaldo("colegios.csv"))}
    datos = []
    for ensenanza, sigla in ENSENANZAS.items():
        for ruta in sorted(carpeta.glob(f"{sigla}20*.xlsx")):
            anio = int(ruta.stem[3:])
            for fila in leer(ruta):
                fila = {k.lower(): v for k, v in fila.items()}
                if fila["rbd"] not in colegios:
                    continue
                columna = next(k for k in fila if k.startswith("categor"))
                datos.append([fila["rbd"], ensenanza, anio, categoria(fila[columna])])
    escribir(c.respaldo("categorias.csv"), ["rbd", "ensenanza", "anio", "categoria"],
             sorted(datos, key=lambda d: (int(d[0]), d[1], d[2])))


def main() -> None:
    c, carpeta = argumentos()
    if carpeta:
        for sigla in ENSENANZAS.values():
            uno(carpeta, f"{sigla}{ACTUAL}.xlsx")
        extraer(c, carpeta)

    historia: dict[tuple[str, str], dict[int, str | None]] = {}
    for r in leer(c.respaldo("categorias.csv")):
        if r["categoria"] not in CATEGORIAS and not r["categoria"].startswith("SIN CATEGOR"):
            sys.exit(f"Categoría desconocida: {r['categoria']}")
        historia.setdefault((r["rbd"], r["ensenanza"]), {})[int(r["anio"])] = CATEGORIAS.get(r["categoria"])
    colegios = []
    for (rbd, ensenanza), anios in sorted(historia.items(), key=lambda t: (int(t[0][0]), t[0][1])):
        if not anios.get(ACTUAL):
            continue
        colegios.append({
            "schoolId": c.id("col", rbd),
            "stage": ensenanza,
            "category": anios[ACTUAL],
            "history": [{"year": a, "category": k} for a, k in sorted(anios.items()) if a != ACTUAL],
        })
    lineas = encabezado("PerformanceCategories", ["Categoría de Desempeño de cada colegio."], "categorias.py")
    lineas += [
        "export const schoolCategories: PerformanceCategories = {",
        f"  year: {ACTUAL},",
        f"  previousYear: {ANTERIOR},",
        "  resultsUntil: 2025,",
        "  // Del país, sobre los colegios con categoría en 2019 y 2026 (Agencia, 9-12-2026).",
        "  country: {",
        "    basica: { schools: 4890, up: 25.1, same: 54.3, down: 20.6 },",
        "    media: { schools: 2750, up: 16, same: 64.2, down: 19.8 },",
        "  },",
        "  schools: [",
        *(f"    {a_ts(x)}," for x in colegios),
        "  ],",
        "  sourceIds: {",
        '    schools: "cl-agencia-categoria",',
        '    country: "cl-agencia-categoria-pais",',
        "  },",
        "};",
        "",
    ]
    c.salida("school-categories.ts").write_text("\n".join(lineas), encoding="utf-8")
    cuenta = {e: dict(Counter(x["category"] for x in colegios if x["stage"] == e)) for e in ENSENANZAS}
    print(f"{c.nombre}: {len(colegios)} categorías; {json.dumps(cuenta, ensure_ascii=False)}")


main()
