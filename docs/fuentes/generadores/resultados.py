"""Estudiantes y resultados oficiales de los colegios de una comuna.

    python3 docs/fuentes/generadores/resultados.py <comuna> [originales]

Escribe school-results.ts. Con los originales rehace antes los extractos de
Simce e indicadores de desarrollo personal (Agencia de Calidad), y de
matrícula, rendimiento, alumnos prioritarios, docentes y SNED (MINEDUC).

Se detiene si un colegio publicado no tiene matrícula 2026.
"""

import sys

from comun import REGION, a_ts, argumentos, escribir, leer, numero, uno

GRADOS = ("4b", "8b", "2m")
ANIOS = (2023, 2024, 2025)
SIGNO = {"1": "mayor", "0": "similar", "-1": "menor"}


def extraer(c, carpeta) -> None:
    """Recorta los originales nacionales a los colegios de la comuna."""
    simce, refs = [], []
    for anio in ANIOS:
        for g in GRADOS:
            hay = sorted(carpeta.glob(f"simce{g}{anio}_rbd*final.csv"))
            if not hay:
                continue
            for r in leer(hay[0]):
                if r["cod_com_rbd"] != c.cut:
                    continue
                for s in ("lect", "mate"):
                    k = f"{s}{g}_rbd"
                    simce.append([anio, g, r["rbd"], r["cod_grupo"], s, r[f"nalu_{k}"], r[f"prom_{k}"], r[f"dif_{k}"],
                                  r[f"sigdif_{k}"], r[f"difgru_{k}"], r[f"siggru_{k}"], r[f"marca_{k}"],
                                  r[f"palu_eda_ade_{k}"]])
            for nivel, codigo, col in (("comuna", c.cut, "com"), ("region", REGION, "reg")):
                fila = [r for r in leer(uno(carpeta, f"simce{g}{anio}_{nivel}*final.csv")) if r[f"cod_{col}"] == codigo]
                for s in ("lect", "mate"):
                    refs.append([anio, g, nivel, s, fila[0][f"prom_{s}{g}_{col}"]])
    escribir(c.respaldo("simce-colegios.csv"),
             ["anio", "grado", "rbd", "grupo_socioeconomico", "prueba", "estudiantes", "promedio", "dif_anterior",
              "sig_anterior", "dif_grupo", "sig_grupo", "marca", "pct_adecuado"], simce)
    escribir(c.respaldo("simce-referencias.csv"), ["anio", "grado", "territorio", "prueba", "promedio"], refs)

    # El CSV de 8° básico que entrega la Agencia viene cortado (22.602 de
    # 23.844 filas): se lee la planilla del mismo archivo.
    idps = []
    for ruta in sorted(carpeta.glob("idps*2025_rbd_final.xlsx")):
        idps += [[r["grado"].lower(), r["rbd"], r["id_indicador"], r["prom"], r["sigdifgru"]]
                 for r in leer(ruta) if r["cod_com_rbd"] == c.cut]
    escribir(c.respaldo("idps-colegios-2025.csv"), ["grado", "rbd", "indicador", "promedio", "sig_grupo"], idps)

    cierre = {}
    for r in leer(uno(carpeta, "*Resumen_Rendimiento_2025*.csv")):
        if r["COD_COM_RBD"] != c.cut:
            continue
        t = cierre.setdefault(r["RBD"], [0, 0, 0, 0.0, 0])
        aprueba = int(r["APR_HOM_TO"]) + int(r["APR_MUJ_TO"]) + int(r["APR_SI_TO"] or 0)
        reprueba = int(r["REP_HOM_TO"]) + int(r["REP_MUJ_TO"])
        t[0] += aprueba
        t[1] += reprueba
        t[2] += int(r["RET_HOM_TO"]) + int(r["RET_MUJ_TO"])
        asistencia = numero(r["PROM_ASIS"])
        if asistencia is not None and aprueba + reprueba:
            t[3] += asistencia * (aprueba + reprueba)
            t[4] += aprueba + reprueba
    escribir(c.respaldo("rendimiento-2025.csv"), ["rbd", "aprobados", "reprobados", "retirados", "asistencia"],
             [[k, *v[:3], round(v[3] / v[4], 1) if v[4] else ""] for k, v in sorted(cierre.items(), key=lambda x: int(x[0]))])

    matricula = {}
    for anio in (2025, 2026):
        for r in leer(uno(carpeta, f"*Matr*cula_EE*{anio}_*.csv")):
            if r["COD_COM_RBD"] == c.cut and r["ESTADO_ESTAB"] == "1":
                matricula.setdefault(r["RBD"], {})[anio] = int(r["MAT_TOTAL"])
    de = lambda patron, col: {r["RBD"]: r[col] for r in leer(uno(carpeta, patron)) if r["COD_COM_RBD"] == c.cut}
    prioritarios = de("*SEP_2025*.csv", "N_PRIO")
    docentes = de("*Dotacion_docente_2026*.csv", "DC_A")
    sned = de("*SNED_2026*.csv", "SEL")
    escribir(c.respaldo("colegios-2025-2026.csv"),
             ["rbd", "matricula_2025", "matricula_2026", "prioritarios_2025", "docentes_aula_2026", "sned_2026_2027"],
             [[k, m.get(2025, ""), m.get(2026, ""), prioritarios.get(k, ""), docentes.get(k, ""), sned.get(k, "")]
              for k, m in sorted(matricula.items(), key=lambda x: int(x[0]))])


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)

    todo_simce = leer(c.respaldo("simce-colegios.csv"))
    # Un puntaje con marca no es representativo según la Agencia: no se
    # publica, tampoco en la historia del colegio.
    simce = [r for r in todo_simce if not r["marca"].strip()]
    con_grupo = [r for r in todo_simce if r["anio"] == "2025"]
    idps = leer(c.respaldo("idps-colegios-2025.csv"))
    base = {r["rbd"]: r for r in leer(c.respaldo("colegios-2025-2026.csv"))}
    cierres = {r["rbd"]: r for r in leer(c.respaldo("rendimiento-2025.csv"))}

    salida = []
    for sid in [r["id"] for r in leer(c.respaldo("colegios.csv"))]:
        rbd = sid.rsplit("-", 1)[1]
        b = base.get(rbd)
        if not b or not b["matricula_2026"]:
            sys.exit(f"{sid} no tiene matrícula 2026")
        pruebas = []
        grupos = [r["grupo_socioeconomico"] for r in con_grupo if r["rbd"] == rbd and r["grupo_socioeconomico"].strip()]
        for g in GRADOS:
            materias = {}
            for clave, s in (("reading", "lect"), ("math", "mate")):
                filas = {r["anio"]: r for r in simce if r["rbd"] == rbd and r["grado"] == g and r["prueba"] == s}
                ultima = filas.get("2025")
                if not ultima or numero(ultima["promedio"]) is None:
                    materias[clave] = None
                    continue
                materias[clave] = {
                    "score": int(ultima["promedio"]),
                    "students": int(ultima["estudiantes"]),
                    "vsGroup": SIGNO.get(ultima["sig_grupo"]),
                    "vsPrevious": SIGNO.get(ultima["sig_anterior"]),
                    "history": [{"year": int(a), "score": int(r["promedio"])}
                                for a, r in sorted(filas.items()) if numero(r["promedio"]) is not None],
                }
            if any(materias.values()):
                pruebas.append({"grade": g, **materias})
        bienestar = []
        for g in GRADOS:
            filas = {r["indicador"]: numero(r["promedio"]) for r in idps if r["rbd"] == rbd and r["grado"] == g}
            if any(v is not None for v in filas.values()):
                bienestar.append({"grade": g, **{
                    k: int(filas[i]) if filas.get(i) is not None else None
                    for k, i in (("selfEsteem", "1"), ("climate", "2"), ("participation", "3"), ("habits", "4"))}})
        e = cierres.get(rbd)
        cierran = sum(int(e[k]) for k in ("aprobados", "reprobados", "retirados")) if e else 0
        m25, prioritarios = numero(b["matricula_2025"]), numero(b["prioritarios_2025"])
        salida.append({
            "schoolId": sid,
            "students": int(b["matricula_2026"]),
            "studentsPrevious": int(m25) if m25 else None,
            "teachers": int(b["docentes_aula_2026"]) if numero(b["docentes_aula_2026"]) else None,
            "priorityPct": min(100, round(prioritarios / m25 * 100)) if m25 and prioritarios else None,
            "socioeconomicGroup": int(grupos[-1]) if grupos else None,
            "approvalPct": round(int(e["aprobados"]) / cierran * 100, 1) if cierran else None,
            "dropoutPct": round(int(e["retirados"]) / cierran * 100, 1) if cierran else None,
            "attendancePct": numero(e["asistencia"]) if cierran else None,
            "excellence": b["sned_2026_2027"] in ("1", "2"),
            "simce": pruebas,
            "wellbeing": bienestar,
        })

    refs = leer(c.respaldo("simce-referencias.csv"))
    promedio = {(r["anio"], r["grado"], r["territorio"], r["prueba"]): int(r["promedio"]) for r in refs if r["promedio"].strip()}
    referencia = {
        "simceYear": 2025,
        "simce": [{"grade": g, "subject": clave,
                   "commune": promedio.get(("2025", g, "comuna", s)), "region": promedio.get(("2025", g, "region", s)),
                   "history": [{"year": a, "score": promedio[(str(a), g, "comuna", s)]}
                               for a in ANIOS if (str(a), g, "comuna", s) in promedio]}
                  for g in GRADOS for clave, s in (("reading", "lect"), ("math", "mate"))],
        "simceSourceId": "cl-agencia-simce",
        "sourceId": "cl-mineduc-rendimiento",
    }

    lineas = ['import type { SchoolReference, SchoolResults } from "@/types";', "", "/**",
              " * Estudiantes y resultados oficiales de cada colegio. Archivo generado por",
              " * docs/fuentes/generadores/resultados.py: no se edita a mano.", " */",
              "export const schoolResults: SchoolResults[] = ["]
    lineas += [f"  {a_ts(s)}," for s in salida]
    lineas += ["];", "", "/** Promedios de la comuna y de la región, para leer cada resultado. */",
               f"export const schoolReference: SchoolReference = {a_ts(referencia)};", ""]
    c.salida("school-results.ts").write_text("\n".join(lineas), encoding="utf-8")
    print(f"{c.nombre}: {len(salida)} colegios; {sum(s['students'] for s in salida)} estudiantes en 2026; "
          f"{sum(bool(s['simce']) for s in salida)} con Simce; {sum(s['excellence'] for s in salida)} con excelencia")


if __name__ == "__main__":
    main()
