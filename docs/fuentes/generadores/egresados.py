"""Qué pasa después de 4° medio con los egresados de una o varias comunas.

    python3 docs/fuentes/generadores/egresados.py <comuna>[,<comuna>…] [originales]

Originales (Centro de Estudios MINEDUC, SIES y Agencia de Calidad):
    *_Notas_y_Egresados_Enseñanza_Media_2022 a 2025_PUBL.csv
    *_Matrícula_Ed_Superior_2023 a 2026_PUBL_MRUN.csv
    *_Titulados_TP_2024 y 2025_PUBL_MRUN.csv
    A_INSCRITOS_PUNTAJES_PAES_2026_PUB_MRUN.csv
    Asignacion 2025_PA_PUBL.csv
    simce2m2023 a 2025_rbd*final.csv

Son más de 4 GB y se recorren una sola vez para todas las comunas pedidas.
Vienen por estudiante, con un identificador enmascarado que permite unirlas.
Aquí solo se guardan totales: ninguna fila de estudiantes queda en el
repositorio.

Se detiene si el acceso inmediato del país se aleja de lo que publica el SIES
o si un colegio con egresados no está entre los publicados en el sitio.
"""

import csv
import io
import json
import math
import re
import sys
from collections import Counter, defaultdict
from multiprocessing import Pool

from comun import REGION, a_ts, encabezado, escribir, leer, varias

# Códigos territoriales de las comunas pedidas; se fija al partir.
COMMUNES: set[str] = set()
COHORTS = (2022, 2023, 2024, 2025)
# Por colegio se suman tres generaciones: una sola varía demasiado.
POOLED = (2023, 2024, 2025)
TITLED = (2023, 2024)
MIN_GRADUATES = 30
MIN_PAES = 10
# Enseñanza media de jóvenes; el resto de los códigos es de adultos.
YOUTH = {"310": "media", "410": "media_tp", "510": "media_tp", "610": "media_tp",
         "710": "media_tp", "810": "media_tp", "910": "media_tp"}
# Registros que el SIES considera egreso: colegio en funcionamiento o
# certificación de estudios. Los reconocimientos hechos por ayuda ministerial
# no traen colegio y quedan fuera.
ORIGINS = {"SIGE", "RENDIMIENTO", "CERTIFIC"}
KINDS = {"Universidades": "universidad", "Institutos Profesionales": "tecnica",
         "Centros de Formación Técnica": "tecnica"}
SCOPES = ("comuna", "region", "pais")
# Informe «Acceso a la Educación Superior en Chile 2026» (SIES), cifras de
# contexto 04: egresados de establecimientos de jóvenes y cuántos accedieron
# al año siguiente. Sirven para contrastar el cálculo.
OFFICIAL = {2022: (209846, 114527), 2023: (211577, 115685),
            2024: (215249, 121060), 2025: (225692, 128596)}


def one(folder, pattern):
    found = sorted(folder.glob(pattern))
    if len(found) != 1:
        sys.exit(f"Se esperaba un archivo {pattern} y hay {len(found)}")
    return found[0]


def rows(path, delimiter):
    with open(path, encoding="utf-8-sig", errors="replace", newline="") as f:
        yield from csv.DictReader(f, delimiter=delimiter)


def scopes(region, commune):
    return ("pais",) + (("region",) if region == REGION else ()) + ((commune,) if commune in COMMUNES else ())


def scope_keys(c):
    """Ámbito publicado → clave con que se acumuló."""
    return {"comuna": c.cut, "region": "region", "pais": "pais"}


def graduates(folder, year):
    """Identificador → (colegio, enseñanza, región, comuna) de los egresados."""
    out = {}
    for r in rows(one(folder, f"*Egresados*{year}_PUBL.csv"), ","):
        if r["MARCA_EGRESO"] == "1" and r["ORIGEN"] in ORIGINS:
            out[r["MRUN"]] = (r["RBD"], YOUTH.get(r["COD_ENSE"], "adultos"), r["COD_REG_RBD"], r["COD_COM_RBD"])
    return out


