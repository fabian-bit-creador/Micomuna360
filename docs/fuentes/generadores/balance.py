"""Balance de una comuna: finanzas municipales, economía local y señales de
riesgo financiero, con la misma regla para las 52 comunas de la región.

    python3 docs/fuentes/generadores/balance.py <comuna> [originales]

Escribe balance.ts. Los extractos regionales (BCN con cifras de SINIM, SII,
Censo y conmutación) son los de la carga de La Pintana y sirven para toda la
región: se actualizan una vez, no por comuna. Lo único propio de cada comuna
son sus destinos de trabajo (censo-destinos.csv), que se sacan de la página de
conmutación del INE (`conm.html`) cuando se pasa la carpeta de originales.

La regla de las señales está en la-pintana-balance-2026-12/metodologia.md: el
cuarto de comunas más expuesto es «alto», el menos expuesto «bajo» y la mitad
del centro «medio».
"""

import csv
import json
import math
import re
import sys
from statistics import median

from comun import FUENTES, argumentos, escribir, plano, uno

REGIONAL = FUENTES / "la-pintana-balance-2026-12"
SINIM = FUENTES / "la-pintana-indicadores-2026-09/sinim-rm-2017-2025.csv"
AÑOS = (2023, 2024, 2025)
COMUNAS = 52
PUNTOS = {"alto": 2, "medio": 1, "bajo": 0}
# Cada señal se expresa para que un número más alto signifique más exposición.
SEÑALES = {
    "dependencia": lambda d: d["fcm", 2025] / d["propios_y_fcm", 2025] * 100,
    "ritmo": lambda d: (d["gastos", 2025] / d["gastos", 2023] - d["ingresos", 2025] / d["ingresos", 2023]) * 100,
    "salud": lambda d: d["aporte_salud", 2025] / d["ingresos", 2025] * 100,
    "resultado": lambda d: (d["gastos", 2025] - d["ingresos", 2025]) / d["ingresos", 2025] * 100,
    "rigidez": lambda d: d["gastos_corrientes", 2025] / d["ingresos", 2025] * 100,
    "recaudacion": lambda d: -(d["ipp", 2025] / d["ipp", 2023] - 1) * 100,
}


def regional(nombre: str) -> list[dict]:
    with open(REGIONAL / nombre, encoding="utf-8", newline="") as f:
        return list(csv.DictReader(f))


def proyeccion_ine() -> dict[int, dict[str, float]]:
    """Población de cada comuna por año: la proyección del INE que usa SINIM."""
    gente = {a: {} for a in AÑOS}
    with open(SINIM, encoding="utf-8", newline="") as f:
        for r in csv.DictReader(f):
            if r["variable"] == "ITPC" and int(r["anio"]) in gente:
                gente[int(r["anio"])][r["codigo_comuna"]] = float(r["valor_publicado"])
    return gente


def extraer(c, originales) -> None:
    pagina = uno(originales, "conm.html").read_text(encoding="utf-8", errors="ignore")
    datos, _ = json.JSONDecoder().raw_decode(pagina[pagina.index("const DATA=") + 11:])
    escribir(c.respaldo("censo-destinos.csv"), ["censo", "destino", "personas"],
             [[y, r["dn"], r["frecuencia"]] for y in ("2002", "2024")
              for r in datos["destino"]["Santiago"][y] if str(r["o"]) == c.cut])


def corte(valores, q: float) -> float:
    """Primer valor que ya tiene bajo él esa fracción de comunas."""
    valores = sorted(valores)
    return valores[math.ceil(len(valores) * q)]


def nivel(valor: float, valores) -> str:
    bajo = sum(v < valor for v in valores) / len(valores)
    return "alto" if bajo >= 0.75 else "bajo" if bajo < 0.25 else "medio"


