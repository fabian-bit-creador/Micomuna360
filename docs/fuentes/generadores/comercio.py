"""Supermercados, farmacias, bancos, bencineras y otros locales de una comuna
cuya municipalidad no publica un registro propio (La Pintana sí lo tiene).

    python3 docs/fuentes/generadores/comercio.py <comuna> [originales]

Escribe commerce.ts. Cada local lleva su fuente; primero van las oficiales:

- bencineras: Bencina en Línea, de la Comisión Nacional de Energía (CNE);
- revisión técnica: plantas del Ministerio de Transportes (prt.cl);
- supermercados de Walmart: la lista de carga de la tarjeta bip! (bip.py);
- el resto: OpenStreetMap, que es colaborativo y puede estar atrasado. Lo que
  nadie ha tocado ahí desde antes de 2022 no se publica.

De Bencina en Línea se usa solo la lista. La ficha de cada estación trae el
nombre, el RUT y el correo de sus representantes: no se pide ni se guarda.

Con los originales rehace antes comercio.csv. comercio-revision.csv deja el
nombre, la dirección y la nota con que se publica cada uno; si falta alguno, el
generador lo propone y se detiene hasta que alguien lo lea («si» o «no»).
"""

import html
import json
import re
import sys

import nombres as propuesta
from comun import argumentos, dentro, encabezado, escribir, leer, limite, metros, plano, uno
from osm import Calles, elementos, punto

CAMPOS = ["codigo", "rubro", "nombre", "direccion", "telefono", "nota", "lat", "lng", "editado"]
REVISION = ["codigo", "rubro", "nombre", "direccion", "nota", "lat", "lng", "revisado", "motivo"]
DESDE = "2022-01-01"
RUBROS = ["supermercado", "banco", "servicio", "farmacia", "bencinera", "revision"]
FUENTE = {"cne": "cl-cne-bencinas", "prt": "cl-mtt-revision", "walmart": "cl-metro-bip", "osm": "osm-comercio"}

# Marca como la escribe su dueño; lo que no está aquí se publica como viene.
MARCAS = {
    "banco estado": "BancoEstado", "banco estado express": "BancoEstado Express", "bci": "Banco Bci",
    "itau": "Banco Itaú", "detacoop": "Detacoop (cooperativa de ahorro)",
    "cooperativa de ahorro y credito capual": "Capual (cooperativa de ahorro)",
    "salcobrand": "Farmacias Salcobrand", "cruz verde": "Farmacias Cruz Verde", "doctor simi": "Farmacias del Dr. Simi",
    "alvi": "Alvi", "alvi mayorista": "Alvi", "supermercado alvi": "Alvi", "supermercado mayorista 10": "Mayorista 10",
    "belen farmacias": "Farmacias Belén", "farmacias manriquez": "Farmacias Manríquez",
    "farmacia fenix puente alto": "Farmacia Fénix", "sin bandera": "Bencinera sin marca", "apm": "APM",
    "power spt": "Power SPT", "rev. tecnicas san damaso s.a.": "Revisión técnica San Dámaso",
    "applus chile s.a.": "Revisión técnica Applus",
}
# Las de Walmart vienen de la lista oficial; las demás cerraron o no atienden público.
FUERA_OSM = re.compile(r"^(lider|ekono|super ?bodega acuenta|bbva|transbank|maicao|farmacias)\b(?! (ahumada|del|knop|vita|unidas|habana|netfarma|24|manriquez|salud|sozafar|belen|nueva))")
NO_ES_CALLE = re.compile(r"^(Estacionamiento|Caletera|Corredor|Mall|Estación)\b")


def nombre_de(r) -> str:
    if r["codigo"].startswith("walmart-"):
        plano_ = plano(r["nombre"])
        return "SuperBodega aCuenta" if "acuenta" in plano_ else "Híper Líder" if "hiper" in plano_ else "Líder Express"
    nombre = MARCAS.get(plano(r["nombre"])) or (r["nombre"] if r["codigo"].startswith("osm-") else propuesta.nombre(r["nombre"]))
    return nombre if r["rubro"] != "farmacia" or nombre.startswith("Farmacia") else f"Farmacia {nombre}"


