"""Ejecución del presupuesto municipal desde los balances con texto que publica
el municipio en su transparencia activa.

    python3 docs/fuentes/generadores/presupuesto.py <comuna> [originales]

Originales, en la carpeta `presupuesto/<comuna>/`:

    gastos.pdf, ingresos.pdf   último balance acumulado del año, área municipal
    indice.html                página con la lista de balances del año

Con ellos rehace `presupuesto-ejecucion.csv` (en pesos, como viene impreso) y
`presupuesto-informes.csv`. De los extractos salen, en `transparency/`,
`budget-execution.ts` y `budget-index.ts`, en miles de pesos.

El generador se detiene si una cuenta no es la suma exacta de sus partes, si el
saldo impreso no calza o si los gastos y los ingresos no parten del mismo
presupuesto. Necesita `pdftotext`. Un informe escaneado no sirve: se copia a
mano como en la-pintana-ejecucion-junio-2026.
"""

import html
import re
import subprocess
import sys
from datetime import date, timedelta

from comun import a_ts, argumentos, escribir, leer, texto

COLUMNAS = ["inicial", "vigente", "ejecutado", "saldo", "pendiente"]
MESES = ["enero", "febrero", "marzo", "abril", "mayo", "junio", "julio", "agosto",
         "septiembre", "octubre", "noviembre", "diciembre"]
FLUJO = {"215": "gastos", "115": "ingresos"}
# El título de la tercera columna dice qué mide el informe.
BASE = {"gastos": "Devengados", "ingresos": "Percibidos"}

# Cuentas del clasificador presupuestario nacional en palabras de todos los
# días. Las de dos dígitos van siempre; las demás, solo si tienen movimiento.
CUENTAS = {
    "215": ("Gastos", "Total de gastos"),
    "215-21": ("Gastos en personal", "Sueldos del personal municipal"),
    "215-22": ("Bienes y servicios de consumo", "Servicios y compras: aseo, luz, agua, mantención"),
    "215-23": ("Prestaciones de seguridad social", "Indemnizaciones y desahucios"),
    "215-24": ("Transferencias corrientes", "Aportes a instituciones, organizaciones y ayudas sociales"),
    "215-25": ("Íntegros al fisco", "Reintegro de fondos no utilizados"),
    "215-26": ("Otros gastos corrientes", "Devoluciones, sentencias y fondos de terceros"),
    "215-29": ("Adquisición de activos no financieros", "Compra de vehículos, equipos y computadores"),
    "215-30": ("Adquisición de activos financieros", "Inversiones financieras"),
    "215-31": ("Iniciativas de inversión", "Obras y proyectos de inversión"),
    "215-32": ("Préstamos", "Préstamos"),
    "215-33": ("Transferencias de capital", "Aportes para obras y programas de vivienda"),
    "215-34": ("Servicio de la deuda", "Pago de cuentas de años anteriores"),
    "215-35": ("Saldo final de caja", "Reserva de caja para el cierre del año"),
    "115": ("Ingresos", "Total de ingresos"),
    "115-03": ("Tributos sobre el uso de bienes y la realización de actividades",
               "Impuestos y derechos locales: patentes, permisos de circulación, aseo y contribuciones"),
    "115-05": ("Transferencias corrientes", "Transferencias del Estado para gastos del año"),
    "115-06": ("Rentas de la propiedad", "Arriendos e intereses"),
    "115-07": ("Ingresos de operación", "Venta de bienes y servicios"),
    "115-08": ("Otros ingresos corrientes", "Otros ingresos corrientes (incluye el Fondo Común Municipal)"),
    "115-08-03": ("Participación del Fondo Común Municipal", "Fondo Común Municipal"),
    "115-10": ("Venta de activos no financieros", "Venta de terrenos, vehículos y equipos"),
    "115-11": ("Venta de activos financieros", "Venta de inversiones"),
    "115-12": ("Recuperación de préstamos", "Cobro de ingresos pendientes de años anteriores"),
    "115-13": ("Transferencias para gastos de capital", "Transferencias del Estado para obras"),
    "115-14": ("Endeudamiento", "Préstamos recibidos"),
    "115-15": ("Saldo inicial de caja", "Dinero en caja al comenzar el año"),
}
# Gastos que se muestran aparte, con el mismo código en todas las comunas: los que
# el vecino ve en la calle y los aportes y ayudas. Las cuentas que dicen
# «personas jurídicas privadas, art. 13 del DFL 1-3.063» son las corporaciones
# municipales.
DESTACADOS = {
    "calle": {
        "215-22-05-001": ("Electricidad", "Luz de las calles y de los edificios municipales"),
        "215-22-08-001": ("Servicios de aseo", "Retirar la basura y limpiar las calles"),
        "215-22-08-003": ("Servicios de mantención de jardines", "Mantener plazas y jardines"),
        "215-22-08-004": ("Servicios de mantención de alumbrado público", "Reparar y mantener los faroles"),
        "215-22-08-005": ("Servicios de mantención de semáforos", "Mantener los semáforos"),
        "215-22-08-006": ("Servicios de mantención de señalizaciones de tránsito", "Mantener las señales de tránsito"),
    },
    "aportes": {
        "215-24-01-002": ("Educación: personas jurídicas privadas", "A la Corporación Municipal, para educación"),
        "215-24-01-003": ("Salud: personas jurídicas privadas", "A la Corporación Municipal, para salud"),
        "215-24-01-005": ("Otras personas jurídicas privadas", "A otras corporaciones y organizaciones sin fines de lucro"),
        "215-24-01-007": ("Asistencia social a personas naturales", "Ayuda social a vecinos"),
        "215-24-01-009": ("Educación prebásica: personas jurídicas privadas",
                          "A la Corporación Municipal, para educación parvularia"),
        "215-24-03-090": ("Al Fondo Común Municipal: permisos de circulación",
                          "Parte de los permisos de circulación que va al Fondo Común de todas las comunas"),
    },
}
GRUPO = {codigo: grupo for grupo, cuentas in DESTACADOS.items() for codigo in cuentas}
NOMBRES = {**CUENTAS, **DESTACADOS["calle"], **DESTACADOS["aportes"]}


