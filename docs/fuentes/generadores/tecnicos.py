"""Prácticas, cursos duales y convenios de los colegios técnicos de una comuna.

    python3 docs/fuentes/generadores/tecnicos.py <comuna> [originales]

Originales (Centro de Estudios MINEDUC):
    *_Titulados_TP_2024 y 2025_PUBL_MRUN.csv
    *_Matrícula_unica_2026_*.CSV
    *_Directorio_Oficial_EE_2026_*.csv

La base de titulados viene por estudiante, con un identificador enmascarado.
Aquí solo se guardan totales: ninguna fila de estudiantes queda en el
repositorio.

`organizaciones.csv` (esta carpeta) dice cómo se nombra a cada empresa o
institución por su RUT, porque los colegios la escriben a mano con muchas
variantes. Si el nombre es el de una persona, o el mismo RUT aparece con
empresas distintas, queda el motivo y no se publica. Si falta alguna que habría
que nombrar, el generador se detiene y muestra cómo la escribieron los colegios.

`convenios.csv` (en los respaldos de la comuna) se escribe a mano desde las
páginas de INACAP y Duoc UC; si no existe, se publica sin convenios.
"""

import json
import sys
from collections import Counter, defaultdict

from comun import HERE, argumentos, encabezado, escribir, filas, leer, uno
from especialidades import ESPECIALIDADES

# Se nombra a una organización desde tres estudiantes de un colegio, o desde
# diez de toda la comuna.
MINIMO, MINIMO_COMUNA = 3, 10
COMUNA = "comuna"
# Desde este RUT son empresas, fundaciones y organismos; antes, personas.
PRIMERA_ENTIDAD = 50_000_000
APROBADA, DUAL = "1", "2"
FUENTES_CONVENIO = {"INACAP": "cl-inacap-articulacion", "Duoc UC": "cl-duoc-articulacion"}
# Filas con el RUT de otra organización: vale el nombre escrito.
CORREGIDAS = {
    ("79562730", "COMERCIAL IGAL LTDA."): "77909330",
    ("96764410", "ILUSTRE MUNICIPALIDAD DE LA PINTANA"): "69253800",
    ("61935400", "CINEMARK CHILE S.A."): "96659800",
    ("96591040", "ARAMARK CENTRAL DE RESTAURANTES"): "76178360",
}
# Colegios privados cuyo sostenedor cambió después de las prácticas.
PROPIO_ANTES = {"25824": "70912300"}
PRIVADOS = {"particular_subvencionado", "particular_pagado", "administracion_delegada"}


def extraer(c, o, tecnicos: dict[str, dict]) -> None:
    nombres = {r["rut"]: r for r in leer(HERE / "organizaciones.csv")}
    # RUT del propio colegio o de quien lo administra. En los públicos el
    # sostenedor es el municipio o el SLEP: una práctica en un consultorio
    # municipal no es una práctica en el propio colegio.
    propio = {r["RBD"]: r["RUT_SOSTENEDOR"].strip() for r in filas(uno(o, "*Directorio_Oficial_EE_2026*.csv"), ";")
              if r["RBD"] in tecnicos and tecnicos[r["RBD"]]["dependency"] in PRIVADOS} | PROPIO_ANTES
    recibe = {i: defaultdict(set) for i in tecnicos}
    escritos: dict[str, Counter] = defaultdict(Counter)
    todos: dict[str, set[str]] = {i: set() for i in tecnicos}
    for anio in (2024, 2025):
        for r in filas(uno(o, f"*_Titulados_TP_{anio}_PUBL_MRUN.csv"), ";"):
            colegio = r["RBD_EGRESO"]
            if colegio not in recibe or r["ESTADO_PRACTICA"] != APROBADA:
                continue
            escrito = " ".join(r["NOMBRE_EMPRESA"].split()).upper()
            rut = CORREGIDAS.get((r["RUT_EMPRESA"].strip(), escrito), r["RUT_EMPRESA"].strip())
            todos[colegio].add(r["MRUN"])
            if rut.isdigit() and int(rut) >= PRIMERA_ENTIDAD:
                recibe[colegio][rut].add(r["MRUN"])
                escritos[rut][escrito] += 1

    resumen, organizaciones, faltan = [], [], defaultdict(list)
    comuna: dict[str, set[str]] = defaultdict(set)
    propios = 0

    def nombrar(quien: str, recibidos: dict[str, set[str]], minimo: int) -> None:
        # Una institución con más de un RUT se suma por su nombre.
        juntos: dict[str, set[str]] = defaultdict(set)
        for rut, estudiantes in recibidos.items():
            if len(estudiantes) >= minimo and rut not in nombres:
                faltan[rut].append(f"{quien}, {len(estudiantes)}")
            elif rut in nombres and nombres[rut]["nombre"]:
                juntos[nombres[rut]["nombre"]] |= estudiantes
        organizaciones.extend([quien, n, len(e)] for n, e in juntos.items() if len(e) >= minimo)

    for colegio in tecnicos:
        suyos = recibe[colegio].pop(propio.get(colegio, ""), set())
        propios += len(suyos)
        resumen.append([colegio, len(todos[colegio]), len(recibe[colegio]), len(suyos)])
        nombrar(colegio, recibe[colegio], MINIMO)
        for rut, estudiantes in recibe[colegio].items():
            comuna[rut] |= estudiantes
    resumen.append([COMUNA, len(set().union(*todos.values())), len(comuna), propios])
    nombrar(COMUNA, comuna, MINIMO_COMUNA)
    if faltan:
        for rut, donde in sorted(faltan.items()):
            variantes = " · ".join(f"{n} ×{k}" for n, k in escritos[rut].most_common(4))
            print(f"{rut}: {variantes} ({'; '.join(donde)})")
        sys.exit(f"{len(faltan)} organizaciones sin nombre en organizaciones.csv")
    orden = [*tecnicos, COMUNA]
    escribir(c.respaldo("practicas-resumen.csv"), ["rbd", "titulados", "organizaciones", "en_el_propio_colegio"], resumen)
    escribir(c.respaldo("practicas-organizaciones.csv"), ["rbd", "organizacion", "estudiantes"],
             sorted(organizaciones, key=lambda r: (orden.index(r[0]), -r[2], r[1])))

    dual = Counter()
    for r in filas(uno(o, "*unica_2026*"), ";"):
        if r["RBD"] in tecnicos and r["COD_DES_CUR"] == DUAL:
            dual[r["RBD"], ESPECIALIDADES[r["COD_ESPE"]], r["COD_GRADO"]] += 1
    escribir(c.respaldo("cursos-duales.csv"), ["rbd", "especialidad", "curso_medio", "estudiantes"],
             [[*k, n] for k, n in sorted(dual.items(), key=lambda t: (int(t[0][0]), t[0][1]))])