def enrolled(folder, year, wanted):
    """Matrícula de pregrado del año: identificador → (universidad o técnica,
    área). Quien aparece en ambas cuenta como universidad."""
    out = {}
    with open(one(folder, f"*Ed_Superior_{year}_PUBL_MRUN.csv"), encoding="utf-8-sig", errors="replace", newline="") as f:
        r = csv.reader(f, delimiter=";")
        head = next(r)
        person, kind, level, area = (head.index(k) for k in ("mrun", "tipo_inst_1", "nivel_global", "area_conocimiento"))
        for row in r:
            if row[level] != "Pregrado" or row[person] not in wanted:
                continue
            k = KINDS.get(row[kind])
            if k is None:
                sys.exit(f"Tipo de institución desconocido: {row[kind]}")
            if out.get(row[person], ("",))[0] != "universidad":
                out[row[person]] = (k, row[area].strip())
    return out


def cohort(job):
    """Una generación: por colegio, por territorio, qué áreas elige la última y
    si la de 2024 sigue un año después."""
    folder, year = job
    people = graduates(folder, year)
    entered = enrolled(folder, year + 1, people)
    schools, places, stay = defaultdict(Counter), defaultdict(Counter), defaultdict(Counter)
    areas = defaultdict(Counter)
    for person, (rbd, program, region, commune) in people.items():
        kind, area = entered.get(person, (None, None))
        if kind and year == COHORTS[-1] and program != "adultos":
            for s in scopes(region, commune):
                areas[s][area] += 1
        groups = ("adultos",) if program == "adultos" else ("jovenes", program)
        targets = [schools[(rbd, program, region, commune)]]
        targets += [places[(s, g)] for s in scopes(region, commune) for g in groups]
        for t in targets:
            t["egresados"] += 1
            if kind:
                t["ingresaron"] += 1
                t[kind] += 1
    if year == 2024:
        young = {p for p, v in people.items() if v[1] != "adultos" and p in entered}
        later = enrolled(folder, year + 2, young)
        aid = {r["MRUN"] for r in rows(one(folder, "Asignacion*2025_PA_PUBL.csv"), ";")
               if r["BENEFICIO_BECA_FSCU"].strip() == "GRATUIDAD"}
        for p in young:
            for s in scopes(*people[p][2:]):
                stay[s]["ingresaron"] += 1
                stay[s]["siguen"] += p in later
                stay[s]["gratuidad"] += p in aid
    return year, dict(schools), dict(places), dict(stay), dict(areas)


def number(text):
    text = (text or "").strip().replace(",", ".")
    return float(text) if re.fullmatch(r"\d+(\.\d+)?", text) else 0.0


def admission(folder, group):
    """PAES regular 2026 de quienes egresaron en 2025 (jóvenes): por
    territorio, por colegio y por colegios similares de la región. Cuántos la
    rinden sale de unir ambas bases; el promedio, de los datos de egreso que
    trae la propia PAES."""
    people = {p: v for p, v in graduates(folder, 2025).items() if v[1] != "adultos"}

    def targets(rbd, program, region, commune):
        yield from scopes(region, commune)
        if region == REGION and rbd in group:
            yield ("similares", program, group[rbd])
        if commune in COMMUNES:
            yield ("colegio", rbd, program, commune)

    out = defaultdict(Counter)
    for v in people.values():
        for t in targets(*v):
            out[t]["egresados"] += 1
    for r in rows(one(folder, "A_INSCRITOS_PUNTAJES_PAES_2026_PUB_MRUN.csv"), ";"):
        reading, maths = number(r["CLEC_REG_ACTUAL"]), number(r["MATE1_REG_ACTUAL"])
        both = reading > 0 and maths > 0
        if r["MRUN"] in people:
            for t in targets(*people[r["MRUN"]]):
                out[t]["rindieron"] += both
                # 1: promedio de 458 o más, con ciencias o historia; 2: 10 %
                # de mejores notas de su colegio, con ciencias o historia.
                out[t]["habilitados"] += r["HABILITACION_POST"].strip() in ("1", "2")
        if both and r["ANYO_DE_EGRESO"] == "2025" and r["CODIGO_ENS"] in YOUTH:
            score = (reading + maths) / 2
            for t in targets(r["RBD"], YOUTH[r["CODIGO_ENS"]], r["CODIGO_REGION_EGRESO"], r["CODIGO_COMUNA_EGRESO"]):
                out[t]["puntajes"] += 1
                out[t]["suma"] += score
                out[t]["cuadrados"] += score * score
    return dict(out)


