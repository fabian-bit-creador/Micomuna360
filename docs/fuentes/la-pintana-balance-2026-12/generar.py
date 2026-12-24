"""Genera src/data/communes/la-pintana/balance.ts.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-balance-2026-12/generar.py

Con los originales en una carpeta, rehace antes los extractos (necesita
openpyxl y pyxlsb):
    python3 -I .../generar.py <carpeta>

La carpeta debe tener: bcn/<código>.html (reporte comunal 2026 de las 52
comunas de la región), comu.xlsb (SII), conm.html (INE), sae_i.xlsx y
sae_m.xlsx (Ministerio de Desarrollo Social).

Regla de las señales de riesgo: la misma para todas. Se calcula el indicador
en las comunas de la región con dato y se compara: el cuarto más expuesto es
«alto», el cuarto menos expuesto es «bajo» y la mitad del centro es «medio».
"""

import csv
import html
import json
import math
import re
import sys
from pathlib import Path
from statistics import median

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "src/data/communes/la-pintana/balance.ts"
SINIM = ROOT / "docs/fuentes/la-pintana-indicadores-2026-09/sinim-rm-2017-2025.csv"
CODE = "13112"
YEARS = (2023, 2024, 2025)

# Nombre exacto de cada fila en el reporte comunal (cifras de SINIM, en miles
# de pesos de cada año).
ROWS = {
    "ingresos": "Ingresos Municipales (Ingreso Total Percibido) (M$)",
    "propios_y_fcm": "Ingresos Propios (IPP y FCM) (M$)",
    "fcm": "Ingresos por Fondo Común Municipal (M$)",
    "ipp": "Ingresos Propios Permanentes (IPP) (M$)",
    "contribuciones": "Impuesto Territorial de Beneficio Municipal (Art. 37 DL 3063) (M$)",
    "permisos": "Ingresos por Permisos de Circulación de Beneficio Municipal (M$)",
    "patentes": "Ingresos por Patentes Municipales de Beneficio Municipal (M$)",
    "aseo": "Derechos de Aseo (M$)",
    "gastos_corrientes": "Gastos Corrientes (M$)",
    "gastos": "Gastos Municipales (Gastos Total Devengado) (M$)",
    "aporte_salud": "Aporte Municipal al Sector Salud (M$)",
}


def num(value):
    value = value.strip().replace(".", "").replace(",", ".")
    return float(value) if re.fullmatch(r"-?\d+(\.\d+)?", value) else None


def write(name, header, rows):
    with open(HERE / name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)


