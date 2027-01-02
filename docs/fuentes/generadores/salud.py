"""Centros de salud públicos de una comuna, desde el listado semanal de MINSAL.

    python3 docs/fuentes/generadores/salud.py <comuna> [originales]

Escribe health-places.ts. Con los originales rehace antes salud.csv
(establecimientos públicos vigentes de la comuna, sin los administrativos).

Un CESFAM y su urgencia (SAPU o SAR) en la misma dirección van en una sola
ficha. Lo que se corrige a mano va en ajustes-salud.csv, con su fuente:

- `nombre`, `direccion`, `telefono`, `horario`: reemplazan a MINSAL; un `-` en
  `telefono` lo quita.
- `detalle`: frase que se agrega a la descripción (columna opcional).
- `lat` y `lng` con `fuente_punto`: reemplazan la ubicación; un `-` en `lat`
  la quita (queda en el directorio, sin punto en el mapa).
- `une_con`: código del centro con que comparte recinto, aunque MINSAL anote
  otra dirección.
- `omitir`: «si» deja fuera un registro; la nota explica por qué.
"""

import json
import re
import sys

import nombres
from comun import argumentos, encabezado, escribir, fuera_por, leer, limite, plano, uno

COLUMNAS = ["codigo", "tipo", "nombre", "via", "numero", "telefono", "urgencia", "administra", "lat", "lng"]
AJUSTES = ["codigo", "omitir", "une_con", "nombre", "direccion", "telefono", "horario", "lat", "lng",
           "fuente_punto", "fuente", "detalle", "nota"]
MAX_METROS = 60

# Tipo de MINSAL → (clase, sigla o nombre corto, qué es, ícono).
TIPOS = [
    (r"^Centro de Salud Familiar", "cesfam", "CESFAM", "Centro de salud familiar", "Cross"),
    (r"^Centro Comunitario de Salud Familiar", "cecosf", "CECOSF", "Centro comunitario de salud familiar", "Cross"),
    (r"^Centro Comunitario de Salud Mental", "cosam", "COSAM", "Centro comunitario de salud mental", "HeartPulse"),
    (r"^Servicio de Atención Primaria de Urgencia de Alta", "sar", "SAR",
     "Servicio de urgencia de alta resolución", "Siren"),
    (r"^Servicio de Atención Primaria de Urgencia", "sapu", "SAPU", "Servicio de atención primaria de urgencia", "Siren"),
    (r"^Hospital", "hospital", "", "Hospital público", "Hospital"),
    (r"^Centro de Especialidades|^Centro de Referencia", "especialidades", "", "Centro público de especialidades médicas", "HeartPulse"),
    (r"^Consultorio General|^Posta", "consultorio", "", "Centro de atención primaria de salud", "Cross"),
]
URGENCIAS = {"sapu", "sar"}
# Con qué empieza el nombre en el listado, para dejar solo el nombre propio.
PREFIJO = re.compile(
    r"^(Centro de Salud Familiar|Centro Comunitario de Salud Familiar|Centro de Salud|CESFAM|CECOSF|COSAM|SAPU|SAR)\s+", re.I)
SOBRANTE = re.compile(r"\s*\((?:Ex|Santiago|San Ram|D\)|D$|S\.S)[^)]*\)?|\s*\(D\)|\s+de Puente Alto$|\s+Red de Salud UC CHRISTUS$", re.I)
ERRATAS = {"Agusto D`Almar": "Augusto D'Halmar", "Haydeé López Casoou": "Haydée López Cassou", "San Lazaro": "San Lázaro"}


def extraer(c, originales) -> None:
    filas = []
    for r in leer(uno(originales, "establecimientos_*.csv")):
        if r["ComunaCodigo"].lstrip("0") != c.cut or r["TipoSistemaSaludGlosa"] != "Público":
            continue
        if not r["EstadoFuncionamiento"].startswith("Vigente") or r["TipoEstablecimientoGlosa"] == "Otro":
            continue
        filas.append([r["EstablecimientoCodigo"], " ".join(r["TipoEstablecimientoGlosa"].split()),
                      " ".join(r["EstablecimientoGlosa"].split()), r["NombreVia"].strip(), r["Numero"].strip(),
                      r["TelefonoMovil_TelefonoFijo"].strip(), {"SI": "si"}.get(r["TieneServicioUrgencia"], "no"),
                      r["DependenciaAdministrativa"].strip(), r["Latitud"].strip(), r["Longitud"].strip()])
    escribir(c.respaldo("salud.csv"), COLUMNAS, sorted(filas))


def fono(valor: str) -> str | None:
    """«224854128» → «2 2485 4128»; «800500454» → «800 500 454»;
    «954119613» → «+56 9 5411 9613»."""
    n = re.sub(r"\D", "", valor)
    if not n:
        return None
    if n.startswith("56") and len(n) == 11:
        n = n[2:]
    if n.startswith("800") and len(n) == 9:
        return f"{n[:3]} {n[3:6]} {n[6:]}"
    if len(n) != 9:
        sys.exit(f"Teléfono con un largo que no corresponde: {valor}")
    if n.startswith("9"):
        return f"+56 {n[0]} {n[1:5]} {n[5:]}"
    return f"{n[0]} {n[1:5]} {n[5:]}"


def via(r: dict) -> str:
    calle, numero = r["via"], r["numero"]
    for mala, buena in ERRATAS.items():
        calle = calle.replace(mala, buena)
    return f"{calle} N° {numero}" if numero else calle


