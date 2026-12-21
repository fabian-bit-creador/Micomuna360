"""Genera src/data/communes/la-pintana/sports.ts con la oferta 2027.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-deportes-2026-12/generar.py

- Escuelas 2027: cada ficha de la tienda de pintanadeportes.cl
  (tienda/<ficha>.txt) se transcribe a mano en ESCUELAS, porque cada una
  escribe días y horas a su manera. El generador comprueba que cada hora
  transcrita aparezca en el texto de su ficha, y se detiene si sobra o
  falta una ficha.
- Talleres de barrio: siguen siendo los del listado de la portada, que el
  2026-12-21 era idéntico al de septiembre (ver metodologia.md); se toman
  las filas «taller» de ../la-pintana-deportes-2026-09/programas.csv.

Escribe también programas.csv con lo publicado.
"""

import csv
import json
import re
from pathlib import Path

HERE = Path(__file__).parent
OUT = Path("src/data/communes/la-pintana/sports.ts")
OLD = HERE.parent / "la-pintana-deportes-2026-09" / "programas.csv"

# Recintos de la Corporación que ya están en el directorio.
PLACES = {
    "estadio": ("lp-pl-estadio", "Ciudad de México 1589"),
    "club-campo": ("lp-pl-club-campo", "Santa Rosa 10812"),
    "polideportivo": ("lp-pl-polideportivo", "Patagonia 12980"),
    "las-rosas": ("lp-pl-las-rosas", "Avenida Gabriela 3343"),
}
L, MA, MI, J, V, S = "lunes", "martes", "miercoles", "jueves", "viernes", "sabado"
SEMANA = [L, MA, MI, J, V]

