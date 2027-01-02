<!-- BEGIN:nextjs-agent-rules -->

# This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# MiComuna360

Plataforma web ciudadana y multicomuna para Chile. Reúne la información
pública de cada comuna (trámites, beneficios, lugares, presupuesto e
indicadores) con la fuente y la fecha de verificación de cada dato. El
`README.md` describe el producto, las secciones y la arquitectura.

## Estado actual

- **La Pintana** (`/la-pintana`) y **Puente Alto** (`/puente-alto`, desde el
  2027-01-02): comunas publicadas, con datos públicos reales y verificados. Cada
  dato referencia una fuente de `src/data/communes/<comuna>/sources.ts`.
- **San Ramón y El Bosque**: en borrador (`editorial: "borrador"`). Se ven
  completas en la vista previa y en producción no existen, ni por su URL.
  Publicar una es cambiar esa palabra, y lo decide Fabián. Decisiones y
  pendientes de cada comuna en `docs/comunas/`.
- **Los Aromos** (`/los-aromos`): comuna de ejemplo con datos ficticios,
  usada como laboratorio de funcionalidades. Sus datos se mantienen separados
  de los reales y queda fuera de la navegación pública (`listPublicCommunes`
  en `src/config/communes`); se abre por su URL.
- **Tono del sitio**: se presenta como producto en uso, sin rótulos de
  «piloto», «demo» ni «en construcción». Lo que no está listo no se anuncia:
  su sección se apaga (responde 404) hasta que tenga datos verificados.
- **Portal ciudadano sin cuenta**: no hay login ni base de datos conectada.
  Supabase está previsto (modelo en `docs/modelo-datos.md`); conectarlo
  requiere antes diseñar el aislamiento por comuna, roles y RLS.
- **Panel municipal** (`src/app/(admin)`): estructura inicial con
  contenido de ejemplo; solo se enlaza desde la comuna de ejemplo.
- **Estructura multicomuna**: `docs/arquitectura-multicomuna.md`. Para sumar una
  comuna, `docs/nueva-comuna.md`; para mantener los datos al día,
  `docs/automatizacion.md`.
- **Hoja de ruta**: `docs/hoja-de-ruta.md`. Trabajo con otras herramientas
  de IA (Codex, GPT Image, Canva, Stitch, AI Studio): `docs/pedidos-ia.md`
  y `docs/pedidos-por-etapa.md`.

## Convenciones

- **Idioma**: interfaz, contenido, commits y documentación en español de
  Chile; identificadores de código en inglés. Tono simple, cercano, no
  burocrático ni partidista (`docs/arquitectura.md`).
- **Acceso a datos**: la interfaz lee a través de `src/lib/repositories`,
  que reciben el identificador de la comuna; los datasets viven en
  `src/data/communes/<comuna>/` y las secciones se activan con los flags de
  `src/config/communes/<comuna>.ts`. Ninguna página nombra una comuna para
  funcionar: los textos que enumeran contenido salen de su cobertura real
  (`repositories/coverage.ts`). Lo nacional (fuentes, beneficios del Estado,
  emergencias, admisión) se escribe una vez en `src/data/national/`. Cada `id`
  lleva el prefijo de su comuna (`lp-`, `pa-`, `sr-`, `eb-`), salvo los trámites,
  que comparten nombre (`svc-omil`).
- **Datos reales**: cada registro lleva `sourceId`; horarios, teléfonos y
  cifras se publican cuando una fuente oficial los confirma (si no, `null`).
  `src/lib/data-integrity.ts` valida los datasets al cargar, así que un dato
  inconsistente aparece como error de build. Los respaldos de cada carga
  (CSV, metodología, SHA-256) van en `docs/fuentes/`, y el registro legible
  de fuentes de La Pintana en `docs/fuentes-la-pintana.md`. Para cargar o renovar
  una fuente se sigue la habilidad `.claude/skills/cargar-fuente/`.
  - Los archivos que dicen «Generado» no se editan: se corrige el extracto en
    `docs/fuentes/<comuna>-<fecha>/` y se corre su generador
    (`docs/fuentes/generadores/`, uno por base y para cualquier comuna).
  - Los teléfonos se escriben `2 2810 1600`, `+56 9 1234 5678` o `600 360 7777`.
    No se publican celulares que puedan ser de un funcionario.
  - Si dos páginas oficiales se contradicen, se publica una, se pide confirmar y
    la otra queda en las notas de la fuente y en `docs/comunas/`.
  - `node scripts/salud-fuentes.mjs --en-linea` dice qué fuentes vencen, qué
    páginas cambiaron y qué teléfonos o enlaces ya no están.