def school_paes(paes, group, cut):
    """Cada colegio frente a lo esperable en colegios similares. Si tiene los
    dos tipos de enseñanza, lo esperable se pondera por sus propios egresados."""
    programs = defaultdict(dict)
    for key, t in paes.items():
        if key[0] == "colegio" and key[3] == cut:
            programs[key[1]][key[2]] = t
    out = []
    for rbd, own in sorted(programs.items(), key=lambda x: int(x[0])):
        total = sum(own.values(), Counter())
        n, k = total["egresados"], total["puntajes"]
        if min(n, k, total["rindieron"]) < MIN_PAES or rbd not in group:
            continue
        mean = total["suma"] / k
        sd = math.sqrt((total["cuadrados"] - k * mean * mean) / (k - 1))
        took = score = 0.0
        for program, t in own.items():
            s = paes[("similares", program, group[rbd])]
            took += t["egresados"] / n * s["rindieron"] / s["egresados"]
            score += t["puntajes"] / k * s["suma"] / s["puntajes"]
        out.append([rbd, n, total["rindieron"], k, round(mean, 1), round(sd, 1), round(took * 100, 1), round(score, 1)])
    return out


def certificates(folder):
    """Egresados técnicos que se titularon el año siguiente."""
    schools, places = defaultdict(Counter), defaultdict(Counter)
    for year in TITLED:
        done = {r["MRUN"] for r in rows(one(folder, f"*_Titulados_TP_{year + 1}_PUBL_MRUN.csv"), ";")
                if r["ESTADO_PRACTICA"].strip() == "1"}
        for p, (rbd, program, region, commune) in graduates(folder, year).items():
            if program != "media_tp":
                continue
            for t in [schools[(rbd, region, commune)]] + [places[(year, s)] for s in scopes(region, commune)]:
                t["egresados"] += 1
                t["titulados"] += p in done
    return dict(schools), dict(places)


def groups(folder):
    """Grupo socioeconómico de 2° medio más reciente de cada colegio."""
    out = {}
    for year in POOLED:
        raw = one(folder, f"simce2m{year}_rbd*final.csv").read_bytes()
        try:
            text = raw.decode("utf-8-sig")
        except UnicodeDecodeError:
            text = raw.decode("latin1")
        sep = max(";,|", key=text.split("\n")[0].count)
        for r in csv.DictReader(io.StringIO(text), delimiter=sep):
            if r["cod_grupo"].strip():
                out[r["rbd"]] = r["cod_grupo"].strip()
    return out


def extract(communes, folder):
    group = groups(folder)
    with Pool(3) as pool:
        first = pool.apply_async(admission, (folder, group))
        second = pool.apply_async(certificates, (folder,))
        results = sorted(pool.map(cohort, [(folder, y) for y in COHORTS], chunksize=1), key=lambda r: r[0])
        paes, (tp_schools, tp_places) = first.get(), second.get()

    # Grupos de colegios similares de la región: el mismo tipo de enseñanza y el
    # mismo grupo socioeconómico. Son los mismos para todas las comunas.
    similar, members, tp_similar = defaultdict(Counter), defaultdict(set), defaultdict(Counter)
    for year, by_school, *_ in results:
        if year not in POOLED:
            continue
        for (rbd, program, region, _), t in by_school.items():
            if program != "adultos" and region == REGION and rbd in group:
                similar[(program, group[rbd])].update(t)
                members[(program, group[rbd])].add(rbd)
    for (rbd, region, _), t in tp_schools.items():
        if region == REGION and rbd in group:
            tp_similar[group[rbd]].update(t)
    for c in communes:
        publish(c, group, results, paes, tp_schools, tp_places, similar, members, tp_similar)


