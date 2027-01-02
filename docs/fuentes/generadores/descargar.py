"""Baja las bases nacionales que usan los generadores y comprueba su huella.

    python3 docs/fuentes/generadores/descargar.py <originales> [--para salud,bip]
    python3 docs/fuentes/generadores/descargar.py --revisar

La lista está en nacionales.json: dirección, huella SHA-256 con que se hizo la
última carga, qué archivos se sacan del paquete y qué generadores los usan. Lo
que ya está bajado no se vuelve a pedir. Con `--para` baja solo lo de esos
generadores (todo pesa 510 MB y, abierto, más de 4 GB).

- Si una base cerrada llega con otra huella, se detiene: la institución
  reemplazó el archivo y hay que mirar qué cambió antes de usarlo.
- Las que cambian todos los días o semanas («cambia») solo avisan.
- `--revisar` no baja nada: pregunta el tamaño de cada archivo y dice cuáles
  ya no están o cambiaron. Sirve para saber qué conviene renovar.
- `--registrar` anota en nacionales.json la huella de lo que se bajó, cuando ya
  se revisó.

Necesita `curl` y `bsdtar` (paquete libarchive-tools). Los originales quedan
fuera del repositorio: varios vienen por estudiante, aunque enmascarados.
"""

import hashlib
import json
import os
import shutil
import subprocess
import sys
import tempfile
from pathlib import Path

CATALOGO = Path(__file__).resolve().parent / "nacionales.json"
NAVEGADOR = "Mozilla/5.0"  # algunos sitios públicos rechazan a curl


def huella(ruta: Path) -> str:
    h = hashlib.sha256()
    with open(ruta, "rb") as f:
        while bloque := f.read(1 << 20):
            h.update(bloque)
    return h.hexdigest()


def pedir(url: str, destino: Path) -> None:
    parcial = destino.with_suffix(destino.suffix + ".parcial")
    # --compressed: la CNE responde comprimido aunque no se le pida.
    orden = ["curl", "-sS", "-f", "-L", "--compressed", "--retry", "4", "-A", NAVEGADOR, "-o", parcial, url]
    subprocess.run(orden, check=True)
    parcial.replace(destino)


def extraer(paquete: Path, patrones: list[str], destino: Path) -> int:
    """Saca del paquete solo lo que se usa, sin sus carpetas interiores."""
    destino.mkdir(parents=True, exist_ok=True)
    with tempfile.TemporaryDirectory(dir=destino) as temporal:
        abrir = lambda p: subprocess.run(
            ["bsdtar", "-xf", p, "-C", temporal], check=True, env={**os.environ, "LC_ALL": "C.UTF-8"}
        )
        abrir(paquete)
        # La Agencia de Calidad guarda un .rar por nivel dentro del .zip.
        for interior in [r for r in Path(temporal).rglob("*") if r.suffix in (".rar", ".zip")]:
            abrir(interior)
        total = 0
        for patron in patrones:
            hallados = [r for r in Path(temporal).rglob(patron) if r.is_file()]
            if not hallados:
                sys.exit(f"{paquete.name}: no trae ningún {patron}")
            for ruta in hallados:
                shutil.move(ruta, destino / ruta.name)
                total += 1
    return total


def tamaño(url: str) -> tuple[str, int | None]:
    """Respuesta y tamaño que declara el servidor, sin bajar el archivo."""
    r = subprocess.run(
        ["curl", "-sS", "-I", "-L", "-m", "30", "-A", NAVEGADOR, "-w", "\n%{http_code}", url],
        capture_output=True, text=True,
    )
    lineas = r.stdout.splitlines()
    largos = [l.split(":", 1)[1].strip() for l in lineas if l.lower().startswith("content-length:")]
    return (lineas[-1] if lineas else "sin respuesta"), (int(largos[-1]) if largos else None)


def main() -> None:
    args = sys.argv[1:]
    opcion = lambda nombre: nombre in args and not args.remove(nombre)
    revisar, registrar = opcion("--revisar"), opcion("--registrar")
    para = set()
    if "--para" in args:
        i = args.index("--para")
        para = set(args[i + 1].split(","))
        del args[i : i + 2]
    if len(args) != (0 if revisar else 1) or args and args[0].startswith("-"):
        sys.exit(__doc__.split("\n\n")[1])
    lista = json.loads(CATALOGO.read_text(encoding="utf-8"))
    elegidos = [x for x in lista if not para or para & set(x["para"])]

    if revisar:
        avisos = []
        for x in elegidos:
            codigo, largo = tamaño(x["url"])
            if codigo != "200":
                avisos.append(f"- {x['id']}: no está (responde {codigo})")
            elif largo is not None and largo > 100 and largo != x["bytes"]:
                avisos.append(f"- {x['id']}: cambió de {x['bytes']} a {largo} bytes; se usó {x['edicion']}")
        print(f"## Bases nacionales\n\n{len(elegidos)} archivos preguntados. Cambiaron o ya no están: {len(avisos)}.")
        if avisos:
            print("\n" + "\n".join(avisos))
        return

    originales = Path(args[0]).resolve()
    paquetes = originales / ".paquetes"
    paquetes.mkdir(parents=True, exist_ok=True)
    distintos = []
    for x in elegidos:
        archivo = paquetes / x["id"]
        nuevo = not archivo.exists()
        if nuevo:
            pedir(x["url"], archivo)
        real = huella(archivo)
        if real != x["sha256"]:
            distintos.append(x["id"])
            if registrar:
                x["sha256"], x["bytes"] = real, archivo.stat().st_size
            elif x.get("cambia"):
                print(f"{x['id']}: cambió desde la última carga ({x['edicion']})")
            else:
                sys.exit(
                    f"{x['id']}: la huella no calza. La institución reemplazó el archivo: revisa qué cambió en"
                    f" {archivo} y vuelve a correr con --registrar."
                )
        if "guarda" in x:
            destino = originales / x["guarda"]
            destino.parent.mkdir(parents=True, exist_ok=True)
            if nuevo or not destino.exists():
                shutil.copyfile(archivo, destino)
        else:
            listo = archivo.with_suffix(".listo")
            if nuevo or not listo.exists():
                extraer(archivo, x["extrae"], originales / x.get("carpeta", "."))
                listo.touch()
        print(f"✓ {x['id']}")
    if registrar and distintos:
        lineas = ",\n".join("  " + json.dumps(x, ensure_ascii=False) for x in lista)
        CATALOGO.write_text(f"[\n{lineas}\n]\n", encoding="utf-8")
        print("Huellas nuevas en nacionales.json:", ", ".join(distintos))


if __name__ == "__main__":
    main()
