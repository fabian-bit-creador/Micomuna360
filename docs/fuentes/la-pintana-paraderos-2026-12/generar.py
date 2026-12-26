"""Genera src/data/communes/la-pintana/bus-network.ts (paraderos y micros).

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-paraderos-2026-12/generar.py

Con el archivo original de DTPM rehace antes los extractos:
    python3 .../generar.py <GTFS_AAAAMMDD.zip>

Se detiene si cambia la cantidad de paraderos, si alguno queda sin
recorridos o si aparece un destino sin nombre legible definido aquí.
"""

import csv
import io
import json
import re
import sys
import zipfile
from pathlib import Path

HERE = Path(__file__).parent
OUT = Path("src/data/communes/la-pintana/bus-network.ts")
BOUNDARY = Path("src/data/communes/la-pintana/boundary.ts")
STOPS = HERE / "paraderos.csv"
LINES = HERE / "recorridos.csv"
EXPECTED_STOPS = 391
EXPECTED_LINES = 88

# Letrero en el archivo → destino legible. «(M)» es estación de Metro y «©»,
# recorrido circular (vuelve al punto de partida).
DESTINATIONS = {
    "(M) B. De La Florida": "Metro Bellavista de La Florida",
    "(M) Bio Bio": "Metro Bío Bío",
    "(M) Elisa Correa": "Metro Elisa Correa",
    "(M) Hospital Sotero Del Rio": "Metro Hospital Sótero del Río",
    "(M) La Cisterna": "Metro La Cisterna",
    "(M) La Moneda": "Metro La Moneda",
    "(M) Lo Ovalle": "Metro Lo Ovalle",
    "(M) Plaza Puente Alto": "Metro Plaza de Puente Alto",
    "(M) Santa Ana": "Metro Santa Ana",
    "Alameda": "Alameda",
    "Angelmo": "Angelmó",
    "Av. Recoleta": "avenida Recoleta",
    "Av. Santa Rosa": "avenida Santa Rosa",
    "Bajos De Mena": "Bajos de Mena",
    "Centro": "Centro de Santiago",
    "Diego Portales": "Diego Portales",
    "El Castillo": "El Castillo",
    "El Volcan": "El Volcán",
    "Estacion Lo Blanco": "Estación Lo Blanco",
    "Gabriela": "Gabriela",
    "Huechuraba": "Huechuraba",
    "La Pintana": "La Pintana",
    "La Vara": "La Vara",
    "Lo Blanco": "Lo Blanco",
    "Mall Alto Las Condes": "Mall Alto Las Condes",
    "Mall Costanera Center": "Costanera Center",
    "Mapocho": "Mapocho",
    "Pablo De Rokha": "Pablo de Rokha",
    "Pedro Fontova": "Pedro Fontova",
    "Pie Andino": "Pie Andino",
    "Plaza San Bernardo": "Plaza de San Bernardo",
    "Puente Alto": "Puente Alto",
    "San Francisco": "San Francisco",
    "Santa Rosa P.43": "Santa Rosa, paradero 43",
    "Santiago": "Santiago",
    "Santo Tomas": "Santo Tomás",
    "Sargento Menadier": "Sargento Menadier",
    "Villa Chiloe": "Villa Chiloé",
    "Villa La Estrella": "Villa La Estrella",
    "Villa Los Aromos": "Villa Los Aromos",
    "Villa Padre Hurtado": "Villa Padre Hurtado",
    "Vitacura": "Vitacura",
    "© (M) Lo Ovalle - Lo Blanco": "circular Metro Lo Ovalle - Lo Blanco",
    "© Angelmo - La Pintana": "circular Angelmó - La Pintana",
    "© El Castillo - (M) B. De La Florida": "circular El Castillo - Metro Bellavista de La Florida",
    "© El Castillo - (M) Copa Lo Martinez": "circular El Castillo - Metro Copa Lo Martínez",
    "© El Retiro - (M) Santa Rosa": "circular El Retiro - Metro Santa Rosa",
    "© El Volcan - (M) Santa Rosa": "circular El Volcán - Metro Santa Rosa",
    "© La Pintana - La Granja": "circular La Pintana - La Granja",
    "© Poblacion Valle Nevado - San Francisco": "circular Población Valle Nevado - San Francisco",
    "© Puente Alto - (M) Santa Rosa": "circular Puente Alto - Metro Santa Rosa",
    "© Santa Margarita - Lo Blanco": "circular Santa Margarita - Lo Blanco",
    "© Villa Los Aromos - (M) Vicente Valdes": "circular Villa Los Aromos - Metro Vicente Valdés",
}


def inside(lat, lng, ring) -> bool:
    result = False
    j = len(ring) - 1
    for i in range(len(ring)):
        (lat_i, lng_i), (lat_j, lng_j) = ring[i], ring[j]
        if (lat_i > lat) != (lat_j > lat) and lng < (lng_j - lng_i) * (lat - lat_i) / (lat_j - lat_i) + lng_i:
            result = not result
        j = i
    return result