def publish(c, group, results, paes, tp_schools, tp_places, similar, members, tp_similar):
    """Extractos de una comuna."""
    write = lambda name, header, data: escribir(c.respaldo(name), header, data)
    scope = scope_keys(c)
    write("egresados-territorios.csv", ["egreso", "ambito", "ensenanza", "egresados", "ingresaron",
                                        "universidad", "instituto_o_cft"],
          [[year, s, g, t["egresados"], t["ingresaron"], t["universidad"], t["tecnica"]]
           for year, _, by_place, _, _ in results for s in SCOPES
           for g in ("jovenes", "media", "media_tp", "adultos")
           for t in [by_place.get((scope[s], g), Counter())]])

    pooled = defaultdict(Counter)
    for year, by_school, *_ in results:
        if year in POOLED:
            for (rbd, program, _, commune), t in by_school.items():
                if program != "adultos" and commune == c.cut:
                    pooled[(rbd, program)].update(t)
    data = []
    for (rbd, program), t in sorted(pooled.items(), key=lambda x: (int(x[0][0]), x[0][1])):
        n = t["egresados"]
        enough = n >= MIN_GRADUATES
        tp = tp_schools.get((rbd, REGION, c.cut), Counter()) if program == "media_tp" else Counter()
        tp_enough = tp["egresados"] >= MIN_GRADUATES
        data.append([rbd, program, group.get(rbd, ""), n,
                     *([t["ingresaron"], t["universidad"], t["tecnica"]] if enough else ["", "", ""]),
                     tp["egresados"] or "", tp["titulados"] if tp_enough else ""])
    write("egresados-colegios.csv", ["rbd", "ensenanza", "grupo_socioeconomico", "egresados_2023_2025", "ingresaron",
                                     "universidad", "instituto_o_cft", "egresados_tp_2023_2024", "titulados"], data)
    write("egresados-similares-region.csv",
          ["ensenanza", "grupo_socioeconomico", "colegios", "egresados_2023_2025",
           "ingresaron", "universidad", "egresados_tp_2023_2024", "titulados"],
          [[p, g, len(members[(p, g)]), t["egresados"], t["ingresaron"], t["universidad"],
            *([tp_similar[g]["egresados"], tp_similar[g]["titulados"]] if p == "media_tp" else ["", ""])]
           for (p, g), t in sorted(similar.items()) if t["egresados"] >= 500])

    write("paes-colegios.csv", ["rbd", "egresados_2025", "rindieron", "puntajes", "promedio", "desviacion",
                                "similares_rinden_pct", "similares_promedio"], school_paes(paes, group, c.cut))
    at = lambda s: paes.get(scope[s], Counter())
    write("paes-territorios.csv", ["ambito", "puntajes", "promedio"],
          [[s, at(s)["puntajes"], round(at(s)["suma"] / at(s)["puntajes"], 1)] for s in SCOPES if at(s)["puntajes"]])

    areas = {s: results[-1][4].get(scope[s], Counter()) for s in SCOPES}
    top = [a for a, n in areas["comuna"].most_common() if n >= 50]
    write("egresados-areas.csv", ["area", *SCOPES], [[a, *(areas[s][a] for s in SCOPES)] for a in top]
          + [["Otras", *(sum(n for a, n in areas[s].items() if a not in top) for s in SCOPES)]])

    stay = next(r[3] for r in results if r[0] == 2024)
    rates = []
    for s in SCOPES:
        p, k, tp = at(s), stay.get(scope[s], Counter()), tp_places.get((2024, scope[s]), Counter())
        rates += [["rindieron_paes_2026", s, p["egresados"], p["rindieron"]],
                  ["habilitados_para_postular_2026", s, p["egresados"], p["habilitados"]],
                  ["siguen_un_ano_despues", s, k["ingresaron"], k["siguen"]],
                  ["con_gratuidad_2025", s, k["ingresaron"], k["gratuidad"]],
                  ["titulados_tp_2025", s, tp["egresados"], tp["titulados"]]]
    write("egresados-indicadores.csv", ["indicador", "ambito", "base", "cumplen"], sorted(rates))


