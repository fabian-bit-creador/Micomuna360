"""Revisa los sitios web que los colegios declaran en la vitrina de admisión.

    python3 docs/fuentes/generadores/sitios.py <comuna> <originales>

No se copian a ciegas: algunos dominios vencidos hoy llevan a páginas de
apuestas. Se abre cada uno (con https si responde) y solo queda «si» cuando la
página carga, el texto habla de un colegio y no aparecen palabras de apuestas
ni de dominio en venta. El resultado va a `colegios-sitios.csv`; la columna
`publicar` se puede corregir a mano y el motivo queda escrito.
"""

import html
import json
import re
import subprocess
from concurrent.futures import ThreadPoolExecutor

from comun import argumentos, escribir, leer, plano

AJENO = re.compile(
    r"apuesta|casino online|casinos|\bslots?\b|betting|\bbet\d|poker|ruleta|gacor|togel|\bjudi\b|viagra|porn"
    r"|domain (is )?for sale|dominio (esta )?en venta|buy this domain|hugedomains|sedoparking|parkingcrew"
    r"|account (has been )?suspended|cuenta suspendida|sitio suspendido|index of /"
)
ESCOLAR = re.compile(r"colegio|escuela|liceo|estudiante|alumn|apoderad|matricula|admision|educa|instituto")
GENERICAS = {"colegio", "escuela", "liceo", "particular", "basica", "especial", "lenguaje", "instituto", "complejo",
             "educacional", "centro", "educativo", "sede", "puente", "alto", "bosque", "ramon"}


def abrir(url: str) -> tuple[str, str, str]:
    """Código HTTP, dirección final y cuerpo, siguiendo redirecciones."""
    r = subprocess.run(
        ["curl", "-sSL", "--compressed", "-m", "25", "--max-redirs", "6", "--max-filesize", "4000000",
         "-A", "Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/143.0 Safari/537.36",
         "-w", "\n%{http_code} %{url_effective}", url],
        capture_output=True)
    cuerpo, _, final = r.stdout.decode("utf-8", "replace").rpartition("\n")
    codigo, _, destino = final.partition(" ")
    return codigo, destino, cuerpo


def revisar(rbd: str, nombre: str, web: str) -> list[str]:
    limpio = re.sub(r"^(https?:?/*)+", "", web.strip().split()[0].strip(",;"), flags=re.I).strip("/")
    if "." not in limpio or "@" in limpio or len(limpio) < 5:
        return [rbd, web, "", "", "", "no", "no es una dirección"]
    if re.search(r"facebook|instagram|youtube|blogspot\.com/$|drive\.google|webnode\.es$", limpio, re.I):
        return [rbd, web, "", "", "", "no", "red social o archivo"]
    mejor = None
    for prueba in (f"https://{limpio}/", f"http://{limpio}/") if "/" not in limpio else (f"https://{limpio}", f"http://{limpio}"):
        codigo, destino, cuerpo = abrir(prueba)
        mejor = (codigo, destino, cuerpo)
        if codigo == "200":
            break
    codigo, destino, cuerpo = mejor
    titulo = re.search(r"<title[^>]*>(.*?)</title>", cuerpo, re.S | re.I)
    titulo = " ".join(html.unescape(titulo.group(1)).split())[:120] if titulo else ""
    destino = re.sub(r"^(https?://[^/]+)", lambda m: m.group(1).lower(), destino)
    texto = plano(html.unescape(re.sub(r"<(script|style)\b.*?</\1>|<[^>]+>", " ", cuerpo, flags=re.S | re.I)) + " " + titulo)
    if codigo != "200":
        return [rbd, web, destino, codigo, titulo, "no", "no responde"]
    if AJENO.search(texto):
        return [rbd, web, destino, codigo, titulo, "no", f"contenido ajeno: {AJENO.search(texto).group(0)}"]
    if not ESCOLAR.search(texto):
        return [rbd, web, destino, codigo, titulo, "no", "no se reconoce como colegio"]
    claves = [p for p in re.findall(r"[a-zñ]{4,}", plano(nombre)) if p not in GENERICAS]
    dominio = plano(destino)
    if claves and not any(p in texto or p in dominio for p in claves):
        return [rbd, web, destino, codigo, titulo, "no", "no nombra al colegio"]
    return [rbd, web, destino, codigo, titulo, "si", ""]


def main() -> None:
    c, carpeta = argumentos()
    nombres = {r["id"].rsplit("-", 1)[1]: r["name"] for r in leer(c.respaldo("colegios.csv"))}
    with open(carpeta / "vitrina" / f"{c.cut}.jsonl", encoding="utf-8") as f:
        webs = {r["rbd"]: r["web"] for r in map(json.loads, filter(str.strip, f)) if (r.get("web") or "").strip()}
    with ThreadPoolExecutor(8) as hilos:
        datos = list(hilos.map(lambda t: revisar(t[0], nombres.get(t[0], ""), t[1]),
                               sorted(((k, v) for k, v in webs.items() if k in nombres), key=lambda t: int(t[0]))))
    escribir(c.respaldo("colegios-sitios.csv"),
             ["rbd", "declarado", "direccion", "estado", "titulo", "publicar", "motivo"], datos)
    print(f"{c.nombre}: {len(datos)} sitios declarados; {sum(d[5] == 'si' for d in datos)} se publican")


main()
