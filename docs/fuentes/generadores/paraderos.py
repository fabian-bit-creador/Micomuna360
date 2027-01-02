"""Paraderos, micros y estaciones de Metro y tren de una comuna.

    python3 docs/fuentes/generadores/paraderos.py <comuna> [originales]

Escribe bus-network.ts y, si hay, stations.ts. Con el GTFS de DTPM (carpeta
`gtfs` de los originales) rehace antes paraderos.csv, recorridos.csv y
estaciones.csv.

Se detiene si un paradero queda sin recorridos, si un destino no tiene nombre
legible en destinos.csv o si los días de servicio no son los previstos.
"""

import json
import re
import sys

from comun import FUENTES, argumentos, dentro, encabezado, escribir, filas, fuera_por, leer, limite

DESTINOS = FUENTES / "generadores/destinos.csv"
# route_type del GTFS.
METRO, MICRO = "1", "3"
# Una estación puede quedar justo en la avenida que divide dos comunas.
BORDE_METROS = 60


def extraer(c, originales) -> None:
    """Deja solo lo que cae dentro del límite comunal (las estaciones, hasta
    60 m más allá). El original pesa 13 MB y no se guarda."""
    gtfs = originales / "gtfs"
    anillo = limite(c)
    paradas, estaciones, andenes, entradas = {}, {}, {}, {}
    sitios = [r for r in filas(gtfs / "stops.txt", ",") if r["stop_lat"].strip()]
    punto = lambda r: (float(r["stop_lat"]), float(r["stop_lon"]))
    for r in sitios:
        if r["location_type"] == "1" and fuera_por(*punto(r), anillo) <= BORDE_METROS:
            estaciones[r["stop_id"]] = r
    for r in sitios:
        if r["parent_station"] in estaciones:
            if r["location_type"] == "2":
                entradas.setdefault(r["parent_station"], []).append(r["stop_name"])
            else:
                andenes[r["stop_id"]] = r["parent_station"]
        elif r["location_type"] != "1" and not r["parent_station"] and dentro(*punto(r), anillo):
            paradas[r["stop_id"]] = r
    rutas = {r["route_id"]: r for r in filas(gtfs / "routes.txt", ",")}
    viajes = {r["trip_id"]: (r["route_id"], r["trip_headsign"], r["service_id"])
              for r in filas(gtfs / "trips.txt", ",")}
    micros: dict[tuple[str, str, str], set[str]] = {}
    rieles: dict[str, set[str]] = {}
    for r in filas(gtfs / "stop_times.txt", ","):
        parada = r["stop_id"]
        if parada not in paradas and parada not in andenes:
            continue
        ruta, letrero, servicio = viajes[r["trip_id"]]
        if rutas[ruta]["route_type"] == MICRO:
            micros.setdefault((parada, ruta, letrero), set()).add(servicio)
        else:
            rieles.setdefault(andenes.get(parada, parada), set()).add(ruta)

    # El tren no trae estaciones, solo un punto por andén: se juntan por nombre.
    trenes: dict[str, tuple] = {}
    for parada, lineas in rieles.items():
        r = estaciones.get(parada) or paradas.pop(parada)
        tipo = "metro" if rutas[min(lineas)]["route_type"] == METRO else "tren"
        nombre = re.sub(r"\s*\(And[ée]n ?\d+\)$", "", r["stop_name"]).strip()
        trenes.setdefault(nombre, (parada, nombre, tipo, set(), r))[3].update(lineas)

    escribir(c.respaldo("paraderos.csv"), ["codigo", "nombre", "lat", "lng"],
             [[k, r["stop_name"], f"{float(r['stop_lat']):.6f}", f"{float(r['stop_lon']):.6f}"]
              for k, r in sorted(paradas.items())])
    escribir(c.respaldo("recorridos.csv"), ["paradero", "recorrido", "letrero", "dias"],
             [[*k, "".join(d for d in "LSD" if d in v)] for k, v in sorted(micros.items())])
    escribir(c.respaldo("estaciones.csv"), ["codigo", "nombre", "tipo", "lineas", "acceso_universal", "lat", "lng", "entradas"],
             [[cod, nombre, tipo, "|".join(sorted(lineas)), "si" if r["wheelchair_boarding"] == "1" else "",
               f"{float(r['stop_lat']):.6f}", f"{float(r['stop_lon']):.6f}", "|".join(sorted(entradas.get(cod, [])))]
              for nombre, (cod, _, tipo, lineas, r) in sorted(trenes.items())])


def entradas(crudas: str) -> str:
    """«Av. Concha Y Toro Poniente (A)|Av. Concha Y Toro Oriente (B)» →
    «Avenida Concha y Toro (poniente y oriente)»."""
    lados: dict[str, list[str]] = {}
    for e in crudas.split("|"):
        e = re.sub(r"^Av\.\s*", "Avenida ", re.sub(r"\s*\([A-Z]\)$", "", e)).replace(" Y ", " y ")
        e = e.replace("Acceso desde centro Comercial", "centro comercial")
        m = re.match(r"(.*) (Norte|Sur|Oriente|Poniente)$", e)
        lados.setdefault(m[1] if m else e, []).append(m[2].lower() if m else "")
    calles = [f"{calle} ({' y '.join(ls)})" if len(ls) > 1 else f"{calle} {ls[0].capitalize()}".strip()
              for calle, ls in lados.items()]
    return " y ".join(filter(None, (", ".join(calles[:-1]), calles[-1])))


