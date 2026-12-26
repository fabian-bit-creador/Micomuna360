"""Genera src/data/communes/la-pintana/technical-links.ts.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-tecnicos-2026-12/generar.py

Con los originales, rehace antes los extractos:
    python3 -I .../generar.py <titulados 2024.csv> <titulados 2025.csv> <matrícula 2026.csv>

La base de titulados viene por estudiante, con un identificador enmascarado.
Aquí solo se guardan totales: ninguna fila de estudiantes queda en el
repositorio. `convenios.csv` se escribió a mano desde las páginas de INACAP y
Duoc UC.

Se detiene si una organización con tres estudiantes o más no está en `NAMES`
ni en `UNNAMED`, o si un convenio nombra una especialidad que el colegio no
imparte.
"""

import csv
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "src/data/communes/la-pintana/technical-links.ts"
SCHOOLS = ROOT / "docs/fuentes/la-pintana-colegios-2026-12/colegios.csv"
SUMMARY = HERE / "practicas-resumen.csv"
ORGANIZATIONS = HERE / "practicas-organizaciones.csv"
DUAL = HERE / "cursos-duales.csv"
AGREEMENTS = HERE / "convenios.csv"
EXPECTED = 14
# Se nombra a una organización desde tres estudiantes de un colegio, o desde
# diez de toda la comuna.
MIN_STUDENTS = 3
MIN_STUDENTS_COMMUNE = 10
COMMUNE = "comuna"
# Desde este RUT son empresas, fundaciones y organismos; antes, personas.
FIRST_ENTITY = 50_000_000
APPROVED = "1"
DUAL_COURSE = "2"
SPECIALTIES = {"41005": "Administración", "58035": "Telecomunicaciones", "64008": "Atención de Enfermería"}
AGREEMENT_SOURCES = {"INACAP": "cl-inacap-articulacion", "Duoc UC": "cl-duoc-articulacion"}

