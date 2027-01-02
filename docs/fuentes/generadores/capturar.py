"""Baja lo que se pide comuna por comuna a servicios públicos.

    python3 docs/fuentes/generadores/capturar.py <comuna> <originales> [qué…]

Qué (todo, si no se dice): `vitrina`, `mineduc`, `junji`, `osm`.

- vitrina: ficha de cada colegio en la vitrina de admisión del MINEDUC. Guarda
  solo dirección, orientación, régimen y actividades; los nombres, correos y
  teléfonos de personas se descartan al leer.
- mineduc: capa de establecimientos escolares y de educación parvularia (2021)
  del visor de la Superintendencia del Medio Ambiente.
- junji: mapa público de jardines de JUNJI, por cuadrículas de 1,5 km.
- osm: calles, comercio y áreas verdes de OpenStreetMap (© sus colaboradores,
  ODbL), por cuadrículas de 2,5 km para no recargar el servicio.

Necesita el límite de la comuna (territorio.py) y, para la vitrina, el
Directorio Oficial (descargar.py). Pide despacio y guarda lo ya respondido: si
se corta, se vuelve a correr y sigue donde quedó.
"""

import json
import sys
import time
import urllib.error
import urllib.parse
import urllib.request
from pathlib import Path

from comun import Comuna, comuna, filas, limite, uno

AGENTE = "Mozilla/5.0"
SMA = "https://ideserver.sma.gob.cl/arcgis/rest/services/IDE/Infraestructura_rural_urbana/MapServer"
VITRINA = "https://apisae.mineduc.cl/sae-api-vitrina/v1/establecimientos"
JUNJI = "https://lbmulti.junji.gob.cl/geomap-service/graphql"
OVERPASS = "https://overpass.openstreetmap.fr/api/interpreter"

CONSULTAS_OSM = {
    "calles": '[out:json][timeout:60][bbox:{caja}];way["highway"]["name"]'
    '["highway"!~"^(footway|cycleway|steps|path)$"];out tags geom;',
    "comercio": "[out:json][timeout:60][bbox:{caja}];("
    'nwr["amenity"~"^(pharmacy|bank|fuel|vehicle_inspection|post_office|cinema)$"];'
    'nwr["shop"~"^(supermarket|mall|wholesale)$"];);out meta center;',
    "verde": '[out:json][timeout:60][bbox:{caja}];nwr["leisure"~"^(park|garden|nature_reserve|recreation_ground)$"]'
    '["name"];out geom;',
    "centros-comerciales": '[out:json][timeout:60][bbox:{caja}];(way["shop"="mall"];relation["shop"="mall"];'
    'way["landuse"="retail"]["name"];);out tags geom;',
}


def pedir(url: str, cuerpo: bytes | None = None, cabeceras: dict[str, str] | None = None, espera: int = 40):
    """Respuesta JSON; {} si no existe (404) y None si el servicio no responde bien."""
    pedido = urllib.request.Request(url, data=cuerpo, headers={"User-Agent": AGENTE, **(cabeceras or {})})
    try:
        with urllib.request.urlopen(pedido, timeout=espera) as respuesta:
            return json.load(respuesta)
    except urllib.error.HTTPError as e:
        return {} if e.code == 404 else None
    except (OSError, ValueError):
        return None


def caja(c: Comuna, margen: float = 0.006) -> tuple[float, float, float, float]:
    """Sur, oeste, norte y este del límite, con unos 600 m alrededor."""
    lats, lngs = zip(*limite(c))
    return min(lats) - margen, min(lngs) - margen, max(lats) + margen, max(lngs) + margen


def cuadriculas(c: Comuna, paso: float):
    sur, oeste, norte, este = caja(c)
    lat = sur
    while lat < norte:
        lng = oeste
        while lng < este:
            yield tuple(round(v, 5) for v in (lat, lng, min(lat + paso, norte), min(lng + paso, este)))
            lng += paso
        lat += paso


