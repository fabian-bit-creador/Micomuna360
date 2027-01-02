"""Cursos, cupos, lista de espera y lo que declara cada colegio de una comuna.

    python3 docs/fuentes/generadores/cupos.py <comuna> [originales]

Originales (Centro de Estudios MINEDUC y vitrina de admisión):
    A1_*, A2_*, C1_* y D1_* del Sistema de Admisión Escolar 2025
    *_Registo_publico_AEL_*.csv            lista de espera 2025
    *_Matrícula_unica_2026_*.CSV           matrícula por curso
    vitrina/<CUT>.jsonl                    de `capturar-vitrina.py`

Las bases de admisión y matrícula vienen por estudiante, con un identificador
enmascarado. Aquí solo se guardan totales por colegio y curso: ninguna fila de
estudiantes queda en el repositorio. Los sitios web salen de
`colegios-sitios.csv` (ver `sitios.py`).
"""

import json
import re
from collections import Counter, defaultdict

import actividades
from comun import argumentos, encabezado, escribir, filas, leer, plano, uno

PARVULARIA, BASICA, MEDIA = "10", "110", {"310", "410", "510", "610"}
JORNADAS = {"1": "manana", "2": "tarde", "3": "completa", "4": "vespertina"}
GENERO = {"mixto": "mixto", "hombres": "hombres", "mujeres": "mujeres"}
ORIENTACION = {"laica": "laica", "laico": "laica", "catolica": "católica", "evangelica": "evangélica",
               "adventista": "adventista", "adventista del 7mo. dia": "adventista",
               "laico ecumenico": "laica ecuménica", "cristiana": "cristiana",
               "orientacion cristiana": "cristiana", "cristiano-valorico": "cristiana"}
VACIO = {"classes": 0, "students": 0, "shifts": [], "places": 0, "applicants": 0, "firstChoice": 0,
         "firstAdmitted": 0, "placesLeft": 0, "listRequests": 0, "listAdmitted": 0}


def nivel(ensenanza: str, grado: str) -> int | None:
    """-1 prekínder, 0 kínder, 1 a 8 básico, 9 a 12 = 1° a 4° medio."""
    if ensenanza == PARVULARIA:
        return {"4": -1, "5": 0}.get(grado)
    if ensenanza == BASICA:
        return int(grado)
    return 8 + int(grado) if ensenanza in MEDIA else None


def orden(clave) -> tuple[int, int]:
    return int(clave[0]), 99 if clave[1] is None else clave[1]


def extraer(c, o, ids: set[str]) -> None:
    cupos, segunda = Counter(), Counter()
    for patron, cuenta in (("A1_*regular*.csv", cupos), ("A2_*complementaria*.csv", segunda)):
        for r in filas(uno(o, patron), ";"):
            if r["rbd"] in ids:
                cuenta[r["rbd"], int(r["cod_nivel"])] += int(r["vacantes"] or 0)
    postula, primera, admitido = defaultdict(set), defaultdict(set), defaultdict(set)
    for r in filas(uno(o, "C1_*regular*.csv"), ";"):
        # «Continuidad» la agrega el sistema a quien ya está en el colegio.
        if r["rbd"] in ids and r["agregada_por_continuidad"] != "1":
            clave = (r["rbd"], int(r["cod_nivel"]))
            postula[clave].add(r["mrun"])
            if r["preferencia_postulante"] == "1":
                primera[clave].add(r["mrun"])
    for r in filas(uno(o, "D1_*regular*.csv"), ";"):
        if r["rbd_admitido"] in ids:
            admitido[r["rbd_admitido"], int(r["cod_nivel"])].add(r["mrun"])
    escribir(c.respaldo("cupos-2026.csv"),
             ["rbd", "nivel", "vacantes", "postulantes", "primera_opcion", "primera_opcion_admitidos",
              "vacantes_complementaria"],
             [[*k, cupos[k], len(postula[k]), len(primera[k]), len(primera[k] & admitido[k]), segunda[k]]
              for k in sorted(set(cupos) | set(postula), key=orden)])

    pide, entra = defaultdict(set), defaultdict(set)
    for r in filas(uno(o, "*Registo_publico*.csv"), ";"):
        if r["rbd"] in ids:
            clave = (r["rbd"], int(r["cod_nivel"]))
            pide[clave].add(r["mrun_estudiante"])
            if r["estado"] == "ACEPTADA":
                entra[clave].add(r["mrun_estudiante"])
    escribir(c.respaldo("lista-2025.csv"), ["rbd", "nivel", "estudiantes", "con_cupo"],
             [[*k, len(pide[k]), len(entra[k])] for k in sorted(pide, key=orden)])

    cursos, estudiantes, jornadas = defaultdict(set), Counter(), defaultdict(set)
    for r in filas(uno(o, "*unica_2026*"), ";"):
        if r["RBD"] in ids:
            clave = (r["RBD"], nivel(r["COD_ENSE"], r["COD_GRADO"]))
            cursos[clave].add((r["COD_ENSE"], r["COD_ESPE"], r["LET_CUR"]))
            estudiantes[clave] += 1
            jornadas[clave].add(JORNADAS[r["COD_JOR"]])
    escribir(c.respaldo("cursos-2026.csv"), ["rbd", "nivel", "cursos", "estudiantes", "jornadas"],
             [[k[0], "" if k[1] is None else k[1], "" if k[1] is None else len(cursos[k]), estudiantes[k],
               "|".join(s for s in JORNADAS.values() if s in jornadas[k])] for k in sorted(estudiantes, key=orden)])

    with open(o / "vitrina" / f"{c.cut}.jsonl", encoding="utf-8") as f:
        vitrina = [r for r in map(json.loads, filter(str.strip, f)) if r.get("orientacion") and r["rbd"] in ids]
    escribir(c.respaldo("vitrina-2027.csv"), ["rbd", "orientacion", "regimen", "actividades"],
             [[r["rbd"], r["orientacion"], r["regimen"],
               "|".join(sorted({f"{t.split()[0].lower()}: {n.strip()}" for t, n in r["actividades"] if n.strip()}))]
              for r in sorted(vitrina, key=lambda r: int(r["rbd"]))])