- **Beneficios**: los del Estado van en `src/data/national/benefits.ts` y los
  municipales en `benefits.ts` de la comuna (`scope: "municipal"`), sin mezclar
  requisitos. No se copian montos que se reajustan, y las fechas (`notices`) se
  ocultan solas al pasar.
- **Indicadores**: se presentan como contexto (historia propia y promedio
  regional), sin rankings de comunas.
- **Colegios** (`/colegios`, `school-results.ts`): sí se publican sus
  resultados oficiales (Simce, PAES, asistencia, convivencia, SNED), siempre
  con la comparación entre colegios de alumnado similar. La lista general va
  en orden alfabético; el orden por un dato va solo en el ranking. La PAES, desde 10 egresados; nunca
  filas de estudiantes en el repositorio. Cuántos siguen estudiando
  (`graduate-outcomes.ts`, generado) es un cálculo propio con el método del
  SIES: suma tres generaciones, se publica desde 30 egresados y marca «más
  alto» o «más bajo» solo si la diferencia no se explica por azar. Las fechas
  de admisión (`admission.ts`, a mano) se ocultan solas al pasar.
  - La **Categoría de Desempeño** (`school-categories.ts`) se publica como la
    informa la Agencia de Calidad y con lo que significa; no ordena, agrupa
    ni filtra colegios.
  - Los **cupos** (`school-profiles.ts`) dicen siempre de qué proceso son. No
    se restan los admitidos: hay cupos reservados.
  - De las **prácticas** (`technical-links.ts`) se nombran solo empresas e
    instituciones con tres estudiantes o más del colegio, nunca personas. Lo
    que cuentan los colegios y sus fundaciones (`technical-notes.ts`, a mano)
    va con quién lo dice, su enlace y su fecha.
  - El **comparador** (`/colegios/comparar`, reglas en
    `src/lib/school-compare.ts`) no declara un ganador, y lo elegido va en el
    fragmento de la URL (`#`).
  - El **ranking** (`/colegios/ranking`, reglas en
    `src/lib/school-ranking.ts`) ordena por un solo dato a la vez, que elige el
    vecino. Nunca un puntaje total que mezcle datos, ni la palabra «mejor» o
    «peor». Usa los mismos mínimos que las fichas; quien no tiene el dato no
    aparece (no queda último) y la página lo explica; los empates comparten
    lugar. Al lado va la comparación con colegios similares, y se puede acotar
    a familias del mismo grupo socioeconómico. No hay ranking de categoría ni
    de asistencia.
- **Balance** (`/balance`, `balance.ts`, textos en `src/lib/balance.ts`):
  seis señales de riesgo financiero con la misma regla para las 52 comunas
  de la región (cuarto más expuesto = alto). Se rotula como lectura de
  MiComuna360, no evalúa gestiones ni personas, y si la lectura general
  depende de una sola señal se publica el nivel intermedio. Los consejos
  salen de las señales. Regla completa en
  `docs/fuentes/la-pintana-balance-2026-12/metodologia.md`.
- **Comparador de finanzas** (`/finanzas`, reglas en `src/lib/finances.ts`): es
  del portal y existe solo con dos comunas a la vista. Lo ejecutado (SINIM) y el
  presupuesto aprobado van por separado; las comunas, en orden alfabético, sin
  puestos ni notas; los años y las escalas salen de los datos, y a una comuna sin
  el dato se la nombra aparte. Lo elegido va en el fragmento de la URL.
- **Comercio** (`/comercio`, `commerce.ts`): los locales van en orden
  alfabético por grupo; es información, no publicidad ni ranking. Primero los
  registros oficiales (CNE, MTT, Metro); OpenStreetMap solo donde no hay lista
  oficial, y rotulado. Los precios de bencina y las farmacias de turno se
  enlazan, no se copian. De la CNE se usa solo la lista: la ficha de cada
  estación trae datos personales. Las
  patentes traen RUT y nombres: se consultan solo como conteos agrupados y
  nunca se descargan fila por fila.
- **Historia** (`/historia`, `history.ts` escrito a mano y `street-map.ts`
  generado): cada hito dice solo lo que afirman sus fuentes y, si dos no
  coinciden, `note` muestra las dos versiones. Lo que solo aparece en
  Wikipedia o en copias no se publica. Los temas de los nombres de calles
  son una lectura de MiComuna360 y se rotulan así.
- **Privacidad** (Ley 21.719): no se piden ni publican datos personales ni
  nombres de funcionarios. Lo que el vecino marca en herramientas como el
  orientador de beneficios se procesa en el navegador; los parámetros que
  describen su situación van en el fragmento de la URL (`#`), no en la
  consulta (`?`). Si se agregan solicitudes vecinales, las marcadas
  `is_sensitive` no aparecen en mapas ni listados públicos.