def guardar(ruta: Path, datos) -> None:
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text(json.dumps(datos, ensure_ascii=False), encoding="utf-8")


def vitrina(c: Comuna, originales: Path) -> None:
    ruta = originales / f"vitrina/{c.cut}.jsonl"
    ruta.parent.mkdir(parents=True, exist_ok=True)
    listos = {json.loads(l)["rbd"] for l in ruta.read_text(encoding="utf-8").splitlines()} if ruta.exists() else set()
    colegios = [
        r["RBD"]
        for r in filas(uno(originales, "*Directorio_Oficial_EE_2026*.csv"), ";")
        if r["COD_COM_RBD"] == c.cut and r["ESTADO_ESTAB"] == "1" and r["MATRICULA"] == "1"
    ]
    sin_respuesta = []
    with open(ruta, "a", encoding="utf-8") as salida:
        for rbd in (r for r in colegios if r not in listos):
            ficha = pedir(f"{VITRINA}/{rbd}", espera=15)
            time.sleep(0.25)
            if ficha is None:
                sin_respuesta.append(rbd)
                continue
            if not ficha:  # no todos los colegios están en la vitrina
                salida.write(json.dumps({"rbd": rbd, "error": 404}) + "\n")
                continue
            inst = ficha.get("informacionInstitucional") or {}
            sedes = [s.get("direccion") or {} for s in ficha.get("sedes") or []]
            fila = {
                "rbd": rbd,
                "orientacion": inst.get("orientacionReligiosa"),
                "regimen": inst.get("regimen"),
                "web": ficha.get("url"),
                "sedes": [
                    {
                        "calle": s.get("calle"),
                        "comuna": s.get("codigoComuna"),
                        "punto": (s.get("coordenadas") or {}).get("coordinates"),
                    }
                    for s in sedes
                ],
                "actividades": [[a["tipo"], " ".join(a["nombre"].split())] for a in ficha.get("actividades") or []],
            }
            salida.write(json.dumps(fila, ensure_ascii=False) + "\n")
    fichas = [json.loads(l) for l in ruta.read_text(encoding="utf-8").splitlines()]
    print(f"vitrina: {sum('error' not in f for f in fichas)} de {len(colegios)} colegios con ficha;",
          f"sin respuesta {', '.join(sin_respuesta) or 'ninguno'}")


def capa(numero: int, donde: str) -> list[dict]:
    """Registros de una capa de ArcGIS, de mil en mil."""
    todos = []
    while True:
        consulta = urllib.parse.urlencode({
            "where": donde, "outFields": "*", "returnGeometry": "true", "outSR": "4326", "f": "json",
            "resultOffset": len(todos), "resultRecordCount": 1000,
        })
        datos = pedir(f"{SMA}/{numero}/query?{consulta}", espera=60)
        if not datos or "features" not in datos:
            sys.exit(f"La capa {numero} de MINEDUC no responde: vuelve a intentarlo más tarde")
        todos += datos["features"]
        if len(datos["features"]) < 1000:
            return todos


def mineduc(c: Comuna, originales: Path) -> None:
    escolar = capa(5, f"COD_COM_RB={c.cut}")
    guardar(originales / f"direcciones/{c.cut}.json", {"escolar": escolar})
    rm = originales / "direcciones/parvularia-rm.json"
    if not rm.exists():
        # Toda la región: la comuna de la tabla viene corrida en varios jardines.
        region = capa(4, f"COD_COM_ES>={c.cut[:2]}000 AND COD_COM_ES<{int(c.cut[:2]) + 1}000")
        campos = ("ORIGEN", "ID_ESTAB", "NOM_ESTAB", "NOM_COM_ES", "COD_COM_ES", "DIRECCION", "NUMERO", "REFERENCIA",
                  "LATITUD", "LONGITUD")
        guardar(rm, [{k: f["attributes"].get(k) for k in campos} for f in region])
    print(f"mineduc: {len(escolar)} establecimientos escolares")


