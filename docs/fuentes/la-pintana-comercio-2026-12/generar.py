"""Genera src/data/communes/la-pintana/commerce.ts (comercio y patentes).

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-comercio-2026-12/generar.py

Con los archivos originales rehace antes los extractos:
    python3 .../generar.py <servicios.geojson> <carpeta con las consultas agrupadas>

La capa de patentes trae RUT y nombres: nunca se descargó fila por fila. Solo
se consultaron conteos agrupados por actividad y por sector, y del texto de
la actividad se guarda la palabra que define el rubro, porque algunos textos
incluyen nombres de personas.
"""

import collections
import csv
import json
import re
import sys
import unicodedata
from pathlib import Path

HERE = Path(__file__).parent
OUT = Path("src/data/communes/la-pintana/commerce.ts")
SERVICES = HERE / "geoportal-servicios.csv"
BY_ACTIVITY = HERE / "patentes-por-rubro.csv"
BY_SECTOR = HERE / "patentes-por-sector.csv"

# OBJECTID → (id, tipo, nombre, dirección, nota). Nombre y dirección en
# ortografía normal; el original queda en el CSV.
SHOPS = {
    93: ("alvi", "supermercado", "Supermercado Alvi", "Avenida Santa Rosa N° 13210", None),
    114: ("lider", "supermercado", "Supermercado Líder", "Gabriela N° 02541", None),
    115: ("santa-isabel", "supermercado", "Supermercado Santa Isabel", "Avenida Santa Rosa N° 13015", None),
    130: ("las-catalpas", "supermercado", "Centro Comercial Las Catalpas", "Avenida Santa Rosa N° 12980", None),
    41: ("farmacia-de-lo-alto-violeta-parra", "farmacia", "Farmacia De Lo Alto (Violeta Parra)", "Violeta Parra N° 2137", None),
    44: ("farmacia-de-lo-alto-latorre", "farmacia", "Farmacia De Lo Alto (Almirante Latorre)", "Almirante Latorre N° 10691", None),
    48: ("farmacia-gabriela", "farmacia", "Farmacia Gabriela", "General Arriagada N° 0503", None),
    88: ("farmacia-sozafar", "farmacia", "Farmacia Sozafar", "Baldomero Lillo N° 1462", None),
    89: ("farmacia-lanvar", "farmacia", "Farmacia Lanvar", "Patagonia N° 12811", None),
    90: ("farmacia-salcobrand", "farmacia", "Farmacia Salcobrand", "Baldomero Lillo N° 1872", None),
    91: ("farmacia-meddica", "farmacia", "Farmacia Meddica", "Gabriela N° 02541", None),
    92: ("farmacia-cruz-verde", "farmacia", "Farmacia Cruz Verde", "Avenida Santa Rosa N° 13015", None),
    117: ("farmacia-farmasur", "farmacia", "Farmacia Farmasur", "San Francisco N° 13120", None),
    124: ("farmacia-dr-simi", "farmacia", "Farmacia del Dr. Simi", None,
          "El registro municipal repite la dirección de otra farmacia. El punto del mapa está en Avenida Santa Rosa."),
    128: ("farmacia-juanita", "farmacia", "Farmacia Juanita", "Juanita N° 13678", None),
    94: ("bancoestado", "banco", "BancoEstado", "Avenida Santa Rosa N° 12960", None),
    113: ("serviestado", "banco", "ServiEstado", "Avenida Santa Rosa N° 12786", None),
    129: ("banco-santander", "banco", "Banco Santander", "Baldomero Lillo N° 1964", None),
    100: ("caja-los-heroes", "banco", "Caja de Compensación Los Héroes", "Avenida Santa Rosa N° 12782 - 12784", None),
    49: ("bencinera-santa-rosa-10801", "bencinera", "Bencinera de Santa Rosa 10801", "Avenida Santa Rosa N° 10801",
         "El registro municipal la nombra Petrobras; OpenStreetMap, Aramco."),
    95: ("bencinera-gabriela-03480", "bencinera", "Bencinera de Gabriela 03480", "Gabriela N° 03480",
         "El registro municipal no indica la marca; OpenStreetMap la nombra Modena Combustibles."),
    96: ("copec-santa-rosa", "bencinera", "Bencinera Copec (Santa Rosa)", "Avenida Santa Rosa N° 13010",
         "El registro municipal dice Gabriela N° 13010; esa numeración es de Santa Rosa, como la ubica OpenStreetMap."),
    97: ("copec-montt-salamanca", "bencinera", "Bencinera Copec (Montt Salamanca)", "Teniente Montt Salamanca N° 12112", None),
    98: ("shell-gabriela", "bencinera", "Bencinera Shell", "Gabriela N° 03040", None),
    118: ("revision-tecnica-chrt", "revision", "Revisión técnica CHRT", "Lo Blanco N° 1789", None),
    119: ("revision-tecnica-applus", "revision", "Revisión técnica Applus", "Gabriela N° 02891", None),
    120: ("revision-tecnica-tuv", "revision", "Revisión técnica TÜV Rheinland", "Gabriela N° 03470", None),
    103: ("correos", "servicio", "Correos de Chile", "Baldomero Lillo N° 1721", None),
    111: ("registro-civil", "servicio", "Registro Civil", "Baldomero Lillo N° 1711", None),
    122: ("chileatiende", "servicio", "ChileAtiende", "Baldomero Lillo N° 1966", None),
    102: ("cge", "servicio", "CGE (compañía de electricidad)", "Baldomero Lillo N° 1935", None),
}
KIND_ORDER = ["supermercado", "farmacia", "banco", "bencinera", "revision", "servicio"]
# Dependencias municipales y centros comunitarios (los principales ya están en
# el mapa como lugares), y Telefónica: comparte dirección con el Departamento
# de Salud y no consta que atienda público.
NOT_SHOPS = {45, 50, 51, 99, 101, 104, 105, 106, 107, 108, 109, 110, 112, 116, 121, 123, 126, 127}

