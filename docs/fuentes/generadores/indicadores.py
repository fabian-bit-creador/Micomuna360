"""Indicadores con contexto de una comuna y su matrícula escolar por año.

    python3 docs/fuentes/generadores/indicadores.py <comuna> [originales]

Escribe indicators.ts. Las tablas de SINIM, del Censo y de pobreza son
regionales (52 comunas) y quedaron respaldadas con La Pintana; lo propio de
cada comuna es matricula-anual.csv, que se rehace con los resúmenes de
matrícula de MINEDUC cuando se pasa la carpeta de originales.

La comuna se compara con su propia historia y con el promedio simple de las
comunas con dato válido: no se calculan posiciones. Un indicador cuyo último
dato tiene más de dos años no se publica.
"""

import csv
import json
import re
import sys

from comun import FUENTES, REGION, argumentos, escribir, leer, uno

SINIM = FUENTES / "la-pintana-indicadores-2026-09/sinim-rm-2017-2025.csv"
REGIONAL = FUENTES / "la-pintana-balance-2026-12"
AÑOS = range(2017, 2026)
MATRICULA = range(2020, 2027)
ULTIMO = max(AÑOS)
MAX_ATRASO = 2
DEPENDENCIA = {"1": "municipal", "2": "particular_subvencionado", "3": "particular_pagado",
               "4": "administracion_delegada", "5": "slep"}
ORDEN = ["municipal", "slep", "particular_subvencionado", "particular_pagado", "administracion_delegada"]
# Un valor fuera de rango es «sin dato», nunca cero (reglas en la metodología
# de la-pintana-indicadores-2026-09). IADM74 e ISAL23 vienen en miles de pesos.
RANGOS = {
    "ISAL005": (1, 200, 1), "ISAL23": (20_000, 5_000_000, 1000), "IADM75": (1, 100, 1),
    "IADM74": (1000, 5_000_000, 1000), "ITPC": (1000, 10_000_000, 1),
}
SINIM_INDICADORES = [
    {
        "id": "salud-cobertura", "area": "salud", "codigo": "ISAL005", "unit": "percent",
        "question": "¿Cuántos vecinos se atienden en la salud municipal?",
        "title": "Población inscrita en la salud municipal",
        "headline": "El {value} de la población de la comuna está inscrita en un centro de salud municipal ({year}).",
        "reading": "Cuenta a las personas de FONASA inscritas y validadas en los centros de salud municipales, en relación "
                   "con la población comunal. Un porcentaje alto indica que mucha gente depende de la atención primaria "
                   "municipal; no mide la calidad de la atención.",
        "hueco": "{años} sin dato: no fue informado a SINIM.",
        "caveat": "El promedio regional considera solo las comunas con dato válido; varias no administran salud primaria.",
    },
    {
        "id": "salud-gasto-inscrito", "area": "salud", "codigo": "ISAL23", "unit": "clp",
        "question": "¿Cuánto se gasta en salud municipal por persona inscrita?",
        "title": "Gasto en salud por persona inscrita",
        "headline": "En {year}, la salud municipal gastó {value} por cada persona inscrita.",
        "reading": "Es el gasto anual del área de salud municipal dividido por la población inscrita. Gastar más no "
                   "significa por sí solo atender mejor: depende de la población, sus necesidades y los programas.",
        "hueco": "{años} sin dato informado.",
        "caveat": "Montos en pesos de diciembre de 2025 (factor de actualización de SINIM), redondeados a miles.",
    },
    {
        "id": "finanzas-dependencia-fcm", "area": "finanzas", "codigo": "IADM75", "unit": "percent",
        "question": "¿Cuánto depende el municipio del Fondo Común Municipal?",
        "title": "Dependencia del Fondo Común Municipal",
        "headline": "En {year}, el {value} de los ingresos propios del municipio vino del Fondo Común Municipal.",
        "reading": "El Fondo Común Municipal redistribuye recursos entre todas las comunas del país con criterios que "
                   "favorecen a las que recaudan menos por su cuenta. No mide la gestión municipal: refleja cuánto se "
                   "puede recaudar en la comuna.",
        "caveat": None,
    },
    {
        "id": "finanzas-ingresos-propios", "area": "finanzas", "codigo": "IADM74", "unit": "clp",
        "question": "¿Cuánto recauda el municipio por su cuenta, por habitante?",
        "title": "Ingresos propios por habitante",
        "headline": "En {year}, el municipio recaudó por su cuenta {value} por habitante.",
        "reading": "Son los ingresos propios permanentes —contribuciones, patentes comerciales, permisos de circulación y "
                   "derechos de aseo— divididos por la población. Dependen sobre todo de cuánta actividad económica y "
                   "cuántas propiedades con contribuciones hay en la comuna.",
        "caveat": "Montos en pesos de diciembre de 2025 (factor de actualización de SINIM), redondeados a miles.",
    },
]


def miles(n: float) -> str:
    return f"{round(n):,}".replace(",", ".")


def porcentaje(n: float) -> str:
    return f"{n:.1f} %".replace(".", ",")


def entero(n: float):
    return int(n) if float(n).is_integer() else n