def extract(archive: str) -> None:
    """Deja solo los paraderos dentro del límite comunal y qué recorridos se
    detienen en cada uno. El original pesa 13 MB y no se guarda."""
    ring = [(float(a), float(b)) for a, b in re.findall(r"\[(-33\.\d+), (-70\.\d+)\]", BOUNDARY.read_text())]
    z = zipfile.ZipFile(archive)

    def read(name):
        return csv.DictReader(io.TextIOWrapper(z.open(name), encoding="utf-8-sig"))

    stops = {
        r["stop_id"]: r for r in read("stops.txt")
        if r["stop_lat"].strip() and inside(float(r["stop_lat"]), float(r["stop_lon"]), ring)
    }
    trips = {r["trip_id"]: (r["route_id"], r["trip_headsign"], r["service_id"]) for r in read("trips.txt")}
    found: dict[tuple[str, str, str], set[str]] = {}
    for r in read("stop_times.txt"):
        if r["stop_id"] in stops:
            route, to, service = trips[r["trip_id"]]
            found.setdefault((r["stop_id"], route, to), set()).add(service)

    with open(STOPS, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["codigo", "nombre", "lat", "lng"])
        for code, r in sorted(stops.items()):
            w.writerow([code, r["stop_name"], f"{float(r['stop_lat']):.6f}", f"{float(r['stop_lon']):.6f}"])
    with open(LINES, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["paradero", "recorrido", "letrero", "dias"])
        for (code, route, to), days in sorted(found.items()):
            w.writerow([code, route, to, "".join(d for d in "LSD" if d in days)])


def route_key(route: str):
    letter, number, suffix = re.fullmatch(r"([A-Z]?)(\d+)([A-Za-z]?)", route).groups()
    return (letter, int(number), suffix)


def main() -> None:
    if len(sys.argv) == 2:
        extract(sys.argv[1])
    with open(STOPS, encoding="utf-8") as f:
        stops = list(csv.DictReader(f))
    with open(LINES, encoding="utf-8") as f:
        rows = list(csv.DictReader(f))

    days: dict[tuple[str, str], set[str]] = {}
    for r in rows:
        if r["letrero"] not in DESTINATIONS:
            raise SystemExit(f"destino sin nombre legible: {r['letrero']!r}")
        days.setdefault((r["recorrido"], r["letrero"]), set()).update(r["dias"])
    order = sorted(days, key=lambda k: (route_key(k[0]), DESTINATIONS[k[1]]))
    index = {k: i for i, k in enumerate(order)}
    if len(stops) != EXPECTED_STOPS or len(order) != EXPECTED_LINES:
        raise SystemExit(f"llegaron {len(stops)} paraderos y {len(order)} recorridos con destino")
    at: dict[str, list[int]] = {}
    for r in rows:
        at.setdefault(r["paradero"], []).append(index[(r["recorrido"], r["letrero"])])
    empty = [s["codigo"] for s in stops if s["codigo"] not in at]
    if empty:
        raise SystemExit(f"paraderos sin recorridos: {empty}")
    for key, value in days.items():
        if value not in ({"L", "S", "D"}, {"L"}):
            raise SystemExit(f"días de servicio no previstos: {key} {value}")

    def text(value):
        return json.dumps(value, ensure_ascii=False)

    lines = [
        'import type { BusNetwork } from "@/types";',
        "",
        "/**",
        " * Paraderos de La Pintana y los recorridos que se detienen en cada uno,",
        " * según el programa oficial de Red Movilidad (GTFS de DTPM del 2026-12-26).",
        " * `lines` de cada paradero son posiciones de la lista de recorridos.",
        " * Archivo generado por docs/fuentes/la-pintana-paraderos-2026-12/generar.py:",
        " * no se edita a mano.",
        " */",
        "export const busNetwork: BusNetwork = {",
        '  sourceId: "dtpm-gtfs",',
        "  lines: [",
    ]
    for route, to in order:
        only = ", weekdaysOnly: true" if days[(route, to)] == {"L"} else ""
        lines.append(f"    {{ route: {text(route)}, to: {text(DESTINATIONS[to])}{only} }},")
    lines += ["  ],", "  stops: ["]
    for s in stops:
        code = s["codigo"]
        if not s["nombre"].startswith(f"{code}-"):
            raise SystemExit(f"nombre de paradero inesperado: {s['nombre']}")
        name = " ".join(s["nombre"][len(code) + 1:].split())
        lines.append(
            f"    {{ code: {text(code)}, name: {text(name)}, lat: {float(s['lat'])}, "
            f"lng: {float(s['lng'])}, lines: {text(sorted(set(at[code])))} }},"
        )
    lines += ["  ],", "};", ""]
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"{len(stops)} paraderos, {len({r for r, _ in order})} recorridos → {OUT}")


if __name__ == "__main__":
    main()
