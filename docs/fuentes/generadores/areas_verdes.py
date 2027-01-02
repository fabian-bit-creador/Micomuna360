"""Plazas y parques de una comuna que no publica su propia capa.

    python3 docs/fuentes/generadores/areas_verdes.py <comuna> [originales]

Escribe green-areas.ts con las áreas verdes que OpenStreetMap dibuja con
nombre. Con los originales (carpeta `osm/`, archivos verde*.json) rehace antes
areas-verdes.geojson. Si la municipalidad publica una capa oficial, se usa esa,
como en La Pintana.

- Sin nombre no se publican: suelen ser jardines de un condominio o retazos, y
  el mapa de un vecino no dice si se puede entrar.
- Tampoco las marcadas como privadas.
- ajustes-areas-verdes.csv corrige un nombre o, si lo deja vacío, saca un área
  (bandejones, recintos); siempre con su motivo.
"""

import collections
import json
import math
import re
import sys

from comun import argumentos, dentro, encabezado, escribir, leer, limite, plano
from osm import KX, KY, elementos
from territorio import rotulo

# Partes con el mismo nombre se unen si están a menos de esta distancia.
JUNTAS_METROS = 150
TOLERANCIA_METROS = 1.2


def contornos(e: dict, nodos: dict, vias: dict) -> list[list[tuple[float, float]]]:
    """Anillos exteriores [lat, lng] de una vía o de una relación."""
    if e["type"] == "way":
        return [[(p["lat"], p["lon"]) for p in e["geometry"]]]
    tramos = [[nodos[n] for n in vias[m["ref"]]] for m in e.get("members", [])
              if m["type"] == "way" and m["role"] != "inner" and m["ref"] in vias]
    anillos = []
    while tramos:
        actual = tramos.pop()
        while actual[0] != actual[-1]:
            sigue = next((t for t in tramos if actual[-1] in (t[0], t[-1])), None)
            if sigue is None:
                return []
            tramos.remove(sigue)
            actual += sigue[1:] if sigue[0] == actual[-1] else sigue[-2::-1]
        anillos.append(actual)
    return anillos


def extraer(c, originales) -> None:
    anillo, areas = limite(c), {}
    for archivo in sorted((originales / "osm").glob("verde*.json")):
        todos = elementos(archivo)
        nodos = {e["id"]: (e["lat"], e["lon"]) for e in todos if e["type"] == "node"}
        vias = {e["id"]: e["nodes"] for e in todos if e["type"] == "way" and "nodes" in e}
        for e in todos:
            t = e.get("tags", {})
            if t.get("leisure") not in ("park", "garden") or not t.get("name") or t.get("access") in ("private", "no"):
                continue
            if e["type"] == "way" and "geometry" not in e:
                continue
            rings = contornos(e, nodos, vias)
            if rings and dentro(*medio(max(rings, key=superficie)), anillo):
                areas[f"{e['type']}/{e['id']}"] = (" ".join(t["name"].split()), rings)
    filas = [json.dumps({"type": "Feature", "properties": {"osm": k, "nombre": nombre},
                         "geometry": {"type": "MultiPolygon", "coordinates": [[[[round(x, 6), round(y, 6)] for y, x in r]] for r in rings]}},
                        ensure_ascii=False) for k, (nombre, rings) in sorted(areas.items())]
    c.respaldo("areas-verdes.geojson").write_text(
        '{"type": "FeatureCollection", "features": [\n' + ",\n".join(filas) + "\n]}\n", encoding="utf-8")


def medio(anillo) -> tuple[float, float]:
    return sum(p[0] for p in anillo) / len(anillo), sum(p[1] for p in anillo) / len(anillo)


def superficie(anillo) -> float:
    return abs(sum(a[1] * KX * b[0] * KY - b[1] * KX * a[0] * KY for a, b in zip(anillo, anillo[1:] + anillo[:1]))) / 2


