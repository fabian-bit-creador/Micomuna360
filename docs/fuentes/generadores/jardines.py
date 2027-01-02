"""Jardines infantiles y salas cuna de JUNJI e Integra en una comuna.

    python3 docs/fuentes/generadores/jardines.py <comuna> [originales]

Escribe nurseries.ts. Con los originales rehace antes los extractos:

- jardines.csv: red, niveles y niños de cada jardín, del Resumen de Educación
  Parvularia de MINEDUC.
- jardines-ubicacion.csv: dirección y punto de cada uno en la capa de
  educación parvularia de MINEDUC (2021) y en el mapa público de JUNJI.

La comuna de los jardines Integra no se toma de la tabla: viene corrida en
varios (pone en Puente Alto dos jardines de Natales). Vale la ubicación de la
capa, que es como se resolvió a mano en La Pintana.

jardines-nombres.csv deja el nombre y la dirección legibles y elige el punto:
`capa`, `junji` u `osm` (con `lat` y `lng`). Si falta un jardín, el generador
propone la fila con `revisado` vacío y se detiene hasta que alguien la lea.
"""

import json
import re
import sys

import nombres as propuesta
from comun import argumentos, encabezado, escribir, filas, fuera_por, leer, limite, metros, plano, uno

NIVELES = {"sala_cuna": ("SC_MEN", "SC_MAY"), "medio": ("MED_MEN", "MED_MAY"), "transicion": ("NT1", "NT2")}
RED = {"2": "junji", "3": "integra"}
NOMBRES = ["codigo", "nombre", "direccion", "punto", "lat", "lng", "revisado", "nota"]
FUENTE = {"capa": "cl-mineduc-capa-parvularia", "junji": "cl-junji-mapa", "osm": "osm-lugares"}
# Con menos niños que esto, la matrícula no se publica.
MIN_NINOS = 10
# Desde esta diferencia entre los dos puntos oficiales decide una persona.
DUDA_METROS = 200
MAX_METROS = 60


def extraer(c, originales) -> None:
    anillo = limite(c)
    capa = {(str(r["ORIGEN"]), str(r["ID_ESTAB"])): r
            for r in json.loads((originales / "direcciones/parvularia-rm.json").read_text(encoding="utf-8"))}
    archivo = originales / f"direcciones/junji-{c.cut}.json"
    mapa = {r["institutionCode"]: r for r in json.loads(archivo.read_text(encoding="utf-8"))} if archivo.exists() else {}

    jardines, lugares = [], []
    for r in filas(uno(originales, "*Parvularia*2025*.csv"), ","):
        red, codigo = RED.get(r["ORIGEN"]), r["ID_ESTAB"]
        if not red:
            continue
        sitio = capa.get((r["ORIGEN"], codigo))
        if red == "integra" and sitio:
            aqui = str(sitio["COD_COM_ES"]) == c.cut and fuera_por(sitio["LATITUD"], sitio["LONGITUD"], anillo) <= MAX_METROS
        else:
            aqui = r["COD_COM_ESTAB"] == c.cut
        if not aqui:
            continue
        niveles = [int(any(int(r[f"{col}_{s}"]) for col in cols for s in ("SI", "H", "M"))) for cols in NIVELES.values()]
        jardines.append([codigo, red, r["NOM_ESTAB"].strip(), r["NOM_COM_ESTAB"].strip(), *niveles, r["N_TOTAL"]])
        otro = mapa.get(codigo)
        numero = str(sitio["NUMERO"] or "") if sitio else ""
        lugares.append([
            codigo,
            f"{sitio['DIRECCION'].strip()} {numero if numero != '0' else ''}".strip() if sitio else "",
            f"{sitio['LATITUD']:.6f}" if sitio else "", f"{sitio['LONGITUD']:.6f}" if sitio else "",
            " ".join((otro["address"] or "").split()) if otro else "",
            # El mapa trae algunos puntos sin la coma decimal.
            *([f"{v if abs(v) < 180 else v / 1e6:.6f}" for v in (otro["latitude"], otro["longitude"])] if otro else ["", ""]),
        ])
    escribir(c.respaldo("jardines.csv"), ["codigo", "red", "nombre", "comuna_en_la_tabla", *NIVELES, "total"], sorted(jardines))
    escribir(c.respaldo("jardines-ubicacion.csv"),
             ["codigo", "capa_direccion", "capa_lat", "capa_lng", "junji_direccion", "junji_lat", "junji_lng"], sorted(lugares))


