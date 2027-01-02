"""Colegios en funcionamiento de una comuna y su matrícula por dependencia.

    python3 docs/fuentes/generadores/colegios.py <comuna> [originales]

Escribe schools.ts. Con los originales rehace antes los extractos:

- colegios-directorio.csv y matricula.csv: Directorio Oficial y Resumen de
  Matrícula de MINEDUC.
- colegios-direcciones.csv: dirección de cada sede en la vitrina de admisión
  (`vitrina/<cut>.jsonl`, de capturar-vitrina.py) y, si no está ahí, en la
  capa de establecimientos de MINEDUC (`direcciones/<cut>.json`).

El nombre y la dirección legibles van en colegios-nombres.csv. Si falta un
colegio, el generador propone la fila con `revisado` vacío y se detiene hasta
que alguien la lea, la corrija y escriba «si».
"""

import json
import math
import sys

import nombres as propuesta
from comun import REGION, argumentos, encabezado, escribir, filas, fuera_por, leer, limite, plano, uno
from especialidades import ESPECIALIDADES

COLUMNAS = ["RBD", "NOM_RBD", "COD_DEPE2", "NOMBRE_SLEP", "LATITUD", "LONGITUD", "MATRICULA", "ESTADO_ESTAB",
            "PAGO_MATRICULA", "PAGO_MENSUAL", *[f"MAT_ENS_{i}" for i in range(1, 9)], "MAT_TOTAL",
            "CONVENIO_PIE", "PACE", "ESPECIALIDADES"]
# Niveles según la matrícula por enseñanza (MAT_ENS_1 a MAT_ENS_8).
NIVELES = {1: "parvularia", 2: "basica", 3: "adultos", 4: "especial", 5: "media", 6: "adultos",
           7: "media_tp", 8: "adultos"}
ORDEN = ["parvularia", "basica", "media", "media_tp", "especial", "adultos"]
DEPENDENCIA = {"1": "municipal", "2": "particular_subvencionado", "3": "particular_pagado",
               "4": "administracion_delegada", "5": "slep"}
PAGOS = {"GRATUITO": "gratuito", "SIN INFORMACION": None, "$1.000 A $10.000": "$1.000 a $10.000",
         "$10.001 A $25.000": "$10.001 a $25.000", "$25.001 A $50.000": "$25.001 a $50.000",
         "$50.001 A $100.000": "$50.001 a $100.000", "MAS DE $100.000": "más de $100.000"}
SI_NO = {"1": True, "0": False}
MAX_METROS = 400


def coordenada(valor: str) -> float:
    return float(valor.strip().replace(",", "."))


def metros(a, b) -> float:
    return math.hypot((a[0] - b[0]) * 111000, (a[1] - b[1]) * 92500)


def extraer(c, originales) -> None:
    """Deja en el repositorio solo la comuna y solo las columnas usadas (sin
    el RUT del sostenedor ni correos o teléfonos)."""
    colegios = [r for r in filas(uno(originales, "*Directorio_Oficial_EE_2026*.csv"), ";") if r["COD_COM_RBD"] == c.cut]
    for r in colegios:
        codigos = {r[f"ESPE_{i:02}"].strip() for i in range(1, 12)} - {"", "0"}
        r["ESPECIALIDADES"] = "|".join(sorted(codigos))
    colegios.sort(key=lambda r: int(r["RBD"]))
    escribir(c.respaldo("colegios-directorio.csv"), COLUMNAS, [[r[k].strip() for k in COLUMNAS] for r in colegios])

    totales: dict[tuple[str, str], int] = {}
    for r in leer(uno(originales, "*Resumen_Matricula_EE_Oficial_2026*.csv")):
        if r["ESTADO_ESTAB"] != "1" or r["COD_REG_RBD"] != REGION:
            continue
        for ambito in ["Región Metropolitana"] + ([c.nombre] if r["COD_COM_RBD"] == c.cut else []):
            k = (ambito, DEPENDENCIA[r["COD_DEPE2"]])
            totales[k] = totales.get(k, 0) + int(r["MAT_TOTAL"].strip() or 0)
    escribir(c.respaldo("matricula.csv"), ["anio", "ambito", "dependencia", "matricula"],
             [[2026, *k, v] for k, v in sorted(totales.items())])

    direcciones = {}
    capa = originales / f"direcciones/{c.cut}.json"
    if capa.exists():
        for f in json.loads(capa.read_text(encoding="utf-8"))["escolar"]:
            a = f["attributes"]
            n = a["NUMERO"] if a["NUMERO"] not in (None, 0, "0", "") else ""
            direcciones[str(a["RBD"])] = ["capa MINEDUC 2021", f"{a['DIRECCION']} {n}".strip(), "", ""]
    puntos = {r["RBD"]: (coordenada(r["LATITUD"]), coordenada(r["LONGITUD"])) for r in colegios if r["LATITUD"].strip()}
    vitrina = originales / f"vitrina/{c.cut}.jsonl"
    for linea in vitrina.read_text(encoding="utf-8").splitlines() if vitrina.exists() else []:
        r = json.loads(linea)
        # Un mismo RBD puede tener sedes en otras comunas: va la de esta.
        sedes = [s for s in r.get("sedes", []) if str(s["comuna"]) == c.cut and (s["calle"] or "").strip()]
        oficial = puntos.get(str(r["rbd"]))
        if sedes and oficial:
            # Con varias sedes, la más cercana al punto del directorio.
            sede = min(sedes, key=lambda s: metros(oficial, (s["punto"][1], s["punto"][0])) if s["punto"] else math.inf)
            lng, lat = sede["punto"] or ("", "")
            direcciones[str(r["rbd"])] = ["vitrina", " ".join(sede["calle"].split()),
                                          f"{lat:.6f}" if lat else "", f"{lng:.6f}" if lng else ""]
    propios = {r["RBD"] for r in colegios}
    escribir(c.respaldo("colegios-direcciones.csv"), ["rbd", "origen", "direccion", "lat", "lng"],
             [[k, *v] for k, v in sorted(direcciones.items(), key=lambda t: int(t[0])) if k in propios])


