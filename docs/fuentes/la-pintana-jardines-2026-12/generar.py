"""Genera src/data/communes/la-pintana/nurseries.ts (jardines y salas cuna).

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-jardines-2026-12/generar.py

Con los archivos originales rehace antes los extractos (ver metodologia.md):
    python3 .../generar.py <parvularia-2025.csv> <geoportal.geojson>

Se detiene si cambia la cantidad de jardines, si aparece uno sin nombre
legible definido aquí o si alguno no está en la capa municipal.
"""

import csv
import json
import sys
from pathlib import Path

HERE = Path(__file__).parent
OUT = Path("src/data/communes/la-pintana/nurseries.ts")
MINEDUC = HERE / "mineduc-parvularia-2025.csv"
GEOPORTAL = HERE / "geoportal-jardines.csv"
EXPECTED = 38
# Con menos niños que esto, la matrícula no se publica.
MIN_CHILDREN = 10

# Código → (nombre, dirección, nombre en la capa, quién lo administra).
# Nombre y dirección en ortografía normal; el original queda en los CSV.
# «Administra» solo cuando la capa nombra a otra institución. Los cuatro que
# la capa da como municipales van en None: la educación municipal pasó al
# Servicio Local Del Pino en 2025 y la capa no lo refleja.
READABLE = {
    # JUNJI
    "13112010": ("Aguas Claras", "Antonio Machado N° 1900", "JARDIN INFANTIL AGUAS CLARAS", None),
    "13112005": ("Antu-Liwen", "General Bernardino Parada N° 1160", "SALA CUNA Y JARDIN INFANTIL ANTU-LIWEN", None),
    "13112035": ("Atipiri", "Padre Hurtado N° 13188", "JARDIN INFANTIL ATIPIRI", "Corporación Educacional Cristo Joven"),
    "13112030": ("Buen Pastor", "Juanita N° 13625", "JARDIN INFANTIL Y SALA CUNA BUEN PASTOR", "Sociedad de Asistencia y Capacitación"),
    "13112011": ("Caviahue", "General Arriagada N° 0968", "JARDIN INFANTIL CAVIAHUE", None),
    "13112042": ("Cedin", "Juanita N° 14076", "JARDIN INFANTIL CEDIN", None),
    "13112025": ("El Roble", "Avenida El Observatorio N° 1765", "JARDIN INFANTIL EL ROBLE", None),
    "13112006": ("Kipai-Antu", "Pasaje 12 N° 12916", "JARDIN INFANTIL Y SALA CUNA KIPAI-ANTU", None),
    "13112002": ("Lobito Bueno", "General Bernardino Parada N° 0927", "JARDIN INFANTIL Y SALA CUNA LOBITO BUENO", None),
    "13112018": ("Los Pintanitos I", "Juanita N° 13743", "JARDIN INFANTIL LOS PINTANITOS I", None),
    "13112033": ("Los Pintanitos II", "Juanita N° 13743", "JARDIN INFANTIL LOS PINTANITOS II", None),
    "13112007": ("Luz del Mañana", "Calle A N° 1174", "JARDIN INFANTIL Y SALA CUNA LUZ DEL MAÑANA", None),
    "13112003": ("Millantun", "Profesor Julio Chávez N° 12613", "JARDIN INFANTIL Y SALA CUNA MILLANTUN", None),
    "13112036": ("Millaray", "El Ombú N° 03758", "JARDIN INFANTIL MILLARAY", "Corporación Jesús Niño"),
    "13112023": ("Monseñor Santiago Tapia", "Batallón Chacabuco Norte N° 02791", "SALA CUNA MONSEÑOR SANTIAGO TAPIA", "Hogar de Cristo"),
    "13112026": ("Mundo Activo", "Joaquín Edwards Bello N° 10705", "JARDIN INFANTIL MUNTO ACTIVO", None),
    "13112027": ("Peumayen", "Juanita N° 14084", 'SALA CUNA PEUMAYEN "LUGAR DE SUEÑOS"', "Fundación Cristo Vive"),
    "13112004": ("Pupeñi", "Jacarandá N° 0693", "JARDIN INFANTIL Y SALA PUPEÑI", None),
    "13112001": ("Rayito de Sol", "Andrés Bello N° 12558", "JARDIN INFANTIL Y SALA CUNA RAYITO DE SOL", None),
    "13112032": ("San Daniel", "Capitán Ignacio Carrera Pinto N° 0770", "JARDIN INFANTIL SAN DANIEL", None),
    "13112043": ("San Rafael", "La Primavera N° 02887", "JARDIN INFANTIL SAN RAFAEL", None),
    "13112041": ("Santa Rosa", "Avenida Santa Rosa N° 11735", "JARDIN INFANTIL SANTA ROSA", None),
    "13112022": ("Tierra de Niños", "San Juan Bautista N° 10611", "JARDIN INFANTIL TIERRA DE NIÑOS", "Fundación Cristo Vive"),
    # Integra
    "131717": ("Arca de Noé", "El Fundador N° 13682", "JARDIN INFANTIL Y SALA CUNA ARCA DE NOE", None),
    "131713": ("Idequitos", "Sexto de Línea N° 14042", "JARDIN INFANTIL IDEQUITOS", None),
    "131705": ("Juan Pablo II", "Del Sembrador N° 2243", "JARDIN INFANTIL Y SALA CUNA JUAN PABLO II", None),
    "131716": ("Kumelén", "Tomé N° 0803", "JARDIN INFANTIL Y SALA CUNA KUMELEN", None),
    "131711": ("Madre Teresa de Calcuta", "Bahía Catalina N° 10775", "JARDIN INFANTIL MADRE TERESA DE CALCUTA", None),
    "131715": ("Millantú", "Gabriela Figueroa N° 10960", "JARDIN INFANTIL Y SALA CUNA MILLANTU", None),
    "131702": ("Pablo de Rokha", "Junquillas N° 0834 y 0848", "JARDIN INFANTIL Y SALA CUNA PABLO DE ROKHA", None),
    "131701": ("Planeta de Niños", "Batallón Chacabuco Sur N° 02490", "JARDIN INFANTIL Y SALA CUNA PLANETA DE NIÑOS", None),
    "131703": ("Rosario Chacón de Prat", "Los Limoneros N° 13187", "JARDIN INFANTIL Y SALA CUNA ROSARIO CHACON DE PRAT", None),
    "131707": ("Sagrada Familia", "Antonio Machado N° 1550", "JARDIN INFANTIL Y SALA CUNA SAGRADA FAMILIA", None),
    "131704": ("Santiago Nueva Extremadura", "El Fundador N° 13354", "JARDIN INFANTIL Y SALA CUNA SANTIAGO NUEVA EXTREMADURA", None),
    "131706": ("Santo Tomás", "Reyes Católicos N° 10580", "JARDIN INFANTIL Y SALA CUNA SANTO TOMAS", None),
    "131723": ("Semillita de Esperanza", "Pasaje Salomé N° 1053", "SALA CUNA SEMILLITA DE ESPERANZA", None),
    "131712": ("Villa Las Américas", "Los Olmecas N° 10662", "JARDIN INFANTIL VILLA LAS AMERICAS", None),
    "131722": ("Violeta Parra", "Violeta Parra N° 1767", "SALA CUNA VIOLETA PARRA", None),
}