def estaciones_ts(c, estaciones, nombres) -> None:
    """Las estaciones van en el mapa y el directorio como un lugar más."""
    anillo = limite(c)
    j = lambda v: json.dumps(v, ensure_ascii=False)
    lineas = encabezado("Place", [
        f"Estaciones de Metro y tren de {c.nombre}, según el programa oficial de",
        "DTPM (GTFS del 2026-12-26). El programa no trae direcciones.",
    ], "paraderos.py")
    lineas.append("export const stations: Place[] = [")
    for e in estaciones:
        if e["tipo"] == "metro":
            nombre = nombres.get(f"(M) {e['nombre']}", f"Metro {e['nombre']}")
            que = "Estación de la " + " y la ".join(f"Línea {x.removeprefix('L')}" for x in e["lineas"].split("|")) + " del Metro"
        else:
            nombre, que = e["nombre"], "Parada del Tren Nos - Estación Central"
        if fuera_por(float(e["lat"]), float(e["lng"]), anillo):
            que += ", en el límite de la comuna"
        if e["acceso_universal"]:
            que += ", con acceso para silla de ruedas"
        if e["entradas"]:
            que += f". {'Entradas' if '|' in e['entradas'] else 'Entrada'}: {entradas(e['entradas'])}"
        lineas += ["  {", f"    id: {j(c.id('estacion', e['codigo'].lower()))},", f"    name: {j(nombre)},",
                   '    category: "transporte",', f"    description: {j(que + '.')},", "    address: null,",
                   "    sectorId: null,", "    schedule: null,", "    phone: null,", '    icon: "TrainFront",',
                   f"    lat: {float(e['lat'])},", f"    lng: {float(e['lng'])},", '    coordsSourceId: "dtpm-gtfs",',
                   '    sourceId: "dtpm-gtfs",', "  },"]
    lineas += ["];", ""]
    c.salida("stations.ts").write_text("\n".join(lineas), encoding="utf-8")


def clave(ruta: str):
    letra, n, sufijo = re.fullmatch(r"([A-Z]*)(\d+)([A-Za-z]*)", ruta).groups()
    return (letra, int(n), sufijo)


def destino(letrero: str, nombres: dict[str, str]) -> str | None:
    """«© A - B» es un recorrido circular: se arma con el nombre de cada extremo."""
    if not letrero.startswith("©"):
        return nombres.get(letrero)
    extremos = [nombres.get(parte.strip()) for parte in letrero[1:].split(" - ")]
    return "circular " + " - ".join(extremos) if all(extremos) else None


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    nombres = {r["letrero"]: r["destino"] for r in leer(DESTINOS)}
    paradas, recorridos = leer(c.respaldo("paraderos.csv")), leer(c.respaldo("recorridos.csv"))

    destinos = {r["letrero"]: destino(r["letrero"], nombres) for r in recorridos}
    faltan = sorted(k for k, v in destinos.items() if not v)
    if faltan:
        sys.exit("Destinos sin nombre legible en destinos.csv:\n" + "\n".join(faltan))
    dias: dict[tuple[str, str], set[str]] = {}
    for r in recorridos:
        dias.setdefault((r["recorrido"], r["letrero"]), set()).update(r["dias"])
    raros = {k: v for k, v in dias.items() if v not in ({"L", "S", "D"}, {"L"}, {"L", "S"})}
    if raros:
        sys.exit(f"Días de servicio no previstos: {raros}")
    orden = sorted(dias, key=lambda k: (clave(k[0]), destinos[k[1]]))
    posicion = {k: i for i, k in enumerate(orden)}
    en: dict[str, set[int]] = {}
    for r in recorridos:
        en.setdefault(r["paradero"], set()).add(posicion[(r["recorrido"], r["letrero"])])
    vacios = [p["codigo"] for p in paradas if p["codigo"] not in en]
    if vacios:
        # El programa incluye paraderos suspendidos: sin micros no se publican.
        print(f"sin recorridos, no se publican: {', '.join(vacios)}")
        paradas = [p for p in paradas if p["codigo"] in en]

    j = lambda v: json.dumps(v, ensure_ascii=False)
    lineas = encabezado("BusNetwork", [
        f"Paraderos de {c.nombre} y los recorridos que se detienen en cada uno,",
        "según el programa oficial de Red Movilidad (GTFS de DTPM del 2026-12-26).",
        "`lines` de cada paradero son posiciones de la lista de recorridos.",
    ], "paraderos.py")
    lineas += ["export const busNetwork: BusNetwork = {", '  sourceId: "dtpm-gtfs",', "  lines: ["]
    for ruta, letrero in orden:
        solo = {"L": ", weekdaysOnly: true", "LS": ", notSundays: true"}.get("".join(sorted(dias[(ruta, letrero)])), "")
        lineas.append(f"    {{ route: {j(ruta)}, to: {j(destinos[letrero])}{solo} }},")
    lineas += ["  ],", "  stops: ["]
    for p in paradas:
        codigo = p["codigo"]
        if not p["nombre"].startswith(f"{codigo}-"):
            sys.exit(f"Nombre de paradero inesperado: {p['nombre']}")
        nombre = " ".join(p["nombre"][len(codigo) + 1:].split())
        lineas.append(f"    {{ code: {j(codigo)}, name: {j(nombre)}, lat: {float(p['lat'])}, "
                      f"lng: {float(p['lng'])}, lines: {j(sorted(en[codigo]))} }},")
    lineas += ["  ],", "};", ""]
    c.salida("bus-network.ts").write_text("\n".join(lineas), encoding="utf-8")
    estaciones = leer(c.respaldo("estaciones.csv"))
    if estaciones:
        estaciones_ts(c, estaciones, nombres)
    print(f"{c.nombre}: {len(paradas)} paraderos, {len({r for r, _ in orden})} recorridos, {len(orden)} con destino, "
          f"{len(estaciones)} estaciones")


if __name__ == "__main__":
    main()