# ficha -> [(nombre, disciplina, recinto, lugar, días, inicio, término)]
ESCUELAS = {
    "atletismo-lanzamiento-desde-los-12-anos-2027": [
        ("Atletismo: lanzamiento (desde 12 años)", "Atletismo", "Estadio Municipal – Gimnasio Sin Balón", "estadio", SEMANA, "17:00", "19:00")],
    "bmx-3-a-8-anos-2027": [
        ("BMX (3 a 8 años)", "BMX", "Estadio Municipal", "estadio", [L, MI, V], "19:00", "21:00"),
        ("BMX (3 a 8 años)", "BMX", "Estadio Municipal", "estadio", [S], "09:00", "11:00")],
    "bmx-desde-los-9-anos-2027": [
        ("BMX (desde 9 años)", "BMX", "Estadio Municipal", "estadio", [L, MI, V], "19:00", "21:00"),
        ("BMX (desde 9 años)", "BMX", "Estadio Municipal", "estadio", [S], "09:00", "11:00")],
    "boxeo-competidor-desde-los-12-anos-2027": [
        ("Boxeo competidor (desde 12 años)", "Boxeo", "Estadio Municipal – Gimnasio Sin Balón", "estadio", SEMANA, "19:00", "21:00")],
    "boxeo-recreativo-desde-los-12-anos-2027": [
        ("Boxeo recreativo (desde 12 años)", "Boxeo", "Estadio Municipal – Gimnasio Sin Balón", "estadio", [MA, MI, J], "19:00", "21:00")],
    "ciclismo-desde-los-6-anos-2027": [
        ("Ciclismo (desde 6 años)", "Ciclismo", "Estadio Municipal", "estadio", [MA, J], "18:00", "20:00"),
        ("Ciclismo (desde 6 años)", "Ciclismo", "Estadio Municipal", "estadio", [MI], "18:00", "21:00")],
    "cross-training-desde-los-14-anos-2027": [
        ("Cross training, bloque 1 (desde 14 años)", "Cross training", "Estadio Municipal – Gimnasio Sin Balón", "estadio", [MA, J], "19:30", "20:30"),
        ("Cross training, bloque 1 (desde 14 años)", "Cross training", "Estadio Municipal – Gimnasio Sin Balón", "estadio", [S], "09:30", "10:30"),
        ("Cross training, bloque 2 (desde 14 años)", "Cross training", "Estadio Municipal – Gimnasio Sin Balón", "estadio", [MA, J], "20:40", "21:40")],
    "escalada-desde-los-8-anos-2027": [
        ("Escalada (desde 8 años)", "Escalada", "Estadio Municipal", "estadio", [L, MI, V], "17:30", "20:30")],
    "futbol-femenino-adulto-2027": [
        ("Fútbol femenino adulto", "Fútbol", "Complejo Las Rosas", "las-rosas", [L, MI], "20:00", "21:00")],
    # La ficha dice «8:00 – 20:00»; en 2026 la misma escuela era de 18:00 a
    # 20:00 en el mismo lugar y días. Ver metodologia.md.
    "futbol-femenino-juvenil-2027": [
        ("Fútbol femenino juvenil", "Fútbol", "Estadio Municipal", "estadio", [L, MI, V], "18:00", "20:00")],
    "futbol-masculino-2027": [
        ("Fútbol masculino", "Fútbol", "Complejo Las Rosas", "las-rosas", [L, MI, V], "18:00", "20:00")],
    "halterofilia-2027": [
        ("Halterofilia", "Halterofilia", "Complejo Las Rosas", "las-rosas", SEMANA, "16:00", "18:00")],
    "judo-7-a-14-anos-2027": [
        ("Judo (7 a 14 años)", "Judo", "Polideportivo", "polideportivo", [MA, J], "18:30", "19:45"),
        ("Judo (7 a 14 años)", "Judo", "Polideportivo", "polideportivo", [S], "10:00", "12:00")],
    "judo-desde-los-15-anos-2027": [
        ("Judo (desde 15 años)", "Judo", "Polideportivo", "polideportivo", [MA, J], "19:45", "21:00"),
        ("Judo (desde 15 años)", "Judo", "Polideportivo", "polideportivo", [S], "10:00", "12:00")],
    "karate-wkf-2027": [
        ("Karate WKF", "Karate", "Polideportivo", "polideportivo", [L, MI, V], "18:00", "21:00")],
    "mini-atletismo-6-a-12-anos-2027": [
        ("Mini atletismo (6 a 12 años)", "Atletismo", "Estadio Municipal", "estadio", [L, MA, MI], "19:50", "20:30")],
    "patin-carrera-desde-los-6-anos-2027": [
        ("Patín carrera (desde 6 años)", "Patín carrera", "Estadio Municipal", "estadio", [MA, MI, J], "18:00", "20:30"),
        ("Patín carrera (desde 6 años)", "Patín carrera", "Estadio Municipal", "estadio", [S], "09:30", "10:40")],
    "patinaje-artistico-2027": [
        ("Patinaje artístico iniciación", "Patinaje artístico", "Estadio Municipal", "estadio", [L, MI], "17:30", "18:45"),
        ("Patinaje artístico intermedio", "Patinaje artístico", "Estadio Municipal", "estadio", [L, MI], "18:45", "19:50"),
        ("Patinaje artístico intermedio", "Patinaje artístico", "Estadio Municipal", "estadio", [V], "17:00", "19:00"),
        ("Patinaje artístico avanzado", "Patinaje artístico", "Estadio Municipal", "estadio", [L, MI], "19:50", "21:00"),
        ("Patinaje artístico avanzado", "Patinaje artístico", "Estadio Municipal", "estadio", [V], "17:00", "19:00")],
    "power-training-desde-los-14-anos-2027": [
        ("Power training, bloque 1 (desde 14 años)", "Power training", "Estadio Municipal – Gimnasio Sin Balón", "estadio", [L, MI, V], "19:30", "20:30"),
        ("Power training, bloque 2 (desde 14 años)", "Power training", "Estadio Municipal – Gimnasio Sin Balón", "estadio", [L, MI, V], "20:40", "21:40")],
    "rugby-femenino-13-a-30-anos-2027": [
        ("Rugby femenino (13 a 30 años)", "Rugby", "Complejo Las Rosas", "las-rosas", [MA, J], "19:00", "20:30")],
    "rugby-masculino-mayor-de-18-anos-2027": [
        ("Rugby masculino (mayores de 18)", "Rugby", "Complejo Las Rosas", "las-rosas", [MA, J], "20:30", "23:00")],
    "rugby-menor-de-18-anos-2027": [
        ("Rugby infantil (4 a 12 años)", "Rugby", "Complejo Las Rosas", "las-rosas", [MA, J], "19:00", "20:30"),
        ("Rugby juvenil (13 a 18 años)", "Rugby", "Complejo Las Rosas", "las-rosas", [MA, J], "19:00", "20:30")],
    "running-la-pintana-2027": [
        ("Running La Pintana", "Running", "Estadio Municipal", "estadio", [MA, MI, J], "19:00", "21:00")],
    "taekwondo-desde-los-8-anos-2027": [
        ("Taekwondo (desde 8 años)", "Taekwondo", "Estadio Municipal – Gimnasio Sin Balón", "estadio", [L, MI, V], "19:00", "21:00")],
    "tenis-de-mesa-2027": [
        ("Tenis de mesa recreativo", "Tenis de mesa", "Club de Campo", "club-campo", [MA, J], "18:00", "19:30"),
        ("Tenis de mesa formativo (8 a 12 años)", "Tenis de mesa", "Club de Campo", "club-campo", [L, MI, V], "16:30", "18:00"),
        ("Tenis de mesa formativo (13 a 17 años)", "Tenis de mesa", "Club de Campo", "club-campo", [L, MI, V], "18:00", "19:30"),
        ("Tenis de mesa adultos", "Tenis de mesa", "Club de Campo", "club-campo", [MA, J], "19:30", "21:00")],
    "voleibol-2027": [
        ("Vóleibol (8 a 20 años)", "Vóleibol", "Polideportivo", "polideportivo", [L, MI, V], "16:30", "18:00")],
}
# Fichas de verano (solo enero, fechas «según selección»): no son escuelas
# de todo el año y no se cargan en el buscador.
VERANO = {
    "escuela-de-natacion-club-de-campo-enero-2027",
    "escuela-de-natacion-polideportivo-enero-2027",
    "hidrogimnasia-club-de-campo-enero-2027",
}
# Horas que la ficha escribe distinto a como se publican.
CORRECCIONES = {("futbol-femenino-juvenil-2027", "18:00"): "8:00"}