def de_la_cne(originales, anillo):
    datos = json.loads((originales / "comercio/cne-estaciones.json").read_text(encoding="utf-8"))
    marcas = json.loads((originales / "comercio/cne-marcas.json").read_text(encoding="utf-8"))
    marcas = marcas.get("data", marcas)
    for e in datos.get("data", datos) if isinstance(datos, dict) else datos:
        try:
            lat, lng = (float(str(e[k]).replace(",", ".")) for k in ("latitud", "longitud"))
        except ValueError:
            continue
        if dentro(lat, lng, anillo) and e["combustibles"]:
            clases = {k["nombre_corto"] for k in e["combustibles"]}
            yield [f"cne-{e['id']}", "bencinera", marcas[str(e["marca"])], " ".join(e["direccion"].split()), "",
                   "" if clases - {"GLP", "GNC"} else "Solo gas vehicular", lat, lng, ""]


def del_mtt(originales, anillo):
    """prt.cl publica las plantas en un archivo que lee su propio mapa."""
    for linea in (originales / "comercio/prts.js").read_bytes().decode("latin1").splitlines():
        m = re.match(r'\s*\{ *codigo: "([^"]+)".*?prt: "([^"]+)".*?info: "(.*)", lat: (-\d+\.\d+), lon: (-\d+\.\d+)', linea)
        if not m or not dentro(float(m[4]), float(m[5]), anillo):
            continue
        info = html.unescape(re.sub(r"<[^>]+>", " ", m[3]))
        dato = lambda campo, sigue: re.search(rf"{campo}\s*:\s*(.*?)\s*{sigue}", info)[1].strip()
        fono = re.sub(r"\D", "", dato("Teléfono", "Comuna"))
        yield [f"prt-{m[1].lower()}", "revision", html.unescape(m[2]).split("/")[-1].strip(), dato("Dirección", "Teléfono"),
               f"{fono[0]} {fono[1:5]} {fono[5:]}" if len(fono) == 9 else "", "", float(m[4]), float(m[5]), ""]


def de_walmart(c):
    direcciones = {r["codigo"]: r for r in leer(c.respaldo("carga-bip-direcciones.csv"))}
    for r in leer(c.respaldo("carga-bip.csv")):
        if r["tipo"] == "supermercado" and direcciones[r["codigo"]]["revisado"] == "si":
            yield [f"walmart-{r['codigo']}", "supermercado", r["nombre"], direcciones[r["codigo"]]["direccion"], "", "",
                   float(r["lat"]), float(r["lng"]), ""]


def domicilio(t) -> str:
    calle, n = t.get("addr:street", ""), t.get("addr:housenumber", "")
    return f"{calle} N° {n}" if calle and n else calle


def de_osm(originales, anillo, centros):
    rubro = {"pharmacy": "farmacia", "bank": "banco", "post_office": "servicio", "supermarket": "supermercado", "wholesale": "supermercado"}
    for e in elementos(originales / "osm/comercio.json"):
        t = e["tags"]
        tipo = rubro.get(t.get("amenity")) or rubro.get(t.get("shop"))
        if not tipo or not t.get("name") or FUERA_OSM.match(plano(t["name"])) or not dentro(*punto(e), anillo):
            continue
        centro = next((nombre for nombre, a, *_ in centros if dentro(*punto(e), a)), "")
        direccion = ", ".join(filter(None, (centro, "" if centro and not t.get("addr:housenumber") else domicilio(t))))
        yield [f"osm-{e['type'][0]}{e['id']}", tipo, t["name"], direccion, "", "", *punto(e), e["timestamp"][:10]]
    for nombre, a, codigo, direccion in centros:
        medio = (sum(p[0] for p in a) / len(a), sum(p[1] for p in a) / len(a))
        if dentro(*medio, anillo):
            yield [f"osm-w{codigo}", "supermercado", nombre, direccion, "", "Centro comercial", *medio, ""]


def extraer(c, originales) -> None:
    anillo = limite(c)
    centros = list({e["id"]: (e["tags"]["name"], [(p["lat"], p["lon"]) for p in e["geometry"]], e["id"], domicilio(e["tags"]))
                    for e in elementos(originales / "osm/centros-comerciales.json")
                    if e["type"] == "way" and e["tags"].get("name") and e["tags"].get("shop") not in ("supermarket", "department_store")}.values())
    filas = [*de_la_cne(originales, anillo), *del_mtt(originales, anillo), *de_walmart(c), *de_osm(originales, anillo, centros)]
    escribir(c.respaldo("comercio.csv"), CAMPOS,
             [[*f[:6], f"{f[6]:.6f}", f"{f[7]:.6f}", f[8]] for f in sorted(filas, key=lambda f: (RUBROS.index(f[1]), f[0]))])


