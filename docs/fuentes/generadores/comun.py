"""Piezas comunes de los generadores de datos por comuna.

Cada generador recibe la comuna por su nombre de ruta (`puente-alto`) y toma
de `comunas.json` su código único territorial (CUT), su prefijo y la carpeta
donde quedan los respaldos. Con una carpeta de originales rehace antes los
extractos; sin ella, trabaja solo con lo que ya está en el repositorio:

    python3 docs/fuentes/generadores/<generador>.py <comuna> [originales]

Para probar una comuna nueva sin tocar el repositorio se agrega
`--ensayo <carpeta>`: los extractos y los datasets quedan ahí.

Los originales se bajan con `descargar.py`, que comprueba su huella SHA-256.
"""

import csv
import io
import json
import math
import re
import sys
import unicodedata
from dataclasses import dataclass
from pathlib import Path

HERE = Path(__file__).resolve().parent
FUENTES = HERE.parent
ROOT = FUENTES.parents[1]
REGION = "13"


@dataclass(frozen=True)
class Comuna:
    slug: str
    nombre: str
    cut: str
    prefijo: str
    respaldos: Path
    salidas: Path

    def respaldo(self, archivo: str) -> Path:
        """Extracto de la comuna que queda en el repositorio."""
        return self.respaldos / archivo

    def salida(self, archivo: str) -> Path:
        """Dataset en TypeScript que lee el sitio."""
        return self.salidas / archivo

    def id(self, tipo: str, codigo: str) -> str:
        return f"{self.prefijo}-{tipo}-{codigo}"


def registro() -> dict[str, dict]:
    return json.loads((HERE / "comunas.json").read_text(encoding="utf-8"))


def comuna(slug: str, respaldos: Path | None = None, salidas: Path | None = None) -> Comuna:
    datos = registro().get(slug)
    if not datos:
        sys.exit(f"«{slug}» no está en comunas.json: {', '.join(registro())}")
    return Comuna(
        slug=slug,
        nombre=datos["nombre"],
        cut=datos["cut"],
        prefijo=datos["prefijo"],
        respaldos=respaldos or FUENTES / datos["respaldo"],
        salidas=salidas or ROOT / "src/data/communes" / slug,
    )


def varias() -> tuple[list[Comuna], Path | None]:
    """Una o varias comunas separadas por coma y, si viene, carpeta con los
    originales. Con `--ensayo <carpeta>` todo se escribe ahí (en una carpeta
    por comuna si son varias) y el repositorio no cambia."""
    args = sys.argv[1:]
    ensayo = None
    if "--ensayo" in args:
        i = args.index("--ensayo")
        ensayo = Path(args[i + 1]).resolve()
        del args[i : i + 2]
    if not 1 <= len(args) <= 2:
        sys.exit(f"uso: {Path(sys.argv[0]).name} <comuna> [carpeta de originales] [--ensayo carpeta]")
    pedidas = args[0].split(",")
    lista = []
    for slug in pedidas:
        destino = ensayo / slug if ensayo and len(pedidas) > 1 else ensayo
        c = comuna(slug, destino, destino)
        c.respaldos.mkdir(parents=True, exist_ok=True)
        c.salidas.mkdir(parents=True, exist_ok=True)
        lista.append(c)
    return lista, Path(args[1]).resolve() if len(args) == 2 else None


def argumentos() -> tuple[Comuna, Path | None]:
    """Lo mismo que `varias`, para los generadores que trabajan una comuna."""
    lista, originales = varias()
    if len(lista) != 1:
        sys.exit("Este generador trabaja una comuna a la vez")
    return lista[0], originales


# --- Lectura y escritura ---------------------------------------------------


def texto(ruta: Path) -> str:
    crudo = Path(ruta).read_bytes()
    try:
        return crudo.decode("utf-8-sig")
    except UnicodeDecodeError:
        return crudo.decode("latin1")


def leer(ruta: Path) -> list[dict]:
    """Tabla completa en memoria: un CSV, con su codificación y separador
    detectados, o la primera hoja de un .xlsx (necesita openpyxl)."""
    if Path(ruta).suffix.lower() == ".xlsx":
        from openpyxl import load_workbook

        celdas = load_workbook(ruta, read_only=True, data_only=True).worksheets[0].iter_rows(values_only=True)
        titulos = [str(t) for t in next(celdas)]
        limpio = lambda v: "" if v is None else str(int(v)) if isinstance(v, float) and v.is_integer() else str(v)
        return [dict(zip(titulos, map(limpio, fila))) for fila in celdas if any(v is not None for v in fila)]
    t = texto(ruta)
    sep = max(";,|", key=t.split("\n", 1)[0].count)
    return list(csv.DictReader(io.StringIO(t), delimiter=sep))


