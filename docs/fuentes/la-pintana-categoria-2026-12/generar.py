"""Genera src/data/communes/la-pintana/school-categories.ts.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-categoria-2026-12/generar.py

Con la consulta de `capturar.mjs`, rehace antes el extracto:
    python3 docs/fuentes/la-pintana-categoria-2026-12/generar.py <salida.jsonl>

Se detiene si aparece una categoría desconocida, si falta un colegio o si
cambia cuántos tienen categoría.
"""

import csv
import json
import sys
from collections import Counter
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "src/data/communes/la-pintana/school-categories.ts"
SCHOOLS = ROOT / "docs/fuentes/la-pintana-colegios-2026-12/colegios.csv"
EXTRACT = HERE / "categorias.csv"
YEAR = 2026
# 2020 no se calculó: la Agencia repitió la de 2019 por la pandemia.
REPEATED = 2020
EXPECTED = {"basica": 45, "media": 23}
CATEGORIES = {"ALTO": "alto", "MEDIO": "medio", "MEDIO-BAJO": "medio_bajo",
              "INSUFICIENTE": "insuficiente", "SIN INFORMACIÓN": None}


def extract(path: str, ids: list[str]) -> None:
    with open(path, encoding="utf-8") as f:
        found = {str(r["rbd"]): r for r in map(json.loads, filter(str.strip, f))}
    missing = [i for i in ids if i not in found]
    if missing:
        sys.exit(f"Faltan colegios por consultar: {', '.join(missing)}")
    rows = []
    for rbd in ids:
        for stage in EXPECTED:
            history = found[rbd][stage]
            if history == "no imparte":
                continue
            if history is None:
                rows.append([rbd, stage, "", "SIN CATEGORÍA"])
            else:
                rows += [[rbd, stage, h["anio"], h["categoria"]]
                         for h in sorted(history, key=lambda h: h["anio"])]
    with open(EXTRACT, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["rbd", "ensenanza", "anio", "categoria"])
        w.writerows(rows)


def main() -> None:
    with open(SCHOOLS, encoding="utf-8") as f:
        ids = sorted((r["id"].removeprefix("lp-col-") for r in csv.DictReader(f)), key=int)
    if len(sys.argv) == 2:
        extract(sys.argv[1], ids)

    history: dict[tuple[str, str], dict[int, str | None]] = {}
    with open(EXTRACT, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if r["rbd"] not in ids:
                sys.exit(f"Colegio que no está en el sitio: {r['rbd']}")
            if not r["anio"]:
                continue
            if r["categoria"] not in CATEGORIES:
                sys.exit(f"Categoría desconocida: {r['categoria']}")
            history.setdefault((r["rbd"], r["ensenanza"]), {})[int(r["anio"])] = CATEGORIES[r["categoria"]]

    count = Counter(stage for _, stage in history)
    if count != EXPECTED:
        sys.exit(f"Se esperaban {EXPECTED} colegios con categoría y hay {dict(count)}")
    lines = []
    for (rbd, stage), years in sorted(history.items(), key=lambda t: (int(t[0][0]), t[0][1])):
        if years.get(YEAR) is None or years.get(REPEATED) != years.get(REPEATED - 1):
            sys.exit(f"Historial inesperado: {rbd} {stage} {years}")
        before = [f"{{ year: {y}, category: {json.dumps(c)} }}"
                  for y, c in sorted(years.items()) if y not in (YEAR, REPEATED)]
        lines += [
            "    {",
            f'      schoolId: "lp-col-{rbd}",',
            f'      stage: "{stage}",',
            f'      category: "{years[YEAR]}",',
            "      history: [",
            *(f"        {b}," for b in before),
            "      ],",
            "    },",
        ]
    OUT.write_text("\n".join([
        'import type { PerformanceCategories } from "@/types";',
        "",
        "/**",
        " * Categoría de Desempeño de cada colegio. Archivo generado por",
        " * docs/fuentes/la-pintana-categoria-2026-12/generar.py: no se edita a mano.",
        " */",
        "export const schoolCategories: PerformanceCategories = {",
        f"  year: {YEAR},",
        "  previousYear: 2019,",
        "  resultsUntil: 2025,",
        "  // Del país, sobre los colegios con categoría en 2019 y 2026 (Agencia, 9-12-2026).",
        "  country: {",
        "    basica: { schools: 4890, up: 25.1, same: 54.3, down: 20.6 },",
        "    media: { schools: 2750, up: 16, same: 64.2, down: 19.8 },",
        "  },",
        "  schools: [",
        *lines,
        "  ],",
        "  sourceIds: {",
        '    schools: "cl-agencia-categoria",',
        '    country: "cl-agencia-categoria-pais",',
        "  },",
        "};",
        "",
    ]), encoding="utf-8")
    now = {s: Counter(h[YEAR] for (_, stage), h in history.items() if stage == s) for s in EXPECTED}
    print(f"{len(history)} categorías escritas en {OUT.relative_to(ROOT)}: "
          + "; ".join(f"{s} {dict(c)}" for s, c in now.items()))


main()
