"""Dónde cargar la tarjeta bip! en una comuna, según Metro de Santiago.

    python3 docs/fuentes/generadores/bip.py <comuna> [originales]

Escribe bip-points.ts. Con los originales (las cinco listas de datos.gob.cl en
la carpeta `bip/` y las calles de OpenStreetMap en `osm/`) rehace antes el
extracto carga-bip.csv.

La comuna se decide por el punto, no por la columna (la lista pone la estación
El Bosque en San Bernardo), y las estaciones son las de estaciones.csv, que
escribe paraderos.py. El nombre de fantasía de los almacenes no se guarda,
porque varios llevan el nombre de su dueña o dueño; el de los supermercados sí.

carga-bip-direcciones.csv deja la dirección legible de cada punto. Si falta
alguno, el generador propone la fila con `revisado` vacío (con la calle como la
escribe OpenStreetMap) y se detiene hasta que alguien la lea: «si» lo publica y
«no» lo deja fuera por lo que diga la nota.
"""

import csv
import io
import json
import re
import sys

import nombres as propuesta
from comun import argumentos, dentro, escribir, fuera_por, leer, limite, metros, plano, uno
from osm import Calles

# Archivo de cada lista → tipo de punto en el sitio.
LISTAS = {
    "pcma_*": "punto",
    "pcmav-estandar-normal_*": "centro",
    "pcmav-alto-estandar_*": "centro",
    "retail_*": "supermercado",
    "metro_*": "metro",
}
CAMPOS = ["codigo", "tipo", "nombre", "direccion", "horario", "lat", "lng"]
REVISION = ["codigo", "direccion", "revisado", "nota"]
MAX_METROS = 60
ORDEN = ["metro", "centro", "supermercado", "punto"]


def lista(ruta) -> list[dict]:
    """Las tablas traen un encabezado de varias líneas antes de los títulos."""
    filas = list(csv.reader(io.StringIO(ruta.read_bytes().decode("latin1")), delimiter=";"))
    i = next(k for k, f in enumerate(filas) if "COMUNA" in (c.strip() for c in f))
    titulos = [c.strip() for c in filas[i]]
    return [dict(zip(titulos, (" ".join(c.split()) for c in f))) for f in filas[i + 1:] if len(f) > 1 and f[1].strip()]


def extraer(c, originales) -> None:
    anillo, puntos = limite(c), []
    archivo = c.respaldo("estaciones.csv")
    estaciones = {plano(e["nombre"]): (float(e["lat"]), float(e["lng"])) for e in leer(archivo)} if archivo.exists() else {}
    for patron, tipo in LISTAS.items():
        for r in lista(uno(originales / "bip", f"{patron}.csv")):
            if "#N/D" in r["DIRECCION"]:  # Filas de las que la lista solo trae el código.
                continue
            lat, lng = float(r["LATITUD"].replace(",", ".")), float(r["LONGITUD"].replace(",", "."))
            if tipo == "metro":
                cerca = estaciones.get(plano(r["NOMBRE FANTASIA"]))
                if cerca and metros((lat, lng), cerca) < 400:
                    puntos.append([f"metro-{plano(r['NOMBRE FANTASIA']).replace(' ', '-')}", tipo, r["NOMBRE FANTASIA"],
                                   r["DIRECCION"], r["HORARIO REFERENCIAL"], f"{lat:.6f}", f"{lng:.6f}"])
                continue
            suya = plano(r["COMUNA"]) == plano(c.nombre)
            if not dentro(lat, lng, anillo) and not (suya and fuera_por(lat, lng, anillo) <= MAX_METROS):
                if suya:
                    print(f"  fuera de la comuna: {r['DIRECCION']} ({fuera_por(lat, lng, anillo):.0f} m)")
                continue
            puntos.append([r["CODIGO"], tipo, r["NOMBRE FANTASIA"] if tipo == "supermercado" else "", r["DIRECCION"],
                           r.get("HORARIO REFERENCIAL", r.get("HORARIO", "")), f"{lat:.6f}", f"{lng:.6f}"])
    escribir(c.respaldo("carga-bip.csv"), CAMPOS, sorted(puntos, key=lambda p: (ORDEN.index(p[1]), p[0])))


def proponer(c, tabla, revisadas, originales) -> list[dict]:
    faltan = [r for r in tabla if r["codigo"] not in revisadas]
    if not faltan:
        return []
    if not originales:
        sys.exit("Hay puntos sin dirección revisada: volver a correr con la carpeta de originales")
    puntos = [(float(r["lat"]), float(r["lng"])) for r in tabla]
    margen = 0.006
    calles = Calles(originales / "osm", (min(p[0] for p in puntos) - margen, min(p[1] for p in puntos) - margen,
                                         max(p[0] for p in puntos) + margen, max(p[1] for p in puntos) + margen))
    nuevas = []
    for r in faltan:
        direccion, nota = calles.direccion(r["direccion"], float(r["lat"]), float(r["lng"]))
        nuevas.append({"codigo": r["codigo"], "direccion": direccion, "revisado": "", "nota": nota})
    return nuevas


