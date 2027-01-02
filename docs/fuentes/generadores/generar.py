"""Corre en orden todos los generadores de una comuna.

    python3 docs/fuentes/generadores/generar.py <comuna> [originales] [--ensayo carpeta]

Sin originales rehace los datasets desde los extractos del repositorio: sirve
para comprobar que siguen dando lo mismo. Con originales rehace antes los
extractos. Con `--ensayo` todo queda en otra carpeta y el repositorio no cambia.

Un generador se detiene cuando hay algo que leer (un nombre, una dirección, un
punto dudoso) y deja la propuesta en su CSV. Los que dependen de él
esperan; el resto sigue. Se corrige el CSV y se vuelve a correr. Al final queda la
lista de lo que está listo y lo que falta.
"""

import subprocess
import sys
import time
from pathlib import Path

from comun import comuna

AQUI = Path(__file__).resolve().parent

# Generador y los que tienen que haber terminado antes.
PASOS: list[tuple[str, list[str]]] = [
    ("territorio", []),
    ("paraderos", ["territorio"]),
    ("salud", ["territorio"]),
    ("jardines", ["territorio"]),
    ("colegios", ["territorio"]),
    ("resultados", ["colegios"]),
    ("categorias", ["colegios"]),
    ("sitios", ["colegios"]),
    ("cupos", ["sitios"]),
    ("egresados", ["colegios"]),
    ("tecnicos", ["colegios"]),
    ("indicadores", ["colegios"]),
    ("balance", []),
    ("areas_verdes", ["territorio"]),
    ("bip", ["paraderos"]),
    ("comercio", ["bip"]),
    ("presupuesto", []),
]


def main() -> None:
    args = sys.argv[1:]
    if not args or args[0].startswith("-"):
        sys.exit("uso: generar.py <comuna> [originales] [--ensayo carpeta]")
    con_originales = len(args) > 1 and not args[1].startswith("--")
    pasos = [
        (nombre, antes)
        for nombre, antes in PASOS
        # sitios.py abre cada sitio web: solo al renovar. El presupuesto se carga
        # aparte, cuando la municipalidad publica balances con texto.
        if (nombre != "sitios" or con_originales)
        and (nombre != "presupuesto" or comuna(args[0]).respaldo("presupuesto-ejecucion.csv").exists())
    ]
    estado: dict[str, str] = {"sitios": "listo"} if not con_originales else {}
    for nombre, antes in pasos:
        esperan = [a for a in antes if estado.get(a) != "listo"]
        if esperan:
            estado[nombre] = f"espera a {', '.join(esperan)}"
            continue
        inicio = time.time()
        r = subprocess.run([sys.executable, AQUI / f"{nombre}.py", *args], capture_output=True, text=True)
        detalle = (r.stdout + r.stderr).strip().splitlines() or [""]
        estado[nombre] = "listo" if r.returncode == 0 else detalle[-1]
        print(f"{'✓' if r.returncode == 0 else '✗'} {nombre} ({time.time() - inicio:.0f} s): {detalle[-1]}", flush=True)
    faltan = {n: e for n, e in estado.items() if e != "listo"}
    print(f"\n{len(pasos) - len(faltan)} de {len(pasos)} listos.")
    for nombre, motivo in faltan.items():
        print(f"  {nombre}: {motivo}")
    sys.exit(1 if faltan else 0)


if __name__ == "__main__":
    main()