ORDER = [L, MA, MI, J, V, S, "domingo"]
ABBR = {L: "lun", MA: "mar", MI: "mie", J: "jue", V: "vie", S: "sab"}


def slug(text: str) -> str:
    table = str.maketrans("áéíóúñü", "aeiounu")
    out = "".join(c if c.isalnum() else "-" for c in text.lower().translate(table))
    return "-".join(p for p in out.split("-") if p)


def appears(hour: str, text: str) -> bool:
    h, m = hour.split(":")
    return re.search(rf"(?<!\d)0?{int(h)}[:.]{m}(?!\d)", text) is not None


def main() -> None:
    files = {f.stem: f.read_text() for f in (HERE / "tienda").glob("*.txt")}
    missing = set(files) - set(ESCUELAS) - VERANO
    extra = set(ESCUELAS) - set(files)
    if missing or extra:
        raise SystemExit(f"fichas sin transcribir: {sorted(missing)}; transcritas sin ficha: {sorted(extra)}")

    rows = []
    for ficha, entries in ESCUELAS.items():
        text = files[ficha]
        for name, discipline, venue, place, days, start, end in entries:
            for hour in (start, end):
                written = CORRECCIONES.get((ficha, hour), hour)
                if not appears(written, text):
                    raise SystemExit(f"{ficha}: la hora {written} no aparece en la ficha")
            place_id, address = PLACES[place]
            rows.append({
                "id": f"lp-dep-2027-{slug(name)}-{'-'.join(ABBR[d] for d in days)}",
                "name": name, "discipline": discipline, "kind": "escuela",
                "venue": venue, "address": address, "placeId": place_id,
                "days": sorted(days, key=ORDER.index), "startTime": start, "endTime": end,
                "sourceId": "lp-deportes-escuelas-2027",
                "url": f"https://www.pintanadeportes.cl/tienda/{ficha}/",
            })

    for r in csv.DictReader(OLD.open(encoding="utf-8")):
        if r["tipo"] != "taller":
            continue
        place_id = next((pid for pid, addr in PLACES.values() if addr == r["direccion"]), None)
        rows.append({
            "id": r["id"], "name": r["nombre"], "discipline": r["disciplina"], "kind": "taller",
            "venue": r["recinto"] or None, "address": r["direccion"], "placeId": place_id,
            "days": r["dias"].split(), "startTime": r["inicio"], "endTime": r["termino"],
            "sourceId": "lp-deportes-talleres", "url": None,
        })

    ids = [r["id"] for r in rows]
    dup = {i for i in ids if ids.count(i) > 1}
    if dup:
        raise SystemExit(f"ids repetidos: {sorted(dup)}")
    rows.sort(key=lambda r: (r["discipline"], r["name"], ORDER.index(r["days"][0]), r["startTime"]))

    ts = lambda v: json.dumps(v, ensure_ascii=False)
    lines = [
        'import type { SportsProgram } from "@/types";',
        "",
        "/**",
        " * Escuelas deportivas 2027 (fichas de inscripción de la tienda de",
        " * pintanadeportes.cl) y talleres de barrio (listado de la portada), de la",
        " * Corporación Municipal de Deportes. Archivo generado por",
        " * docs/fuentes/la-pintana-deportes-2026-12/generar.py: no se edita a mano.",
        " * El nombre de cada profesor se omite (dato personal).",
        " */",
        "export const sportsPrograms: SportsProgram[] = [",
    ]
    for r in rows:
        lines += [
            "  {",
            f"    id: {ts(r['id'])},",
            f"    name: {ts(r['name'])},",
            f"    discipline: {ts(r['discipline'])},",
            f"    kind: {ts(r['kind'])},",
            f"    venue: {ts(r['venue'])},",
            f"    address: {ts(r['address'])},",
            f"    placeId: {ts(r['placeId'])},",
            f"    days: {ts(r['days'])},",
            f"    startTime: {ts(r['startTime'])},",
            f"    endTime: {ts(r['endTime'])},",
            f"    sourceId: {ts(r['sourceId'])},",
            "  },",
        ]
    lines += ["];", ""]
    OUT.write_text("\n".join(lines))

    with (HERE / "programas.csv").open("w", newline="", encoding="utf-8") as fh:
        w = csv.writer(fh)
        w.writerow(["id", "nombre", "disciplina", "tipo", "recinto", "direccion", "dias", "inicio", "termino", "fuente"])
        for r in rows:
            w.writerow([r["id"], r["name"], r["discipline"], r["kind"], r["venue"] or "", r["address"],
                        " ".join(r["days"]), r["startTime"], r["endTime"], r["url"] or "listado de la portada"])
    kinds = {k: sum(1 for r in rows if r["kind"] == k) for k in ("escuela", "taller")}
    print(f"{len(rows)} programas ({kinds['escuela']} horarios de escuelas 2027, {kinds['taller']} talleres) → {OUT}")


if __name__ == "__main__":
    main()
