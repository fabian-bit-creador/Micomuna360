"""Suma una comuna nueva al sitio, como borrador.

    python3 docs/fuentes/generadores/armar.py <comuna>

Se corre una vez, después de generar.py. Escribe lo que no sale de una base:

- src/config/communes/<comuna>.ts: el rectángulo del mapa y las secciones que ya
  tienen datos, en estado «borrador» (no existe en producción);
- sources, phones, benefits e index.ts en src/data/communes/<comuna>/, con las
  fuentes, los números de emergencia y los beneficios del Estado;
- el registro de la comuna en la configuración y en los datos;
- docs/comunas/<comuna>.md, con lo que queda por buscar en la municipalidad.

No inventa contenido local ni sobrescribe un archivo que ya existe.
"""

import math
import re
import sys
from datetime import date

from comun import ROOT, comuna, limite

CONFIG = ROOT / "src/config/communes"
DATOS = ROOT / "src/data/communes"

# Dataset donde el campo no se llama igual que lo que exporta el generador.
CAMPOS = {"schoolCategories": "performance", "balance": "communeBalance"}
# Van juntos en `places`.
LUGARES = ["healthPlaces", "stations"]

PENDIENTE = """\
- **Municipalidad**: oficinas, direcciones, horarios y teléfonos
  (`municipal-places.ts` y `phones.ts`).
- **Trámites**: licencia de conducir, permiso de circulación, patentes, derecho
  de aseo, retiro de escombros, alumbrado, juzgado (`services.ts`).
- **Beneficios municipales** (`benefits.ts`), sin mezclarlos con los del Estado.
- **Seguridad**: comisaría, tenencias y número municipal de emergencias.
- **Fotos** con licencia libre y su crédito (`photos.ts`, docs/imagenes.md).
- **Transparencia**: presupuesto aprobado y ejecución del año.
- **Ferias libres, deportes, actividades e historia**: solo con fuente.
"""


def nombre_ts(slug: str) -> str:
    primera, *resto = slug.split("-")
    return primera + "".join(p.capitalize() for p in resto)


def crear(ruta, texto: str) -> None:
    if ruta.exists():
        print(f"ya existía: {ruta.relative_to(ROOT)}")
        return
    ruta.write_text(texto, encoding="utf-8")
    print(f"creado: {ruta.relative_to(ROOT)}")


def insertar(ruta, *lineas: tuple[str, str]) -> None:
    """Agrega cada línea justo antes de la de la comuna de ejemplo."""
    t = ruta.read_text(encoding="utf-8")
    for nueva, ancla in lineas:
        if nueva in t:
            continue
        if t.count(ancla) != 1:
            sys.exit(f"{ruta.name}: no encuentro dónde agregar «{nueva.strip()}»")
        t = t.replace(ancla, f"{nueva}\n{ancla}")
    ruta.write_text(t, encoding="utf-8")
    print(f"registrada en {ruta.relative_to(ROOT)}")