def nombres_legibles(c, filas_dir, direcciones) -> dict[str, dict]:
    ruta = c.respaldo("colegios-nombres.csv")
    tabla = {r["rbd"]: r for r in leer(ruta)} if ruta.exists() else {}
    for r in filas_dir:
        if r["RBD"] in tabla:
            continue
        d = direcciones.get(r["RBD"])
        tabla[r["RBD"]] = {"rbd": r["RBD"], "nombre_oficial": r["NOM_RBD"], "nombre": propuesta.nombre(r["NOM_RBD"]),
                           "direccion": propuesta.direccion(d["direccion"]) if d else "", "revisado": ""}
    columnas = ["rbd", "nombre_oficial", "nombre", "direccion", "revisado"]
    escribir(ruta, columnas, [[t[k] for k in columnas] for t in sorted(tabla.values(), key=lambda t: int(t["rbd"]))])
    pendientes = [r["RBD"] for r in filas_dir if tabla[r["RBD"]]["revisado"] != "si"]
    if pendientes:
        sys.exit(f"{c.nombre}: {len(pendientes)} nombres por revisar en {ruta.name}")
    return tabla


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    activos = [r for r in leer(c.respaldo("colegios-directorio.csv"))
               if r["ESTADO_ESTAB"] == "1" and r["MATRICULA"] == "1"]
    direcciones = {r["rbd"]: r for r in leer(c.respaldo("colegios-direcciones.csv"))}
    nombres = nombres_legibles(c, activos, direcciones)
    anillo = limite(c)

    colegios, avisos = [], []
    for r in activos:
        rbd = r["RBD"]
        punto = (coordenada(r["LATITUD"]), coordenada(r["LONGITUD"]))
        fuente = "cl-mineduc-directorio"
        sede = direcciones.get(rbd)
        fuera = fuera_por(*punto, anillo)
        if sede and sede["lat"]:
            otro = (float(sede["lat"]), float(sede["lng"]))
            distancia = metros(punto, otro)
            if fuera > 0 and fuera_por(*otro, anillo) == 0:
                avisos.append(f"{rbd} {nombres[rbd]['nombre']}: el directorio lo ubica a {fuera:.0f} m de la comuna; va el punto de la vitrina")
                punto, fuente, fuera = otro, "cl-mineduc-vitrina", 0
            elif distancia > MAX_METROS:
                avisos.append(f"{rbd} {nombres[rbd]['nombre']}: el directorio y la vitrina difieren en {distancia:.0f} m")
        if fuera > 60:
            sys.exit(f"{rbd} {nombres[rbd]['nombre']}: queda a {fuera:.0f} m de la comuna")
        niveles = {NIVELES[i] for i in NIVELES if int(r[f"MAT_ENS_{i}"] or 0) > 0}
        colegios.append({
            "id": c.id("col", rbd),
            "name": nombres[rbd]["nombre"],
            "address": nombres[rbd]["direccion"] or None,
            "levels": [n for n in ORDEN if n in niveles],
            "dependency": DEPENDENCIA[r["COD_DEPE2"]],
            "monthlyFee": PAGOS[r["PAGO_MENSUAL"]],
            "specialties": sorted({ESPECIALIDADES[x] for x in r["ESPECIALIDADES"].split("|") if x}, key=plano),
            "integration": SI_NO[r["CONVENIO_PIE"]],
            "pace": SI_NO[r["PACE"]],
            "lat": round(punto[0], 5),
            "lng": round(punto[1], 5),
            "coordsSourceId": fuente,
            "sourceId": "cl-mineduc-directorio",
        })
    colegios.sort(key=lambda s: plano(s["name"]))
    repetidos = {s["name"] for s in colegios if sum(x["name"] == s["name"] for x in colegios) > 1}
    if repetidos:
        sys.exit(f"{c.nombre}: nombres repetidos, agregar la sede: {sorted(repetidos)}")

    j = lambda v: json.dumps(v, ensure_ascii=False)
    lineas = encabezado("School", ["Colegios en funcionamiento y con estudiantes en 2026, según MINEDUC."], "colegios.py")
    lineas.append("export const schools: School[] = [")
    for s in colegios:
        lineas.append("  {")
        lineas += [f"    {k}: {j(v)}," for k, v in s.items()]
        lineas.append("  },")
    lineas += ["];", ""]
    c.salida("schools.ts").write_text("\n".join(lineas), encoding="utf-8")
    # La lista que usan los demás generadores de colegios.
    escribir(c.respaldo("colegios.csv"), list(colegios[0]),
             [["|".join(v) if isinstance(v, list) else v for v in s.values()] for s in colegios])
    print(f"{c.nombre}: {len(colegios)} colegios, {sum(not s['address'] for s in colegios)} sin dirección")
    for a in avisos:
        print("  aviso:", a)


if __name__ == "__main__":
    main()