# RUT de la organización que recibió a los estudiantes y cómo se nombra. Los
# colegios escriben el nombre a mano, con muchas variantes.
NAMES = {
    "53226150": "Hogar de Cristo",
    "61113000": "ENAER",
    "61935400": "Fiscalía Metropolitana Sur",
    "61958500": "Hospital Padre Hurtado",
    "65099266": "Fundación La Familia de María",
    "65137956": "Escuela de lenguaje Árbol de Colores",
    "65144987": "Escuela San Marcelo N° 3",
    "65145031": "Escuela de lenguaje The Almond School",
    "65994870": "Enseña Chile",
    "69072400": "Municipalidad de La Granja",
    "69253800": "Municipalidad de La Pintana",
    "70083600": "Casa de salud Santa María Mazzarello",
    "70925500": "Liceo Valle de Lluta",
    "71178900": "Fundación Padre Semería",
    "71551500": "Universidad Santo Tomás",
    "71614000": "Universidad de los Andes",
    "71626200": "ABC Prodein",
    "71877800": "Jardín infantil Idequitos",
    "73099800": "Corporación Educacional Cristo Joven",
    "76014335": "Vanghar",
    "76029192": "Restaurante Italissimo",
    "76083728": "Restaurante Ocean Pacific",
    "76094285": "Instaplan",
    "76097045": "PSS Envases",
    "76108978": "Grupo Schutz",
    "76178360": "Aramark",
    "76188003": "Quality Way Telecomunicaciones",
    "76196687": "Motion Group",
    "76205383": "Outfood",
    "76273516": "Restaurante La Finestra",
    "76278150": "Newen Ingeniería",
    "76288724": "Mega Elevadores",
    "76294160": "World Trade Center Santiago",
    "76304329": "Webclass",
    "76307389": "Chilena de Revisiones Técnicas",
    "76309127": "Daikin",
    "76330196": "Insoin",
    "76401546": "Hotel Sommelier Boutique",
    "76426302": "Teknocal",
    "76442752": "Quebrada Diseño y Fabricación",
    "76470657": "Campos Industrial",
    "76516015": "MEPS",
    "76532444": "MCI",
    "76542736": "Comercializadora EYC",
    "76549864": "Fedir",
    "76570284": "Restaurante Margó",
    "76609677": "MEE",
    "76612878": "SJ Banquetería",
    "76642881": "Canaima",
    "76692589": "Mecánica Integral Villaseca",
    "76720209": "Aplik Trade Marketing",
    "76737150": "Servicios Rimonet",
    "76741235": "Club Manquehue",
    "76742909": "Contacto Social",
    "76768926": "Vigilancia Web",
    "76770720": "Energy Tracking",
    "76790799": "Fabo Services",
    "76830924": "Ferval",
    "76834986": "Sustenta",
    "76862050": "Joyería Aurus",
    "76892720": "Access Chile",
    "77030540": "Lureye",
    "77041283": "Metfy Telecom",
    "77050616": "DeepView",
    "77096917": "NOW",
    "77166818": "Hotel Hyatt Place Vitacura",
    "77261280": "Falabella",
    "77433005": "Hogar de mayores Esperanza de Dios",
    "77435230": "Neumáticos y Llantas del Pacífico",
    "77464088": "Las Hortensias",
    "77497400": "Insumos y Servicios Médicos",
    "77546474": "Sociedad Gastronómica Javier",
    "77639102": "Steel Security",
    "77735610": "Mueblería Remaval",
    "77802810": "Aconditermic",
    "77879240": "Samsung",
    "77883900": "Ilumina",
    "77907805": "Conduce Sonriendo",
    "77909330": "Comercial Igal",
    "77999760": "Constructora Lo Campino",
    "78367350": "Elfle",
    "78408990": "Cencosud (centros comerciales)",
    "78793360": "Casino Express",
    "78807820": "Jardín infantil Semillita",
    "78856570": "El Mesón Nerudiano",
    "78947550": "CEVA Logistics",
    "79562730": "TÜV Rheinland",
    "79848580": "Miservice",
    "79859380": "Constructora Planes",
    "81185000": "CESMEC",
    "81274800": "Centro de Salud Universidad de los Andes",
    "81527100": "INRA Refrigeración Industrial",
    "81698900": "Pontificia Universidad Católica",
    "82648400": "Sociedad de Instrucción Primaria",
    "84071200": "Librería Luces",
    "84302700": "Albin Trotter",
    "86242400": "Termofrío",
    "86310700": "Walter Lund",
    "88983600": "GTD Teleductos",
    "90844000": "Küpfer",
    "92147000": "Wenco",
    "92176000": "Aceros AZA",
    "92580000": "Entel",
    "93460000": "Pullman Bus",
    "94623000": "Sodexo",
    "95896000": "Transportes Cometa",
    "96529310": "Softys",
    "96659800": "Cinemark",
    "96669350": "Ebosa",
    "96710540": "Teknica",
    "96789870": "CBRE",
    "96792430": "Sodimac",
    "96794440": "Heavenward Ascensores",
    "96834640": "Sepper",
    "96939470": "Hotelera Windsor Suite",
    "96947280": "WSS",
    "96973670": "Paris",
    "96995100": "Peluquerías Integrales",
    "97023000": "Banco Itaú",
    "97036000": "Banco Santander",
    "97080000": "Banco BICE",
    "98000000": "SURA",
    "99540210": "Red de Salud UC Christus",
}
UNNAMED = {
    "76315094": "empresa individual con el nombre de una persona",
    "77454244": "comercio con el nombre de una persona",
    "76178802": "el mismo RUT figura con dos nombres distintos",
    "61981090": "el mismo RUT figura con tres jardines y un liceo",
}
# Filas con el RUT de otra organización: vale el nombre escrito.
FIXES = {
    ("79562730", "COMERCIAL IGAL LTDA."): "77909330",
    ("96764410", "ILUSTRE MUNICIPALIDAD DE LA PINTANA"): "69253800",
    ("61935400", "CINEMARK CHILE S.A."): "96659800",
}
# RUT del propio colegio o de quien lo administra.
OWN = {"24946": "65116195", "24885": "65145131", "9634": "75130500", "25779": "74805100", "25824": "70912300"}


def rows(path: str | Path, delimiter: str = ","):
    with open(path, encoding="utf-8-sig", errors="replace", newline="") as f:
        yield from csv.DictReader(f, delimiter=delimiter)


def ts(item: dict) -> str:
    """Objeto en una línea, con el estilo del repositorio."""
    return "{ " + ", ".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in item.items()) + " }"


def write(path: Path, header: list[str], data: list[list]) -> None:
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(data)


