"""Genera src/data/communes/la-pintana/school-profiles.ts.

Uso (desde la raíz del repositorio):
    python3 docs/fuentes/la-pintana-cupos-2026-12/generar.py

Con los originales, rehace antes los extractos:
    python3 -I .../generar.py <carpeta SAE 2025> <carpeta lista 2025> <matrícula 2026.csv> <vitrina.jsonl>

Las bases de admisión y matrícula vienen por estudiante, con un identificador
enmascarado. Aquí solo se guardan totales por colegio y curso: ninguna fila de
estudiantes queda en el repositorio.

Se detiene si un colegio no está en el sitio, si cambia cuántos participan de
la admisión o si la vitrina trae una actividad que no está en `READABLE`.
"""

import csv
import json
import sys
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
ROOT = HERE.parents[2]
OUT = ROOT / "src/data/communes/la-pintana/school-profiles.ts"
SCHOOLS = ROOT / "docs/fuentes/la-pintana-colegios-2026-12/colegios.csv"
PLACES = HERE / "cupos-2026.csv"
WAITING = HERE / "lista-2025.csv"
COURSES = HERE / "cursos-2026.csv"
SHEETS = HERE / "vitrina-2027.csv"
EXPECTED = {"cupos": 48, "lista": 48, "cursos": 68, "vitrina": 48}

# Enseñanzas con curso equivalente a los de la admisión. El resto (especial y
# adultos) solo aporta la jornada.
PRESCHOOL, PRIMARY, SECONDARY = "10", "110", {"310", "410", "510", "610"}
SHIFTS = {"1": "manana", "2": "tarde", "3": "completa", "4": "vespertina"}
RELIGION = {"Laica": "laica", "Católica": "católica", "Evangélica": "evangélica",
            "Adventista": "adventista", "LAICO ECUMÉNICO": "laica ecuménica"}
GENDER = {"Mixto": "mixto", "Hombres": "hombres", "Mujeres": "mujeres"}