def lectura_publicada(total: str, sin_una: set[str]) -> str:
    """Si la lectura cambia al quitar una sola señal, se publica el nivel
    intermedio entre los que aparecen y no el más extremo."""
    vistos = {total, *sin_una}
    if vistos == {"alto", "medio"}:
        return "medio_alto"
    if vistos == {"bajo", "medio"}:
        return "medio_bajo"
    if len(vistos) > 1:
        sys.exit(f"La lectura general salta de bajo a alto: {vistos}")
    return total


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)

    finanzas: dict[str, dict] = {}
    for r in regional("finanzas-municipales-rm-2023-2025.csv"):
        if r["miles_de_pesos"]:
            finanzas.setdefault(r["codigo"], {})[r["partida"], int(r["anio"])] = float(r["miles_de_pesos"])
    poblacion = proyeccion_ine()
    gente = poblacion[2025]
    if len(finanzas) != COMUNAS or any(len(poblacion[a]) != COMUNAS for a in AÑOS):
        sys.exit(f"Se esperaban {COMUNAS} comunas: {len(finanzas)} con finanzas, {len(gente)} con población")
    censo = {r["codigo"]: int(r["censo_2024"]) for r in regional("censo-poblacion-rm.csv")}
    propia = finanzas[c.cut]
    falta = [k for k in (("aporte_salud", a) for a in AÑOS) if k not in propia]
    if falta:
        print("  sin dato informado:", falta)

    señales, niveles = [], {codigo: {} for codigo in finanzas}
    for clave, medida in SEÑALES.items():
        valores = {}
        for codigo, d in finanzas.items():
            try:
                valores[codigo] = medida(d)
            except KeyError:
                pass  # la comuna no informó ese dato (tres no informan aporte a salud)
        for codigo, v in valores.items():
            niveles[codigo][clave] = nivel(v, valores.values())
        if c.cut not in valores:
            continue
        señales.append({
            "id": clave, "value": round(valores[c.cut], 1), "regionalMedian": round(median(valores.values()), 1),
            "lowCut": round(corte(valores.values(), 0.25), 1), "highCut": round(corte(valores.values(), 0.75), 1),
            "communes": len(valores), "level": niveles[c.cut][clave],
        })

    def general(sin=None) -> str:
        puntajes = {}
        for codigo, propios in niveles.items():
            usados = [PUNTOS[v] for k, v in propios.items() if k != sin]
            puntajes[codigo] = round(sum(usados) / len(usados), 6)
        return nivel(puntajes[c.cut], puntajes.values())

    total, sin_una = general(), {k: general(k) for k in SEÑALES}
    publicada = lectura_publicada(total, set(sin_una.values()))
    print(f"{c.nombre}:", {s["id"]: (s["value"], s["level"]) for s in señales}, "→", total, "| publicada:", publicada)
    print("  quitando una señal a la vez:", sin_una)

    def por_persona(clave: str, año: int = 2025):
        propio = propia[clave, año] * 1000 / gente[c.cut]
        todas = [d[clave, año] * 1000 / gente[k] for k, d in finanzas.items() if (clave, año) in d]
        return propio, sum(todas) / len(todas), median(todas)

    partes, resto, ipp = [], [0.0, 0.0], por_persona("ipp")
    for clave in ("contribuciones", "patentes", "permisos", "aseo"):
        propio, media, _ = por_persona(clave)
        resto[0] += propio
        resto[1] += media
        partes.append({"id": clave, "commune": round(propio), "region": round(media)})
    partes.append({"id": "otros", "commune": round(ipp[0] - resto[0]), "region": round(ipp[1] - resto[1])})

    nombres = {plano(r["comuna"]): r["codigo"] for r in regional("censo-poblacion-rm.csv")}
    empresas = {}
    for r in regional("sii-empresas-rm.csv"):
        if r["anio_comercial"] == "2025":
            # El SII escribe «Titil» donde el resto dice «Tiltil».
            codigo = nombres.get(plano(r["comuna"]).replace("titil", "tiltil"))
            if codigo:
                empresas[codigo] = r
    if len(empresas) != COMUNAS:
        sys.exit(f"Se esperaban {COMUNAS} comunas en el SII y hay {len(empresas)}")

    def tasa(clave: str) -> dict:
        valores = {k: float(r[clave]) * 1000 / gente[k] for k, r in empresas.items()}
        return {"commune": round(valores[c.cut], 1), "median": round(median(valores.values()), 1)}

    viajes = {r["censo"]: {"year": int(r["censo"]), "workers": int(r["ocupados_residentes"]),
                           "jobs": int(r["puestos_de_trabajo"]), "outsidePct": float(r["pct_trabaja_en_otra_comuna"])}
              for r in regional("censo-conmutacion-ams.csv") if r["codigo"] == c.cut}
    # Los destinos de La Pintana se cargaron junto con los extractos regionales.
    destinos = c.respaldo("censo-destinos.csv")
    if c.slug == "la-pintana" and not destinos.exists():
        destinos = REGIONAL / "censo-destinos.csv"
    with open(destinos, encoding="utf-8", newline="") as f:
        destinos = [{"name": r["destino"], "people": int(r["personas"])} for r in csv.DictReader(f) if r["censo"] == "2024"]

    balance = {
        "year": 2025,
        "overall": publicada,
        "signals": señales,
        "accounts": [{"year": a, "incomeK": int(propia["ingresos", a]), "spendingK": int(propia["gastos", a]),
                      "ownIncomeK": int(propia["ipp", a]), "commonFundK": int(propia["fcm", a]),
                      "healthK": int(propia["aporte_salud", a]), "population": int(poblacion[a][c.cut])} for a in AÑOS],
        "census": {"year": 2024, "population": censo[c.cut]},
        "communesInDeficit": sum(d["gastos", 2025] > d["ingresos", 2025] for d in finanzas.values()),
        "communes": len(finanzas),
        "ownIncome": {"commune": round(ipp[0]), "region": round(ipp[1]), "median": round(ipp[2]), "parts": partes},
        "commonFund": dict(zip(("commune", "region", "median"), map(round, por_persona("fcm")))),
        "totalIncome": dict(zip(("commune", "region", "median"), map(round, por_persona("ingresos")))),
        "economy": {"year": 2025, "companies": int(empresas[c.cut]["empresas"]),
                    "employees": int(empresas[c.cut]["trabajadores_dependientes"]),
                    "companiesPer1000": tasa("empresas"), "employeesPer1000": tasa("trabajadores_dependientes")},
        "commuting": [viajes["2002"], viajes["2024"]],
        "destinations": destinos,
        # Cifras regional y nacional: no hay por comuna, y la página lo dice.
        "informality": {"region": 24.0, "period": "agosto-octubre de 2026"},
        "exemptHomesPct": 77,
        "sourceIds": {"finances": "bcn-reporte-comunal", "economy": "cl-sii-empresas", "commuting": "cl-ine-conmutacion",
                      "informality": "cl-ine-ene-rm", "property": "cl-sii-territorial"},
    }
    cuerpo = re.sub(r'"(\w+)":', r"\1:", json.dumps(balance, ensure_ascii=False, indent=2))
    c.salida("balance.ts").write_text("\n".join([
        'import type { CommuneBalance } from "@/types";', "", "/**",
        f" * Balance de {c.nombre}: finanzas municipales, economía local y señales de",
        " * riesgo. Archivo generado por docs/fuentes/generadores/balance.py: no se",
        " * edita a mano. Las reglas están en la-pintana-balance-2026-12/metodologia.md.",
        " */", f"export const balance: CommuneBalance = {cuerpo};", ""]), encoding="utf-8")


if __name__ == "__main__":
    main()