def filas(ruta: Path, sep: str):
    """CSV grande, fila por fila."""
    with open(ruta, encoding="utf-8-sig", errors="replace", newline="") as f:
        yield from csv.DictReader(f, delimiter=sep)


def escribir(ruta: Path, encabezado: list[str], datos) -> None:
    with open(ruta, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(encabezado)
        w.writerows(datos)


def uno(carpeta: Path, patron: str) -> Path:
    encontrados = sorted(carpeta.glob(patron))
    if len(encontrados) != 1:
        sys.exit(f"Se esperaba un archivo {patron} en {carpeta} y hay {len(encontrados)}")
    return encontrados[0]


def a_ts(valor) -> str:
    """Valor en una línea, con las claves sin comillas."""
    return re.sub(r'"(\w+)":', r"\1:", json.dumps(valor, ensure_ascii=False))


def encabezado(tipo: str, que: list[str], generador: str) -> list[str]:
    """Primeras líneas de un dataset generado."""
    return [
        f'import type {{ {tipo} }} from "@/types";',
        "",
        "/**",
        *(f" * {linea}" for linea in que),
        f" * Archivo generado por docs/fuentes/generadores/{generador}: no se edita a",
        " * mano.",
        " */",
    ]


# --- Números y textos ------------------------------------------------------


def numero(valor: str | None) -> float | None:
    valor = (valor or "").strip().replace(",", ".")
    return float(valor) if re.fullmatch(r"-?\d+(\.\d+)?", valor) else None


def plano(valor: str) -> str:
    """Sin tildes y en minúsculas, para ordenar y comparar."""
    sin = "".join(c for c in unicodedata.normalize("NFD", valor) if not unicodedata.combining(c))
    return re.sub(r"\s+", " ", sin).strip().lower()


# --- Geometría -------------------------------------------------------------


def dentro(lat: float, lng: float, anillo: list[tuple[float, float]]) -> bool:
    resultado = False
    j = len(anillo) - 1
    for i in range(len(anillo)):
        (lat_i, lng_i), (lat_j, lng_j) = anillo[i], anillo[j]
        if (lat_i > lat) != (lat_j > lat) and lng < (lng_j - lng_i) * (lat - lat_i) / (lat_j - lat_i) + lng_i:
            resultado = not resultado
        j = i
    return resultado


def metros(a: tuple[float, float], b: tuple[float, float]) -> float:
    """Distancia en línea recta entre dos puntos [lat, lng] de la región."""
    return math.hypot((a[0] - b[0]) * 111_000, (a[1] - b[1]) * 92_500)


def limite(c: Comuna) -> list[tuple[float, float]]:
    """Anillo del límite comunal que ya usa el sitio."""
    ts = c.salida("boundary.ts").read_text(encoding="utf-8")
    puntos = re.findall(r"\[(-\d+\.\d+), (-\d+\.\d+)\]", ts)
    if len(puntos) < 20:
        sys.exit(f"{c.nombre}: genera antes el límite con territorio.py")
    return [(float(a), float(b)) for a, b in puntos]


def fuera_por(lat: float, lng: float, anillo: list[tuple[float, float]]) -> float:
    """Metros hasta el límite; 0 si el punto está dentro."""
    if dentro(lat, lng, anillo):
        return 0.0
    kx, ky = 92_500, 111_000
    mejor = math.inf
    for (a_lat, a_lng), (b_lat, b_lng) in zip(anillo, anillo[1:] + anillo[:1]):
        ax, ay = (a_lng - lng) * kx, (a_lat - lat) * ky
        bx, by = (b_lng - lng) * kx, (b_lat - lat) * ky
        dx, dy = bx - ax, by - ay
        largo = dx * dx + dy * dy
        t = max(0.0, min(1.0, -(ax * dx + ay * dy) / largo)) if largo else 0.0
        mejor = min(mejor, math.hypot(ax + t * dx, ay + t * dy))
    return mejor