def propio(nombre: str) -> str:
    for mala, buena in ERRATAS.items():
        nombre = nombre.replace(mala, buena)
    return PREFIJO.sub("", SOBRANTE.sub("", nombre)).strip()


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    ajustes = {r["codigo"]: r for r in leer(c.respaldo("ajustes-salud.csv"))} if c.respaldo("ajustes-salud.csv").exists() else {}
    registros = {}
    for r in leer(c.respaldo("salud.csv")):
        for patron, clase, sigla, que, icono in TIPOS:
            if re.search(patron, r["tipo"]):
                break
        else:
            sys.exit(f"Tipo de centro sin definir: {r['tipo']} ({r['codigo']})")
        a = ajustes.pop(r["codigo"], {})
        if a.get("omitir") == "si":
            print(f"  omitido {r['codigo']} {r['nombre']}: {a['nota']}")
            continue
        registros[r["codigo"]] = {**r, "clase": clase, "sigla": sigla, "que": que, "icono": icono, "ajuste": a,
                                  "direccion": a.get("direccion") or via(r)}
    if ajustes:
        sys.exit(f"Ajustes de centros que ya no están en el listado: {sorted(ajustes)}")

    # Urgencias que funcionan en el recinto de otro centro.
    unidas: dict[str, dict] = {}
    for codigo, r in list(registros.items()):
        if r["clase"] not in URGENCIAS:
            continue
        madre = r["ajuste"].get("une_con") or next(
            (k for k, o in registros.items() if o["clase"] in ("cesfam", "cecosf") and plano(o["direccion"]) == plano(r["direccion"])), None)
        if madre:
            unidas[madre] = registros.pop(codigo)

    anillo, lugares = limite(c), []
    for codigo, r in registros.items():
        a, urgencia = r["ajuste"], unidas.get(codigo)
        nombre = a.get("nombre") or " ".join(x for x in (r["sigla"], propio(r["nombre"])) if x)
        que = r["que"]
        if r["administra"] == "Municipal" and r["clase"] in ("cesfam", "cecosf", "cosam"):
            que += " de la red municipal"
        elif r["administra"] == "Delegado" and r["clase"] == "cesfam":
            red = re.search(r"(Red .*)$", r["nombre"])
            que += f" de la {red[1]}" if red else " de administración delegada"
            que += ": no pertenece a la red municipal"
        if urgencia:
            propia = propio(urgencia["nombre"])
            if not a.get("nombre"):
                mismo = plano(propia) in plano(nombre) or plano(propio(r["nombre"])) in plano(propia)
                nombre = (f"{r['sigla']} y {urgencia['sigla']} {propio(r['nombre'])}" if mismo
                          else f"{nombre} y {urgencia['sigla']} {propia}")
            que += f", con {urgencia['que'][0].lower()}{urgencia['que'][1:]} ({urgencia['sigla']}) en el mismo recinto"
        elif r["urgencia"] == "si" and r["clase"] == "hospital":
            que += " con servicio de urgencia"
        elif r["clase"] in URGENCIAS:
            que += f" ({r['sigla']}), para atenciones que no pueden esperar y no son de riesgo vital"
        lat, lng = float(r["lat"]), float(r["lng"])
        fuente_punto = "cl-minsal-establecimientos"
        if a.get("lat") == "-":
            lat = lng = fuente_punto = None
        elif a.get("lat"):
            lat, lng, fuente_punto = float(a["lat"]), float(a["lng"]), a["fuente_punto"]
        if lat is not None and fuera_por(lat, lng, anillo) > MAX_METROS:
            sys.exit(f"{codigo} {nombre}: su punto cae fuera de la comuna")
        telefono = None if a.get("telefono") == "-" else fono(
            a.get("telefono") or r["telefono"] or (urgencia or {}).get("telefono", ""))
        detalle = f" {a['detalle']}" if a.get("detalle") else ""
        lugares.append({
            "id": c.id("salud", codigo), "name": nombre, "category": "salud", "description": f"{que}.{detalle}",
            "address": r["direccion"], "sectorId": None, "schedule": a.get("horario") or None, "phone": telefono,
            "icon": "Siren" if urgencia and urgencia["clase"] == "sar" else r["icono"],
            "lat": lat, "lng": lng, "coordsSourceId": fuente_punto,
            "sourceId": a.get("fuente") or "cl-minsal-establecimientos",
        })
    orden = ["Hospital", "CESFAM", "CECOSF", "SAR", "SAPU", "COSAM"]
    clave = lambda p: (next((i for i, s in enumerate(orden) if p["name"].startswith(s)), len(orden)), plano(p["name"]))
    lugares.sort(key=clave)

    lineas = encabezado("Place", [f"Centros de salud públicos de {c.nombre}: listado de establecimientos de",
                                  "MINSAL y datos municipales donde su ajuste lo indica."], "salud.py")
    lineas.append("export const healthPlaces: Place[] = [")
    for p in lugares:
        lineas.append("  {")
        lineas += [f"    {k}: {json.dumps(v, ensure_ascii=False)}," for k, v in p.items()]
        lineas.append("  },")
    lineas += ["];", ""]
    c.salida("health-places.ts").write_text("\n".join(lineas), encoding="utf-8")
    print(f"{c.nombre}: {len(lugares)} centros de salud, {sum(p['lat'] is None for p in lugares)} sin punto, "
          f"{sum(p['phone'] is None for p in lugares)} sin teléfono")


if __name__ == "__main__":
    main()
