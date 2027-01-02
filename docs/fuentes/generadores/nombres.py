"""Propone nombres y direcciones legibles para los registros nacionales.

MINEDUC y MINSAL publican en mayúsculas, con abreviaturas y a veces sin tildes
ni eñes. Estas reglas dejan una propuesta; la última palabra la tiene quien
revisa la tabla de nombres de cada comuna.
"""

import json
import re
import sys

from comun import FUENTES

sys.path.insert(0, str(FUENTES))
import ortografia  # noqa: E402

# Palabras que estos registros traen sin su tilde o con ene por eñe.
ortografia.TILDES.update(
    {p.upper().translate(ortografia._PLANO).replace("Ñ", "N"): p for p in """
Activación Águeda Albéniz Alcaíno Aldebarán Américo Andalién Antúnez Apóstol Araucanía Arcoíris Asís Azócar
Básica Bárbara Benjamín Combarbalá Malaquías Melodía Próceres Quilpué Zúñiga
Bórquez Borgoño Cataluña Católica Chiloé Circunvalación Concepción Cousiño Creación Cristóbal Dávila
Desarrollo Díaz Educación Ejército Errázuriz Estación Galván Germán Gómez Hípico Ignacio Inglés
Irarrázaval Jesús Lechería Mágica Mágicas Mágico Mazzarello Mesías Millás Niños Niño Nicanor Noé Núñez
Ordóñez Parrón Párvulos Pequeño Pequeña Peñón Quintín Raúl Raulíes Ramón Raulí República Rincón Sebastián
Señora Técnica Técnico Tecnológico Vicuña Volcán Zañartu Árabe Áncora Ávalos Autónoma Canadá Japón Perú
Panamá Haití Bélgica Italia Cóndores Héroes Médico Médica Música Pública Público Química Policía Óptica
Simón Nazaret Jerusalén Belén Sión Moisés Josué Elías Isaías Tobías Zacarías Matías Ecológica Integración
""".split()}
)
ortografia.ENLACES.update({"PARA", "SIN"})


class _TrasCualquiera:
    """En nombres propios el artículo va con mayúscula («Colegio Los Nogales»),
    salvo después de un enlace («Santa María de la Cordillera»)."""

    def __contains__(self, palabra: str) -> bool:
        return palabra not in ortografia.ENLACES


ortografia.TIPOS = _TrasCualquiera()
ortografia.PROPIOS.update({"de las Vizcachas": "de Las Vizcachas", "de los Andes": "de Los Andes"})
# «de La Granja», «de El Bosque»: el artículo es parte del nombre de la comuna.
COMUNAS = [c["nombre"] for c in json.loads((FUENTES / "generadores/comunas.json").read_text(encoding="utf-8")).values()]
ortografia.PROPIOS.update({f"de {n[0].lower()}{n[1:]}": f"de {n}" for n in COMUNAS if re.match(r"(El|La|Los|Las) ", n)})

_LARGOS = {
    "ESC": "ESCUELA", "ESP": "ESPECIAL", "ESPEC": "ESPECIAL", "PART": "PARTICULAR", "PARTIC": "PARTICULAR", "POLIV": "POLIVALENTE",
    "POLITEC": "POLITÉCNICO", "BAS": "BÁSICA", "EDUC": "EDUCACIONAL", "PARV": "PÁRVULOS", "MUNIC": "MUNICIPAL",
    "IND": "INDUSTRIAL", "PTE": "PUENTE", "PDTE": "PRESIDENTE", "STA": "SANTA", "NTRA": "NUESTRA", "SRA": "SEÑORA",
}
# Con punto pegado a lo que sigue («ESC.PART.») o suelta («ESC PARTICULAR»).
ABREVIATURAS = [(rf"\b{corta}(?:\.\s*|(?=\s|$))", f"{larga} ") for corta, larga in _LARGOS.items()] + [
    (r"\bPAR\.(?=\w)", "PARTICULAR "), (r"\bN\s*[_º°]\s*(?=\d)", "N° "), (r"\bN\s+(?=\d)", "N° "),
]


# El Directorio Oficial del MINEDUC corta muchos nombres a este largo.
LARGO_MAXIMO = 45


def nombre(texto: str) -> str:
    t = texto.replace("`", "'").replace("´", "'")
    if LARGO_MAXIMO - 1 <= len(t) <= LARGO_MAXIMO:
        # «… DE LA GR» → «… DE LA GRANJA». Los demás cortados los completa quien revisa.
        for lugar in (*COMUNAS, "Los Andes"):
            for n in range(len(lugar) - 1, 3, -1):
                if t.endswith(f" DE {lugar[:n].upper()}"):
                    t = t[:-n] + lugar.upper()
    for patron, largo in ABREVIATURAS:
        t = re.sub(patron, largo, t)
    t = re.sub(r"\s*,\s*", " ", t).replace("'", " ") if t.count("'") == 2 else t
    return ortografia.legible(re.sub(r"\s+", " ", t))


def direccion(texto: str, comunas: str = "PUENTE ALTO|SAN RAM[OÓ]N|EL BOSQUE|LA GRANJA|SANTIAGO") -> str:
    """«AV. CONCHA Y TORO Nº 1234, PUENTE ALTO» → «Avenida Concha y Toro N° 1234»."""
    t = re.sub(rf"\s*,?\s*({comunas})\s*$", "", texto.strip(), flags=re.I)
    t = re.sub(r"\s+S/N$", "", t)
    t = re.sub(r"\b([^\W\d]{5,})\.\s*(?=[^\W\d])", r"\1 ", t)
    t = re.sub(r"\b(N[º°ro.]*|#|NUMERO|NRO\.?)\s*(?=\d)", "", t, flags=re.I)
    m = re.match(r"(.*?\D)\s*,?\s*(\d[\d\-–/ .]*)(.*)$", t)
    if not m:
        return ortografia.legible(t)
    calle, n, resto = m.groups()
    # «27 de Septiembre 04407» y «18 de Septiembre 01080» empiezan con número.
    if re.match(r"\s*DE\s", resto, flags=re.I):
        m = re.match(r"(.*\D)\s*(\d+)\s*$", t)
        calle, n, resto = m.group(1), m.group(2), ""
    resto = ortografia.legible(resto.strip(" ,-")) if resto.strip(" ,-") else ""
    return f"{ortografia.legible(calle.strip(' ,-'))} N° {n.strip(' -')}" + (f", {resto}" if resto else "")
