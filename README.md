# MiComuna360

**Tu comuna en un solo lugar.** Plataforma web ciudadana y multicomuna para
Chile que reúne la información pública de cada comuna —trámites, beneficios,
lugares, presupuesto e indicadores— en lenguaje simple, con la fuente y la
fecha de verificación de cada dato.

Sitio: <https://micomuna360.cl>

## Comunas

El proyecto usa un solo conjunto de páginas para todas las comunas. Cada
comuna tiene su configuración y su propio conjunto de datos:

- **La Pintana** (`/la-pintana`) y **Puente Alto** (`/puente-alto`): comunas
  publicadas, con información pública real y verificada.
- **San Ramón y El Bosque**: en borrador. Se revisan en la vista previa y no
  existen en producción hasta que se aprueben. Qué tiene y qué le falta a cada
  una: `docs/comunas/`.
- **Los Aromos** (`/los-aromos`): comuna de ejemplo con datos ficticios,
  usada para probar funcionalidades. No aparece en el portal ni en los menús;
  se abre por su URL y cada página indica que sus datos son ficticios.

## Funcionalidades

| Sección | Ruta | Descripción |
| --- | --- | --- |
| Inicio | `/[comuna]` | Portada con buscador y accesos a cada sección |
| Servicios | `/servicios` | Trámites y pagos con enlace al sitio oficial de cada institución. El permiso de circulación y la licencia de conducir tienen ficha plegable (se abre al presionarla o al llegar con `#<id>` de la tarjeta): para quién, costo, dónde, plazo, paso a paso y qué llevar |
| Beneficios | `/beneficios` | Orientador «¿A qué puedo postular?» según la situación del hogar; funciona en el navegador, sin pedir datos personales |
| Deportes | `/deportes` | Escuelas y talleres deportivos con días, horario, lugar y cómo inscribirse; filtro por deporte, día, tipo y sector |
| Mapa y lugares | `/mapa` | Municipio, centros de salud, colegios, jardines infantiles, comercio, recintos deportivos y seguridad sobre OpenStreetMap, en plano o en 3D (buscador, accesos directos, límite comunal, sectores, marcadores agrupados, lista sincronizada, «cerca de mí», Street View). Los paraderos, con las micros que se detienen en cada uno, los puntos de carga bip! y las áreas verdes se cargan al elegirlos. Debajo, las ferias libres y persas de cada día y la ficha de cada lugar con horario, teléfono, fuente y cómo llegar. `/directorio` redirige aquí; solo la comuna de ejemplo, sin mapa real, lo mantiene como página propia |
| Transparencia | `/transparencia` | Derecho de acceso a la información, ejecución presupuestaria, informes mensuales, pasivos, balance y estados financieros |
| Colegios | `/colegios` | Cupos por curso de la última postulación y cómo pedir uno, Categoría de Desempeño de la Agencia de Calidad, estudiantes, Simce, PAES, asistencia, convivencia y excelencia de cada colegio, con la comparación entre colegios similares y qué mirar para elegir. «Después de 4° medio» muestra cuántos siguen estudiando y las fechas de la admisión que viene; «Colegios técnicos», las especialidades, dónde hacen la práctica y los convenios para seguir estudiando. Buscador por nombre, curso, sector, especialidad, taller, tipo, enseñanza e integración (PIE) |
| Comparar colegios | `/colegios/comparar` | Dos colegios lado a lado según el curso al que entraría el niño: cupos, resultados, Agencia de Calidad, después de 4° medio, enseñanza técnica, talleres y apoyos. Muestra solo las diferencias si se pide y se comparte con un enlace |
| Ranking de colegios | `/colegios/ranking` | Los colegios ordenados por un dato a la vez: Simce, PAES, convivencia y clima, cuántos siguen estudiando y título técnico. Se puede acotar a familias del mismo grupo socioeconómico, buscar el lugar de un colegio en cada lista y compartir el enlace |
| Balance | `/balance` | Seis señales de riesgo financiero, lo que entró y se gastó, por qué se recauda poco por habitante, consejos y qué preguntar al municipio |
| Comparador de finanzas | `/finanzas` | Del portal: cuánto entró, cuánto se gastó y qué presupuesto aprobó cada comuna, en total o por habitante, con su documento y su fecha. Sin puestos ni notas. Aparece cuando hay dos comunas a la vista |
| Comercio | `/comercio` | Los principales locales de la comuna, a qué se dedican los negocios y cuántas patentes hay en cada sector |
| Historia | `/historia` | La comuna dibujada con sus calles: cómo creció por etapas, de qué hablan los nombres y un buscador de «tu calle» que también reconoce los nombres antiguos. Hitos, censos y calles que cambiaron de nombre, con sus fuentes |
| Datos | `/datos` | Indicadores de la comuna (población, salud, educación, finanzas municipales) comparados con su historia y con el promedio regional |
| Buscar | `/buscar` | Buscador sobre el contenido de la comuna |
| Agenda | `/actividades` | Teatro, deporte y actividades con fecha, lugar y cómo entrar; las pasadas se ocultan solas |
| Teléfonos | `/telefonos` | Emergencias, oficinas municipales, salud y líneas de apoyo, para llamar con un toque |
| Noticias, comunidad, trámites, reportar | varias | Módulos disponibles en la comuna de ejemplo |