- **Vigencia de fuentes**: `getSourceFreshness` (`src/lib/sources.ts`)
  compara `validUntil` con la fecha de Chile; las páginas de cada comuna se
  regeneran cada hora (`revalidate` en `src/app/(public)/[comuna]/layout.tsx`).
- **UI**: sistema de diseño completo en `DESIGN.md` (colores, tintas de
  texto, tipografía, componentes). La dirección es «señalética comunal»:
  campos planos, placa azul en las portadas, amarillo señal para lo activo
  y pictogramas blancos sobre azul; sin degradados, sombras decorativas,
  tarjetas que se elevan ni ilustraciones en relieve; la excepción es el
  isotipo animado de las placas azules (`BrandIntro`). La portada de cada
  comuna dibuja su contorno desde el límite y los sectores oficiales
  (`lib/outline.ts`); cada sector enlaza a `/mapa#<id del sector>`.
  Componentes shadcn/ui escritos a mano en `src/components/ui`.
  Colores en `src/app/globals.css`: los de marca (`brand-*`) para fondos,
  íconos y gráficos, y las tintas (`brand-*-ink`, `muted-foreground`) para
  texto, que cumplen WCAG AA. El sitio es solo claro, aunque el teléfono esté en
  modo oscuro: no se usa la variante `dark:`. Gráficos propios en
  HTML/SVG en `src/components/data`, con tabla alternativa.
- **Metadatos y buscadores**: cada página declara sus metadatos con
  `communeMetadata` o `portalMetadata` (`src/lib/seo.ts`): título con la
  comuna, URL canónica, vista previa con imagen de `/og/<comuna>`. Cada título y
  descripción es único, nombra la comuna y dice lo que un vecino buscaría. Los
  datos estructurados salen de `components/shared/json-ld.tsx` y nunca
  presentan el sitio como municipal. Criterios y páginas pendientes en
  `docs/buscadores.md`. El buscador, la comuna
  de demostración y las secciones desactivadas llevan `noindex` y quedan
  fuera de `app/sitemap.ts`.
- **Medición de visitas** (`docs/medicion.md`): solo con aceptación, y solo las
  páginas de `measuredPages()`, que salen del registro de comunas. Nunca viajan
  búsquedas, respuestas, ubicación, parámetros ni fragmentos. Una prueba jamás
  envía visitas reales.
- **Imágenes**: un lugar o negocio real se muestra con su foto real (propia,
  con licencia libre o con permiso) y su crédito; las ilustraciones con IA
  solo para temas generales y rotuladas. Detalle en `docs/imagenes.md`.
