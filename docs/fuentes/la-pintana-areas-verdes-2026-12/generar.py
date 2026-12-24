"""Genera src/data/communes/la-pintana/green-areas.ts desde GeoPintana.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-areas-verdes-2026-12/generar.py

Lee areas-verdes.geojson (capa AREAS_VERDES), deja fuera veredas, bandejones
y jardines de edificios (ver metodologia.md) y une las partes de una misma
plaza. Se detiene si cambia la cantidad de polígonos o de exclusiones.
"""

import collections
import csv
import json
import math
import re
import sys
from pathlib import Path

HERE = Path(__file__).parent
sys.dont_write_bytecode = True
sys.path.insert(0, str(HERE.parent))
from ortografia import legible  # noqa: E402

OUT = Path("src/data/communes/la-pintana/green-areas.ts")
EXPECTED = 486
EXPECTED_OUT = {"vereda, bandejón o ciclovía": 53, "jardín de un edificio": 17, "sin nombre": 10}

# Franjas de la calle: son áreas verdes para el municipio, pero no un lugar
# al que se va.
CALLE = re.compile(
    r"VEREDA|VEREDON|BANDEJON|CICLO ?VIA|ACERAS|JARDINERA|CALETERA|CORREDOR"
)
# Jardines de recintos: ya están en el mapa como lugar, o no son públicos.
EDIFICIO = re.compile(
    r"^JARDINES (SEDE|OLN|CEDIN|CENTRO|EXTERIOR)|\bSEDE\b|INTERIOR OFICINA|JUZGADO"
    r"|GIMNASIO|BIBLIOTECA|CENTRO ABIERTO|^C\.N\.|ATENCION MASCOTAS"
)

# Nombres que describen en vez de nombrar, y los que llevan número de área.
READABLE = {
    "1° DE ABRIL": "1° de Abril",
    "AREA VERDE 1. RIO VALDIVIA CON RIO CALCURRUPE.": "Río Valdivia con Río Calcurrupe",
    "AREA VERDE 2. RIO VALDIVIA CON RIO ANGACHILLA.": "Río Valdivia con Río Angachilla",
    "AREA VERDE 3. RIO VALDIVIA.": "Río Valdivia",
    "AREA VERDE 4. RIO VALDIVIA CON RIO COLLICO.": "Río Valdivia con Río Collico",
    "AREA VERDE 5. RIO VALDIVIA CON RIO COLLICO.": "Río Valdivia con Río Collico",
    "AREA VERDE 6. RIO VALDIVIA.": "Río Valdivia",
    "AREA VERDE LO BLANCO 4": "Conjunto Lo Blanco",
    "AREA VERDE N° 1 CAVIAHUE": "Caviahue",
    "AREA VERDE N° 2 CAVIAHUE": "Caviahue",
    "AREA VERDE SKATEPARK Y CALISTENIA LO MARTINEZ": "Skatepark y calistenia Lo Martínez",
    "AREAS VERDES Y JUEGOS INFANTILES": "Áreas verdes y juegos infantiles",
    "CELESTIN FREINET (5 AREAS VERDES)": "Celestin Freinet",
    "CONJUNTO HABITACION LO BLANCO, AVP 1": "Conjunto Lo Blanco",
    "CONJUNTO HABITACION LO BLANCO, AVP 2": "Conjunto Lo Blanco",
    "CONJUNTO HABITACION LO BLANCO, AVP 3": "Conjunto Lo Blanco",
    "ESTACION MAQUINAS DE EJERCICIOS": "Estación de máquinas de ejercicio",
    "JARDINES CALLE PLAZA DE ARMAS": "Jardines de calle Plaza de Armas",
    "JUEGOS DE AGUA": "Juegos de agua",
    "MAGDALENA II AMPLIACION": "Magdalena II (ampliación)",
    "MIGUEL ANGEL ETAPA 1": "Miguel Ángel (etapa 1)",
    "MONOLITO CALLE C": "Monolito de calle C",
    "OBSERVATORIO 1 Y 2": "Observatorio",
    "PASEO PEATONAL L1, ALMIRANTE LATORRE": "Paseo peatonal Almirante Latorre",
    "PASEO PEATONAL L1, LA BANDERA": "Paseo peatonal La Bandera",
    "PASEO PEATONAL L2, LAS PARCELAS": "Paseo peatonal Las Parcelas",
    "PASEO PEATONAL L3, JUANITA": "Paseo peatonal Juanita",
    "PLAZA DE JUEGOS RAUL DEL CANTO": "Plaza de juegos Raúl del Canto",
    "SECTOR MAQUINAS DE EJERCICIO": "Máquinas de ejercicio",
    "TRIANGULO AV. LA SERENA": "Triángulo avenida La Serena",
    "VILLA CONCIERTO III, AREA VERDE GRAL ARRIAGADA": "Villa Concierto III, General Arriagada",
    "VILLA CONCIERTO III, AREA VERDE LAS TACAS": "Villa Concierto III, Las Tacas",
    "ZONA DE MAQUINAS IGNACIO CARRERA PINTO": "Máquinas de ejercicio Ignacio Carrera Pinto",
    "ZONA RECREATIVA EL BOSQUE": "Zona recreativa El Bosque",
    "ZONA RECREATIVA JUANITA": "Zona recreativa Juanita",
}
# Partes con el mismo nombre se unen si están a menos de esta distancia.
JOIN_METERS = 150
KX = math.cos(math.radians(-33.58)) * 111320
KY = 110900