def sitios(c) -> dict[str, str]:
    ruta = c.respaldo("colegios-sitios.csv")
    return {r["rbd"]: r["direccion"] for r in leer(ruta) if r["publicar"] == "si"} if ruta.exists() else {}


def main() -> None:
    c, o = argumentos()
    ids = {r["id"].rsplit("-", 1)[1] for r in leer(c.respaldo("colegios.csv"))}
    if o:
        extraer(c, o, ids)

    por_nivel: dict[str, dict[int, dict]] = defaultdict(lambda: defaultdict(dict))
    jornadas: dict[str, set[str]] = defaultdict(set)
    for r in leer(c.respaldo("cupos-2026.csv")):
        por_nivel[r["rbd"]][int(r["nivel"])] |= {
            "places": int(r["vacantes"]), "applicants": int(r["postulantes"]),
            "firstChoice": int(r["primera_opcion"]), "firstAdmitted": int(r["primera_opcion_admitidos"]),
            "placesLeft": int(r["vacantes_complementaria"])}
    for r in leer(c.respaldo("lista-2025.csv")):
        por_nivel[r["rbd"]][int(r["nivel"])] |= {
            "listRequests": int(r["estudiantes"]), "listAdmitted": int(r["con_cupo"])}
    for r in leer(c.respaldo("cursos-2026.csv")):
        jornadas[r["rbd"]] |= set(r["jornadas"].split("|"))
        if r["nivel"]:
            por_nivel[r["rbd"]][int(r["nivel"])] |= {
                "classes": int(r["cursos"]), "students": int(r["estudiantes"]), "shifts": r["jornadas"].split("|")}
    declarado = {r["rbd"]: r for r in leer(c.respaldo("vitrina-2027.csv"))}
    webs = sitios(c)

    lineas, sin_nombre = [], Counter()
    for rbd in sorted(ids, key=int):
        ficha = declarado.get(rbd)
        lineas += ["    {", f'      schoolId: "{c.id("col", rbd)}",',
                   f"      shifts: {json.dumps([s for s in JORNADAS.values() if s in jornadas[rbd]])},",
                   f"      website: {json.dumps(webs.get(rbd))},"]
        cursos = [{"grade": g, **VACIO, **x} for g, x in sorted(por_nivel[rbd].items())]
        if cursos:
            lineas.append("      courses: [")
            lineas += ["        { " + ", ".join(f"{k}: {json.dumps(v)}" for k, v in x.items()) + " }," for x in cursos]
            lineas.append("      ],")
        else:
            lineas.append("      courses: [],")
        if not ficha:
            lineas += ["      declared: null,", "    },"]
            continue
        hallados: dict[str, set[str]] = defaultdict(set)
        for entrada in filter(None, ficha["actividades"].split("|")):
            tipo, texto = re.fullmatch(r"(?:(actividades|apoyo|deportes|idioma|infraestructura|programas): )?(.*)", entrada).groups()
            pares = actividades.nombres(texto, tipo or "")
            if not pares:
                sin_nombre[texto] += 1
            for campo, nombre in pares:
                hallados[campo].add(nombre)
        lineas += ["      declared: {",
                   f"        gender: {json.dumps(GENERO[plano(ficha['regimen'])])},",
                   f"        religion: {json.dumps(ORIENTACION[plano(ficha['orientacion'])], ensure_ascii=False)},"]
        lineas += [f"        {campo}: {json.dumps([n for n in actividades.ordenados(campo) if n in hallados[campo]], ensure_ascii=False)},"
                   for campo in actividades.ORDEN]
        lineas += ["      },", "    },"]
    c.salida("school-profiles.ts").write_text("\n".join([
        *encabezado("SchoolProfiles", ["Cursos, cupos y lo que ofrece cada colegio."], "cupos.py"),
        "export const schoolProfiles: SchoolProfiles = {",
        "  year: 2026,",
        "  listYear: 2025,",
        "  schools: [",
        *lineas,
        "  ],",
        "  sourceIds: {",
        '    places: "cl-mineduc-sae",',
        '    waitingList: "cl-mineduc-anotate",',
        '    courses: "cl-mineduc-matricula-cursos",',
        '    declared: "cl-mineduc-vitrina",',
        "  },",
        "};",
        "",
    ]), encoding="utf-8")
    con_cupos = {k for k, v in por_nivel.items() if any("places" in x for x in v.values())}
    print(f"{c.nombre}: {len(ids)} colegios; {len(con_cupos)} en la admisión; {len(declarado)} con ficha en la vitrina; "
          f"{len(webs)} con sitio web; {sum(sin_nombre.values())} textos que no se publican")


main()
