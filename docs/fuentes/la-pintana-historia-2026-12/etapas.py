"""Lee en el plano «Etapas del Poblamiento» qué color cubre cada población.

Uso (desde la raíz del repositorio, requiere Pillow):
    python3 docs/fuentes/la-pintana-historia-2026-12/etapas.py <figura4.png>

`figura4.png` es la imagen de la Figura 4 (3270 × 2834 píxeles) de la Memoria
Explicativa MPRMS-117 La Platina, extraída del PDF con `pdfimages`. El
plano no trae coordenadas: se calza con 11 puntos reconocibles y un ajuste
lineal por mínimos cuadrados. Escribe etapas.csv con el porcentaje de cada
color; la regla que asigna la etapa está en generar.py.
"""

import collections
import colorsys
import csv
import json
import math
import sys
from pathlib import Path

HERE = Path(__file__).parent
SIZE = (3270, 2834)
# (metros al este y al norte del origen) → (píxel de la figura a media escala)
CONTROL = [
    ((-1662, 3885), (367, 57)), ((596, 3354), (722, 157)), ((2294, 3814), (1000, 87)),
    ((2461, 3111), (1024, 205)), ((2954, -1295), (1060, 932)), ((924, -1625), (745, 970)),
    ((786, -4152), (713, 1388)), ((-718, -4119), (471, 1372)), ((-844, -3472), (446, 1273)),
    ((-574, -2208), (497, 1063)), ((-3145, -1937), (101, 1001)),
]
LAT0, LNG0 = -33.59, -70.637
KX, KY = math.cos(math.radians(LAT0)) * 111320, 110900
MAX_RESIDUAL = 55  # metros
STAGES = ["1946-1961", "1962-1978", "1979-1989", "1990-2006", "blanco"]


def solve(a, b):
    m = [row[:] + [v] for row, v in zip(a, b)]
    for i in range(3):
        p = max(range(i, 3), key=lambda r: abs(m[r][i]))
        m[i], m[p] = m[p], m[i]
        for r in range(3):
            if r != i:
                f = m[r][i] / m[i][i]
                m[r] = [x - f * y for x, y in zip(m[r], m[i])]
    return [m[i][3] / m[i][i] for i in range(3)]


def fit(axis):
    a, b = [[0.0] * 3 for _ in range(3)], [0.0] * 3
    for (x, y), pixel in CONTROL:
        v = (x, y, 1)
        for i in range(3):
            b[i] += v[i] * pixel[axis] * 2
            for j in range(3):
                a[i][j] += v[i] * v[j]
    return solve(a, b)


def stage_of(color):
    """Etapa según el tono: el plano tiene una trama que altera el color."""
    low, high = min(color), max(color)
    if high < 90:
        return None
    if high - low < 36:
        return "blanco" if low > 205 else None
    hue = colorsys.rgb_to_hls(*(c / 255 for c in color))[0] * 360
    if 250 <= hue <= 300:
        return "1946-1961"
    if hue <= 13 or hue >= 340:
        return "1962-1978"
    if 17 <= hue <= 43:
        return "1979-1989"
    if 48 <= hue <= 72:
        return "1990-2006"
    return None


def inside(x, y, ring):
    result, j = False, len(ring) - 1
    for i in range(len(ring)):
        (xi, yi), (xj, yj) = ring[i], ring[j]
        if (yi > y) != (yj > y) and x < (xj - xi) * (y - yi) / (yj - yi) + xi:
            result = not result
        j = i
    return result


def main() -> None:
    from PIL import Image

    image = Image.open(sys.argv[1]).convert("RGB")
    if image.size != SIZE:
        raise SystemExit(f"la figura mide {image.size}; se esperaba {SIZE}")
    ax, ay = fit(0), fit(1)

    def pixel(x, y):
        return ax[0] * x + ax[1] * y + ax[2], ay[0] * x + ay[1] * y + ay[2]

    scale = math.hypot(ax[0], ay[0])
    residuals = [math.dist(pixel(*ground), (2 * p[0], 2 * p[1])) / scale for ground, p in CONTROL]
    if max(residuals) > MAX_RESIDUAL:
        raise SystemExit(f"el ajuste se desvía {max(residuals):.0f} m")

    rows = []
    for f in json.loads((HERE / "poblaciones.geojson").read_text())["features"]:
        g = f["geometry"]
        polygons = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        count = collections.Counter()
        for polygon in polygons:
            ring = [((lng - LNG0) * KX, (lat - LAT0) * KY) for lng, lat in polygon[0]]
            xs, ys = [p[0] for p in ring], [p[1] for p in ring]
            step = max(6, min(25, math.sqrt((max(xs) - min(xs)) * (max(ys) - min(ys))) / 40))
            y = min(ys)
            while y < max(ys):
                x = min(xs)
                while x < max(xs):
                    if inside(x, y, ring):
                        px, py = pixel(x, y)
                        if 0 <= px < SIZE[0] and 0 <= py < SIZE[1]:
                            count[stage_of(image.getpixel((int(px), int(py))))] += 1
                    x += step
                y += step
        total = sum(n for k, n in count.items() if k)
        rows.append([f["properties"]["N"], f["properties"]["NOMBRE"], total,
                     *(round(100 * count[s] / total) if total else 0 for s in STAGES)])
    with open(HERE / "etapas.csv", "w", newline="", encoding="utf-8") as out:
        w = csv.writer(out, lineterminator="\n")
        w.writerow(["n", "poblacion", "muestras", *STAGES])
        w.writerows(rows)
    print(f"{len(rows)} poblaciones; ajuste con {min(residuals):.0f} a {max(residuals):.0f} m de diferencia")


if __name__ == "__main__":
    main()