def display_name(raw: str) -> str:
    raw = " ".join(raw.split())
    if raw in READABLE:
        return READABLE[raw]
    text = re.sub(r" \([a-g]\)$", "", raw)  # «San Matías VI (c)»
    text = re.sub(r" VI\.\d$", " VI", text)  # «José Donoso VI.2»
    text = re.sub(r",? AREA( VERDE)? N[°º] \d+$", "", text)
    text = re.sub(r"ETAPA III$", "III", text)
    match = re.fullmatch(r"(.+?)\. (ANTUMAPU [\dY ]+)", text)
    if match:
        place = match.group(2).replace("ANTUMAPU ", "").replace("Y", "y")
        return f"{legible(match.group(1))} (Antumapu {place})"
    return legible(text)


def slug(text: str) -> str:
    table = str.maketrans("áéíóúñü°", "aeiounu-")
    out = "".join(c if c.isalnum() else "-" for c in text.lower().translate(table))
    return "-".join(p for p in out.split("-") if p)


def simplify(ring, tolerance=1.2):
    """Douglas-Peucker en metros: quita puntos que no cambian la forma."""
    pts = [(lng * KX, lat * KY) for lng, lat in ring]

    def keep(a, b):
        (x1, y1), (x2, y2) = pts[a], pts[b]
        length = math.hypot(x2 - x1, y2 - y1)
        worst, at = 0.0, None
        for i in range(a + 1, b):
            x, y = pts[i]
            d = (abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / length
                 if length else math.hypot(x - x1, y - y1))
            if d > worst:
                worst, at = d, i
        return keep(a, at)[:-1] + keep(at, b) if worst > tolerance else [a, b]

    if len(ring) < 5:
        return ring
    half = max(range(len(pts)), key=lambda i: math.dist(pts[0], pts[i]))
    index = keep(0, half)[:-1] + keep(half, len(pts) - 1)
    return [ring[i] for i in index] if len(index) >= 4 else ring


def inside(lat, lng, ring) -> bool:
    result = False
    j = len(ring) - 1
    for i in range(len(ring)):
        (lat_i, lng_i), (lat_j, lng_j) = ring[i], ring[j]
        if (lat_i > lat) != (lat_j > lat) and lng < (lng_j - lng_i) * (lat - lat_i) / (lat_j - lat_i) + lng_i:
            result = not result
        j = i
    return result


def label_point(ring):
    """Punto interior más alejado del borde (grilla de 40 × 40)."""
    lats, lngs = [p[0] for p in ring], [p[1] for p in ring]
    best, best_d = None, -1.0
    for a in range(1, 40):
        lat = min(lats) + (max(lats) - min(lats)) * a / 40
        for b in range(1, 40):
            lng = min(lngs) + (max(lngs) - min(lngs)) * b / 40
            if not inside(lat, lng, ring):
                continue
            d = math.inf
            for i in range(len(ring)):
                (y1, x1), (y2, x2) = ring[i - 1], ring[i]
                x1, x2, px = x1 * KX, x2 * KX, lng * KX
                y1, y2, py = y1 * KY, y2 * KY, lat * KY
                dx, dy = x2 - x1, y2 - y1
                t = 0.0 if dx == dy == 0 else max(0, min(1, ((px - x1) * dx + (py - y1) * dy) / (dx * dx + dy * dy)))
                d = min(d, math.hypot(px - x1 - t * dx, py - y1 - t * dy))
            if d > best_d:
                best, best_d = (lat, lng), d
    if best is None:
        raise SystemExit("no se encontró un punto interior")
    return [round(best[0], 6), round(best[1], 6)]