KINDS = {0: "alcoholes", 1: "comercial", 2: "industrial", 3: "microempresa"}
EXPECTED = {"alcoholes": 299, "comercial": 994, "industrial": 65, "microempresa": 1163}

# Rubro → palabras que lo definen. Cada patente se cuenta una vez, en el rubro
# de la primera palabra reconocida del texto («ALMACÉN, BAZAR Y PAQUETERÍA» es
# almacén).
RUBROS = [
    ("oficina", "Oficinas de empresas", r"\bOFIC?I?\w*|CONSULTOR\w*|ASESORIA"),
    ("almacen", "Almacenes y abarrotes",
     r"\bALMACEN(?:ES)?\b(?! DE PINTURA)|ALMACEN\w*BAZAR|ABARROTES?|MINIMERCADOS?|MINIMARKET|SUPERMERCADOS?|COMESTIBLES?"
     r"|LACTEOS?|CECINAS?|FIAMBRERIA|ROTISERIA|ENCURTIDOS?|FRUTOS DEL PAIS|FRUTOS SECOS|HUEVOS?|CONGELADOS?"),
    ("bazar", "Bazar, ropa y artículos de aseo",
     r"BAZAR(?:ES)?|PAQUETERIAS?|\bPAQ\w*|CUMPLEANOS|COTILLON|LIBRERIA|FOTOCOPIA\w*|\bROPA|VESTIR|CALZADO|ZAPATOS|LANAS"
     r"|JUGUET\w*|CONFECCION\w*|PERFUMERIA|FLORES|FLORERIA|\bASEO|DETERGENTES?|PANALES|(?:ARTICULOS|PRODUCTOS) PLASTICOS"
     r"|HOGAR|COSTURA|REGALOS?|MODISTA|VESTUARIO"),
    ("dulces", "Dulces, confites y bebidas", r"DULCES?|CONFIT\w*|CIGARR\w*|HELADOS|BEBIDAS"),
    ("comida", "Comida preparada",
     r"COMIDAS?|RESTAURAN\w*|FUENTE DE SODA|AL PASO|PLATOS|PIZZ\w*|SUSHI|EMPANADAS?|EMPAREDADOS?|ASADURIA|PAPAS FRITAS"
     r"|\bCAFE\b(?! EN GRANO)|CAFETERIA|GELATERIA|HELADERIA|COMPLETOS|SOPAIPILLAS|POLLOS? ASADOS?|JUGOS"
     r"|ALIMENTOS PREPARADOS(?! PARA ANIMAL)"),
    ("pan", "Amasanderías y pastelerías", r"AMASANDERIA|PANADERIA|PASTEL\w*|MASAS|REPOSTERIA|\bPAN\b|TORTAS|CHURROS"),
    ("carne", "Carnicerías y verdulerías",
     r"CARNICERIAS?|CARNES?\b|\bAVES|PESCAD\w*|MARISCOS?|CARNICOS|VERDULERIA|FRUTAS?|VERDURAS?|HORTALIZAS?"),
    ("belleza", "Peluquerías y belleza", r"PELUQUERIAS?(?! CANINA)|BARBERIA|BELLEZA|ESTETICA|MANICUR\w*|TATUAJES|COSMET\w*"),
    ("mascota", "Mascotas", r"MASCOTAS?|VETERINARIAS?|CANINA|ANIMALES|FORRAJE"),
    ("ferreteria", "Ferretería, muebles y construcción",
     r"FERRETER\w*|CONSTRUCCION|PINTURA|MADERA|BARRACAS?|VIDRIOS?|ELECTRICIDAD|GASFIT\w*|MATERIALES|ESTRUCTURAS"
     r"|HOJALATERIA|ALUMINIO|LLAVES|HERRAMIENTAS|\bMUEBLE\w*|\bARIDOS|TORNERIA|ELECTRICOS|OBRAS"),
    ("auto", "Autos, repuestos y transporte",
     r"AUTOMO\w*|VEHICULOS?|VULCANIZACION|RES?PUESTOS?|DESARMADURIA|MECANIC[AO](?! DE PRECISION)|LUBRICANTES?|BENCINA"
     r"|REVISION TECNICA|CAJAS DE CAMBIO|TRANSPORTE|NEUMATICOS?|\bMOTOS?\b|BICICLETAS?|ESTACIONAMIENTOS?"),
    ("salud", "Farmacias, ópticas y salud",
     r"FARMACIAS?|MEDIC\w*|DENTAL\w*|OPTIC[AO]S?|CLINICAS?(?! VETERIN)|KINESI\w*|PODOLOGIA|HOSPITALES"),
]
OTHER = ("otros", "Otros rubros")
# Patentes de alcoholes arrendadas que la capa repite entre las comerciales.
RENTED = re.compile(r"ARRIENDO.*(PATENTE|PTTE|ROL)|ALCOHOLICAS")