# Cada texto de la vitrina y cómo se publica. La lista vacía es lo que no se
# publica: lo que ya se muestra por otra fuente (integración), lo que declaran
# casi todos por igual (programas) y lo que no dice qué es («talleres»).
READABLE: dict[str, list[str]] = {
    # Deportes
    "Baby Fútbol": ["Baby fútbol"],
    "Vóleibol": ["Vóleibol"],
    "Básquetbol": ["Básquetbol"],
    "Fútbol": ["Fútbol"],
    "TALLER DE FUTBOL": ["Fútbol"],
    "Tenis de mesa": ["Tenis de mesa"],
    "Ajedrez": ["Ajedrez"],
    "Atletismo": ["Atletismo"],
    "Gimnasia artística/rítmica": ["Gimnasia"],
    "Natación": ["Natación"],
    "Tenis": ["Tenis"],
    "Karate": ["Karate"],
    "Rugby": ["Rugby"],
    "ACROSPORT, YOGA": ["Acrosport", "Yoga"],
    "Baile": ["Danza"],
    "Cheerleader": ["Cheerleading"],
    "Hockey, Danza Flamenca y Taekwondo, interescolares": ["Hockey", "Danza", "Taekwondo"],
    "K-POP, PATINAJE, RUGBY": ["K-pop", "Patinaje", "Rugby"],
    "Karate y Patinaje Artístico.": ["Karate", "Patinaje"],
    "PSICOMOTRICIDAD Y JUEGOS PREDEPORTIVOS": ["Juegos predeportivos"],
    "Padel": ["Pádel"],
    "Patinaje": ["Patinaje"],
    "Patinaje artístico": ["Patinaje"],
    "Polideportivo": ["Polideportivo"],
    "Programa integral de deportes colectivos": [],
    "Taller de cartas, Taller de Karate": ["Karate"],
    "YOGA, GIMNASIA RITMICA": ["Yoga", "Gimnasia"],
    "escalada, judo, breiking, naginata": ["Escalada", "Judo", "Breaking", "Naginata"],
    "Olimpiadas especiales, campeonatos interescolares": ["Olimpiadas especiales"],
    "TALLERES DEPORTIVOS": [],
    # Talleres
    "Taller de música": ["Música"],
    "Taller de ballet/danza": ["Danza"],
    "Taller de artes plásticas": ["Artes plásticas"],
    "Taller de tecnología de la información y comunicación": ["Computación"],
    "Taller de manualidades": ["Manualidades"],
    "Taller de literatura": ["Literatura"],
    "Preuniversitario": ["Preuniversitario"],
    "Taller de teatro": ["Teatro"],
    "Academia de Coro y Academia de Robótica": ["Coro", "Robótica"],
    "After School en Kinder": ["After school en kínder"],
    "CALCULO VIVO, IMPRENTA, CORRESPONDENCIA, TEXTO LIB": ["Imprenta y correspondencia escolar"],
    "Futsal, Reciclaje, Ciencias, Periodismo.": ["Futsal", "Reciclaje", "Ciencias", "Periodismo"],
    "HUERTO ESCOLAR": ["Huerto"],
    "Hora de Biblioteca, Folckore, Deportes IND": ["Folclore"],
    "Huerto": ["Huerto"],
    "Huerto y ecología": ["Huerto", "Medio ambiente"],
    "Huerto, reciclaje y cocina saludable": ["Huerto", "Reciclaje", "Cocina"],
    "K-Pop": ["K-pop"],
    "ORQUESTA INFANTIL JUVENIL": ["Orquesta"],
    "Orquesta": ["Orquesta"],
    "Robótica": ["Robótica"],
    "Robótica, Baile Kpop,": ["Robótica", "K-pop"],
    "Scouts": ["Scouts"],
    "SCOUT": ["Scouts"],
    "TALLER FOLCLORE": ["Folclore"],
    "Taller IA": ["Inteligencia artificial"],
    "Taller Medioambiental": ["Medio ambiente"],
    "Taller de Ciencias,Huerto,Folclor,Vida saludable": ["Ciencias", "Huerto", "Folclore"],
    "Taller de Folklore y handball": ["Folclore", "Handball"],
    "Taller de Robotica,": ["Robótica"],
    "Taller de matemática": ["Matemática"],
    "Violín, Artes, Robótica y Coro.": ["Violín", "Artes plásticas", "Robótica", "Coro"],
    "circo": ["Circo"],
    "peluqueria, manicure": ["Peluquería y manicure"],
    "repostería": ["Repostería"],
    "taller de HUERTOS Y JARDINES": ["Huerto"],
    "Talleres deportivos,artístico (Taller de Robótica)": ["Robótica"],
    "Programa 4 a 7, MinmujeryEG": ["Programa 4 a 7"],
    "Brigada Ambiental , Fomento lector": ["Medio ambiente"],
    # Idiomas
    "Inglés en educación básica": ["Inglés"],
    "Inglés en educación media": ["Inglés"],
    "Mapuzugun": ["Mapuzugun"],
    "Francés en educación básica": ["Francés"],
    # Apoyos
    "Psicólogo": ["Psicología"],
    "Reforzamiento en materias especificas": ["Reforzamiento"],
    "Profesor de Educación Especial/Diferencial": ["Educación diferencial"],
    "Fonoaudiólogo": ["Fonoaudiología"],
    "Fonoaudiólogo, asistentes Técnicos": ["Fonoaudiología"],
    "Psicopedagogo": ["Psicopedagogía"],
    "Asistente Social": ["Trabajo social"],
    "Orientador": ["Orientación"],
    "Terapeuta Ocupacional": ["Terapia ocupacional"],
    "TERAPEUTA OCUPACIONAL": ["Terapia ocupacional"],
    "TERAPEUTA OCUPACIONAL.": ["Terapia ocupacional"],
    "Terapeuta ocupacional": ["Terapia ocupacional"],
    "Terapeuta Ocupacional / Kinesiologo": ["Terapia ocupacional", "Kinesiología"],
    "Terapeuta Ocupacional, Kinesióloga": ["Terapia ocupacional", "Kinesiología"],
    "Terapeuta Ocupacional, kinesiólogo": ["Terapia ocupacional", "Kinesiología"],
    "MEDIADOR": ["Mediación"],
    "Capellán": ["Capellanía"],
    "Consejería Cristiana": ["Consejería cristiana"],
    "ASISTENTE AULA": [],
    "Acceso a la educación superior": [],
    "P.I.E.": [],
    "Proyecto de Integración": [],
    "SEP - PIE": [],
    "integración": [],
    "PRESENCIA DE JEFE DE ESPECIALIAD Y JEFE DE PRODUCC": [],
    "Terapia Floral": [],
    "talleres": [],
    # Instalaciones
    "Biblioteca": ["Biblioteca"],
    "Cancha": ["Cancha"],
    "Sala de computación con internet": ["Sala de computación"],
    "Sala de computación sin Internet": [],
    "Lab.Computación móvil": [],
    "Tecnología en el aula": [],
    "Sala de uso múltiple": [],
    "Laboratorio": ["Laboratorio"],
    "Espacios adaptados a necesidades educativas especiales": ["Espacios adaptados"],
    "Sala audiovisual": ["Sala audiovisual"],
    "Gimnasio": ["Gimnasio"],
    "Capilla": ["Capilla"],
    "AUDITORIUM, SALA DE ESPEJO, SECTOR BIOLOGICO, HUER": ["Auditorio", "Sala de danza"],
    "Aulas de Recursos": ["Aula de recursos"],
    "Bus de Acercamiento": ["Bus de acercamiento"],
    "COMEDOR ESTUDIANTES; TALLERES DE ESPECIALIDAD": ["Comedor", "Talleres de especialidad"],
    "Cancha de Fútbol pasto sintético": ["Cancha de pasto sintético"],
    "Casino": ["Comedor"],
    "Centro Cientifico": ["Centro científico"],
    "Imprenta Escolar, Bibliocra.": ["Imprenta escolar"],
    "Laboratorio Taller Idioma Inglés": ["Sala de inglés"],
    "PATIO ZONA WIFI": [],
    "PISTA DE ATLETISMO": ["Pista de atletismo"],
    "Patio Educativo para Pre Escolar": ["Patio para prekínder y kínder"],
    "SALA DE ARTES": ["Sala de arte"],
    "Sala Didáctica Programa de Integración Escolar": ["Aula de recursos"],
    "Sala Montessori y sala terapeuta ocupacional": ["Sala Montessori"],
    "Sala Psicomotricidad": ["Sala de psicomotricidad"],
    "Sala Tecnologia, Neuromotricidad, pista atletica,": ["Sala de psicomotricidad", "Pista de atletismo"],
    "Sala de Música": ["Sala de música"],
    "Sala de Música, Talleres de especialidades, Sala d": ["Sala de música", "Talleres de especialidad"],
    "Sala de recursos PIE": ["Aula de recursos"],
    "Talleres y Lab TP, Salas clases multimedia, casino": ["Talleres de especialidad", "Comedor"],
    "Transporte gratuito para todos los alumnos": ["Transporte gratuito"],
    "Zonas de juegos:Taca-taca,Lectura,Ajedrez,Dibujo": ["Zona de juegos"],
    "ascensor": ["Ascensor"],
    "piscina": ["Piscina"],
    "sala de Artes/ danza": ["Sala de arte", "Sala de danza"],
    "sala de psicomotricidad, de danza, de matemáticas": ["Sala de psicomotricidad", "Sala de danza"],
    "sala integración": ["Aula de recursos"],
    "salas de: Inglés, Administración y de Recursos PIE": ["Sala de inglés", "Aula de recursos"],
    "Invernadero": ["Invernadero"],
    # Programas que declaran casi todos, o que no agregan información
    "Programa de convivencia escolar": [],
    "Programa de prevención de drogas y alcohol": [],
    "Programa de promoción de la vida sana": [],
    "Programa de educación sexual": [],
    "Programa de cuidado del medio ambiente": [],
    "Actividades de acción social": [],
    "Orientación": [],
    "Actividades pastorales": [],
    "Actividades deportivas, correspondencia.": [],
    "Fiestas Patrias En Familia": [],
    "Formación ciudadana": [],
    "TALLER DE FORMACIÓN CIUDADANA": [],
    "Orientación vocacional a la vida universitaria": [],
    "PACE. UNIVERSIDAD DE CHILE": [],
    "Prog. Educ del Carácter, Afectividad y sexualidad": [],
    "Programa formación de hábitos y valores": [],
    "Programas: Fomento Lector, y Lenguaje 1°Básico": [],
    "Recreos Deportivos": [],
    "Telleres": [],
    "Yoga en el Aula": ["Yoga"],
}
FIELDS = {
    "sports": ["Acrosport", "Ajedrez", "Atletismo", "Baby fútbol", "Básquetbol", "Breaking", "Cheerleading",
               "Escalada", "Fútbol", "Futsal", "Gimnasia", "Handball", "Hockey", "Judo", "Juegos predeportivos",
               "Karate", "Naginata", "Natación", "Olimpiadas especiales", "Pádel", "Patinaje", "Polideportivo",
               "Rugby", "Taekwondo", "Tenis", "Tenis de mesa", "Vóleibol", "Yoga"],
    "workshops": ["After school en kínder", "Artes plásticas", "Ciencias", "Circo", "Cocina", "Computación",
                  "Coro", "Danza", "Folclore", "Huerto", "Imprenta y correspondencia escolar",
                  "Inteligencia artificial", "K-pop", "Literatura", "Manualidades", "Matemática",
                  "Medio ambiente", "Música", "Orquesta", "Peluquería y manicure", "Periodismo",
                  "Preuniversitario", "Programa 4 a 7", "Reciclaje", "Repostería", "Robótica", "Scouts",
                  "Teatro", "Violín"],
    "languages": ["Inglés", "Francés", "Mapuzugun"],
    "supports": ["Capellanía", "Consejería cristiana", "Educación diferencial", "Fonoaudiología", "Kinesiología",
                 "Mediación", "Orientación", "Psicología", "Psicopedagogía", "Reforzamiento",
                 "Terapia ocupacional", "Trabajo social"],
    "facilities": ["Ascensor", "Auditorio", "Aula de recursos", "Biblioteca", "Bus de acercamiento", "Cancha",
                   "Cancha de pasto sintético", "Capilla", "Centro científico", "Comedor", "Espacios adaptados",
                   "Gimnasio", "Imprenta escolar", "Invernadero", "Laboratorio", "Patio para prekínder y kínder",
                   "Piscina", "Pista de atletismo", "Sala audiovisual", "Sala de arte", "Sala de computación",
                   "Sala de danza", "Sala de inglés", "Sala de música", "Sala de psicomotricidad",
                   "Sala Montessori", "Talleres de especialidad", "Transporte gratuito", "Zona de juegos"],
}
# Sitios que se abrieron el 2026-12-26 y son del colegio o de su fundación.
# Los que declara la vitrina no se copian: tres llevan hoy a páginas de apuestas.
WEBSITES = {
    "9598": "https://www.escuelavioletaparra.cl/",
    "9634": "https://www.cmch.maristas.cl/",
    "9636": "https://www.colegiosseg.cl/",
    "9656": "https://www.josejoaquinprieto.cl/",
    "9665": "https://www.santarosadelsur.cl/",
    "11805": "https://colegiopolivalenteingles.cl/",
    "12105": "https://cedel.cl/",
    "24428": "https://arcangeldemaria.webescuela.cl/",
    "24946": "https://jhz.cl/",
    "24956": "https://nocedal.cl/",
    "25027": "https://colegionuevanazaret.cl/",
    "25082": "https://www.colegioaprender.cl/",
    "25114": "https://www.colegioiberoamericano.cl/",
    "25250": "https://nocedal.cl/",
    "25562": "https://www.sanjosedelafamilia.cl/",
    "25779": "https://www.beleneduca.cl/colegiocardenalcaro/",
    "25824": "https://www.coreduc.cl/ssb/",
}