def proponer(tabla, revisados, originales) -> list[dict]:
    faltan = [r for r in tabla if r["codigo"] not in revisados]
    if not faltan:
        return []
    if not originales:
        sys.exit("Hay locales sin revisar: volver a correr con la carpeta de originales")
    lats, lngs = [float(r["lat"]) for r in tabla], [float(r["lng"]) for r in tabla]
    calles = Calles(originales / "osm", (min(lats) - 0.006, min(lngs) - 0.006, max(lats) + 0.006, max(lngs) + 0.006))
    nuevos = []
    for r in faltan:
        lat, lng, origen = float(r["lat"]), float(r["lng"]), r["codigo"].split("-")[0]
        direccion, motivo = r["direccion"], ""
        if origen in ("cne", "prt"):
            direccion, motivo = calles.direccion(r["direccion"], lat, lng)
        elif origen == "osm" and not direccion:
            cerca = [n for _, n in calles.cerca(lat, lng, 45) if not NO_ES_CALLE.match(n)]
            direccion = cerca[0] if cerca else ""
            motivo = "Calle más cercana: OpenStreetMap no trae la dirección"
        viejo = origen == "osm" and "" < r["editado"] < DESDE
        nuevos.append({**r, "nombre": nombre_de(r), "direccion": direccion, "revisado": "no" if viejo else "",
                       "motivo": f"Sin cambios en OpenStreetMap desde {r['editado'][:4]}" if viejo else motivo, "lat": "", "lng": ""})
    return nuevos


def main() -> None:
    c, originales = argumentos()
    if originales:
        extraer(c, originales)
    tabla, archivo = leer(c.respaldo("comercio.csv")), c.respaldo("comercio-revision.csv")
    revisados = {r["codigo"]: r for r in leer(archivo)} if archivo.exists() else {}
    nuevos = proponer(tabla, revisados, originales)
    if nuevos:
        revisados |= {r["codigo"]: r for r in nuevos}
        escribir(archivo, REVISION, [[revisados[r["codigo"]][col] for col in REVISION] for r in tabla])
        sys.exit(f"{len(nuevos)} locales nuevos: leer {archivo.name}, completar `revisado` y volver a correr")
    if sin_leer := [r["codigo"] for r in tabla if revisados[r["codigo"]]["revisado"] not in ("si", "no")]:
        sys.exit(f"Falta revisar en {archivo.name}: {', '.join(sin_leer)}")

    locales = []
    for r in tabla:
        v = revisados[r["codigo"]]
        if v["revisado"] == "no":
            continue
        # `lat` y `lng` de la revisión reemplazan un punto mal ubicado.
        lat, lng = float(v["lat"] or r["lat"]), float(v["lng"] or r["lng"])
        locales.append({
            "id": c.id("comercio", r["codigo"]), "kind": v["rubro"], "name": v["nombre"], "address": v["direccion"] or None,
            "note": v["nota"] or None, **({"phone": r["telefono"]} if r["telefono"] else {}), "lat": lat, "lng": lng,
            "sourceId": FUENTE[r["codigo"].split("-")[0]],
        })
    for i, a in enumerate(locales):
        for b in locales[i + 1:]:
            if a["name"] != b["name"]:
                continue
            if metros((a["lat"], a["lng"]), (b["lat"], b["lng"])) < 40:
                sys.exit(f"Parecen el mismo local: {a['id']} y {b['id']} ({a['name']})")
            if a["address"] == b["address"]:
                sys.exit(f"Falta distinguirlos en la dirección: {a['id']} y {b['id']} ({a['name']}, {a['address']})")
    locales.sort(key=lambda s: (RUBROS.index(s["kind"]), plano(s["name"]), plano(s["address"] or "")))

    lineas = encabezado("Shop", [
        f"Comercio de {c.nombre}: bencineras (CNE), revisión técnica (Ministerio de",
        "Transportes), supermercados (Metro de Santiago) y el resto según",
        "OpenStreetMap. En orden alfabético dentro de cada rubro.",
    ], "comercio.py")
    lineas.append("export const shops: Shop[] = [")
    for s in locales:
        lineas.append("  { " + re.sub(r'"(\w+)":', r"\1:", json.dumps(s, ensure_ascii=False))[1:-1] + " },")
    lineas += ["];", ""]
    c.salida("commerce.ts").write_text("\n".join(lineas), encoding="utf-8")
    print(f"{c.nombre}: {len(locales)} locales", {k: n for k in RUBROS if (n := sum(s["kind"] == k for s in locales))},
          f"de {len(tabla)} encontrados")


if __name__ == "__main__":
    main()