SECTORS = {
    "CENTRO": "sector-centro",
    "CENTRRO": "sector-centro",
    "CENTRO CIVICO": "sector-centro",
    # Zona del centro cívico, entre Baldomero Lillo y Gabriela.
    "SUBCENTRO DE EQUIPAMIENTO METROPOLITANO": "sector-centro",
    "EL ROBLE": "sector-el-roble",
    "LAS ROSAS": "sector-las-rosas",
    "SANTO TOMAS": "sector-santo-tomas",
    "HUERTOS JOSE MAZA": "sector-huertos-jose-maza",
    "EL CASTILLO": "sector-el-castillo",
    "MAPUHUE": "sector-mapuhue",
    "EX FUNDO LA PRIMAVERA": "sector-ex-fundo-la-primavera",
    "EX FUNDO SAN ANTONIO": "sector-ex-fundo-san-antonio",
    "ANTUMAPU": "sector-antumapu",
}


def plain(text: str) -> str:
    text = unicodedata.normalize("NFD", (text or "").upper()).encode("ascii", "ignore").decode()
    return " ".join(text.split())


def rubro_of(text: str):
    """Rubro y palabra que lo define: gana la que aparece primero."""
    text = plain(text)
    best = (len(text) + 1, OTHER[0], "")
    if not RENTED.search(text):
        for key, _, pattern in RUBROS:
            match = re.search(pattern, text)
            if match and match.start() < best[0]:
                best = (match.start(), key, match.group(0))
    return best[1], best[2]


def extract(services: str, folder: str) -> None:
    with open(SERVICES, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["objectid", "nombre", "direccion", "lat", "lng"])
        for x in sorted(json.loads(Path(services).read_text())["features"], key=lambda x: x["properties"]["OBJECTID"]):
            p, (lng, lat) = x["properties"], x["geometry"]["coordinates"]
            w.writerow([p["OBJECTID"], " ".join(p["NOMBRE"].split()), " ".join((p["DIRECCION"] or "").split()),
                        f"{lat:.6f}", f"{lng:.6f}"])

    def grouped(name):
        for x in json.loads((Path(folder) / name).read_text())["features"]:
            a = x["attributes"]
            yield next(v for k, v in a.items() if k != "N"), a["N"]

    activity, sector = collections.Counter(), collections.Counter()
    for layer, kind in KINDS.items():
        for text, n in grouped(f"act{layer}.json"):
            activity[(kind, *(rubro_of(text) if kind in ("comercial", "microempresa") else ("", "")))] += n
        for text, n in grouped(f"sec{layer}.json"):
            sector[(kind, plain(text).removeprefix("SECTOR ").strip())] += n
    for path, header, rows in (
        (BY_ACTIVITY, ["tipo", "rubro", "palabra", "patentes"], activity),
        (BY_SECTOR, ["tipo", "sector_en_la_capa", "patentes"], sector),
    ):
        with open(path, "w", newline="", encoding="utf-8") as f:
            w = csv.writer(f, lineterminator="\n")
            w.writerow(header)
            w.writerows([*k, n] for k, n in sorted(rows.items()))