def proponer(tabla, sitios, nombres) -> list[dict]:
    """Filas de jardines-nombres.csv que faltan, con una propuesta."""
    nuevas = []
    for codigo in sorted(set(tabla) - set(nombres)):
        s = sitios[codigo]
        nombre = re.sub(r"^(S\.C\.|SALA CUNA|JARDIN INFANTIL|J\.I\.)\s*(Y JARDIN INFANTIL)?\s*", "", tabla[codigo]["nombre"])
        a = (float(s["capa_lat"]), float(s["capa_lng"])) if s["capa_lat"] else None
        b = (float(s["junji_lat"]), float(s["junji_lng"])) if s["junji_lat"] else None
        lejos = metros(a, b) if a and b else None
        punto = "capa" if a and (lejos is None or lejos <= DUDA_METROS) else "junji" if b and not a else ""
        nota = f"Los dos puntos oficiales difieren en {lejos:.0f} m" if lejos and lejos > DUDA_METROS else "" if a or b else "Sin ubicación oficial"
        nuevas.append({"codigo": codigo, "nombre": propuesta.nombre(nombre), "punto": punto, "nota": nota,
                       "direccion": propuesta.direccion(s["capa_direccion"] or s["junji_direccion"]) if a or b else ""})
    return nuevas


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    tabla = {r["codigo"]: r for r in leer(c.respaldo("jardines.csv"))}
    sitios = {r["codigo"]: r for r in leer(c.respaldo("jardines-ubicacion.csv"))}
    archivo = c.respaldo("jardines-nombres.csv")
    nombres = {r["codigo"]: r for r in leer(archivo)} if archivo.exists() else {}
    nuevas = proponer(tabla, sitios, nombres)
    if nuevas:
        todas = {**nombres, **{r["codigo"]: r for r in nuevas}}
        escribir(archivo, NOMBRES, [[todas[k].get(col, "") for col in NOMBRES] for k in sorted(todas)])
        sys.exit(f"{len(nuevas)} jardines sin nombre revisado: completar {archivo.name} y volver a correr")
    sin_revisar = [k for k in tabla if nombres[k]["revisado"] != "si"]
    if sin_revisar:
        sys.exit(f"Falta revisar en {archivo.name}: {', '.join(sin_revisar)}")

    anillo, jardines, sin_punto = limite(c), [], []
    for codigo, r in tabla.items():
        n, s = nombres[codigo], sitios[codigo]
        if n["punto"] == "osm":
            lat, lng = float(n["lat"]), float(n["lng"])
        elif n["punto"]:
            lat, lng = float(s[f"{n['punto']}_lat"]), float(s[f"{n['punto']}_lng"])
        else:
            sin_punto.append(f"{codigo} {n['nombre']}: {n['nota']}")
            continue
        if fuera_por(lat, lng, anillo) > MAX_METROS:
            sys.exit(f"{codigo} {n['nombre']}: su punto cae fuera de la comuna")
        niveles = [k for k in NIVELES if r[k] == "1"]
        total = int(r["total"])
        jardines.append({
            "id": c.id("jardin", codigo),
            "name": f"{'Sala cuna' if niveles == ['sala_cuna'] else 'Jardín infantil'} {n['nombre']}",
            "address": n["direccion"], "network": r["red"], "operator": None, "levels": niveles,
            "children": total if total >= MIN_NINOS else None, "lat": lat, "lng": lng,
            "coordsSourceId": FUENTE[n["punto"]], "sourceId": "cl-mineduc-parvularia",
        })
    jardines.sort(key=lambda j: plano(j["name"].split(" ", 2)[2]))
    if len({j["id"] for j in jardines}) != len(jardines):
        sys.exit("Hay jardines repetidos")

    lineas = encabezado("Nursery", [f"Jardines infantiles y salas cuna públicos de {c.nombre} (JUNJI e Integra),",
                                    "con datos de MINEDUC al 31 de agosto de 2025."], "jardines.py")
    lineas.append("export const nurseries: Nursery[] = [")
    for j in jardines:
        lineas.append("  {")
        lineas += [f"    {k}: {json.dumps(v, ensure_ascii=False)}," for k, v in j.items()]
        lineas.append("  },")
    lineas += ["];", ""]
    c.salida("nurseries.ts").write_text("\n".join(lineas), encoding="utf-8")
    print(f"{c.nombre}: {len(jardines)} jardines, {sum(j['children'] or 0 for j in jardines)} niños")
    for linea in sin_punto:
        print("  sin publicar:", linea)


if __name__ == "__main__":
    main()
