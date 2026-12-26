"""Genera src/data/communes/la-pintana/schools.ts y revisa la matrícula 2026.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-colegios-2026-12/generar.py

Con los archivos originales de MINEDUC y la capa del geoportal, rehace antes
los extractos (ver metodologia.md):
    python3 .../generar.py <directorio.csv> <matricula.csv> <geoportal.geojson>

Se detiene si cambia la cantidad de colegios, si aparece uno sin nombre
legible definido aquí o si una ubicación no calza entre las dos fuentes.
"""

import csv
import json
import math
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).parent
OUT = Path("src/data/communes/la-pintana/schools.ts")
DIRECTORIO = HERE / "mineduc-directorio-2026.csv"
MATRICULA = HERE / "mineduc-matricula-2026.csv"
GEOPORTAL = HERE / "geoportal-educacion.csv"
EXPECTED = 68

# RBD → (nombre, dirección). Nombre oficial de MINEDUC sin abreviaturas ni
# mayúsculas sostenidas; dirección de la capa municipal, con tildes.
READABLE = {
    "24508": ("Escuela Básica San Javier (anexo)", "El Olivar N° 2769"),
    "9583": ("Centro Educacional Municipal Mariano Latorre", "Punta de Horcón N° 12346"),
    "9665": ("Centro Educacional Santa Rosa del Sur", "Avenida Santa Rosa N° 12910"),
    "9636": ("Chilean Eagles College La Pintana", "Venancia Leiva N° 1741"),
    "25462": ("Colegio Alto Gabriela", "Gabriela N° 03250 - 03260"),
    "25365": ("Colegio Australia", "Los Plátanos N° 0385"),
    "25082": ("Colegio Bicentenario Aprender", "Santo Tomás N° 0963"),
    "26063": ("Colegio de Adultos Instituto Humboldt", "Los Plátanos N° 0565"),
    "25114": ("Colegio Iberoamericano La Pintana", "Rosa Ester N° 02510"),
    "24946": ("Colegio Jorge Huneeus Zegers", "Avenida Santa Rosa N° 10920, parcela 31"),
    "24885": ("Colegio King School Cordillera", "Los Plátanos N° 0535"),
    "9634": ("Colegio Marista Marcelino Champagnat", "Sexto de Línea N° 13540"),
    "11979": ("Colegio Miguel Ángel", "Miguel Ángel N° 02561"),
    "9602": ("Colegio Neruda", "Profesor Julio Chávez N° 12919"),
    "9668": ("Colegio Óscar Salinas", "Miguel Ángel N° 03231"),
    "25250": ("Colegio Polivalente Almendral de La Pintana", "La Primavera N° 2925"),
    "25779": ("Colegio Polivalente Cardenal José María Caro", "San Leandro N° 0368"),
    "25027": ("Colegio Polivalente Nueva Nazaret", "Gabriela N° 03290"),
    "11805": ("Colegio Polivalente Inglés", "Los Duraznos N° 0128"),
    "25671": ("Colegio San Martín de Porres de La Pintana", "Los Cipreces N° 02769"),
    "31274": ("Colegio Santa Sofía", "Gabriela N° 03370"),
    "24714": ("Colegio Santo Tomás", "Santo Tomás N° 0255"),
    "24403": ("Colegio Simón Bolívar", "El Ombú N° 02669"),
    "24956": ("Colegio Técnico Profesional Nocedal", "La Primavera N° 03187"),
    "9680": ("Complejo Educacional Santa Rita de Casia (anexo 1)", "Batallón Chacabuco N° 02971"),
    "24689": ("Centro Educacional Católico Didascalio Santa María", "Avenida Santa Rosa N° 14326"),
    "25562": ("Escuela Básica San José de la Familia", "Avenida Santa Rosa N° 10939"),
    "25573": ("Escuela de Párvulos y Especial Centilen", "Los Plátanos N° 0679"),
    "25544": ("Escuela Especial y Básica Francés de La Pintana", "Los Duraznos N° 0384"),
    "25191": ("Escuela Especial Hernán Larraín Peró", "Gabriela N° 03256"),
    "24957": ("Escuela Especial Planeta de los Niños", "Rosa Ester N° 02520"),
    "25415": ("Escuela Especial Tiempo Nuevo", "Tucapel N° 2630"),
    "9666": ("Escuela Celestin Freinet", "Venancia Leiva N° 1949"),
    "24876": ("Escuela Básica Profesora Aurelia Rojas Burgos", "Aníbal Huneeus N° 0820"),
    "25425": ("Escuela Especial El Olivar", "El Olivar N° 2339"),
    "20313": ("Escuela Especial Rigoberta Menchú II", "Los Plátanos N° 485"),
    "26250": ("Escuela Básica Misionero de Agostini", "Los Plátanos N° 0779"),
    "26044": ("Escuela Básica y Especial Likan-Ray de La Pintana", "Los Plátanos N° 035"),
    "9620": ("Escuela Básica Juan de Dios Aldea", "Miguel Ángel N° 03680"),
    "12105": ("Escuela Básica N° 1343 Cedel Integración", "General Bernardino Parada N° 0945"),
    "25287": ("Escuela Básica Esjelavi", "El Olivar N° 2334 / Los Granados N° 0185"),
    "11998": ("Escuela Básica Hueñecito", "Tucapel N° 2025"),
    "24428": ("Escuela Básica Arcángel de María", "Los Pomelos N° 0573"),
    "12126": ("Escuela Básica y Especial N° 352 Lautraru", "Miguel Ángel N° 02981"),
    "9595": ("Escuela Capitán Ávalos", "Teniente Montt Salamanca N° 12220"),
    "26013": ("Escuela Especial José Maza Fernández", "Los Olmos N° 2568"),
    "26231": ("Escuela Especial Alegría de Niños", "Profesor Julio Chávez N° 13278"),
    "11804": ("Escuela Especial Nueva Alborada", "Cautín N° 12595"),
    "31433": ("Escuela Especial N° 2045 The Almond School", "Celanova N° 1893"),
    "16823": ("Escuela Especial N° 2433 Los Músicos de Bremen", "El Nogal N° 10675"),
    "16963": ("Escuela Especial N° 2453 The Almond School II", "Río Cachapoal N° 0743"),
    "20429": ("Escuela Especial N° 2470 Árbol de Colores", "La Primavera N° 03516"),
    "16893": ("Escuela Especial N° 2443 Arcoíris", "Los Manzanos N° 2812"),
    "24879": ("Escuela Especial Arnold Gesell II", "Lautaro N° 2690"),
    "11800": ("Escuela Especial Las Rosas", "Rosa Ester N° 02650"),
    "31176": ("Escuela Especial Pioneritos", "Violeta Parra N° 1576"),
    "26410": ("Escuela Especial Vivan los Niños", "Los Nogales N° 02599"),
    "9598": ("Escuela Municipal Violeta Parra", "Pedro Prado N° 12371"),
    "9597": ("Escuela Pablo de Rokha", "José Toribio Medina N° 12816"),
    "25845": ("Escuela San Marcelo N° 3", "Los Olmos N° 2734"),
    "9656": ("Escuela Presidente José Joaquín Prieto", "Lo Martínez N° 1991"),
    "25938": ("Liceo de Adultos CEIA de La Pintana", "Pío X N° 10739"),
    "24445": ("Liceo Municipal El Roble", "Avenida El Observatorio N° 1753"),
    "9604": ("Liceo Centro Educacional La Pintana", "Padre Hurtado N° 13132"),
    "9591": ("Liceo N° 523 Parque Las Américas", "General Belgrano N° 12389"),
    "25824": ("Liceo Sergio Silva Bascuñán", "Avenida El Observatorio N° 1885"),
    "9616": ("Liceo Víctor Jara", "El Raulí N° 12951"),
    # No está en la capa municipal: sin dirección, ubicación de MINEDUC.
    "26323": ("The Almond School III", None),
}