def rows(path: Path, delimiter: str = ","):
    with open(path, encoding="utf-8-sig", errors="replace", newline="") as f:
        yield from csv.DictReader(f, delimiter=delimiter)


def one(folder: Path, pattern: str) -> Path:
    found = sorted(folder.glob(pattern))
    if len(found) != 1:
        sys.exit(f"Se esperaba un archivo {pattern} en {folder} y hay {len(found)}")
    return found[0]


def write(path: Path, header: list[str], data: list[list]) -> None:
    with open(path, "w", newline="", encoding="utf-8") as f:
        w = csv.writer(f, lineterminator="\n")
        w.writerow(header)
        w.writerows(data)


def grade(teaching: str, year: str) -> int | None:
    """-1 prekínder, 0 kínder, 1 a 8 básico, 9 a 12 = 1° a 4° medio."""
    if teaching == PRESCHOOL:
        return {"4": -1, "5": 0}.get(year)
    if teaching == PRIMARY:
        return int(year)
    return 8 + int(year) if teaching in SECONDARY else None


def extract(sae: Path, waiting: Path, enrollment: Path, sheets: Path, ids: set[str]) -> None:
    offer: dict[tuple[str, int], int] = Counter()
    second: dict[tuple[str, int], int] = Counter()
    for r in rows(one(sae, "A1_*regular*.csv"), ";"):
        if r["rbd"] in ids:
            offer[r["rbd"], int(r["cod_nivel"])] += int(r["vacantes"] or 0)
    for r in rows(one(sae, "A2_*complementaria*.csv"), ";"):
        if r["rbd"] in ids:
            second[r["rbd"], int(r["cod_nivel"])] += int(r["vacantes"] or 0)
    applied, first = defaultdict(set), defaultdict(set)
    for r in rows(one(sae, "C1_*regular*.csv"), ";"):
        # «Continuidad» la agrega el sistema a quien ya está en el colegio.
        if r["rbd"] in ids and r["agregada_por_continuidad"] != "1":
            key = (r["rbd"], int(r["cod_nivel"]))
            applied[key].add(r["mrun"])
            if r["preferencia_postulante"] == "1":
                first[key].add(r["mrun"])
    admitted = defaultdict(set)
    for r in rows(one(sae, "D1_*regular*.csv"), ";"):
        if r["rbd_admitido"] in ids:
            admitted[r["rbd_admitido"], int(r["cod_nivel"])].add(r["mrun"])
    write(PLACES, ["rbd", "nivel", "vacantes", "postulantes", "primera_opcion", "primera_opcion_admitidos",
                   "vacantes_complementaria"],
          [[*k, offer[k], len(applied[k]), len(first[k]), len(first[k] & admitted[k]), second[k]]
           for k in sorted(set(offer) | set(applied), key=lambda k: (int(k[0]), k[1]))])

    asked, got = defaultdict(set), defaultdict(set)
    for r in rows(one(waiting, "*Registo_publico*.csv"), ";"):
        if r["rbd"] in ids:
            key = (r["rbd"], int(r["cod_nivel"]))
            asked[key].add(r["mrun_estudiante"])
            if r["estado"] == "ACEPTADA":
                got[key].add(r["mrun_estudiante"])
    write(WAITING, ["rbd", "nivel", "estudiantes", "con_cupo"],
          [[*k, len(asked[k]), len(got[k])] for k in sorted(asked, key=lambda k: (int(k[0]), k[1]))])

    classes, students, shifts = defaultdict(set), Counter(), defaultdict(set)
    for r in rows(enrollment, ";"):
        if r["RBD"] in ids:
            key = (r["RBD"], grade(r["COD_ENSE"], r["COD_GRADO"]))
            classes[key].add((r["COD_ENSE"], r["COD_ESPE"], r["LET_CUR"]))
            students[key] += 1
            shifts[key].add(SHIFTS[r["COD_JOR"]])
    write(COURSES, ["rbd", "nivel", "cursos", "estudiantes", "jornadas"],
          [[k[0], "" if k[1] is None else k[1], "" if k[1] is None else len(classes[k]), students[k],
            "|".join(s for s in SHIFTS.values() if s in shifts[k])]
           for k in sorted(students, key=lambda k: (int(k[0]), 99 if k[1] is None else k[1]))])

    with open(sheets, encoding="utf-8") as f:
        found = [r for r in map(json.loads, filter(str.strip, f)) if "orientacion" in r]
    write(SHEETS, ["rbd", "orientacion", "regimen", "actividades"],
          [[r["rbd"], r["orientacion"], r["regimen"], "|".join(sorted({name for _, name in r["actividades"]}))]
           for r in sorted(found, key=lambda r: int(r["rbd"]))])