def extract(titled: list[str], enrollment: str, ids: list[str]) -> None:
    placed: dict[str, dict[str, set[str]]] = {i: defaultdict(set) for i in ids}
    everyone: dict[str, set[str]] = {i: set() for i in ids}
    for path in titled:
        for r in rows(path, ";"):
            school = r["RBD_EGRESO"]
            if school not in placed or r["ESTADO_PRACTICA"] != APPROVED:
                continue
            tax_id = r["RUT_EMPRESA"].strip()
            tax_id = FIXES.get((tax_id, " ".join(r["NOMBRE_EMPRESA"].split()).upper()), tax_id)
            everyone[school].add(r["MRUN"])
            if tax_id.isdigit() and int(tax_id) >= FIRST_ENTITY:
                placed[school][tax_id].add(r["MRUN"])
    summary, organizations = [], []
    whole: dict[str, set[str]] = defaultdict(set)
    own_total = 0

    def name_from(school: str, received: dict[str, set[str]], minimum: int) -> None:
        for tax_id, students in received.items():
            if len(students) < minimum or tax_id in UNNAMED:
                continue
            if tax_id not in NAMES:
                sys.exit(f"Organización sin nombre legible: {tax_id} ({school})")
            organizations.append([school, NAMES[tax_id], len(students)])

    for school in ids:
        own = placed[school].pop(OWN.get(school, ""), set())
        own_total += len(own)
        summary.append([school, len(everyone[school]), len(placed[school]), len(own)])
        name_from(school, placed[school], MIN_STUDENTS)
        for tax_id, students in placed[school].items():
            whole[tax_id] |= students
    summary.append([COMMUNE, len(set().union(*everyone.values())), len(whole), own_total])
    name_from(COMMUNE, whole, MIN_STUDENTS_COMMUNE)
    order = [*ids, COMMUNE]
    write(SUMMARY, ["rbd", "titulados", "organizaciones", "en_el_propio_colegio"], summary)
    write(ORGANIZATIONS, ["rbd", "organizacion", "estudiantes"],
          sorted(organizations, key=lambda r: (order.index(r[0]), -r[2], r[1])))

    dual = Counter()
    for r in rows(enrollment, ";"):
        if r["RBD"] in placed and r["COD_DES_CUR"] == DUAL_COURSE:
            dual[r["RBD"], SPECIALTIES[r["COD_ESPE"]], r["COD_GRADO"]] += 1
    write(DUAL, ["rbd", "especialidad", "curso_medio", "estudiantes"],
          [[*k, n] for k, n in sorted(dual.items(), key=lambda t: (int(t[0][0]), t[0][1]))])


def main() -> None:
    taught = {r["id"].removeprefix("lp-col-"): r["specialties"].split("|")
              for r in rows(SCHOOLS) if r["specialties"]}
    ids = sorted(taught, key=int)
    if len(ids) != EXPECTED:
        sys.exit(f"Se esperaban {EXPECTED} colegios técnicos y hay {len(ids)}")
    if len(sys.argv) == 4:
        extract(sys.argv[1:3], sys.argv[3], ids)

    organizations, agreements, dual = defaultdict(list), defaultdict(list), defaultdict(list)
    for r in rows(ORGANIZATIONS):
        organizations[r["rbd"]].append({"name": r["organizacion"], "students": int(r["estudiantes"])})
    for r in rows(DUAL):
        dual[r["rbd"]].append({"specialty": r["especialidad"], "grade": 8 + int(r["curso_medio"]),
                               "students": int(r["estudiantes"])})
    for r in rows(AGREEMENTS):
        specialties = r["especialidades"].split("|")
        if not set(specialties) <= set(taught.get(r["rbd"], [])):
            sys.exit(f"Convenio de una especialidad que el colegio no imparte: {r}")
        agreements[r["rbd"]].append({"institution": r["institucion"], "specialties": specialties,
                                     "sourceId": AGREEMENT_SOURCES[r["institucion"]]})
    lines = []
    summary = {r["rbd"]: r for r in rows(SUMMARY)}
    whole = summary.pop(COMMUNE)
    for rbd, r in summary.items():
        lines += [
            "    {",
            f'      schoolId: "lp-col-{rbd}",',
            f"      titled: {r['titulados']},",
            f"      organizations: {r['organizaciones']},",
            f"      ownSchool: {r['en_el_propio_colegio']},",
        ]
        for key, items in (("top", organizations), ("dual", dual), ("agreements", agreements)):
            if items[rbd]:
                lines += [f"      {key}: [", *(f"        {ts(i)}," for i in items[rbd]), "      ],"]
            else:
                lines.append(f"      {key}: [],")
        lines.append("    },")
    OUT.write_text("\n".join([
        'import type { TechnicalLinks } from "@/types";',
        "",
        "/**",
        " * Prácticas, cursos duales y convenios de los colegios técnicos. Archivo",
        " * generado por docs/fuentes/la-pintana-tecnicos-2026-12/generar.py: no se",
        " * edita a mano.",
        " */",
        "export const technicalLinks: TechnicalLinks = {",
        "  titledYears: [2024, 2025],",
        "  dualYear: 2026,",
        "  agreementsYear: 2027,",
        "  commune: {",
        f"    titled: {whole['titulados']},",
        f"    organizations: {whole['organizaciones']},",
        f"    ownSchool: {whole['en_el_propio_colegio']},",
        "    top: [",
        *(f"      {ts(i)}," for i in organizations[COMMUNE]),
        "    ],",
        "  },",
        "  schools: [",
        *lines,
        "  ],",
        "  sourceIds: {",
        '    practices: "cl-mineduc-titulados-tp",',
        '    dual: "cl-mineduc-matricula-cursos",',
        "  },",
        "};",
        "",
    ]), encoding="utf-8")
    print(f"{len(ids)} colegios técnicos escritos en {OUT.relative_to(ROOT)}")


main()