# La ubicación de MINEDUC queda a 3,3 km de su dirección (cae en otro
# sector); la del geoportal está en la calle Los Nogales, como la dirección.
KNOWN_MISMATCH = {"26410"}
MAX_METERS = 200

# Niveles según la matrícula por enseñanza (MAT_ENS_1 a MAT_ENS_8).
LEVELS = {
    1: "parvularia",
    2: "basica",
    3: "adultos",
    4: "especial",
    5: "media",
    6: "adultos",
    7: "media_tp",
    8: "adultos",
}
ORDER = ["parvularia", "basica", "media", "media_tp", "especial", "adultos"]
DEPENDENCY = {"2": "particular_subvencionado", "5": "slep"}
FEES = {"GRATUITO": "gratuito", "SIN INFORMACION": None, "$10.001 A $25.000": "$10.001 a $25.000"}
# Especialidades técnico-profesionales (anexo del diccionario de MINEDUC). La
# «mención» se omite: el directorio no dice cuál imparte cada colegio.
SPECIALTIES = {
    "41002": "Contabilidad",
    "41005": "Administración",
    "51006": "Refrigeración y Climatización",
    "52009": "Construcciones Metálicas",
    "52010": "Mecánica Automotriz",
    "53015": "Electrónica",
    "55022": "Gráfica",
    "58033": "Conectividad y Redes",
    "58034": "Programación",
    "58035": "Telecomunicaciones",
    "61002": "Servicio de Alimentación Colectiva",
    "61003": "Gastronomía",
    "64001": "Atención de Párvulos",
    "64008": "Atención de Enfermería",
}
YES_NO = {"1": True, "0": False}