def main() -> None:
    ids = {r["id"].removeprefix("lp-col-") for r in rows(SCHOOLS)}
    if len(sys.argv) == 5:
        extract(*map(Path, sys.argv[1:]), ids)

    by_grade: dict[str, dict[int, dict]] = defaultdict(lambda: defaultdict(dict))
    shifts: dict[str, set[str]] = defaultdict(set)
    seen: dict[str, set[str]] = defaultdict(set)
    for r in rows(PLACES):
        seen["cupos"].add(r["rbd"])
        by_grade[r["rbd"]][int(r["nivel"])] |= {
            "places": int(r["vacantes"]), "applicants": int(r["postulantes"]),
            "firstChoice": int(r["primera_opcion"]), "firstAdmitted": int(r["primera_opcion_admitidos"]),
            "placesLeft": int(r["vacantes_complementaria"])}
    for r in rows(WAITING):
        seen["lista"].add(r["rbd"])
        by_grade[r["rbd"]][int(r["nivel"])] |= {
            "listRequests": int(r["estudiantes"]), "listAdmitted": int(r["con_cupo"])}
    for r in rows(COURSES):
        seen["cursos"].add(r["rbd"])
        shifts[r["rbd"]] |= set(r["jornadas"].split("|"))
        if r["nivel"]:
            by_grade[r["rbd"]][int(r["nivel"])] |= {
                "classes": int(r["cursos"]), "students": int(r["estudiantes"]), "shifts": r["jornadas"].split("|")}
    sheets = {r["rbd"]: r for r in rows(SHEETS)}
    seen["vitrina"] = set(sheets)
    for name, expected in EXPECTED.items():
        if len(seen[name]) != expected or not seen[name] <= ids:
            sys.exit(f"Se esperaban {expected} colegios en {name} y hay {len(seen[name])}")

    empty = {"classes": 0, "students": 0, "shifts": [], "places": 0, "applicants": 0, "firstChoice": 0,
             "firstAdmitted": 0, "placesLeft": 0, "listRequests": 0, "listAdmitted": 0}
    fields = {label: field for field, labels in FIELDS.items() for label in labels}
    lines = []
    for rbd in sorted(ids, key=int):
        sheet = sheets.get(rbd)
        lines += ["    {", f'      schoolId: "lp-col-{rbd}",',
                  f"      shifts: {json.dumps([s for s in SHIFTS.values() if s in shifts[rbd]])},",
                  f"      website: {json.dumps(WEBSITES.get(rbd))},"]
        courses = [{"grade": g, **empty, **c} for g, c in sorted(by_grade[rbd].items())]
        if not courses:
            lines.append("      courses: [],")
        else:
            lines.append("      courses: [")
            lines += ["        { " + ", ".join(f"{k}: {json.dumps(v)}" for k, v in c.items()) + " }," for c in courses]
            lines.append("      ],")
        if not sheet:
            lines += ["      declared: null,", "    },"]
            continue
        labels: dict[str, set[str]] = defaultdict(set)
        for raw in sheet["actividades"].split("|"):
            if raw not in READABLE:
                sys.exit(f"Actividad sin nombre legible: {rbd} «{raw}»")
            for label in READABLE[raw]:
                labels[fields[label]].add(label)
        lines += ["      declared: {",
                  f"        gender: {json.dumps(GENDER[sheet['regimen']])},",
                  f"        religion: {json.dumps(RELIGION[sheet['orientacion']], ensure_ascii=False)},"]
        lines += [f"        {field}: {json.dumps([n for n in names if n in labels[field]], ensure_ascii=False)},"
                  for field, names in FIELDS.items()]
        lines += ["      },", "    },"]
    OUT.write_text("\n".join([
        'import type { SchoolProfiles } from "@/types";',
        "",
        "/**",
        " * Cursos, cupos y lo que ofrece cada colegio. Archivo generado por",
        " * docs/fuentes/la-pintana-cupos-2026-12/generar.py: no se edita a mano.",
        " */",
        "export const schoolProfiles: SchoolProfiles = {",
        "  year: 2026,",
        "  listYear: 2025,",
        "  schools: [",
        *lines,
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
    print(f"{len(ids)} colegios escritos en {OUT.relative_to(ROOT)}")


main()