- **Mapas**: Leaflet se carga solo en el cliente (`next/dynamic` con
  `ssr: false`) sobre teselas de OpenStreetMap, con marcadores agrupados
  (leaflet.markercluster) y una lista sincronizada que es también la
  alternativa accesible. Los enlaces a Google Maps (ver, cómo llegar,
  Street View) salen de `googleMapsUrls` (`src/lib/maps.ts`): no usan API
  ni clave. «Cerca de mí» usa la ubicación solo en el navegador, sin
  guardarla ni enviarla; ahí mismo se calcula el sector y la unidad vecinal
  del vecino (`findArea`, capas oficiales en `territory.ts`). En el celular
  la ficha va en una hoja inferior, el mapa se mueve con dos dedos (un dedo
  baja la página) o con uno al ampliarlo a pantalla completa («Ampliar»);
  bajo el mapa van 5 lugares y el resto en la vista de lista, que no
  descarga Leaflet. En el computador la rueda baja la página y Ctrl + rueda
  acerca. Los botones del mapa son propios (44 px, en español), con un
  contador «Mostrando X de Y» y «Quitar filtros»; los rótulos de sectores
  se ocultan si chocarían con otro rótulo, un marcador o un botón. Leaflet
  agrega clases al div del mapa: su `className` no se cambia desde React
  (el tamaño va en el contenedor). Los lugares
  y teléfonos se descargan en CSV/GeoJSON con su fuente
  (`[comuna]/descargas/[archivo]`), solo para comunas reales. Las fichas
  del directorio (`components/places/place-directory.tsx`) van bajo el mapa
  en la misma página: `#<id>` abre el lugar en el mapa, `#ficha-<id>` lleva
  a su ficha y `#fichas-<categoría>` a un grupo (`#fichas-salud`);
  `/directorio` redirige a `/mapa` en las comunas con mapa real.
  Las ferias libres y persas (`street-markets.ts`) van en el mismo mapa
  como categoría «Ferias», con la franja de calle que ocupan, y en una
  sección semanal bajo el mapa; «hoy» se calcula en el navegador con la
  hora de Chile (`todayInChile`). Los colegios (`schools.ts`, generado
  desde MINEDUC) van en el mapa y su lista; su ficha está en
  `/colegios#<id>`. Los jardines (`nurseries.ts`) y el comercio van igual, sin
  ficha aparte. Los paraderos (`bus-network.ts`), la carga bip!
  (`bip-points.ts`) y las áreas verdes (`green-areas.ts`) son capas a pedido
  (`map-layers.ts`): se descargan de `/descargas/*.geojson` al elegirlas o al
  llegar con `#paraderos`, `#carga-bip` o `#areas-verdes`, y mientras están
  activas reemplazan a los demás lugares. Donde la municipalidad no publica sus
  sectores, el mapa usa las unidades vecinales del Ministerio de Desarrollo
  Social; si los sectores dejan zonas sin cubrir, `territory.gaps` lo declara.
  Un lugar sin punto confirmado va en el directorio, sin marcador.
  Los paraderos no publican horarios: enlazan a «¿Cuándo llega?» de Red. Los
  accesos directos salen de `keyPlaces` de cada comuna. Al navegar, Next
  puede entregar la misma página dos veces: `CommuneMap` compara el contenido
  de sus propiedades (deben ser datos, no funciones) para no rehacer el mapa
  ni cerrar la ficha abierta. El mapa en 3D
  (`map-view-3d.tsx`, MapLibre sobre OpenFreeMap, sin clave) se descarga
  solo al presionar «3D», recibe las mismas propiedades que el plano
  (`map-shared.ts`) y, si no carga, vuelve al plano con un aviso. Sus
  servidores están en la política de seguridad de `next.config.ts`. Si falla el
  plano, `MapBoundary` deja un aviso en su lugar: los filtros, la lista y las
  fichas siguen funcionando.

## Despliegue

El dominio oficial es <https://micomuna360.cl> (www redirige a él). En
producción lo fija la variable `NEXT_PUBLIC_SITE_URL` de Vercel, que usa
`src/config/site.ts` para la URL canónica, las vistas previas, el sitemap y
robots. Las redes y el correo del pie y de «Nosotros» salen de
`contactChannels`, en el mismo archivo.

Las vistas previas muestran las comunas en borrador, con `noindex`; producción,
nunca (`src/config/visibility.ts`).

El proyecto está conectado a Vercel. La rama de producción es
`claude/micomuna360-architecture-gadm7s` (rama predeterminada del
repositorio): cada push a ella publica el sitio. Para no llenar Vercel de
despliegues repetidos:

- **Una sola rama de producción.** No se mantienen copias de ella (la
  antigua `piloto-la-pintana-informativo` se eliminó el 2026-10-03).
- **Cambios visibles**: una rama `propuesta-<tema>` con su vista previa;
  cuando se aprueba, se fusiona en producción y la rama se borra.
- **Cambios que no se ven** (pruebas, documentación, configuración): directo
  a producción, después de correr lint, build y pruebas en local.
- `vercel.json` desactiva los despliegues de ramas que no son de
  producción ni de propuesta (`revision-*`, `fase-*`).

## Comandos

- `npm run dev` — desarrollo en http://localhost:3000
- `npm run lint` — ESLint
- `npm run build` — build de producción, incluida la validación de datos
- `npm run test:e2e` — pruebas de recorridos con Playwright en escritorio y
  celular (`e2e/`; requiere el build). Corren también en GitHub Actions
  (`.github/workflows/revision.yml`) en producción y en las ramas
  `propuesta-*`. Al cambiar un texto o una etiqueta que usan, actualizarlas.
- Para ver los borradores fuera de `npm run dev`: `MC360_BORRADORES=visibles` al
  compilar y al correr. `e2e/comunas.spec.ts` recorre todas las comunas del
  registro en los dos modos.

## Cómo verificar un cambio

La revisión completa (lint, datos, build y todas las pruebas) corre en
GitHub Actions con cada push, sin costo de tokens. En local se hace lo
justo:

- Siempre: `npm run lint`, `npx tsc --noEmit` y, si se tocaron datos o
  páginas, `npm run build` (valida los datos).
- Pruebas: solo las de la sección tocada (`npx playwright test -g "<Sección>"`),
  más la nueva si se agregó.
- Capturas de pantalla y revisión de contraste: solo en cambios visibles.
- Después del push, una consulta al resultado de la revisión en GitHub. La
  suite completa en local, solo para investigar una falla de la revisión.
