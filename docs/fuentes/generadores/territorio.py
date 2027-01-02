"""Límite comunal y unidades vecinales de una comuna.

    python3 docs/fuentes/generadores/territorio.py <comuna> [originales]

Escribe boundary.ts y territory.ts. Con los originales rehace antes
limite.geojson y unidades-vecinales.geojson; ese paso necesita `shapely` y
`pyshp` (pip install shapely pyshp).

- Límite: División Político Administrativa 2023 de IDE Chile
  (limites-comunales-rm.geojson).
- Unidades vecinales: cubierta nacional del Ministerio de Desarrollo Social
  (unidades_vecinales_junio2026_v1.shp), que los municipios mantienen.

Se detiene si las unidades vecinales no cubren la comuna o si un nombre se
repite. El área que la capa marca «SIN DEF COMUNAL» no se publica.
"""

import json
import math
import re
import sys

from comun import argumentos, dentro, encabezado, escribir, uno

TOLERANCIA = 0.0001  # unos 10 metros: no cambia en qué unidad cae cada lugar
SIN_DEFINIR = "SIN DEF COMUNAL"


def extraer(c, originales) -> None:
    import shapefile
    import shapely
    from shapely.geometry import mapping, shape

    limites = json.loads(uno(originales, "limites-comunales-rm.geojson").read_text(encoding="utf-8"))
    propio = [f for f in limites["features"] if f["properties"]["CUT_COM"] == c.cut]
    if len(propio) != 1 or propio[0]["geometry"]["type"] != "Polygon":
        sys.exit(f"{c.nombre}: el límite no es un solo polígono")
    limite = shape(propio[0]["geometry"])

    capa = shapefile.Reader(str(uno(originales, "unidades_vecinales*.shp")), encoding="utf-8")
    formas, nombres = [], []
    for i, fila in enumerate(capa.iterRecords(fields=["t_com"])):
        if fila["t_com"] != c.cut:
            continue
        r = capa.record(i, fields=["uv_carto", "t_uv_nom"])
        formas.append(shape(capa.shape(i).__geo_interface__))
        nombres.append((r["uv_carto"].strip(), r["t_uv_nom"].strip()))
    union = shapely.union_all(formas)
    sobra = union.symmetric_difference(limite).area / limite.area
    if sobra > 0.005:
        sys.exit(f"{c.nombre}: las unidades vecinales y el límite difieren en {sobra:.1%}")

    def colección(ruta, elementos):
        """Una unidad por línea, para que un cambio se vea en la revisión."""
        filas = [
            json.dumps({"type": "Feature", "properties": p, "geometry": mapping(shapely.set_precision(g, 0.00001))},
                       ensure_ascii=False)
            for p, g in elementos
        ]
        ruta.write_text('{"type": "FeatureCollection", "features": [\n' + ",\n".join(filas) + "\n]}\n", encoding="utf-8")

    # Simplificación de la cubierta completa: los bordes compartidos entre
    # unidades vecinas siguen calzando.
    simples = shapely.coverage_simplify(formas, TOLERANCIA)
    orden = sorted(zip(nombres, simples), key=lambda t: clave(t[0][0]))
    colección(c.respaldo("unidades-vecinales.geojson"),
              [({"codigo": cod, "nombre": nom}, g) for (cod, nom), g in orden])
    colección(c.respaldo("limite.geojson"),
              [({"cut": c.cut, "comuna": c.nombre}, limite.simplify(0.00002))])


def clave(codigo: str):
    """A2 antes que A10; los números solos, en orden."""
    letra, n = re.fullmatch(r"(\D*)(\d*)", codigo).groups()
    return (letra, int(n or 0))


def anillo(geometria) -> list[tuple[float, float]]:
    if geometria["type"] != "Polygon":
        sys.exit(f"geometría inesperada: {geometria['type']}")
    puntos = [(round(lat, 5), round(lng, 5)) for lng, lat in geometria["coordinates"][0]]
    return puntos[:-1] if puntos[0] == puntos[-1] else puntos


def borde(lat, lng, puntos) -> float:
    k = math.cos(math.radians(lat))
    mejor = math.inf
    for i in range(len(puntos)):
        (ay, ax), (by, bx) = puntos[i - 1], puntos[i]
        ax, bx, px = ax * k, bx * k, lng * k
        dx, dy = bx - ax, by - ay
        t = 0.0 if dx == dy == 0 else max(0, min(1, ((px - ax) * dx + (lat - ay) * dy) / (dx * dx + dy * dy)))
        mejor = min(mejor, math.hypot(px - (ax + t * dx), lat - (ay + t * dy)))
    return mejor