def junji(c: Comuna, originales: Path) -> None:
    consulta = (
        "query S($input: InstitutionLocationInput!) { data: searchInstitutionLocations(input: $input) { type items {"
        " ... on InstitutionLocationResponse { id address communeId institutionName institutionCode latitude longitude }"
        " ... on InstitutionClusterResponse { institutionCount } } } }"
    )
    memoria = originales / f"junji/{c.cut}.json"
    celdas = json.loads(memoria.read_text(encoding="utf-8")) if memoria.exists() else {}
    todas = list(cuadriculas(c, 0.015))
    for _ in range(3):
        for sur, oeste, norte, este in todas:
            clave = f"{sur},{oeste}"
            if clave in celdas:
                continue
            entrada = {"latitudeMin": sur, "latitudeMax": norte, "longitudeMin": oeste, "longitudeMax": este, "filter": {}}
            datos = pedir(
                JUNJI,
                json.dumps({"query": consulta, "variables": {"input": entrada}}).encode(),
                {"Content-Type": "application/json", "Origin": "https://simmultipostulador.junji.gob.cl"},
                espera=8,
            )
            if datos and (datos.get("data") or {}).get("data"):
                celdas[clave] = datos["data"]["data"]["items"]
                guardar(memoria, celdas)
    jardines = {
        j["id"]: {k: j[k] for k in ("institutionCode", "institutionName", "address", "latitude", "longitude")}
        for items in celdas.values()
        for j in items
        if "id" in j and str(j["communeId"]) == c.cut
    }
    guardar(originales / f"direcciones/junji-{c.cut}.json", list(jardines.values()))
    print(f"junji: {len(jardines)} jardines; respondieron {len(celdas)} de {len(todas)} cuadrículas")


def osm(c: Comuna, originales: Path) -> None:
    for tema, consulta in CONSULTAS_OSM.items():
        elementos, base = {}, None
        for sur, oeste, norte, este in cuadriculas(c, 0.025):
            memoria = originales / f"osm/.celdas/{tema}-{sur}-{oeste}.json"
            datos = json.loads(memoria.read_text(encoding="utf-8")) if memoria.exists() else None
            for espera in (0, 10, 30):
                if datos:
                    break
                time.sleep(espera)
                caja_osm = f"{sur},{oeste},{norte},{este}"
                datos = pedir(OVERPASS, urllib.parse.urlencode({"data": consulta.format(caja=caja_osm)}).encode(), espera=70)
            if not datos:
                sys.exit("OpenStreetMap no responde: vuelve a correr en unos minutos y sigue donde quedó")
            if not memoria.exists():
                guardar(memoria, datos)
                time.sleep(1)
            base = base or datos["osm3s"]["timestamp_osm_base"]
            elementos |= {(e["type"], e["id"]): e for e in datos["elements"]}
        guardar(originales / f"osm/{tema}_{c.prefijo}.json", {"osm3s": {"timestamp_osm_base": base}, "elements": list(elementos.values())})
        print(f"osm: {len(elementos)} elementos de {tema} (al {base})")


CAPTURAS = {"vitrina": vitrina, "mineduc": mineduc, "junji": junji, "osm": osm}


def main() -> None:
    args = sys.argv[1:]
    ensayo = None
    if "--ensayo" in args:
        i = args.index("--ensayo")
        ensayo = Path(args[i + 1]).resolve()
        del args[i : i + 2]
    if len(args) < 2 or not set(args[2:]) <= set(CAPTURAS):
        sys.exit(f"uso: capturar.py <comuna> <originales> [{' '.join(CAPTURAS)}] [--ensayo carpeta]")
    c = comuna(args[0], ensayo, ensayo)
    for nombre in args[2:] or CAPTURAS:
        CAPTURAS[nombre](c, Path(args[1]).resolve())


if __name__ == "__main__":
    main()
