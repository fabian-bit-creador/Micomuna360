# Generadores de datos por comuna

Las bases nacionales identifican a cada comuna por su código único territorial
(CUT). Por eso los mismos programas sirven para cualquiera: solo cambian el
nombre, el código y el prefijo que están en `comunas.json`.

Para sumar una comuna completa, con su contenido municipal, sigue
[`docs/nueva-comuna.md`](../../nueva-comuna.md).

## Los cuatro pasos

```bash
cd docs/fuentes/generadores
python3 descargar.py ~/originales              # bases nacionales, con su huella
python3 capturar.py <comuna> ~/originales      # lo que se pide comuna por comuna
python3 generar.py <comuna> ~/originales       # extractos (CSV) y datasets (TypeScript)
python3 armar.py <comuna>                      # solo una comuna nueva: la suma como borrador
```

- `capturar.py` y `generar.py` necesitan el límite de la comuna: en una nueva,
  corre antes `python3 territorio.py <comuna> ~/originales`.
- `--ensayo <carpeta>` escribe todo en otra carpeta y no toca el repositorio.
- `generar.py <comuna>`, sin originales, rehace los datasets desde los extractos
  guardados. Después, `git status` no debe mostrar cambios: es la prueba de que
  la carga se puede repetir.

Necesitan `curl`, `bsdtar` (paquete `libarchive-tools`), `pdftotext`
(`poppler-utils`) y, en Python, `shapely`, `pyshp` y `openpyxl`.

## Qué escribe cada uno

Los archivos de la tercera columna están en la carpeta de respaldos de la
comuna (`docs/fuentes/<comuna>-<aaaa-mm>/`). Cuando aparece algo nuevo, el
generador deja ahí su propuesta y se detiene hasta que alguien la lee, la corrige
y pone «si» en `revisado`.

| Generador | Dataset y fuente | Qué hay que leer |
|---|---|---|
| `territorio` | Límite (IDE Chile, 2023) y unidades vecinales (Desarrollo Social, junio 2026) | Sectores, solo si la municipalidad publica un mapa (`sectores.kml`) |
| `paraderos` | Paraderos, micros y estaciones (DTPM, programa vigente) | Destinos nuevos en los letreros (`destinos.csv`, común a todas) |
| `salud` | Centros públicos (Ministerio de Salud, listado semanal) | `ajustes-salud.csv`: dirección, teléfono y horario según la municipalidad |
| `jardines` | JUNJI e Integra (MINEDUC y mapa de JUNJI) | `jardines-nombres.csv`: nombre, dirección y cuál de los puntos es el bueno |
| `colegios` | Directorio y matrícula 2026 (MINEDUC) | `colegios-nombres.csv`: nombre y dirección legibles |
| `resultados` | Simce e indicadores personales (Agencia de Calidad), rendimiento, prioritarios, docentes y SNED (MINEDUC) | — |
| `categorias` | Categoría de Desempeño (Agencia de Calidad) | — |
| `sitios` | Sitios web que declaran los colegios | Los descartados en `colegios-sitios.csv` |
| `cupos` | Cupos, cursos y lista de espera (admisión y vitrina, MINEDUC) | — |
| `egresados` | Educación superior y PAES de los egresados (MINEDUC, SIES, DEMRE) | — |
| `tecnicos` | Prácticas y cursos duales (MINEDUC) | `organizaciones.csv`, común a todas, y `convenios.csv` |
| `indicadores` | Cifras con contexto (SINIM, Censo, Desarrollo Social) | — |
| `balance` | Finanzas y señales de riesgo (BCN con SINIM, SII, INE) | — |
| `areas_verdes` | Plazas y parques con nombre (OpenStreetMap) | `ajustes-areas-verdes.csv`: erratas y lo que no es una plaza |
| `bip` | Puntos de carga (Metro) | `carga-bip-direcciones.csv` |
| `comercio` | Bencineras (CNE), revisión técnica (Transportes), supermercados de Walmart (Metro) y el resto (OpenStreetMap) | `comercio-revision.csv`: nombre, dirección y motivo de lo que queda fuera |
| `presupuesto` | Ejecución del año (balances de la transparencia municipal) | Se corre aparte, cuando hay balances con texto |
| `finanzas_region` | Referencia regional del comparador de finanzas | No lleva comuna: se corre al renovar SINIM |

`comun`, `nombres`, `osm`, `actividades` y `especialidades` son piezas que usan
los demás.

## Reglas

- **Detenerse en vez de adivinar.** Un valor desconocido, una suma que no calza
  o un archivo con otra huella detienen la carga.
- **Nada por persona en el repositorio.** Varias bases de MINEDUC vienen por
  estudiante, con un identificador enmascarado: se leen fuera del repositorio y
  aquí quedan solo totales.
- **De la CNE, solo la lista de estaciones.** La ficha de cada una trae el
  nombre, el RUT y el correo de sus representantes: no se pide.
- **Los originales no se guardan aquí** (más de 4 GB abiertos). `nacionales.json`
  tiene su dirección y su huella SHA-256.

## Renovar

1. `descargar.py --revisar` dice qué bases cambiaron de tamaño o ya no están, sin
   bajarlas. También corre cada lunes (`docs/automatizacion.md`).
2. Si salió una edición nueva, cambia su `url` y su `edicion` en
   `nacionales.json`, baja con `--registrar` y mira qué cambió.
3. Corre `capturar.py` y `generar.py` para cada comuna y revisa `git diff`: los
   extractos muestran las altas, las bajas y los cambios.
4. Actualiza la fecha de la fuente en `src/data/national/sources.ts`. Se hace una
   vez y vale para todas las comunas.

## Comunas de otra región

Estas piezas hoy cubren solo la Región Metropolitana:

- el límite comunal (`limites-comunales-rm`): para el resto está el archivo
  nacional de la División Político Administrativa 2023, en geoportal.cl;
- paraderos, estaciones y carga bip! (`paraderos`, `bip`): son de Santiago;
- las tablas de comparación de `indicadores`, `balance` y `finanzas_region`, con
  las 52 comunas de la región: hay que bajar las de la región nueva;
- `REGION` en `comun.py`, con el que los colegios se comparan con su región, y
  las fechas de «Anótate en la lista» (`src/data/national/admission.ts`), que
  cambian según la región.

Lo demás (salud, jardines, colegios, resultados, categorías, cupos, egresados,
técnicos, áreas verdes y comercio) usa bases de todo el país.