# La tabla los pone en La Pintana, pero su código es de la serie de La Granja
# (1316) y no están en la capa municipal.
OTRA_COMUNA = {"131601": "Santiago Bueras", "131602": "San Gregorio", "131603": "Yungay"}
# Al revés: código de La Pintana (1317) con otra comuna en la tabla. Los tres
# están en la capa municipal.
COMUNA_ERRADA = {"131712", "131716", "131723"}

LEVELS = {"sala_cuna": ("SC_MEN", "SC_MAY"), "medio": ("MED_MEN", "MED_MAY"), "transicion": ("NT1", "NT2")}


def extract(parvularia: str, geoportal: str) -> None:
    """Deja solo los jardines de la comuna y las columnas usadas, sin el
    desglose por sexo ni los campos de contacto de la capa."""
    with open(parvularia, encoding="utf-8-sig") as f:
        rows = [
            r for r in csv.DictReader(f)
            if (r["ORIGEN"] == "2" and r["COD_COM_ESTAB"] == "13112")
            or (r["ORIGEN"] == "3" and (r["COD_COM_ESTAB"] == "13112" or r["ID_ESTAB"].startswith("1317")))
        ]
    with open(MINEDUC, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["codigo", "red", "nombre", "comuna_en_la_tabla", *LEVELS, "total"])
        for r in sorted(rows, key=lambda r: (r["ORIGEN"], r["ID_ESTAB"])):
            has = [int(any(int(r[f"{c}_{s}"]) for c in cols for s in ("SI", "H", "M"))) for cols in LEVELS.values()]
            w.writerow([r["ID_ESTAB"], {"2": "junji", "3": "integra"}[r["ORIGEN"]], r["NOM_ESTAB"],
                        r["NOM_COM_ESTAB"], *has, r["N_TOTAL"]])

    features = json.loads(Path(geoportal).read_text())["features"]
    rows = set()
    for f in features:
        p, (lng, lat) = f["properties"], f["geometry"]["coordinates"]
        if p["NOMBRE"].startswith(("JARDIN INFANTIL", "SALA CUNA")):
            rows.add((p["NOMBRE"].strip(), " ".join(p["DIRECCION"].split()), (p["ADSCRIPCIO"] or "").strip(),
                      f"{lat:.6f}", f"{lng:.6f}"))
    with open(GEOPORTAL, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(["nombre", "direccion", "adscripcion", "lat", "lng"])
        w.writerows(sorted(rows))


def main() -> None:
    if len(sys.argv) == 3:
        extract(sys.argv[1], sys.argv[2])

    with open(MINEDUC, encoding="utf-8") as f:
        table = {r["codigo"]: r for r in csv.DictReader(f)}
    with open(GEOPORTAL, encoding="utf-8") as f:
        layer = {" ".join(r["nombre"].split()): r for r in csv.DictReader(f)}

    for code in OTRA_COMUNA:
        table.pop(code)
    if set(table) != set(READABLE) or len(table) != EXPECTED:
        raise SystemExit(f"cambió la lista de jardines: {sorted(set(table) ^ set(READABLE))}")
    odd = {c for c, r in table.items() if r["comuna_en_la_tabla"] != "LA PINTANA"}
    if odd != COMUNA_ERRADA:
        raise SystemExit(f"cambiaron los jardines con otra comuna en la tabla: {sorted(odd)}")

    items = []
    for code, (name, address, key, operator) in READABLE.items():
        row, place = table[code], layer.pop(key, None)
        if place is None:
            raise SystemExit(f"{name}: no está en la capa municipal como {key!r}")
        levels = [k for k in LEVELS if row[k] == "1"]
        total = int(row["total"])
        items.append({
            "id": f"lp-jardin-{code}",
            "name": f"{'Sala cuna' if levels == ['sala_cuna'] else 'Jardín infantil'} {name}",
            "address": address,
            "network": row["red"],
            "operator": operator,
            "levels": levels,
            "children": total if total >= MIN_CHILDREN else None,
            "lat": float(place["lat"]),
            "lng": float(place["lng"]),
        })
    items.sort(key=lambda i: i["name"].split(" ", 2)[2])

    lines = [
        'import type { Nursery } from "@/types";',
        "",
        "/**",
        " * Jardines infantiles y salas cuna públicos de La Pintana (JUNJI e Integra),",
        " * con datos de MINEDUC al 31 de agosto de 2025. Archivo generado por",
        " * docs/fuentes/la-pintana-jardines-2026-12/generar.py: no se edita a mano.",
        " */",
        "export const nurseries: Nursery[] = [",
    ]
    for i in items:
        lines.append("  {")
        lines += [f"    {k}: {json.dumps(v, ensure_ascii=False)}," for k, v in i.items()]
        lines += ['    coordsSourceId: "lp-geo-educacion",', '    sourceId: "cl-mineduc-parvularia",', "  },"]
    lines += ["];", ""]
    OUT.write_text("\n".join(lines), encoding="utf-8")

    total = sum(int(table[c]["total"]) for c in READABLE)
    print(f"{len(items)} jardines y salas cuna, {total} niñas y niños → {OUT}")
    print("en la capa municipal sin publicar:", "; ".join(sorted(layer)))


if __name__ == "__main__":
    main()