# --- Extractos -------------------------------------------------------------


def palabras(pdf):
    """(página, fila, x, texto) de cada palabra del PDF."""
    salida = subprocess.run(["pdftotext", "-bbox", str(pdf), "-"], capture_output=True, text=True, check=True).stdout
    for n, pagina in enumerate(salida.split("<page ")[1:]):
        for x, y, fin, alto, t in re.findall(
            r'<word xMin="([\d.]+)" yMin="([\d.]+)" xMax="([\d.]+)" yMax="([\d.]+)">([^<]*)</word>', pagina
        ):
            yield n, (float(y) + float(alto)) / 2, float(x), float(fin), html.unescape(t)


def lineas(pdf):
    """Filas de la tabla: códigos, denominación y las cinco cifras en pesos."""
    todas = sorted(palabras(pdf))
    titulos = {t: x for _, _, x, _, t in todas if re.fullmatch(r"\([1-6]\)", t) and x < 100}
    if len(titulos) != 6:
        sys.exit(f"{pdf}: no se reconocen las columnas del clasificador")
    niveles = sorted(titulos.values())
    grupos, actual = [], []
    for w in todas:
        if actual and (w[0] != actual[-1][0] or abs(w[1] - actual[-1][1]) > 3):
            grupos.append(actual)
            actual = []
        actual.append(w)
    grupos.append(actual)
    for g in grupos:
        g.sort(key=lambda w: w[2])
        codigo = g[0][4]
        cifras = [w for w in g if w[2] > 280 and re.fullmatch(r"-?\d{1,3}(\.\d{3})*", w[4])]
        if not re.fullmatch(r"\d{2,3}", codigo) or g[0][2] > 100 or len(cifras) != 5:
            continue
        nivel = min(range(6), key=lambda i: abs(niveles[i] - g[0][2]))
        nombre = " ".join(w[4] for w in g[1:] if 100 < w[2] < 280)
        yield nivel, codigo, nombre, [int(w[4].replace(".", "")) for w in cifras]