def horario(crudo: str) -> str | None:
    """«Lun a Sab 08:00 a 21:00 Dom y Festivos 09:00 a 14:00» →
    «Lunes a sábado 8:00–21:00; domingos y festivos 9:00–14:00»."""
    if not crudo:
        return None
    hora = lambda h: re.sub(r"^0(?=\d:)", "", h)
    t = re.sub(r"(\d{1,2}:\d{2})\s*(?:a|-)\s*(\d{1,2}:\d{2})(\s*horas)?[,.]?", lambda m: f"{hora(m[1])}–{hora(m[2])};", crudo)
    for corto, largo in (("Lunes a Viernes:?", "Lunes a viernes"), (r"Lun a Vie\b", "Lunes a viernes"),
                         (r"Lun a Sab\b", "Lunes a sábado"), (r"Lun(?: a |-)Dom\b", "Todos los días"),
                         ("Sábados:?", "sábado"), (r"Sab\b", "sábado"),
                         ("Domingos y festivos:?", "domingos y festivos"), (r"Dom y Festivos\b", "domingos y festivos"),
                         (r"Festivos\b", "festivos")):
        t = re.sub(corto, largo, t)
    partes = [p.strip() for p in t.split(";") if p.strip()]
    # «Lun a Dom 9:00–22:00 Festivos 9:00–22:00» es lo mismo todos los días.
    if len(partes) == 2 and partes[0].startswith("Todos") and partes[1] == f"festivos {partes[0].split()[-1]}":
        partes.pop()
    listo = "; ".join(partes)
    if re.search(r"\b(Lun|Mar|Vie|Sab|Dom)\b|horas|Festivos", listo):
        sys.exit(f"Horario que no se entiende: {crudo}")
    return listo


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    tabla = leer(c.respaldo("carga-bip.csv"))
    archivo = c.respaldo("carga-bip-direcciones.csv")
    revisadas = {r["codigo"]: r for r in leer(archivo)} if archivo.exists() else {}
    nuevas = proponer(c, tabla, revisadas, originales)
    if nuevas:
        revisadas |= {r["codigo"]: r for r in nuevas}
        escribir(archivo, REVISION, [[revisadas[k][col] for col in REVISION] for k in sorted(revisadas)])
        sys.exit(f"{len(nuevas)} direcciones nuevas: leer {archivo.name}, poner «si» en `revisado` y volver a correr")
    sin_leer = [r["codigo"] for r in tabla if revisadas[r["codigo"]]["revisado"] not in ("si", "no")]
    if sin_leer:
        sys.exit(f"Falta revisar en {archivo.name}: {', '.join(sin_leer)}")
    for r in tabla:
        if revisadas[r["codigo"]]["revisado"] == "no":
            print(f"  no se publica: {r['direccion']} ({revisadas[r['codigo']]['nota']})")
    tabla = [r for r in tabla if revisadas[r["codigo"]]["revisado"] == "si"]

    nombres = {}
    if any(r["tipo"] == "metro" for r in tabla):
        ts = c.salida("stations.ts").read_text(encoding="utf-8")
        nombres = {plano(n.removeprefix("Metro ")): n for n in re.findall(r'name: "([^"]+)"', ts)}
    puntos, vistas = [], {}
    for r in sorted(tabla, key=lambda r: ORDEN.index(r["tipo"])):
        direccion, lat, lng = revisadas[r["codigo"]]["direccion"], float(r["lat"]), float(r["lng"])
        # Un mismo local puede estar dos veces, con dos códigos.
        if (repetido := vistas.get((r["tipo"], direccion))) is not None:
            print(f"  mismo local dos veces: {direccion} ({repetido} y {r['codigo']})")
            continue
        vistas[(r["tipo"], direccion)] = r["codigo"]
        if r["tipo"] == "metro":
            nombre = nombres[plano(r["nombre"])]
        elif r["tipo"] == "supermercado":
            nombre = re.sub(r"^(Líder|Acuenta) (Hiper|Express)?\s*.*", lambda m: " ".join(filter(None, m.groups())),
                            propuesta.nombre(r["nombre"]).replace("Lider", "Líder"))
            nombre = {"Líder Hiper": "Híper Líder", "Acuenta": "SuperBodega aCuenta"}.get(nombre, nombre)
        else:
            nombre = {"punto": "Punto bip!", "centro": "Centro bip!"}[r["tipo"]]
        puntos.append({"id": c.id("bip", r["codigo"]), "kind": r["tipo"], "name": nombre, "address": direccion,
                       "hours": horario(r["horario"]), "lat": lat, "lng": lng})

    lineas = [
        'import type { BipNetwork } from "@/types";', "", "/**",
        f" * Dónde cargar la tarjeta bip! en {c.nombre}, según las listas de Metro de",
        " * Santiago en datos.gob.cl. Archivo generado por",
        " * docs/fuentes/generadores/bip.py: no se edita a mano.", " */",
        "export const bipNetwork: BipNetwork = {", '  sourceId: "cl-metro-bip",', "  points: [",
        *("    " + re.sub(r'"(\w+)":', r"\1:", json.dumps(p, ensure_ascii=False)).replace("{", "{ ", 1)[:-1] + " }," for p in puntos),
        "  ],", "};", "",
    ]
    c.salida("bip-points.ts").write_text("\n".join(lineas), encoding="utf-8")
    cuenta = {t: sum(p["kind"] == t for p in puntos) for t in ORDEN}
    print(f"{c.nombre}: {len(puntos)} puntos de carga", {k: v for k, v in cuenta.items() if v})


if __name__ == "__main__":
    main()