def plain(text: str) -> str:
    """Para ordenar sin que las tildes queden al final."""
    return "".join(c for c in unicodedata.normalize("NFD", text) if not unicodedata.combining(c)).lower()


def number(text: str) -> float:
    return float(text.strip().replace(",", "."))


def extract(directorio: str, matricula: str, geoportal: str) -> None:
    """Deja en el repositorio solo la comuna y solo las columnas usadas (sin
    el RUT del sostenedor ni los correos y teléfonos de la capa)."""
    with open(directorio, encoding="utf-8-sig") as f:
        rows = [r for r in csv.DictReader(f, delimiter=";") if r["COD_COM_RBD"] == "13112"]
    keep = ["RBD", "NOM_RBD", "COD_DEPE2", "NOMBRE_SLEP", "LATITUD", "LONGITUD", "MATRICULA",
            "ESTADO_ESTAB", "PAGO_MATRICULA", "PAGO_MENSUAL", *[f"MAT_ENS_{i}" for i in range(1, 9)], "MAT_TOTAL",
            "CONVENIO_PIE", "PACE", "ESPECIALIDADES"]
    for r in rows:
        codes = {r[f"ESPE_{i:02}"].strip() for i in range(1, 12)} - {"", "0"}
        r["ESPECIALIDADES"] = "|".join(sorted(codes))
    with open(DIRECTORIO, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(keep)
        w.writerows([[r[k].strip() for k in keep] for r in sorted(rows, key=lambda r: int(r["RBD"]))])

    names = {"1": "municipal", "2": "particular_subvencionado", "3": "particular_pagado",
             "4": "administracion_delegada", "5": "slep"}
    totals: dict[tuple[str, str], int] = {}
    with open(matricula, encoding="utf-8-sig") as f:
        for r in csv.DictReader(f):
            if r["ESTADO_ESTAB"] != "1" or r["COD_REG_RBD"] != "13":
                continue
            scopes = ["Región Metropolitana"] + (["La Pintana"] if r["COD_COM_RBD"] == "13112" else [])
            for scope in scopes:
                key = (scope, names[r["COD_DEPE2"]])
                totals[key] = totals.get(key, 0) + int(r["MAT_TOTAL"].strip() or 0)
    with open(MATRICULA, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["anio", "ambito", "dependencia", "matricula"])
        w.writerows([[2026, *k, v] for k, v in sorted(totals.items())])

    with open(geoportal, encoding="utf-8") as f:
        features = json.load(f)["features"]
    with open(GEOPORTAL, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["rbd", "nombre", "direccion", "lat", "lng"])
        w.writerows(sorted(
            [str(x["properties"]["RBD"] or "").strip(), x["properties"]["NOMBRE"], x["properties"]["DIRECCION"],
             round(x["geometry"]["coordinates"][1], 6), round(x["geometry"]["coordinates"][0], 6)]
            for x in features
        ))


def main() -> None:
    if len(sys.argv) == 4:
        extract(*sys.argv[1:])
    with open(DIRECTORIO, encoding="utf-8") as f:
        rows = [r for r in csv.DictReader(f) if r["ESTADO_ESTAB"] == "1" and r["MATRICULA"] == "1"]
    if len(rows) != EXPECTED:
        sys.exit(f"Se esperaban {EXPECTED} colegios con matrícula y hay {len(rows)}: revisar antes de publicar.")
    points: dict[str, list[tuple[float, float]]] = {}
    with open(GEOPORTAL, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            points.setdefault(r["rbd"], []).append((float(r["lat"]), float(r["lng"])))

    schools = []
    for r in rows:
        rbd = r["RBD"]
        if rbd not in READABLE:
            sys.exit(f"Colegio sin nombre legible: {rbd} {r['NOM_RBD']}")
        name, address = READABLE[rbd]
        official = (number(r["LATITUD"]), number(r["LONGITUD"]))

        def meters(p: tuple[float, float]) -> float:
            return math.hypot((p[0] - official[0]) * 111000, (p[1] - official[1]) * 92500)

        source = "lp-geo-educacion"
        if rbd in points:
            # Si la capa repite un colegio, el punto más cercano al oficial.
            point = min(points[rbd], key=meters)
            if meters(point) > MAX_METERS and rbd not in KNOWN_MISMATCH:
                sys.exit(f"Ubicación que no calza: {rbd} {name}, {meters(point):.0f} m")
        else:
            point, source = official, "cl-mineduc-directorio"
        levels = {LEVELS[i] for i in LEVELS if int(r[f"MAT_ENS_{i}"]) > 0}
        schools.append({
            "id": f"lp-col-{rbd}",
            "name": name,
            "address": address,
            "levels": [level for level in ORDER if level in levels],
            "dependency": DEPENDENCY[r["COD_DEPE2"]],
            "monthlyFee": FEES[r["PAGO_MENSUAL"]],
            "specialties": sorted((SPECIALTIES[c] for c in r["ESPECIALIDADES"].split("|") if c), key=plain),
            "integration": YES_NO[r["CONVENIO_PIE"]],
            "pace": YES_NO[r["PACE"]],
            "lat": round(point[0], 5),
            "lng": round(point[1], 5),
            "coordsSourceId": source,
            "sourceId": "cl-mineduc-directorio",
        })
    schools.sort(key=lambda s: s["name"])

    lines = [
        'import type { School } from "@/types";',
        "",
        "/**",
        " * Colegios en funcionamiento y con estudiantes en 2026. Archivo generado por",
        " * docs/fuentes/la-pintana-colegios-2026-12/generar.py: no se edita a mano.",
        " */",
        "export const schools: School[] = [",
    ]
    for s in schools:
        lines.append("  {")
        for key, value in s.items():
            lines.append(f"    {key}: {json.dumps(value, ensure_ascii=False)},")
        lines.append("  },")
    lines.append("];")
    OUT.write_text("\n".join(lines) + "\n", encoding="utf-8")

    with open(HERE / "colegios.csv", "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(schools[0].keys())
        w.writerows([["|".join(v) if isinstance(v, list) else v for v in s.values()] for s in schools])

    # La fila 2026 de indicators.ts tiene que ser la de este extracto.
    indicators = Path("src/data/communes/la-pintana/indicators.ts").read_text(encoding="utf-8")
    with open(MATRICULA, encoding="utf-8") as f:
        for r in csv.DictReader(f):
            if f"{r['dependencia']}: {r['matricula']}" not in indicators:
                sys.exit(f"Falta en indicators.ts: {r['ambito']} {r['dependencia']} {r['matricula']}")
    print(f"{len(schools)} colegios escritos en {OUT}")


main()