def rotulo(puntos) -> tuple[float, float]:
    """Punto interior más alejado de los bordes, para que el rótulo no caiga
    fuera de un polígono con entrantes."""
    lats, lngs = [p[0] for p in puntos], [p[1] for p in puntos]
    mejor, mejor_d = None, -1.0
    pasos = 40
    for a in range(1, pasos):
        for b in range(1, pasos):
            lat = min(lats) + (max(lats) - min(lats)) * a / pasos
            lng = min(lngs) + (max(lngs) - min(lngs)) * b / pasos
            if dentro(lat, lng, puntos):
                d = borde(lat, lng, puntos)
                if d > mejor_d:
                    mejor, mejor_d = (lat, lng), d
    return round(mejor[0], 5), round(mejor[1], 5)


def superficie(puntos) -> float:
    lat0 = sum(p[0] for p in puntos) / len(puntos)
    k = math.cos(math.radians(lat0)) * 111.32
    s = 0.0
    for i in range(len(puntos)):
        (y1, x1), (y2, x2) = puntos[i - 1], puntos[i]
        s += (x1 * k) * (y2 * 110.57) - (x2 * k) * (y1 * 110.57)
    return abs(s) / 2


def legible(codigo: str, nombre: str) -> tuple[str, str, str]:
    """Código de la capa → (id, nombre, rótulo). «015» se publica como 15."""
    letra, n = re.fullmatch(r"([A-Z]*)(\d+)", codigo).groups()
    corto = f"{letra}{int(n)}"
    propio = "" if nombre == codigo else " " + nombre.title()
    return f"uv-{corto.lower()}", f"Unidad vecinal {corto}{propio}", f"UV {corto}"


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    leer = lambda nombre: json.loads(c.respaldo(nombre).read_text(encoding="utf-8"))["features"]

    limite = anillo(leer("limite.geojson")[0]["geometry"])
    lineas = encabezado("CommuneBoundary", [
        f"Límite comunal de {c.nombre}: División Político Administrativa 2023 de",
        "IDE Chile, en [lat, lng] con 5 decimales (≈1 m). Es referencial.",
    ], "territorio.py")
    lineas[0] = 'import type { CommuneBoundary } from "../types";'
    lineas += ["export const boundary: CommuneBoundary = {", '  sourceId: "cl-ide-limites",', "  coordinates: ["]
    lineas += [f"    [{lat}, {lng}]," for lat, lng in limite]
    lineas += ["  ],", "};", ""]
    c.salida("boundary.ts").write_text("\n".join(lineas), encoding="utf-8")

    unidades, resumen = [], []
    for f in leer("unidades-vecinales.geojson"):
        codigo, nombre = f["properties"]["codigo"], f["properties"]["nombre"]
        puntos = anillo(f["geometry"])
        if codigo == SIN_DEFINIR:
            resumen.append([codigo, "", len(puntos), f"{superficie(puntos):.3f}"])
            continue
        uid, largo, corto = legible(codigo, nombre)
        unidades.append({"id": uid, "name": largo, "shortName": corto, "label": rotulo(puntos), "ring": puntos})
        resumen.append([codigo, largo, len(puntos), f"{superficie(puntos):.3f}"])
    if len({u["id"] for u in unidades}) != len(unidades):
        sys.exit(f"{c.nombre}: unidades vecinales con el mismo nombre")
    lineas = encabezado("CommuneTerritory", [
        f"Unidades vecinales de {c.nombre}: cubierta nacional del Ministerio de",
        "Desarrollo Social (junio de 2026), en [lat, lng] con 5 decimales. La",
        "comuna no publica una capa de sectores.",
    ], "territorio.py")
    lineas[0] = 'import type { CommuneTerritory } from "../types";'
    lineas += ["export const territory: CommuneTerritory = {", '  sourceId: "cl-mds-unidades-vecinales",',
               "  sectors: [],", "  neighborhoodUnits: ["]
    for u in unidades:
        puntos = ", ".join(f"[{lat}, {lng}]" for lat, lng in u["ring"])
        lineas += ["    {", f'      id: "{u["id"]}",', f'      name: "{u["name"]}",',
                   f'      shortName: "{u["shortName"]}",',
                   f"      label: [{u['label'][0]}, {u['label'][1]}],", f"      ring: [{puntos}],", "    },"]
    lineas += ["  ],", "};", ""]
    c.salida("territory.ts").write_text("\n".join(lineas), encoding="utf-8")
    escribir(c.respaldo("unidades-vecinales.csv"), ["codigo", "nombre_publicado", "puntos", "superficie_km2"], resumen)

    lats, lngs = [p[0] for p in limite], [p[1] for p in limite]
    print(f"{c.nombre}: {len(limite)} puntos de límite; {len(unidades)} unidades vecinales, "
          f"{sum(len(u['ring']) for u in unidades)} puntos; rectángulo sur {min(lats)} norte {max(lats)} "
          f"oeste {min(lngs)} este {max(lngs)}")


if __name__ == "__main__":
    main()