def extraer_balance(pdf):
    """Cuentas con su código completo y el corte, ya comprobadas."""
    cabeza = subprocess.run(["pdftotext", "-layout", "-l", "1", str(pdf), "-"], capture_output=True, text=True, check=True).stdout
    corte = re.search(r"Al (\d\d)-(\d\d)-(\d{4})", cabeza)
    if "AREA" not in cabeza or "MUNICIPAL" not in cabeza or not corte:
        sys.exit(f"{pdf}: no es un balance acumulado del área municipal")
    camino, cuentas = [], {}
    for nivel, codigo, nombre, v in lineas(pdf):
        camino = [*camino[:nivel], codigo]
        if len(camino) != nivel + 1:
            sys.exit(f"{pdf}: la cuenta {codigo} {nombre} no tiene cuenta superior")
        clave = "-".join(camino)
        if clave in cuentas:
            sys.exit(f"{pdf}: la cuenta {clave} está repetida")
        cuentas[clave] = (nombre, v)
    raiz = next(iter(cuentas))
    flujo = FLUJO[raiz]
    if BASE[flujo] not in cabeza:
        sys.exit(f"{pdf}: la columna de {flujo} no dice «{BASE[flujo]}»")
    for clave, (nombre, v) in cuentas.items():
        if v[1] - v[2] != v[3]:
            sys.exit(f"{clave} {nombre}: vigente − ejecutado no es el saldo impreso")
        partes = [w for k, (_, w) in cuentas.items() if k.rsplit("-", 1)[0] == clave and k != clave]
        if partes and [sum(c) for c in zip(*partes)] != v:
            sys.exit(f"{clave} {nombre}: las partes no suman la cuenta")
    return cuentas, "-".join(reversed(corte.groups()))


def extraer(c, originales) -> None:
    carpeta = originales / "presupuesto" / c.slug
    gastos, corte = extraer_balance(carpeta / "gastos.pdf")
    ingresos, otro = extraer_balance(carpeta / "ingresos.pdf")
    if corte != otro or gastos["215"][1][:2] != ingresos["115"][1][:2]:
        sys.exit("Los gastos y los ingresos no son del mismo mes o no parten del mismo presupuesto")
    # Hasta la asignación (cuatro niveles): más abajo es detalle contable.
    escribir(c.respaldo("presupuesto-ejecucion.csv"), ["corte", "codigo", "denominacion", *COLUMNAS],
             [[corte, k, n, *v] for cuentas in (gastos, ingresos) for k, (n, v) in cuentas.items()
              if k.count("-") <= 3 and any(v)])

    pagina = texto(carpeta / "indice.html")
    base = re.search(r"https://[\w.]+/(?=[^\"']*detalle\.php)", pagina) or re.search(r"https://transparencia[\w.]+/", pagina)
    informes = []
    for fila in re.findall(r'<tr class="gradeX[^>]*>(.*?)</tr>', pagina, re.S):
        celdas = [re.sub(r"<[^>]+>", "", x).strip() for x in re.findall(r"<td[^>]*>(.*?)</td>", fila, re.S)]
        enlace = re.search(r"href='([^']+)'", fila)
        flujo = re.search(r"(Gastos|Ingresos)", celdas[0], re.I)
        if not enlace or not flujo or celdas[2] != corte[:4]:
            continue
        informes.append((MESES.index(celdas[3].lower()) + 1, flujo[1].lower(), base[0] + enlace[1]))
    meses = int(corte[5:7])
    if sorted(i[:2] for i in informes) != sorted((m, f) for m in range(1, meses + 1) for f in ("gastos", "ingresos")):
        sys.exit("La lista de informes no tiene uno de gastos y uno de ingresos por mes")
    escribir(c.respaldo("presupuesto-informes.csv"), ["anio", "mes", "flujo", "url"],
             [[corte[:4], *i] for i in sorted(informes)])


# --- Datasets --------------------------------------------------------------