def main() -> None:
    if len(sys.argv) != 2:
        sys.exit("uso: armar.py <comuna>")
    c = comuna(sys.argv[1])
    ts, hoy = nombre_ts(c.slug), date.today().isoformat()
    exporta = {}  # lo que entrega cada archivo generado
    for archivo in sorted(c.salidas.glob("*.ts")):
        if archivo.stem != "index":
            nombres = re.findall(r"^export const (\w+)", archivo.read_text(encoding="utf-8"), re.M)
            exporta |= {n: archivo.stem for n in nombres}
    if "boundary" not in exporta:
        sys.exit(f"Faltan los datos de {c.nombre}: corre antes generar.py {c.slug} <originales>")

    lats, lngs = zip(*limite(c))
    abajo, arriba = lambda v: math.floor(v * 1e4) / 1e4, lambda v: math.ceil(v * 1e4) / 1e4
    alto = max(max(lats) - min(lats), (max(lngs) - min(lngs)) * 0.83)
    si = lambda condicion: "true" if condicion else "false"
    crear(CONFIG / f"{c.slug}.ts", f"""\
import type {{ CommuneConfig }} from "./types";

/**
 * {c.nombre}. Rigen las mismas reglas que en La Pintana: solo información
 * pública verificada, con fuente y fecha, y ninguna sección sin datos
 * propios. MiComuna360 no es el sitio oficial de la Municipalidad.
 */
export const {ts}: CommuneConfig = {{
  id: "{c.slug}",
  name: "{c.nombre}",
  region: "Región Metropolitana",
  code: "{c.cut}",
  status: "activa",
  editorial: "borrador",
  isDemo: false,
  tagline:
    "Beneficios, colegios, salud, lugares y cifras de la comuna, con fuente y fecha.",
  /** Rectángulo del límite comunal (IDE Chile, 2023), redondeado hacia afuera. */
  center: {{ lat: {(min(lats) + max(lats)) / 2:.4f}, lng: {(min(lngs) + max(lngs)) / 2:.4f} }},
  zoom: {14 if alto < 0.045 else 13 if alto < 0.08 else 12},
  bounds: {{ south: {abajo(min(lats)):.4f}, west: {abajo(min(lngs)):.4f}, north: {arriba(max(lats)):.4f}, east: {arriba(max(lngs)):.4f} }},
  updatedAt: "{hoy}",
  /** Al cargar trámites, transparencia u otra sección, se enciende aquí. */
  features: {{
    news: false,
    events: false,
    procedures: false,
    phones: true,
    dataPage: {si("contextIndicators" in exporta)},
    schools: {si("schools" in exporta)},
    balance: {si("balance" in exporta)},
    commerce: {si("shops" in exporta)},
    history: false,
    community: false,
    directory: true,
    services: false,
    benefits: true,
    sports: false,
    transparency: false,
    search: true,
    reports: false,
    demoMap: false,
    realMap: true,
  }},
}};
""")

    carpeta = DATOS / c.slug
    crear(carpeta / "sources.ts", f"""\
import {{ baseSources }} from "@/data/national/sources";
import type {{ DataSource }} from "@/types";

/** Fuentes de {c.nombre}: las propias de la comuna y las nacionales. */
export const sources: DataSource[] = [...baseSources("{c.cut}")];
""")
    crear(carpeta / "phones.ts", f"""\
import {{
  emergencyPhones,
  healthAdvicePhone,
  suicidePreventionPhone,
}} from "@/data/national/phones";
import type {{ UsefulPhone }} from "@/types";

/**
 * Teléfonos útiles de {c.nombre}. Los de los centros de salud están en sus
 * fichas (`health-places.ts`) y se suman solos a la página. No se publican
 * celulares ni correos de funcionarios.
 */
export const phones: UsefulPhone[] = [
  ...emergencyPhones("{c.prefijo}"),
  healthAdvicePhone("{c.prefijo}"),
  suicidePreventionPhone("{c.prefijo}"),
];
""")
    crear(carpeta / "benefits.ts", f"""\
import {{ nationalBenefits }} from "@/data/national/benefits";
import type {{ BenefitOrientation }} from "@/types";

/**
 * Orientaciones del «¿a qué puedo postular?» de {c.nombre}: los beneficios del
 * Estado, comunes a todo el país. Los de la municipalidad se agregan aquí, con
 * `scope: "municipal"` y su fuente.
 */
export const benefits: BenefitOrientation[] = [...nationalBenefits];
""")
    exporta |= {"sources": "sources", "phones": "phones", "benefits": "benefits"}
    archivos: dict[str, list[str]] = {}
    for nombre, archivo in exporta.items():
        archivos.setdefault(archivo, []).append(nombre)
    importa = [f'import {{ {", ".join(sorted(n))} }} from "./{a}";' for a, n in sorted(archivos.items())]
    lugares = ", ".join(f"...{n}" for n in LUGARES if n in exporta)
    campos = [f"  {CAMPOS[n]}: {n}," if n in CAMPOS else f"  {n}," for n in exporta if n not in LUGARES]
    con_colegios = "schools" in exporta
    crear(carpeta / "index.ts", "\n".join([
        *(['import { admission } from "@/data/national/admission";',
           'import { enrollmentGuide } from "@/data/national/enrollment-guide";', ""] if con_colegios else []),
        'import { emptyCommuneData } from "../empty";',
        'import type { CommuneData } from "../types";',
        *importa,
        "",
        "/**",
        f" * Dataset de {c.nombre}. Lo que no está aquí queda vacío y su sección no se",
        f" * muestra; qué falta y por qué, en docs/comunas/{c.slug}.md.",
        " */",
        f"export const {ts}Data: CommuneData = {{",
        "  ...emptyCommuneData(),",
        *campos,
        *([f"  places: [{lugares}],"] if lugares else []),
        *(["  admission,", "  enrollmentGuide,"] if con_colegios else []),
        "};",
        "",
    ]))
    insertar(CONFIG / "index.ts", (f'import {{ {ts} }} from "./{c.slug}";', 'import type { CommuneConfig } from "./types";'),
             (f"  {ts},", "  losAromos,"))
    insertar(DATOS / "index.ts", (f'import {{ {ts}Data }} from "./{c.slug}";', 'import type { CommuneData } from "./types";'),
             (f'  "{c.slug}": {ts}Data,', "};\n\n/*\n * Los datasets"))
    crear(ROOT / f"docs/comunas/{c.slug}.md", f"""\
# {c.nombre}

Estado editorial: **borrador** (se ve solo en la vista previa). Código {c.cut}.
Fuentes de la comuna en `src/data/communes/{c.slug}/sources.ts`; respaldos en
`{c.respaldos.relative_to(ROOT)}/`.

## Decisiones y correcciones

## Pendiente

{PENDIENTE}""")


if __name__ == "__main__":
    main()