def versus(hits, base, expected):
    """«similar» si lo esperado cae dentro del margen de error (95 %) de lo
    que muestra el colegio: con pocos egresados, una diferencia puede ser azar."""
    z = 1.96
    p, d = hits / base, 1 + z * z / base
    center = (p + z * z / (2 * base)) / d
    half = z * math.sqrt(p * (1 - p) / base + z * z / (4 * base * base)) / d
    return "mayor" if center - half > expected else "menor" if center + half < expected else "similar"


def against(mean, sd, n, expected):
    """Lo mismo para un promedio de puntajes."""
    margin = 1.96 * sd / math.sqrt(n)
    return "mayor" if mean - margin > expected else "menor" if mean + margin < expected else "similar"


def build(c):
    """Dataset de una comuna, desde sus extractos."""
    local = lambda name: leer(c.respaldo(name))
    places = {(int(r["egreso"]), r["ambito"], r["ensenanza"]): r for r in local("egresados-territorios.csv")}
    for year, (total, entered) in OFFICIAL.items():
        r = places[(year, "pais", "jovenes")]
        own, official = int(r["ingresaron"]) / int(r["egresados"]) * 100, entered / total * 100
        if abs(own - official) > 1 or abs(int(r["ingresaron"]) - entered) > entered * 0.005:
            sys.exit("El cálculo se aleja de la cifra oficial: revisar antes de publicar")

    names = {r["id"] for r in local("colegios.csv")}
    similar = {(r["ensenanza"], r["grupo_socioeconomico"]): r for r in local("egresados-similares-region.csv")}
    out, alone = [], []
    for r in local("egresados-colegios.csv"):
        sid = c.id("col", r["rbd"])
        if sid not in names:
            sys.exit(f"El colegio {r['rbd']} tiene egresados y no está publicado")
        if not r["ingresaron"]:
            continue
        s = similar.get((r["ensenanza"], r["grupo_socioeconomico"]))
        if not s:
            # Sin grupo socioeconómico o con muy pocos colegios parecidos en la
            # región no hay con qué comparar, y el dato solo no se publica.
            alone.append(r["rbd"])
            continue
        n, k = int(r["egresados_2023_2025"]), int(r["ingresaron"])
        expected = int(s["ingresaron"]) / int(s["egresados_2023_2025"])
        titled = None
        if r["titulados"]:
            tn, tk = int(r["egresados_tp_2023_2024"]), int(r["titulados"])
            te = int(s["titulados"]) / int(s["egresados_tp_2023_2024"])
            titled = {"graduates": tn, "pct": round(tk / tn * 100), "similarPct": round(te * 100),
                      "vsSimilar": versus(tk, tn, te)}
        out.append({"schoolId": sid, "program": r["ensenanza"], "graduates": n,
                    "enteredPct": round(k / n * 100), "universityPct": round(int(r["universidad"]) / n * 100),
                    "similarPct": round(expected * 100), "vsSimilar": versus(k, n, expected), "titled": titled})
    out.sort(key=lambda o: (o["program"], o["schoolId"]))

    paes = []
    for r in local("paes-colegios.csv"):
        n, took, mean = int(r["egresados_2025"]), int(r["rindieron"]), float(r["promedio"])
        expected, score = float(r["similares_rinden_pct"]), float(r["similares_promedio"])
        paes.append({"schoolId": c.id("col", r["rbd"]), "tookPct": round(took / n * 100),
                     "similarTookPct": round(expected), "vsSimilarTook": versus(took, n, expected / 100),
                     "average": round(mean), "similarAverage": round(score),
                     "vsSimilarAverage": against(mean, float(r["desviacion"]), int(r["puntajes"]), score)})

    def place(year, scope, kind="jovenes"):
        r = places[(year, scope, kind)]
        return {"graduates": int(r["egresados"]), "entered": int(r["ingresaron"]), "university": int(r["universidad"])}

    def pct(year, scope, kind="jovenes"):
        t = place(year, scope, kind)
        return round(t["entered"] / t["graduates"] * 100, 1)

    rates = defaultdict(dict)
    for r in local("egresados-indicadores.csv"):
        rates[r["indicador"]][r["ambito"]] = round(int(r["cumplen"]) / int(r["base"]) * 100)
    pair = lambda key: {"commune": rates[key]["comuna"], "region": rates[key]["region"]}
    last = COHORTS[-1]
    share = lambda r, s: round(int(r[s]) / place(last, s)["entered"] * 100)
    reference = {
        "cohort": last,
        "pooledCohorts": [POOLED[0], POOLED[-1]],
        "titledCohorts": [TITLED[0], TITLED[-1]],
        "commune": place(last, "comuna"),
        "region": place(last, "region"),
        "trend": [{"cohort": y, "commune": pct(y, "comuna"), "region": pct(y, "region")} for y in COHORTS],
        "byProgram": {p: {"commune": round(pct(last, "comuna", p)), "region": round(pct(last, "region", p))}
                      for p in ("media", "media_tp")},
        "adults": {"commune": round(pct(last, "comuna", "adultos")), "region": round(pct(last, "region", "adultos"))},
        "paesYear": 2026,
        "paes": {k: {"students": int(r["puntajes"]), "average": round(float(r["promedio"]))}
                 for k, r in zip(("commune", "region", "country"), local("paes-territorios.csv"))},
        "tookPaes": pair("rindieron_paes_2026"),
        "eligible": pair("habilitados_para_postular_2026"),
        "stayed": pair("siguen_un_ano_despues"),
        "tuitionFree": pair("con_gratuidad_2025"),
        "titled": pair("titulados_tp_2025"),
        "areas": [{"name": r["area"], "commune": share(r, "comuna"), "region": share(r, "region")}
                  for r in local("egresados-areas.csv") if r["area"] != "Otras"],
        "sourceIds": {"graduates": "cl-mineduc-egresados", "enrollment": "cl-mineduc-matricula-superior",
                      "paes": "cl-mineduc-paes", "titled": "cl-mineduc-titulados-tp", "aid": "cl-mineduc-becas", "method": "cl-sies-acceso"},
    }

    lines = encabezado("GraduateOutcomes", ["Qué pasa después de 4° medio con los egresados de cada colegio, de la",
                                            "comuna y de la región."], "egresados.py")
    lines.append("export const graduateOutcomes: GraduateOutcomes = {")
    lines += [f"  {k}: {a_ts(v)}," for k, v in reference.items()]
    lines += ["  schools: [", *(f"    {a_ts(o)}," for o in out), "  ],"]
    lines += ["  schoolPaes: [", *(f"    {a_ts(o)}," for o in paes), "  ],", "};", ""]
    c.salida("graduate-outcomes.ts").write_text("\n".join(lines), encoding="utf-8")
    print(f"{c.nombre}: {len(out)} resultados de {len({o['schoolId'] for o in out})} colegios "
          f"{dict(Counter(o['vsSimilar'] for o in out))}; PAES de {len(paes)}"
          + (f"; sin comparación: {', '.join(alone)}" if alone else ""))


def main():
    communes, folder = varias()
    if folder:
        COMMUNES.update(c.cut for c in communes)
        extract(communes, folder)
    for c in communes:
        build(c)


if __name__ == "__main__":
    main()