def linea(item: dict) -> str:
    return "{ " + ", ".join(f"{k}: {json.dumps(v, ensure_ascii=False)}" for k, v in item.items()) + " }"


def main() -> None:
    c, o = argumentos()
    colegios = [r for r in leer(c.respaldo("colegios.csv")) if r["specialties"]]
    tecnicos = {r["id"].rsplit("-", 1)[1]: r for r in sorted(colegios, key=lambda r: int(r["id"].rsplit("-", 1)[1]))}
    if o:
        extraer(c, o, tecnicos)

    organizaciones, convenios, dual = defaultdict(list), defaultdict(list), defaultdict(list)
    for r in leer(c.respaldo("practicas-organizaciones.csv")):
        organizaciones[r["rbd"]].append({"name": r["organizacion"], "students": int(r["estudiantes"])})
    for r in leer(c.respaldo("cursos-duales.csv")):
        dual[r["rbd"]].append({"specialty": r["especialidad"], "grade": 8 + int(r["curso_medio"]),
                               "students": int(r["estudiantes"])})
    for r in leer(c.respaldo("convenios.csv")) if c.respaldo("convenios.csv").exists() else []:
        especialidades = r["especialidades"].split("|")
        if r["rbd"] not in tecnicos or not set(especialidades) <= set(tecnicos[r["rbd"]]["specialties"].split("|")):
            sys.exit(f"Convenio de una especialidad que el colegio no imparte: {r}")
        convenios[r["rbd"]].append({"institution": r["institucion"], "specialties": especialidades,
                                    "sourceId": FUENTES_CONVENIO[r["institucion"]]})
    resumen = {r["rbd"]: r for r in leer(c.respaldo("practicas-resumen.csv"))}
    comuna = resumen.pop(COMUNA)
    lineas = []
    for rbd, r in resumen.items():
        lineas += ["    {",
                   f'      schoolId: "{c.id("col", rbd)}",',
                   f"      titled: {r['titulados']},",
                   f"      organizations: {r['organizaciones']},",
                   f"      ownSchool: {r['en_el_propio_colegio']},"]
        for clave, items in (("top", organizaciones), ("dual", dual), ("agreements", convenios)):
            lineas += ([f"      {clave}: [", *(f"        {linea(i)}," for i in items[rbd]), "      ],"]
                       if items[rbd] else [f"      {clave}: [],"])
        lineas.append("    },")
    c.salida("technical-links.ts").write_text("\n".join([
        *encabezado("TechnicalLinks", ["Prácticas, cursos duales y convenios de los colegios técnicos."], "tecnicos.py"),
        "export const technicalLinks: TechnicalLinks = {",
        "  titledYears: [2024, 2025],",
        "  dualYear: 2026,",
        "  agreementsYear: 2027,",
        "  commune: {",
        f"    titled: {comuna['titulados']},",
        f"    organizations: {comuna['organizaciones']},",
        f"    ownSchool: {comuna['en_el_propio_colegio']},",
        "    top: [",
        *(f"      {linea(i)}," for i in organizaciones[COMUNA]),
        "    ],",
        "  },",
        "  schools: [",
        *lineas,
        "  ],",
        "  sourceIds: {",
        '    practices: "cl-mineduc-titulados-tp",',
        '    dual: "cl-mineduc-matricula-cursos",',
        "  },",
        "};",
        "",
    ]), encoding="utf-8")
    print(f"{c.nombre}: {len(tecnicos)} colegios técnicos; {comuna['titulados']} titulados con práctica en "
          f"{comuna['organizaciones']} organizaciones; {sum(map(len, convenios.values()))} convenios")


main()
