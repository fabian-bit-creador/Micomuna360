"""Lectura de los extractos de OpenStreetMap (ODbL) que usan los generadores.

Se bajan con `capturar.py` a la carpeta `osm/` de los originales, con un
archivo por comuna o más:

- calles*.json: calles con nombre, para escribir bien una dirección y saber en
  qué calle está un punto;
- comercio*.json: farmacias, bancos, supermercados, correos;
- centros-comerciales*.json: malls y centros comerciales con su contorno;
- verde*.json: parques y plazas con su contorno.
"""

import json
import math
import re
import sys
from pathlib import Path

import nombres
from comun import plano

TIPOS = {"avenida": "Avenida", "av": "Avenida", "avda": "Avenida", "pasaje": "Pasaje", "psje": "Pasaje",
         "pje": "Pasaje", "camino": "Camino", "calle": ""}
KX, KY = 92_500, 111_000
# Más lejos que esto de su calle, la dirección o el punto están mal.
LEJOS = 150


def elementos(carpeta: Path, patron: str) -> list[dict]:
    """Elementos de todos los archivos que calzan, sin repetir los del borde."""
    archivos = sorted(Path(carpeta).glob(patron))
    if not archivos:
        sys.exit(f"Falta {patron} en {carpeta}: bájalo con capturar.py")
    vistos = {}
    for archivo in archivos:
        for e in json.loads(archivo.read_text(encoding="utf-8"))["elements"]:
            vistos.setdefault((e["type"], e["id"]), e)
    return list(vistos.values())


def punto(e: dict) -> tuple[float, float]:
    """Nodo, o centro de una vía o relación."""
    c = e if "lat" in e else e["center"]
    return c["lat"], c["lon"]


def partir(calle: str) -> tuple[str, str]:
    """«Av. Concha y Toro» → («Avenida», «Concha y Toro»)."""
    primera, _, resto = calle.strip().partition(" ")
    tipo = TIPOS.get(plano(primera).strip("."))
    return ("", calle.strip()) if tipo is None or not resto else (tipo, resto.strip())


def clave(calle: str) -> str:
    """«AV. CONCHA Y TORO» y «Avenida Concha y Toro» dan lo mismo."""
    return " ".join(re.sub(r"[^a-z0-9 ]+", " ", plano(partir(calle)[1])).split())


def _al_segmento(y: float, x: float, a: tuple[float, float], b: tuple[float, float]) -> float:
    ax, ay, bx, by = a[1] * KX, a[0] * KY, b[1] * KX, b[0] * KY
    px, py = x * KX, y * KY
    dx, dy = bx - ax, by - ay
    t = 0.0 if dx == dy == 0 else max(0.0, min(1.0, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy)))
    return math.hypot(px - ax - t * dx, py - ay - t * dy)


class Calles:
    """Calles con nombre de OpenStreetMap alrededor de una comuna."""

    def __init__(self, carpeta: Path, caja: tuple[float, float, float, float]):
        sur, oeste, norte, este = caja
        self.lineas: list[tuple[str, list[tuple[float, float]]]] = []
        for e in elementos(carpeta, "calles*.json"):
            linea = [(p["lat"], p["lon"]) for p in e["geometry"]]
            if any(sur <= y <= norte and oeste <= x <= este for y, x in linea):
                self.lineas.append((e["tags"]["name"], linea))

    def cerca(self, lat: float, lng: float, hasta: float) -> list[tuple[float, str]]:
        """Calles a menos de `hasta` metros, de la más cercana a la más lejana."""
        my, mx = hasta / KY, hasta / KX
        mejor: dict[str, float] = {}
        for nombre, linea in self.lineas:
            for a, b in zip(linea, linea[1:]):
                if (min(a[0], b[0]) - my > lat or max(a[0], b[0]) + my < lat
                        or min(a[1], b[1]) - mx > lng or max(a[1], b[1]) + mx < lng):
                    continue
                d = _al_segmento(lat, lng, a, b)
                if d <= hasta and d < mejor.get(nombre, math.inf):
                    mejor[nombre] = d
        return sorted((d, n) for n, d in mejor.items())

    def metros_hasta(self, calle: str, lat: float, lng: float) -> float:
        """Distancia del punto a la calle de ese nombre; infinito si no existe."""
        buscada = clave(calle)
        return min((_al_segmento(lat, lng, a, b) for nombre, linea in self.lineas if clave(nombre) == buscada
                    for a, b in zip(linea, linea[1:])), default=math.inf)

    def direccion(self, cruda: str, lat: float, lng: float) -> tuple[str, str]:
        """Dirección legible, con la calle como la escribe OpenStreetMap, y una
        nota si la calle no aparece o pasa lejos del punto."""
        propuesta = nombres.direccion(cruda)
        calle, sep, resto = propuesta.partition(" N° ")
        tipo, nucleo = partir(calle)
        resto = re.sub(r"^(\d+), ([A-Z])$", r"\1-\2", resto)
        cerca = [n for _, n in self.cerca(lat, lng, LEJOS) if clave(n) == clave(calle)]
        if cerca:
            tipo_osm, nucleo_osm = partir(cerca[0])
            tildes = lambda s: sum(ord(x) > 127 for x in s)
            nucleo = nucleo_osm if tildes(nucleo_osm) >= tildes(nucleo) else nucleo
            tipo = tipo or ("Avenida" if tipo_osm == "Avenida" else "")
            nota = ""
        else:
            d = self.metros_hasta(calle, lat, lng)
            nota = "La calle no aparece con ese nombre en OpenStreetMap" if d == math.inf else f"El punto queda a {d:.0f} m de esa calle"
        return " ".join(filter(None, (tipo, nucleo))) + sep + resto, nota