def extraer(c, originales) -> None:
    filas = []
    for año in MATRICULA:
        propia, region, colegios = {}, {}, 0
        for r in leer(uno(originales, f"*Resumen_Matr*{año}*.csv")):
            if r["COD_REG_RBD"] != REGION or r["ESTADO_ESTAB"] != "1":
                continue
            total, tipo = int((r["MAT_TOTAL"] or "0").strip() or 0), DEPENDENCIA[r["COD_DEPE2"]]
            region[tipo] = region.get(tipo, 0) + total
            if r["COD_COM_RBD"] == c.cut:
                propia[tipo] = propia.get(tipo, 0) + total
                colegios += total > 0
        filas += [[año, c.nombre, k, v, colegios] for k, v in sorted(propia.items())]
        filas += [[año, "Región Metropolitana", k, v, ""] for k, v in sorted(region.items())]
    escribir(c.respaldo("matricula-anual.csv"), ["anio", "ambito", "dependencia", "matricula", "colegios"], filas)


def series(codigo: str, cut: str):
    """Serie de la comuna y promedio simple regional de una variable."""
    bajo, alto, factor = RANGOS[codigo]
    valores: dict[int, dict[str, float]] = {a: {} for a in AÑOS}
    with open(SINIM, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            if r["variable"] == codigo and r["valor_publicado"]:
                v = float(r["valor_publicado"]) * factor
                if bajo <= v <= alto:
                    valores[int(r["anio"])][r["codigo_comuna"]] = v
    propia = [{"year": a, "value": entero(valores[a][cut]) if cut in valores[a] else None} for a in AÑOS]
    region = [{"year": a, "value": entero(round(sum(valores[a].values()) / len(valores[a]), 2)) if valores[a] else None,
               "communes": len(valores[a])} for a in AÑOS]
    return propia, region


def lista(valores: list[str]) -> str:
    """«2021», «2021 y 2023», «2021, 2022 y 2023»."""
    return valores[0] if len(valores) == 1 else f"{', '.join(valores[:-1])} y {valores[-1]}"


def advertencia(t: dict, propia: list[dict]) -> str | None:
    """La advertencia del indicador, con los años que la comuna no informó."""
    años = [str(p["year"]) for p in propia if p["value"] is None]
    hueco = t.get("hueco", "{años} sin dato informado.").format(años=lista(años)) if años else ""
    return " ".join(x for x in (hueco, t["caveat"]) if x) or None


def tabla(nombre: str) -> list[dict]:
    with open(REGIONAL / nombre, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def poblacion(c) -> list[dict]:
    proyeccion = series("ITPC", c.cut)[0][-1]
    censo = next(r for r in tabla("censo-poblacion-rm.csv") if r["codigo"] == c.cut)
    antes, ahora = int(censo["censo_2017"]), int(censo["censo_2024"])
    cambio = (ahora / antes - 1) * 100
    lectura = f"Es el conteo casa por casa. En 2017 fueron {miles(antes)} personas"
    if abs(cambio) < 1.5:
        lectura += ", así que la población casi no cambió en siete años."
    else:
        lectura += f": la población {'subió' if cambio > 0 else 'bajó'} {porcentaje(abs(cambio))} en siete años."
    if ahora < proyeccion["value"]:
        lectura += (" Es menor que la proyección porque esa se calculó antes de tener los resultados de este Censo.")
    return [
        {
            "id": "comuna-poblacion", "area": "comuna", "question": "¿Cuántas personas viven en la comuna?",
            "title": "Población estimada", "unit": "people",
            "headline": "El INE estima que en {year} viven {value} personas en la comuna.",
            "series": [proyeccion], "regional": None,
            "reading": "Es una proyección del Instituto Nacional de Estadísticas, no un conteo casa por casa.",
            "caveat": "En 2019 cambió la proyección oficial que usa SINIM, así que solo mostramos el dato más reciente.",
            "sourceCode": "ITPC", "sourceId": "cl-sinim",
        },
        {
            "id": "comuna-censo", "area": "comuna", "question": "¿Cuántas personas contó el último Censo?",
            "title": "Población censada", "unit": "people",
            "headline": "El Censo de {year} contó {value} personas en la comuna.",
            "series": [{"year": 2017, "value": antes}, {"year": 2024, "value": ahora}], "regional": None,
            "reading": lectura,
            "caveat": "Las cifras «por habitante» de esta página usan la proyección, que es la que ocupan SINIM y los "
                      "municipios para repartir recursos.",
            "sourceCode": None, "sourceId": "bcn-reporte-comunal",
        },
    ]


def pobreza(c) -> list[dict]:
    textos = {
        "ingresos": {
            "id": "comuna-pobreza", "question": "¿Cuántas personas viven en situación de pobreza por ingresos?",
            "title": "Pobreza por ingresos",
            "headline": "Según la CASEN {year}, el {value} de las personas de la comuna vive en un hogar cuyos ingresos "
                        "no alcanzan para lo básico.",
            "reading": "Es una estimación estadística del Ministerio de Desarrollo Social: el valor real está, con alta "
                       "probabilidad, entre {bajo} y {alto}.",
            "caveat": "No se puede comparar con años anteriores: la CASEN 2024 cambió la forma de medir la pobreza y el "
                      "ministerio advierte que las estimaciones comunales de distintos años no son comparables.",
        },
        "multidimensional": {
            "id": "comuna-pobreza-multidimensional", "question": "¿Y si se mira más que la plata?",
            "title": "Pobreza multidimensional",
            "headline": "En {year}, el {value} de las personas de la comuna vive en un hogar con varias carencias a la vez.",
            "reading": "Junta educación, salud, trabajo, vivienda, entorno y redes: un hogar puede tener ingresos sobre la "
                       "línea de la pobreza y aun así acumular carencias. También es una estimación: el valor real está, "
                       "con alta probabilidad, entre {bajo} y {alto}.",
            "caveat": "Tampoco se compara con años anteriores.",
        },
    }
    salida = []
    for medida, t in textos.items():
        filas = [r for r in tabla("pobreza-comunal-rm-2024.csv") if r["medida"] == medida]
        propia = next((r for r in filas if r["codigo"] == c.cut), None)
        if not propia or not propia["porcentaje"]:
            continue
        rango = {"{bajo}": porcentaje(float(propia["limite_inferior"])), "{alto}": porcentaje(float(propia["limite_superior"]))}
        lectura = t["reading"]
        for k, v in rango.items():
            lectura = lectura.replace(k, v)
        salida.append({
            "id": t["id"], "area": "comuna", "question": t["question"], "title": t["title"], "unit": "percent",
            "headline": t["headline"], "series": [{"year": 2024, "value": float(propia["porcentaje"])}],
            "regional": [{"year": 2024, "value": round(sum(float(r["porcentaje"]) for r in filas) / len(filas), 1),
                          "communes": len(filas)}],
            "reading": lectura, "caveat": t["caveat"], "sourceCode": None, "sourceId": "cl-mds-pobreza",
        })
    return salida


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    indicadores = poblacion(c) + pobreza(c)
    for t in SINIM_INDICADORES:
        propia, region = series(t["codigo"], c.cut)
        ultimo = max((p["year"] for p in propia if p["value"] is not None), default=0)
        if ultimo < ULTIMO - MAX_ATRASO + 1:
            print(f"  {t['codigo']} no se publica: su último dato es de {ultimo or 'ningún año'}")
            continue
        indicadores.append({k: t[k] for k in ("id", "area", "question", "title", "unit", "headline")}
                           | {"series": propia, "regional": region, "reading": t["reading"],
                              "caveat": advertencia(t, propia),
                              "sourceCode": t["codigo"], "sourceId": "cl-sinim"})

    slep = {r["NOMBRE_SLEP"].strip().title() for r in leer(c.respaldo("colegios-directorio.csv")) if r["NOMBRE_SLEP"].strip()} \
        if c.respaldo("colegios-directorio.csv").exists() else set()
    filas = leer(c.respaldo("matricula-anual.csv"))
    matricula = []
    for año in MATRICULA:
        del_año = [r for r in filas if r["anio"] == str(año)]
        de = lambda ambito: {k: int(r["matricula"]) for k in ORDEN for r in del_año if r["ambito"] == ambito and r["dependencia"] == k}
        propia = de(c.nombre)
        matricula.append({
            "year": año, "commune": propia, "region": de("Región Metropolitana"),
            "schools": next(int(r["colegios"]) for r in del_año if r["ambito"] == c.nombre),
            "slep": (min(slep) if len(slep) == 1 else None) if "slep" in propia else None,
            "sourceId": "cl-mineduc-matricula",
        })

    ts = lambda v, n=2: re.sub(r'"(\w+)":', r"\1:", json.dumps(v, ensure_ascii=False, indent=n))
    lineas = [
        'import type { ContextIndicator, EnrollmentByDependency } from "@/types";', "", "/**",
        f" * Indicadores con contexto de {c.nombre}: SINIM 2017–2025, Censo 2017 y",
        " * 2024, CASEN 2024 y matrícula de MINEDUC 2020–2026. Archivo generado por",
        " * docs/fuentes/generadores/indicadores.py: no se edita a mano.", " *",
        " * Un año sin dato va como null, nunca como cero. El promedio regional es el",
        " * promedio simple de las comunas con dato válido ese año. No se calculan",
        " * posiciones entre comunas.", " */",
        f"export const contextIndicators: ContextIndicator[] = {ts(indicadores)};", "",
        "/** Matrícula en establecimientos en funcionamiento, al 30 de abril de cada año. */",
        f"export const enrollment: EnrollmentByDependency[] = {ts(matricula)};", "",
    ]
    c.salida("indicators.ts").write_text("\n".join(lineas), encoding="utf-8")
    print(f"{c.nombre}: {len(indicadores)} indicadores; matrícula {MATRICULA[0]}–{MATRICULA[-1]}: "
          f"{sum(matricula[0]['commune'].values())} → {sum(matricula[-1]['commune'].values())}, {matricula[-1]['schools']} colegios")


if __name__ == "__main__":
    main()
