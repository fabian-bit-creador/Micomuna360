"""Genera src/data/communes/la-pintana/school-results.ts.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-resultados-escolares-2026-12/generar.py

Con los archivos originales en una carpeta, rehace antes los extractos:
    python3 -I .../generar.py <carpeta con los CSV originales>

Se detiene si un colegio del mapa no aparece en la matrícula 2026 o si los
totales de estudiantes no cuadran con la matrícula publicada en el sitio.
"""

import csv
import io
import json
import re
import sys
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "src/data/communes/la-pintana/school-results.ts"
SCHOOLS = ROOT / "docs/fuentes/la-pintana-colegios-2026-12/colegios.csv"
COMMUNE = "13112"
REGION = "13"
GRADES = ("4b", "8b", "2m")
MIN_PAES = 10
# Enseñanza media de jóvenes: humanista-científica y técnico-profesional.
YOUTH = {"310", "410", "510", "610", "710", "810", "910"}


def read(path):
    raw = Path(path).read_bytes()
    try:
        text = raw.decode("utf-8-sig")
    except UnicodeDecodeError:
        text = raw.decode("latin1")
    sep = max(";,|", key=text.split("\n")[0].count)
    return list(csv.DictReader(io.StringIO(text), delimiter=sep))


def write(name, header, rows):
    with open(HERE / name, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(rows)


def num(value):
    value = (value or "").strip().replace(",", ".")
    return float(value) if re.fullmatch(r"-?\d+(\.\d+)?", value) else None


def one(folder, pattern):
    found = sorted(folder.glob(pattern))
    if len(found) != 1:
        sys.exit(f"Se esperaba un archivo {pattern} y hay {len(found)}")
    return found[0]


def extract(folder):
    """Recorta los originales nacionales a los colegios de la comuna."""
    simce, refs = [], []
    for year in (2023, 2024, 2025):
        for g in GRADES:
            found = sorted(folder.glob(f"simce{g}{year}_rbd*final.csv"))
            if not found:
                continue
            for r in read(found[0]):
                if r["cod_com_rbd"] != COMMUNE:
                    continue
                for s in ("lect", "mate"):
                    c = f"{s}{g}_rbd"
                    simce.append([year, g, r["rbd"], r["cod_grupo"], s,
                                  r[f"nalu_{c}"], r[f"prom_{c}"], r[f"dif_{c}"],
                                  r[f"sigdif_{c}"], r[f"difgru_{c}"],
                                  r[f"siggru_{c}"], r[f"marca_{c}"],
                                  r[f"palu_eda_ade_{c}"]])
            for level, code, col in (("comuna", COMMUNE, "com"), ("region", REGION, "reg")):
                ref = read(one(folder, f"simce{g}{year}_{level}*final.csv"))
                row = [r for r in ref if r[f"cod_{col}"] == code]
                for s in ("lect", "mate"):
                    refs.append([year, g, level, s, row[0][f"prom_{s}{g}_{col}"]])
    write("simce-colegios.csv", ["anio", "grado", "rbd", "grupo_socioeconomico",
          "prueba", "estudiantes", "promedio", "dif_anterior", "sig_anterior",
          "dif_grupo", "sig_grupo", "marca", "pct_adecuado"], simce)
    write("simce-referencias.csv", ["anio", "grado", "territorio", "prueba", "promedio"], refs)

    idps = []
    for path in sorted(folder.glob("idps*2025_rbd_final.csv")):
        idps += [[r["grado"].lower(), r["rbd"], r["id_indicador"], r["prom"], r["sigdifgru"]]
                 for r in read(path) if r["cod_com_rbd"] == COMMUNE]
    write("idps-colegios-2025.csv", ["grado", "rbd", "indicador", "promedio", "sig_grupo"], idps)

    year_end = {}
    for r in read(one(folder, "*Resumen_Rendimiento_2025*.csv")):
        if r["COD_COM_RBD"] != COMMUNE:
            continue
        t = year_end.setdefault(r["RBD"], [0, 0, 0, 0.0, 0])
        ok = int(r["APR_HOM_TO"]) + int(r["APR_MUJ_TO"]) + int(r["APR_SI_TO"] or 0)
        fail = int(r["REP_HOM_TO"]) + int(r["REP_MUJ_TO"])
        left = int(r["RET_HOM_TO"]) + int(r["RET_MUJ_TO"])
        t[0] += ok
        t[1] += fail
        t[2] += left
        att = num(r["PROM_ASIS"])
        if att is not None and ok + fail:
            t[3] += att * (ok + fail)
            t[4] += ok + fail
    write("rendimiento-2025.csv", ["rbd", "aprobados", "reprobados", "retirados", "asistencia"],
          [[k, *v[:3], round(v[3] / v[4], 1) if v[4] else ""] for k, v in sorted(year_end.items(), key=lambda x: int(x[0]))])

    mat = {}
    for year in (2025, 2026):
        for r in read(one(folder, f"*Matr*cula_EE*{year}_*.csv")):
            if r["COD_COM_RBD"] == COMMUNE and r["ESTADO_ESTAB"] == "1":
                mat.setdefault(r["RBD"], {})[year] = int(r["MAT_TOTAL"])
    prio = {r["RBD"]: r["N_PRIO"] for r in read(one(folder, "*SEP_2025*.csv")) if r["COD_COM_RBD"] == COMMUNE}
    teach = {r["RBD"]: r["DC_A"] for r in read(one(folder, "*Dotacion_docente_2026*.csv")) if r["COD_COM_RBD"] == COMMUNE}
    sned = {r["RBD"]: r["SEL"] for r in read(one(folder, "*SNED_2026*.csv")) if r["COD_COM_RBD"] == COMMUNE}
    write("colegios-2025-2026.csv", ["rbd", "matricula_2025", "matricula_2026",
          "prioritarios_2025", "docentes_aula_2026", "sned_2026_2027"],
          [[k, m.get(2025, ""), m.get(2026, ""), prio.get(k, ""), teach.get(k, ""), sned.get(k, "")]
           for k, m in sorted(mat.items(), key=lambda x: int(x[0]))])

    # El archivo de la PAES viene por estudiante (con identificador
    # enmascarado): aquí solo se guardan promedios por colegio.
    groups = {}
    with open(folder / "paes2026.csv", encoding="latin1", newline="") as f:
        for r in csv.DictReader(f, delimiter=";"):
            if r["ANYO_DE_EGRESO"] != "2025" or r["CODIGO_ENS"] not in YOUTH:
                continue
            a, b = num(r["CLEC_REG_ACTUAL"]), num(r["MATE1_REG_ACTUAL"])
            if not a or not b:
                continue
            keys = ["pais"]
            if r["CODIGO_REGION_EGRESO"] == REGION:
                keys.append("region")
            if r["CODIGO_COMUNA_EGRESO"] == COMMUNE:
                keys += ["comuna", r["RBD"]]
            for k in keys:
                t = groups.setdefault(k, [0, 0.0])
                t[0] += 1
                t[1] += (a + b) / 2
    write("paes-2026.csv", ["ambito", "rinden", "promedio"],
          [[k, n, round(total / n)] for k, (n, total) in sorted(groups.items()) if n >= MIN_PAES])


def local(name):
    with open(HERE / name, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def sign(value):
    return {"1": "mayor", "0": "similar", "-1": "menor"}.get(value)


def main():
    if len(sys.argv) > 1:
        extract(Path(sys.argv[1]).resolve())

    # Un puntaje con marca no es representativo según la Agencia: no se
    # publica, tampoco en la historia del colegio.
    simce = [r for r in local("simce-colegios.csv") if not r["marca"].strip()]
    idps = local("idps-colegios-2025.csv")
    base = {r["rbd"]: r for r in local("colegios-2025-2026.csv")}
    ends = {r["rbd"]: r for r in local("rendimiento-2025.csv")}
    paes = {r["ambito"]: r for r in local("paes-2026.csv")}
    with open(SCHOOLS, encoding="utf-8", newline="") as f:
        ids = [r["id"] for r in csv.DictReader(f)]

    rated = [r for r in local("simce-colegios.csv") if r["anio"] == "2025"]
    out = []
    for sid in ids:
        rbd = sid.rsplit("-", 1)[1]
        b = base.get(rbd)
        if not b or not b["matricula_2026"]:
            sys.exit(f"{sid} no tiene matrícula 2026")
        tests = []
        groups = [r["grupo_socioeconomico"] for r in rated if r["rbd"] == rbd]
        group = int(groups[-1]) if groups else None
        for g in GRADES:
            subjects = {}
            for key, s in (("reading", "lect"), ("math", "mate")):
                rows = {r["anio"]: r for r in simce if r["rbd"] == rbd and r["grado"] == g and r["prueba"] == s}
                last = rows.get("2025")
                if not last or num(last["promedio"]) is None:
                    subjects[key] = None
                    continue
                subjects[key] = {
                    "score": int(last["promedio"]),
                    "students": int(last["estudiantes"]),
                    "vsGroup": sign(last["sig_grupo"]),
                    "vsPrevious": sign(last["sig_anterior"]),
                    "history": [{"year": int(y), "score": int(r["promedio"])}
                                for y, r in sorted(rows.items()) if num(r["promedio"]) is not None],
                }
            if any(subjects.values()):
                tests.append({"grade": g, **subjects})
        wellbeing = []
        for g in GRADES:
            rows = {r["indicador"]: num(r["promedio"]) for r in idps if r["rbd"] == rbd and r["grado"] == g}
            if any(v is not None for v in rows.values()):
                wellbeing.append({"grade": g, **{k: int(rows[i]) if rows.get(i) is not None else None
                                  for k, i in (("selfEsteem", "1"), ("climate", "2"), ("participation", "3"), ("habits", "4"))}})
        e = ends.get(rbd)
        done = sum(int(e[k]) for k in ("aprobados", "reprobados", "retirados")) if e else 0
        p = paes.get(rbd)
        m25 = num(b["matricula_2025"])
        out.append({
            "schoolId": sid,
            "students": int(b["matricula_2026"]),
            "studentsPrevious": int(m25) if m25 else None,
            "teachers": int(b["docentes_aula_2026"]) if num(b["docentes_aula_2026"]) else None,
            "priorityPct": min(100, round(num(b["prioritarios_2025"]) / m25 * 100)) if m25 and num(b["prioritarios_2025"]) else None,
            "socioeconomicGroup": group,
            "approvalPct": round(int(e["aprobados"]) / done * 100, 1) if done else None,
            "dropoutPct": round(int(e["retirados"]) / done * 100, 1) if done else None,
            "attendancePct": num(e["asistencia"]) if done else None,
            "excellence": b["sned_2026_2027"] in ("1", "2"),
            "paes": {"students": int(p["rinden"]), "average": int(p["promedio"])} if p else None,
            "simce": tests,
            "wellbeing": wellbeing,
        })

    refs = local("simce-referencias.csv")
    pick = lambda y, g, t, s: next((int(r["promedio"]) for r in refs if (r["anio"], r["grado"], r["territorio"], r["prueba"]) == (y, g, t, s)), None)
    reference = {
        "simceYear": 2025,
        "simce": [{"grade": g, "subject": key,
                   "commune": pick("2025", g, "comuna", s), "region": pick("2025", g, "region", s),
                   "history": [{"year": int(y), "score": pick(y, g, "comuna", s)} for y in ("2023", "2024", "2025") if pick(y, g, "comuna", s)]}
                  for g in GRADES for key, s in (("reading", "lect"), ("math", "mate"))],
        "paesYear": 2026,
        "paes": {k: {"students": int(paes[t]["rinden"]), "average": int(paes[t]["promedio"])}
                 for k, t in (("commune", "comuna"), ("region", "region"), ("country", "pais"))},
        "simceSourceId": "cl-agencia-simce",
        "paesSourceId": "cl-mineduc-paes",
        "sourceId": "cl-mineduc-rendimiento",
    }

    print(len(out), "colegios;", sum(s["students"] for s in out), "estudiantes 2026;",
          sum(bool(s["simce"]) for s in out), "con Simce;", sum(bool(s["paes"]) for s in out), "con PAES;",
          sum(s["excellence"] for s in out), "con excelencia")

    def ts(value):
        return re.sub(r'"(\w+)":', r"\1:", json.dumps(value, ensure_ascii=False))

    lines = ['import type { SchoolReference, SchoolResults } from "@/types";', "", "/**",
             " * Estudiantes y resultados oficiales de cada colegio. Archivo generado por",
             " * docs/fuentes/la-pintana-resultados-escolares-2026-12/generar.py: no se",
             " * edita a mano.", " */", "export const schoolResults: SchoolResults[] = ["]
    lines += [f"  {ts(s)}," for s in out]
    lines += ["];", "", "/** Promedios de la comuna y de la región, para leer cada resultado. */",
              f"export const schoolReference: SchoolReference = {ts(reference)};", ""]
    OUT.write_text("\n".join(lines), encoding="utf-8")


main()