def local(name):
    with open(HERE / name, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def extract(folder):
    from openpyxl import load_workbook
    from pyxlsb import open_workbook

    finance, census = [], []
    for path in sorted((folder / "bcn").glob("*.html")):
        page = path.read_text(encoding="utf-8", errors="ignore")
        page = re.sub(r"<(script|style).*?</\1>", "", page, flags=re.S)
        text = re.sub(r"\s+", " ", re.sub("<[^>]+>", " | ", html.unescape(page)))
        text = re.sub(r"(\| )+", "| ", text)
        name = re.search(r"\| ([^|]+?) 2026 - Reportes", text).group(1).strip()
        for key, label in ROWS.items():
            at = text.find(label)
            if at < 0:
                sys.exit(f"{name}: falta la fila {label}")
            cells = text[at + len(label):at + len(label) + 90].split("|")[1:4]
            for year, cell in zip(YEARS, cells):
                value = num(cell)
                finance.append([path.stem, name, key, year, "" if value is None else int(value)])
        c17, c24 = re.search(r"Comuna de [^|]+\| ([\d.]+) \| ([\d.]+) \|", text).groups()
        census.append([path.stem, name, int(num(c17)), int(num(c24))])
    write("finanzas-municipales-rm-2023-2025.csv", ["codigo", "comuna", "partida", "anio", "miles_de_pesos"], finance)
    write("censo-poblacion-rm.csv", ["codigo", "comuna", "censo_2017", "censo_2024"], census)

    rows = []
    with open_workbook(str(folder / "comu.xlsb")) as wb, wb.get_sheet("Datos") as sheet:
        for r in sheet.rows():
            v = [c.v for c in r]
            if isinstance(v[0], float) and "Metropolitana" in str(v[3]) and (v[0] == 2025 or v[1] == "La Pintana" and v[0] >= 2015):
                rows.append([int(v[0]), v[1], int(v[4] or 0), round(v[5] or 0), int(v[6] or 0)])
    write("sii-empresas-rm.csv", ["anio_comercial", "comuna", "empresas", "ventas_uf", "trabajadores_dependientes"], rows)

    page = (folder / "conm.html").read_text(encoding="utf-8", errors="ignore")
    data, _ = json.JSONDecoder().raw_decode(page[page.index("const DATA=") + 11:])
    rows = []
    for year in ("2002", "2024"):
        leave = {r["cut"]: r for r in data["relativas"]["Santiago"][year]}
        for r in data["desajuste"]["Santiago"][year]:
            rows.append([year, r["cut"], r["nombre"], r["ocupados_n"], r["puestos_n"], leave[r["cut"]]["salida"]])
    write("censo-conmutacion-ams.csv", ["censo", "codigo", "comuna", "ocupados_residentes", "puestos_de_trabajo", "pct_trabaja_en_otra_comuna"], rows)
    write("censo-destinos.csv", ["censo", "destino", "personas"],
          [[y, r["dn"], r["frecuencia"]] for y in ("2002", "2024")
           for r in data["destino"]["Santiago"][y] if str(r["o"]) == CODE])

    rows = []
    for name, key in (("sae_i.xlsx", "ingresos"), ("sae_m.xlsx", "multidimensional")):
        for r in load_workbook(folder / name, data_only=True).active.iter_rows(values_only=True):
            if str(r[0]).startswith("13") and len(str(r[0])) == 5:
                rows.append([r[0], r[2], key, *(round(x * 100, 1) for x in r[5:8])])
    write("pobreza-comunal-rm-2024.csv", ["codigo", "comuna", "medida", "porcentaje", "limite_inferior", "limite_superior"], rows)


def cut(values, q):
    """Primer valor que ya tiene bajo él esa fracción de comunas."""
    values = sorted(values)
    return values[math.ceil(len(values) * q)]


def level(value, values):
    below = sum(v < value for v in values) / len(values)
    return "alto" if below >= 0.75 else "bajo" if below < 0.25 else "medio"


def main():
    if len(sys.argv) > 1:
        extract(Path(sys.argv[1]).resolve())

    data = {}
    for r in local("finanzas-municipales-rm-2023-2025.csv"):
        if r["miles_de_pesos"]:
            data.setdefault(r["codigo"], {})[(r["partida"], int(r["anio"]))] = float(r["miles_de_pesos"])
    with open(SINIM, encoding="utf-8", newline="") as f:
        people = {r["codigo_comuna"]: float(r["valor_publicado"]) for r in csv.DictReader(f)
                  if r["variable"] == "ITPC" and r["anio"] == "2025"}
    if len(data) != 52 or len(people) != 52:
        sys.exit(f"Se esperaban 52 comunas: {len(data)} con finanzas, {len(people)} con población")

    # Cada señal se expresa para que un número más alto signifique más exposición.
    measures = {
        "dependencia": lambda d: d["fcm", 2025] / d["propios_y_fcm", 2025] * 100,
        "ritmo": lambda d: (d["gastos", 2025] / d["gastos", 2023] - d["ingresos", 2025] / d["ingresos", 2023]) * 100,
        "salud": lambda d: d["aporte_salud", 2025] / d["ingresos", 2025] * 100,
        "resultado": lambda d: (d["gastos", 2025] - d["ingresos", 2025]) / d["ingresos", 2025] * 100,
        "rigidez": lambda d: d["gastos_corrientes", 2025] / d["ingresos", 2025] * 100,
        "recaudacion": lambda d: -(d["ipp", 2025] / d["ipp", 2023] - 1) * 100,
    }
    points = {"alto": 2, "medio": 1, "bajo": 0}
    signals, levels = [], {code: {} for code in data}
    for key, measure in measures.items():
        values = {}
        for code, d in data.items():
            try:
                values[code] = measure(d)
            except KeyError:
                pass  # la comuna no informó ese dato (tres no informan aporte a salud)
        for code, v in values.items():
            levels[code][key] = level(v, values.values())
        signals.append({
            "id": key,
            "value": round(values[CODE], 1),
            "regionalMedian": round(median(values.values()), 1),
            "lowCut": round(cut(values.values(), 0.25), 1),
            "highCut": round(cut(values.values(), 0.75), 1),
            "communes": len(values),
            "level": levels[CODE][key],
        })

    def overall(skip=None):
        scores = {}
        for code, own in levels.items():
            used = [points[v] for k, v in own.items() if k != skip]
            scores[code] = round(sum(used) / len(used), 6)
        return level(scores[CODE], scores.values())

    # Prueba de solidez: se repite el cálculo quitando una señal a la vez. Si
    # el resultado cambia, se publica el nivel intermedio y no el más extremo.
    total = overall()
    without = {k: overall(k) for k in measures}
    print("Señales:", {s["id"]: (s["value"], s["level"]) for s in signals}, "→", total)
    print("Quitando una señal a la vez:", without)
    seen = {total, *without.values()}
    if seen == {"alto", "medio"}:
        total = "medio_alto"
    elif seen == {"bajo", "medio"}:
        total = "medio_bajo"
    elif len(seen) > 1:
        sys.exit(f"La lectura general no es estable: {without}")
    print("Lectura publicada:", total)

    def per_person(key, year=2025):
        own = data[CODE][key, year] * 1000 / people[CODE]
        mean = [d[key, year] * 1000 / people[c] for c, d in data.items() if (key, year) in d]
        return own, sum(mean) / len(mean), median(mean)

    income, rest = [], [0.0, 0.0]
    ipp = per_person("ipp")
    for key in ("contribuciones", "patentes", "permisos", "aseo"):
        own, mean, _ = per_person(key)
        rest[0] += own
        rest[1] += mean
        income.append({"id": key, "commune": round(own), "region": round(mean)})
    income.append({"id": "otros", "commune": round(ipp[0] - rest[0]), "region": round(ipp[1] - rest[1])})

    def strip(s):
        return s.upper().translate(str.maketrans("ÁÉÍÓÚÜÑ", "AEIOUUN"))

    names = {}
    for r in local("censo-poblacion-rm.csv"):
        names[strip(r["comuna"])] = r["codigo"]
    firms = {}
    for r in local("sii-empresas-rm.csv"):
        if r["anio_comercial"] == "2025":
            # El SII escribe «Titil» donde el resto dice «Tiltil».
            code = names.get(strip(r["comuna"]).replace("TITIL", "TILTIL"))
            if code:
                firms[code] = r
    if len(firms) != 52:
        sys.exit(f"Se esperaban 52 comunas en el SII y hay {len(firms)}")

    def rate(key):
        values = {c: float(r[key]) * 1000 / people[c] for c, r in firms.items()}
        return {"commune": round(values[CODE], 1), "median": round(median(values.values()), 1)}

    commuting = {}
    for r in local("censo-conmutacion-ams.csv"):
        if r["codigo"] == CODE:
            commuting[r["censo"]] = {"year": int(r["censo"]), "workers": int(r["ocupados_residentes"]),
                                     "jobs": int(r["puestos_de_trabajo"]), "outsidePct": float(r["pct_trabaja_en_otra_comuna"])}
    destinations = [{"name": r["destino"], "people": int(r["personas"])} for r in local("censo-destinos.csv") if r["censo"] == "2024"]

    poverty = {}
    for key in ("ingresos", "multidimensional"):
        rows = [r for r in local("pobreza-comunal-rm-2024.csv") if r["medida"] == key]
        own = next(r for r in rows if r["codigo"] == CODE)
        poverty[key] = (float(own["porcentaje"]), float(own["limite_inferior"]), float(own["limite_superior"]),
                        round(sum(float(r["porcentaje"]) for r in rows) / len(rows), 1), len(rows))
    print("Pobreza 2024 (comuna, límites, promedio simple de comunas):", poverty)
    print("Censo:", next(r for r in local("censo-poblacion-rm.csv") if r["codigo"] == CODE))

    balance = {
        "year": 2025,
        "overall": total,
        "signals": signals,
        "accounts": [{"year": y, "incomeK": int(data[CODE]["ingresos", y]), "spendingK": int(data[CODE]["gastos", y]),
                      "ownIncomeK": int(data[CODE]["ipp", y]), "healthK": int(data[CODE]["aporte_salud", y])} for y in YEARS],
        "communesInDeficit": sum(d["gastos", 2025] > d["ingresos", 2025] for d in data.values()),
        "communes": len(data),
        "ownIncome": {"commune": round(ipp[0]), "region": round(ipp[1]), "median": round(ipp[2]), "parts": income},
        "commonFund": dict(zip(("commune", "region", "median"), map(round, per_person("fcm")))),
        "totalIncome": dict(zip(("commune", "region", "median"), map(round, per_person("ingresos")))),
        "economy": {"year": 2025, "companies": int(firms[CODE]["empresas"]), "employees": int(firms[CODE]["trabajadores_dependientes"]),
                    "companiesPer1000": rate("empresas"), "employeesPer1000": rate("trabajadores_dependientes")},
        "commuting": [commuting["2002"], commuting["2024"]],
        "destinations": destinations,
        "informality": {"region": 24.0, "period": "agosto-octubre de 2026"},
        "exemptHomesPct": 77,
        "sourceIds": {"finances": "bcn-reporte-comunal", "economy": "cl-sii-empresas", "commuting": "cl-ine-conmutacion",
                      "informality": "cl-ine-ene-rm", "property": "cl-sii-territorial"},
    }

    def ts(value):
        return re.sub(r'"(\w+)":', r"\1:", json.dumps(value, ensure_ascii=False, indent=2))

    OUT.write_text("\n".join([
        'import type { CommuneBalance } from "@/types";', "", "/**",
        " * Balance de la comuna: finanzas municipales, economía local y señales de",
        " * riesgo. Archivo generado por docs/fuentes/la-pintana-balance-2026-12/",
        " * generar.py: no se edita a mano. Las reglas están en su metodologia.md.",
        " */", f"export const balance: CommuneBalance = {ts(balance)};", ""]), encoding="utf-8")


main()