def read(path):
    with open(path, encoding="utf-8") as f:
        return list(csv.DictReader(f))


def main() -> None:
    if len(sys.argv) == 3:
        extract(sys.argv[1], sys.argv[2])

    services = {int(r["objectid"]): r for r in read(SERVICES)}
    if set(services) != set(SHOPS) | NOT_SHOPS:
        raise SystemExit(f"cambió el registro de servicios: {sorted(set(services) ^ (set(SHOPS) | NOT_SHOPS))}")
    shops = [
        {"id": f"lp-comercio-{key}", "kind": kind, "name": name, "address": address, "note": note,
         "lat": float(services[oid]["lat"]), "lng": float(services[oid]["lng"]), "sourceId": "lp-geo-servicios"}
        for oid, (key, kind, name, address, note) in SHOPS.items()
    ]
    shops.sort(key=lambda s: (KIND_ORDER.index(s["kind"]), plain(s["name"])))

    totals, rubros = collections.Counter(), collections.defaultdict(collections.Counter)
    for r in read(BY_ACTIVITY):
        totals[r["tipo"]] += int(r["patentes"])
        if r["rubro"]:
            rubros[r["rubro"]][r["tipo"]] += int(r["patentes"])
    if dict(totals) != EXPECTED:
        raise SystemExit(f"cambió la cantidad de patentes: {dict(totals)}")
    sectors, unknown = collections.defaultdict(collections.Counter), 0
    for r in read(BY_SECTOR):
        name, n = r["sector_en_la_capa"], int(r["patentes"])
        if not name:
            unknown += n
        elif name not in SECTORS:
            raise SystemExit(f"sector desconocido en la capa: {name!r}")
        else:
            sectors[SECTORS[name]][r["tipo"]] += n
    if sum(sum(c.values()) for c in sectors.values()) + unknown != sum(EXPECTED.values()):
        raise SystemExit("los sectores no suman el total de patentes")

    def text(value):
        return json.dumps(value, ensure_ascii=False)

    names = {key: label for key, label, _ in RUBROS} | {OTHER[0]: OTHER[1]}
    order = sorted((k for k in rubros if k != "otros"), key=lambda k: -sum(rubros[k].values())) + ["otros"]
    lines = [
        'import type { CommerceProfile, Shop } from "@/types";',
        "",
        "/**",
        " * Comercio de La Pintana según GeoPintana. Archivo generado por",
        " * docs/fuentes/la-pintana-comercio-2026-12/generar.py: no se edita a mano.",
        " */",
        "",
        "/** Locales del registro municipal de servicios (capa editada el 2025-12-04). */",
        "export const shops: Shop[] = [",
    ]
    for s in shops:
        lines.append("  {")
        lines += [f"    {k}: {text(v)}," for k, v in s.items()]
        lines.append("  },")
    lines += [
        "];",
        "",
        "/**",
        " * Patentes vigentes en la capa municipal (editada el 2026-06-27), contadas",
        " * por rubro y por sector. `rubros` reúne las comerciales y las de",
        " * microempresa familiar.",
        " */",
        "export const commerce: CommerceProfile = {",
        '  sourceId: "lp-geo-patentes",',
        f"  licences: {{ {', '.join(f'{k}: {EXPECTED[k]}' for k in ('comercial', 'microempresa', 'alcoholes', 'industrial'))} }},",
        "  rubros: [",
    ]
    for k in order:
        c = rubros[k]
        lines.append(f"    {{ id: {text(k)}, name: {text(names[k])}, comercial: {c['comercial']}, microempresa: {c['microempresa']} }},")
    lines += ["  ],", "  sectors: ["]
    for k in sorted(sectors, key=lambda k: -sum(sectors[k].values())):
        c = sectors[k]
        lines.append(f"    {{ sectorId: {text(k)}, comercial: {c['comercial']}, microempresa: {c['microempresa']}, "
                     f"alcoholes: {c['alcoholes']}, industrial: {c['industrial']} }},")
    lines += ["  ],", f"  withoutSector: {unknown},", "};", ""]
    OUT.write_text("\n".join(lines), encoding="utf-8")
    print(f"{len(shops)} locales y {sum(EXPECTED.values())} patentes → {OUT}")


if __name__ == "__main__":
    main()