def simplificar(anillo):
    """Douglas-Peucker en metros: quita puntos que no cambian la forma."""
    pts = [(lng * KX, lat * KY) for lat, lng in anillo]

    def quedan(a, b):
        (x1, y1), (x2, y2) = pts[a], pts[b]
        largo = math.hypot(x2 - x1, y2 - y1)
        peor, en = 0.0, None
        for i in range(a + 1, b):
            x, y = pts[i]
            d = (abs((y2 - y1) * x - (x2 - x1) * y + x2 * y1 - y2 * x1) / largo if largo
                 else math.hypot(x - x1, y - y1))
            if d > peor:
                peor, en = d, i
        return quedan(a, en)[:-1] + quedan(en, b) if peor > TOLERANCIA_METROS else [a, b]

    if len(anillo) < 5:
        return anillo
    medio = max(range(len(pts)), key=lambda i: math.dist(pts[0], pts[i]))
    indices = quedan(0, medio)[:-1] + quedan(medio, len(pts) - 1)
    return [anillo[i] for i in indices] if len(indices) >= 4 else anillo


def juntas(a, b) -> bool:
    return any(math.hypot((p[1] - q[1]) * KX, (p[0] - q[0]) * KY) < JUNTAS_METROS
               for r in a for p in r for s in b for q in s)


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    archivo = c.respaldo("ajustes-areas-verdes.csv")
    ajustes = {r["osm"]: r for r in leer(archivo)} if archivo.exists() else {}
    areas = json.loads(c.respaldo("areas-verdes.geojson").read_text(encoding="utf-8"))["features"]
    if viejos := set(ajustes) - {f["properties"]["osm"] for f in areas}:
        sys.exit(f"{archivo.name} nombra áreas que ya no están: {', '.join(sorted(viejos))}")

    grupos = []
    for f in areas:
        ajuste = ajustes.get(f["properties"]["osm"])
        nombre = ajuste["nombre"] if ajuste else f["properties"]["nombre"]
        if not nombre:
            continue
        if re.search(r"bandej[oó]n|condominio", plano(nombre)):
            sys.exit(f"Revisar {f['properties']['osm']} «{nombre}» en {archivo.name}")
        rings = [[(y, x) for x, y in p[0]] for p in f["geometry"]["coordinates"]]
        parte = {"nombre": nombre, "m2": sum(map(superficie, rings)), "partes": len(rings), "rings": rings}
        for g in [g for g in grupos if g["nombre"] == nombre and juntas(g["rings"], rings)]:
            grupos.remove(g)
            parte = {"nombre": nombre, "m2": parte["m2"] + g["m2"], "partes": parte["partes"] + g["partes"],
                     "rings": parte["rings"] + g["rings"]}
        grupos.append(parte)
    grupos.sort(key=lambda g: (-g["m2"], g["nombre"]))

    vistos, lineas = collections.Counter(), encabezado("GreenArea", [
        f"Plazas y parques con nombre de {c.nombre} en OpenStreetMap, de mayor a menor",
        "superficie.",
    ], "areas_verdes.py")
    lineas.append("export const greenAreas: GreenArea[] = [")
    for g in grupos:
        base = re.sub(r"[^a-z0-9]+", "-", plano(g["nombre"])).strip("-")
        vistos[base] += 1
        if vistos[base] > 1:
            base += f"-{vistos[base]}"
        dibujo = []
        for r in g["rings"]:
            s = [[round(y, 5), round(x, 5)] for y, x in simplificar(r)]
            dibujo.append(s[:-1] if s[0] == s[-1] else s)
        # El marcador va en la parte más grande.
        marca = list(rotulo(max(dibujo, key=superficie)))
        lineas.append(f"  {{ id: {json.dumps(c.id('verde', base))}, name: {json.dumps(g['nombre'], ensure_ascii=False)}, "
                      f"areaM2: {max(10, round(g['m2'] / 10) * 10)}, parts: {g['partes']}, label: {json.dumps(marca)}, "
                      f"rings: {json.dumps(dibujo, separators=(',', ':'))}, sourceId: \"osm-areas-verdes\" }},")
    lineas += ["];", ""]
    c.salida("green-areas.ts").write_text("\n".join(lineas), encoding="utf-8")
    print(f"{c.nombre}: {len(grupos)} áreas verdes con nombre, {sum(g['m2'] for g in grupos) / 10_000:.1f} hectáreas")


if __name__ == "__main__":
    main()