def rings_of(geometry):
    polygons = [geometry["coordinates"]] if geometry["type"] == "Polygon" else geometry["coordinates"]
    rings = []
    for polygon in polygons:
        # Solo el contorno: los huecos (una multicancha dentro de la plaza)
        # no se dibujan, pero ya están descontados en Shape__Area.
        ring = simplify(polygon[0])
        ring = [[round(lat, 5), round(lng, 5)] for lng, lat in ring]
        rings.append(ring[:-1] if ring[0] == ring[-1] else ring)
    return [r for r in rings if len(r) >= 3]


def near(a, b) -> bool:
    return any(math.hypot((p[1] - q[1]) * KX, (p[0] - q[0]) * KY) < JOIN_METERS
               for r in a["rings"] for p in r for s in b["rings"] for q in s)


def main() -> None:
    features = json.loads((HERE / "areas-verdes.geojson").read_text())["features"]
    if len(features) != EXPECTED:
        raise SystemExit(f"se esperaban {EXPECTED} polígonos; llegaron {len(features)}")
    dropped, rows, groups = collections.Counter(), [], []
    for f in features:
        p = f["properties"]
        raw = " ".join((p["NOMBRE_A_V"] or "").split())
        why = ("sin nombre" if not raw
               else "vereda, bandejón o ciclovía" if CALLE.search(raw)
               else "jardín de un edificio" if EDIFICIO.search(raw) else "")
        name = "" if why else display_name(raw)
        rows.append([p["OBJECTID"], raw, p["SECTOR"] or "", p["SUPERFICIE"], p["Shape__Area"], name, why])
        if why:
            dropped[why] += 1
            continue
        part = {"name": name, "area": p["Shape__Area"], "parts": 1, "rings": rings_of(f["geometry"])}
        # Une con las partes ya vistas del mismo nombre que estén cerca.
        same = [g for g in groups if g["name"] == name and near(g, part)]
        for g in same:
            groups.remove(g)
            part["area"] += g["area"]
            part["parts"] += g["parts"]
            part["rings"] += g["rings"]
        groups.append(part)
    if dict(dropped) != EXPECTED_OUT:
        raise SystemExit(f"cambiaron las exclusiones: {dict(dropped)}")

    groups.sort(key=lambda g: -g["area"])
    used, items = collections.Counter(), []
    for g in groups:
        base = slug(g["name"])
        used[base] += 1
        # El marcador va en la parte más grande.
        biggest = max(g["rings"], key=lambda r: (max(p[0] for p in r) - min(p[0] for p in r))
                      * (max(p[1] for p in r) - min(p[1] for p in r)))
        items.append({
            "id": f"lp-verde-{base}" + (f"-{used[base]}" if used[base] > 1 else ""),
            "name": g["name"],
            "areaM2": max(10, round(g["area"] / 10) * 10),
            "parts": g["parts"],
            "label": label_point(biggest),
            "rings": g["rings"],
        })

    lines = [
        'import type { GreenArea } from "@/types";',
        "",
        "/**",
        " * Plazas, parques y otras áreas verdes de La Pintana: capa AREAS_VERDES de",
        " * GeoPintana (editada el 2026-11-23), de mayor a menor superficie. Archivo",
        " * generado por docs/fuentes/la-pintana-areas-verdes-2026-12/generar.py: no",
        " * se edita a mano.",
        " */",
        "export const greenAreas: GreenArea[] = [",
    ]
    for i in items:
        rings = json.dumps(i["rings"], separators=(",", ":"))
        lines.append(
            f'  {{ id: "{i["id"]}", name: {json.dumps(i["name"], ensure_ascii=False)}, areaM2: {i["areaM2"]}, '
            f'parts: {i["parts"]}, label: {json.dumps(i["label"])}, rings: {rings}, sourceId: "lp-geo-areas-verdes" }},'
        )
    lines += ["];", ""]
    OUT.write_text("\n".join(lines), encoding="utf-8")
    with (HERE / "areas-verdes.csv").open("w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["objectid", "nombre_original", "sector_capa", "superficie_declarada",
                    "superficie_dibujada", "nombre_publicado", "motivo_exclusion"])
        w.writerows(rows)
    print(f"{len(items)} áreas verdes ({EXPECTED - sum(dropped.values())} polígonos), "
          f"{sum(i['areaM2'] for i in items)} m² → {OUT}")
    print(dict(dropped))


if __name__ == "__main__":
    main()