def miles(pesos: str) -> int:
    return round(int(pesos) / 1000)


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    cuentas = {f["codigo"]: f for f in leer(c.respaldo("presupuesto-ejecucion.csv"))}
    informes = leer(c.respaldo("presupuesto-informes.csv"))
    corte = cuentas["215"]["corte"]
    anio, mes = corte[:4], int(corte[5:7])
    fuente = f"{c.prefijo}-presupuesto-ejecucion-{anio}"
    informe = lambda m, flujo: f"{c.prefijo}-municipal-{anio}-{m:02d}-{flujo}"

    filas = []
    for codigo, f in cuentas.items():
        propia = NOMBRES.get(codigo)
        if codigo.count("-") == 1 and not propia:
            sys.exit(f"{codigo} {f['denominacion']}: falta su nombre en CUENTAS")
        if not propia:
            continue
        flujo = FLUJO[codigo[:3]]
        inicial, vigente, ejecutado, _, pendiente = (int(f[k]) for k in COLUMNAS)
        if not (vigente or ejecutado or inicial):
            continue
        # Gastos: devengado y pagado. Ingresos: devengado (percibido más lo que
        # falta por percibir) y percibido.
        devengado, pagado = (ejecutado, ejecutado - pendiente) if flujo == "gastos" else (ejecutado + pendiente, ejecutado)
        filas.append({
            "id": f"{informe(mes, flujo)}-{codigo}",
            "area": "municipal",
            "flow": flujo,
            "year": int(anio),
            "cutoffDate": corte,
            "code": codigo,
            "level": ["total", "subtitulo"][codigo.count("-")] if codigo.count("-") < 2 else "item",
            "officialName": propia[0],
            "label": propia[1],
            "initialK": miles(inicial),
            "currentK": miles(vigente),
            "committedK": miles(devengado),
            "paidK": miles(pagado),
            "balanceK": miles(vigente) - miles(devengado),
            "note": None,
            **({"highlight": GRUPO[codigo]} if codigo in GRUPO else {}),
            "documentId": informe(mes, flujo),
            "sourceId": fuente,
        })
    destino = c.salida("transparency")
    destino.mkdir(exist_ok=True)
    dia = date.fromisoformat(corte)
    (destino / "budget-execution.ts").write_text("\n".join([
        'import type { BudgetLine } from "@/types";',
        "",
        "/**",
        f" * Ejecución presupuestaria municipal de {c.nombre}, en miles de pesos.",
        f" * Montos acumulados al {dia.day} de {MESES[mes - 1]} de {anio}. `committedK` es lo devengado: lo",
        " * que ya se recibió y se debe pagar. Cada cuenta se comprobó, en pesos, contra",
        " * la suma de sus partes.",
        " * Archivo generado por docs/fuentes/generadores/presupuesto.py: no se edita a",
        " * mano.",
        " */",
        "export const budgetExecution: BudgetLine[] = [",
        *(f"  {a_ts(f)}," for f in filas),
        "];",
        "",
    ]), encoding="utf-8")

    def fin(m: int) -> str:
        siguiente = date(int(anio) + m // 12, m % 12 + 1, 1)
        return (siguiente - timedelta(days=1)).isoformat()

    (destino / "budget-index.ts").write_text("\n".join([
        'import type { BudgetDocumentIndexRow } from "@/types";',
        "",
        "/**",
        f" * Balances mensuales de ingresos y gastos que publica la Municipalidad de {c.nombre}.",
        " * Son enlaces; las cifras resumidas están en budget-execution.ts.",
        " * Archivo generado por docs/fuentes/generadores/presupuesto.py: no se edita a",
        " * mano.",
        " */",
        "export const budgetDocumentIndex: BudgetDocumentIndexRow[] = [",
        *("  " + a_ts({
            "id": informe(int(i["mes"]), i["flujo"]),
            "area": "municipal",
            "year": int(anio),
            "monthNumber": int(i["mes"]),
            "monthName": MESES[int(i["mes"]) - 1].capitalize(),
            "flowType": i["flujo"],
            "publicationDate": None,
            "reportEndDate": fin(int(i["mes"])),
            "description": f"Balance de ejecución presupuestaria, {i['flujo']} de enero a {MESES[int(i['mes']) - 1]} de {anio}",
            "url": i["url"],
            "sourceId": fuente,
        }) + "," for i in informes),
        "];",
        "",
    ]), encoding="utf-8")
    total = cuentas["215"]
    print(f"{c.nombre} al {corte}: {len(filas)} cuentas, {len(informes)} informes; "
          f"vigente {miles(total['vigente']):,} M$, devengado {miles(total['ejecutado']):,} M$")


if __name__ == "__main__":
    main()
