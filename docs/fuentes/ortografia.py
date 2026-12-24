"""Ortografía legible para los nombres de las capas de GeoPintana.

Las capas municipales vienen en mayúsculas y casi siempre sin tildes. Este
módulo las pasa a escritura normal sin cambiar el contenido: solo tildes,
mayúsculas iniciales, abreviaturas y las erratas evidentes de `ERRATAS`. Lo
usan los generadores de áreas verdes e historia; el texto original queda en
el CSV de cada carga.
"""

import re

# Palabras que llevan tilde o diéresis.
_TILDES = """
Afrodita Agrupación Águilas Agustín Aída Álamo Álamos Alelí América Américas
Ampliación Andalucía Andrés Ángel Ángela Aníbal Anís Apóstol Aragón
Arborización Arcoíris Área Áreas Arlequín Arrayán Asunción Atención Átropos
Ávalos Ayelén Azafrán Bahía Bandejón Bartolomé Bascuñán Batallón Belén
Bernabé Bohème Bolívar Capitán Carén Caserío Católicos Caupolicán Cautín
Cédula César Chacón Chandía Chávez Cívica Cogotí Coigüe Cóndor Cóndores
Contratación Corcolén Córdoba Cristián Cultrún Dalí Dámaso Darío Díaz Dublé
Ébano Echeverría Estación Exótica Félix Fénix Fermín Fernández Frías Garretón
Genovés González Guanahaní Guayacán Guijón Guillén Gutiérrez Guzmán Hernán
Hernández Henríquez Horcón Huelén Hungría Ilán Ilusión Inés Irún Jacarandá Jardín
Jiménez Joaquín Jofré José Juárez Junín Larraín Laurín León Lérida Lihuén
Lilén Limarí Lincoyán Línea López Lucía Machitún Maitén Málaga Máquinas María
Mariátegui Marín Márquez Martí Martín Martínez Matías Maullín Mediterráneo
Meléndez Méndez México Milán Millán Morán Móvil Neumáticos Nerón Néstor Nicolás Olguín Ombú
Ópera Oración Oregón Óscar Parcelación París Pehuén Pelícanos Penélope Pérez
Pillán Pinzón Pío Plátanos Población Policía Públicas Púrpura Quinchamalí
Rábida Raíces Ramírez Ramón Ránquil Raúl Raulí Rayén Recreación Río Ríos
Rodríguez Rubén Salomé Sánchez Santiván Sepúlveda Simón Sofía Sótero Suárez
Suvirón Toltén Tomás Tomé Tórtolas Triángulo Trombón Túpac Unión Úrsula Valdés
Valentín Véliz Vía Víctor Xilófono Yáñez Zurbarán Zúñiga
"""

_PLANO = str.maketrans("ÁÉÍÓÚÜÈ", "AEIOUUE")
TILDES = {w.upper().translate(_PLANO): w for w in _TILDES.split()}

# Erratas y abreviaturas evidentes de las capas.
ERRATAS = {
    "ASSIS": "Asís",
    "AV": "Avenida",
    "AVDA": "Avenida",
    "CENTR0": "Centro",
    "COHIHUE": "Coihue",
    "EXPERANZA": "Esperanza",
    "GRAL": "General",
    "JHON": "John",
    "LOTEA": "Lote",
    "PEUNTE": "Puente",
    "PJE": "Pasaje",
    "TIIERRA": "Tierra",
    "TTE": "Teniente",
}

# Van en minúscula cuando no abren el nombre.
ENLACES = {"DE", "DEL", "Y", "E", "A", "EN", "CON"}
ARTICULOS = {"LA", "LAS", "LOS", "EL"}

# Después de estas palabras empieza un nombre propio: «Villa Los Robles».
TIPOS = {
    "AVENIDA", "BOULEVARD", "CALETERA", "CAMINO", "CONDOMINIO", "CONJUNTO",
    "EX", "FUNDO", "HABITACIONAL", "LOTEO", "PARQUE", "PASAJE", "PASEO",
    "PEATONAL", "PLAZA", "PLAZUELA", "POBLACION", "RIO", "SECTOR",
    "TRIANGULO", "VALLE", "VILLA",
}
MINUSCULAS = {"EX", "FUNDO", "PROYECTO"}
SIGLAS = {"DFL"}

_ROMANO = re.compile(r"^(?=[IVX])(X{0,3})(IX|IV|V?I{0,3})$")


def _palabra(w: str) -> str:
    base = w.upper().translate(_PLANO)
    if base in ERRATAS:
        return ERRATAS[base]
    if base in TILDES:
        return TILDES[base]
    if _ROMANO.match(base):
        return base
    if base.startswith("D'") or base.startswith("O'"):
        return base[:2] + base[2:].capitalize()
    return w[:1].upper() + w[1:].lower()


def legible(texto: str) -> str:
    """«POBLACION JOSE DONOSO» → «Población José Donoso»."""
    texto = re.sub(r"\s+", " ", texto.replace("`", "'")).strip(" .")
    texto = texto.replace("COLO - COLO", "COLO-COLO").replace(" )", ")")
    texto = re.sub(r"\b(AV|AVDA|TTE|GRAL|PJE|PASAJE)\.\s*", r"\1 ", texto)
    trozos = re.split(r"([\s\-(),./]+)", texto)
    salida, anterior = [], None
    for i, trozo in enumerate(trozos):
        if not trozo or re.fullmatch(r"[\s\-(),./]+", trozo):
            salida.append(trozo)
            if re.search(r"[(,/]| - ", trozo):
                anterior = None
            continue
        plano = trozo.upper().translate(_PLANO)
        ultimo = not any(re.search(r"\w", t) for t in trozos[i + 1:])
        if plano in SIGLAS or (len(plano) == 1 and (ultimo or not plano.isalpha())):
            salida.append(plano)
        elif plano in MINUSCULAS and i > 0:
            salida.append(plano.lower())
        elif anterior is not None and (
            plano in ENLACES or (plano in ARTICULOS and anterior not in TIPOS)
        ):
            salida.append(plano.lower())
        else:
            salida.append(_palabra(trozo))
        anterior = ERRATAS.get(plano, plano).upper().translate(_PLANO)
    listo = "".join(salida)
    for mal, bien in PROPIOS.items():
        listo = listo.replace(mal, bien)
    return listo


# Nombres propios que la regla general no alcanza.
PROPIOS = {
    "la Pintana": "La Pintana",
    "Bio-Bio": "Bío-Bío",
    "Calle Calle": "Calle-Calle",
    "Nueva las": "Nueva Las",
    "Alto el Prado": "Alto El Prado",
    "Jardín el Roble": "Jardín El Roble",
}