Las secciones de cada comuna se activan con *feature flags* en
`src/config/communes/<comuna>.ts`; una sección desactivada responde 404.

## Datos y fuentes

- Cada dato real referencia una fuente del registro de la comuna
  (`src/data/communes/<comuna>/sources.ts`) o del registro nacional
  (`src/data/national/sources.ts`), con institución, enlace, fecha de
  verificación y vigencia. La interfaz muestra esa procedencia junto al dato.
- Fuentes principales: los sitios y la transparencia activa de cada
  municipalidad, el geoportal GeoPintana, SINIM, INE, MINEDUC, la Agencia de
  Calidad, MINSAL, Desarrollo Social, DTPM (Red Movilidad), Metro, CNE, la
  Biblioteca del Congreso, ChileAtiende y OpenStreetMap.
- Las bases nacionales se cargan con un generador por base que sirve para
  cualquier comuna (`docs/fuentes/generadores/`).
- `node scripts/salud-fuentes.mjs --en-linea` dice qué fuentes vencen, qué
  páginas oficiales cambiaron y qué teléfonos o enlaces ya no están
  (`docs/automatizacion.md`).
- Fotos reales con autor y licencia (`src/data/communes/<comuna>/photos.ts`);
  criterios en `docs/imagenes.md`.
- `docs/fuentes/` guarda los respaldos de cada carga de datos: CSV
  normalizados, metodología o control de calidad y huellas SHA-256 de los
  archivos originales.
- `src/lib/data-integrity.ts` valida los datasets con zod al cargarse (fuentes
  existentes, fechas, coordenadas dentro de la comuna, cuadratura de las
  cifras presupuestarias), de modo que un dato inconsistente se detecta en el
  build.

## Arquitectura

```
src/
├── app/(public)/(portal)/     # portada multicomuna, /finanzas y /nosotros
├── app/(public)/[comuna]/     # páginas de cada comuna
├── app/(admin)/               # panel municipal (estructura inicial)
├── components/                # ui/ (shadcn), data/ (gráficos), map/, transparency/,
│                              # indicators/, benefits/, home/, layout/, shared/
├── config/communes/           # registro de comunas y feature flags
├── data/communes/<comuna>/    # datasets por comuna
├── data/national/             # lo que vale para todo el país, una sola vez
├── lib/                       # repositories/, data-integrity.ts, format.ts, search.ts
└── types/                     # tipos de dominio
docs/                          # arquitectura, comunas, fuentes y sus generadores
scripts/                       # informe de salud de las fuentes
supabase/                      # migraciones del modelo de datos
```

La interfaz accede a los datos a través de `src/lib/repositories`, que
reciben el identificador de la comuna. Más detalle en
`docs/arquitectura-multicomuna.md`, `docs/arquitectura.md`,
`docs/modelo-datos.md` y `docs/design-brief.md`.

## Stack

- Next.js 16 (App Router) y React 19 — ver `AGENTS.md` sobre las diferencias
  de esta versión
- TypeScript, Tailwind CSS 4, componentes shadcn/ui en `src/components/ui`
- MapLibre + OpenFreeMap para la vista en 3D (se descarga solo al pedirla)
- Leaflet + OpenStreetMap para mapas (cargados en el cliente con
  `next/dynamic`)
- Gráficos propios en HTML/SVG (`src/components/data`)
- zod para validación de datos
- Despliegue en Vercel desde GitHub

## Desarrollo

```bash
npm install
npm run dev     # http://localhost:3000
npm run lint
npm run build   # build de producción (incluye la validación de datos)
npm run test:e2e  # pruebas de recorridos (después del build)
```

## Agregar o actualizar datos de una comuna

1. Registrar la fuente en `sources.ts` de la comuna.
2. Agregar los datos al dataset con su `sourceId` y, si vienen de un archivo,
   guardar el respaldo en `docs/fuentes/`.
3. Activar el flag de la sección en la configuración de la comuna.
4. Correr `npm run lint`, `npm run build` y `npm run test:e2e`.

Para una comuna nueva, seguir `docs/nueva-comuna.md`: los generadores arman el
borrador con lo nacional y queda por escribir lo municipal.

## Estado y próximos pasos

- La Pintana está publicada; Puente Alto, San Ramón y El Bosque esperan
  aprobación en la vista previa.
- La hoja de ruta (`docs/hoja-de-ruta.md`) ordena lo que sigue: mantener los
  datos al día, sumar contenido público (seguridad, agenda, teléfonos) y
  después las funciones con cuenta y base de datos.

## Privacidad

El sitio no requiere cuenta ni solicita datos personales. El diseño sigue los
principios de la Ley 21.719 de protección de datos personales.
