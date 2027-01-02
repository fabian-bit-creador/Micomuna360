# Arquitectura multicomuna

Un solo sitio para todas las comunas: las páginas y los componentes son los mismos
y cada comuna aporta su configuración y sus datos. Para sumar una, ver
[nueva-comuna.md](nueva-comuna.md).

## Una comuna son dos archivos registrados

| Qué | Dónde | Registro |
|---|---|---|
| Configuración: nombre, código, mapa, estado editorial y secciones | `src/config/communes/<comuna>.ts` | `src/config/communes/index.ts` |
| Datos | `src/data/communes/<comuna>/` | `src/data/communes/index.ts` |

Con eso aparece en el portal, el selector, los menús, el buscador, el sitemap, la
medición de visitas, las descargas, el comparador de finanzas y las pruebas: todos
recorren el registro. Ninguna página ni prueba nombra una comuna para funcionar.

`emptyCommuneData()` (`src/data/communes/empty.ts`) entrega un conjunto de datos
vacío, completo y con tipos. Una comuna declara solo lo que tiene; una colección
nueva se agrega ahí una vez. Los datos se validan al cargarse, también los de los
borradores: uno sin fuente, fuera de su comuna o repetido en otra rompe el build.

## Estado editorial y visibilidad

Son dos cosas distintas, en dos lugares distintos:

- **`editorial`**, en la configuración de la comuna, dice si Fabián aprobó
  publicarla: `"borrador"` o `"publicada"`.
- **`draftsVisible()`** (`src/config/visibility.ts`) dice en qué sitios se puede
  revisar un borrador.

| | Producción | Vista previa | Desarrollo y pruebas |
|---|---|---|---|
| Publicada | Visible e indexable | Visible, sin indexar | Visible |
| Borrador | No existe: su URL da 404 | Visible, con `noindex` | Visible en desarrollo; en pruebas, con `MC360_BORRADORES=visibles` |

En producción un borrador no sale por ninguna parte: navegación, portada, buscador,
metadatos, sitemap, descargas, imágenes para compartir ni comparador. Si falta la
variable del entorno, queda oculto.

**Publicar una comuna es cambiar `editorial` a `"publicada"`**, y nada más.

## Secciones

Cada sección tiene un interruptor en la configuración (`features`). Apagada, no
aparece en los menús y su URL responde 404. Se enciende cuando tiene datos
verificados; no se anuncia lo que falta.

`publicSections()` (`src/config/sections.ts`) da la lista de secciones activas con
dirección propia. De ahí salen el sitemap y las páginas que se miden.

Los títulos, los accesos y los textos que dependen de lo que hay se arman con la
cobertura real (`src/lib/repositories/coverage.ts`): una comuna sin trámites no
promete trámites en su portada.

## De dónde sale cada dato

```
bases nacionales ─► generadores (por código de comuna) ─► src/data/communes/<comuna>/*.ts
sitios municipales ─► lectura y escritura a mano ──────► src/data/communes/<comuna>/*.ts
leyes y beneficios del Estado ─► una sola vez ─────────► src/data/national/*.ts
                                                              │
página ─► src/lib/repositories (recibe la comuna) ◄───────────┘
```

- **Nacional, una vez para todas** (`src/data/national/`): fuentes nacionales,
  beneficios del Estado, teléfonos de emergencia, fechas de admisión y finanzas de
  la región. Una comuna los toma por su código; se renuevan en un solo lugar.
- **Generado** (`docs/fuentes/generadores/`): cada archivo lo dice en su
  encabezado. No se edita a mano: se corrige el extracto de
  `docs/fuentes/<comuna>-<fecha>/` y se vuelve a generar.
- **Escrito a mano**: trámites, oficinas, teléfonos, beneficios municipales, lugares
  y fotos, con la fuente de cada uno.

## Mapa

Cada comuna trae su límite oficial, su centro y su rectángulo. El resto depende de
lo que exista:

- **Sectores**, si la municipalidad publica el mapa; si no, **unidades vecinales**
  del Ministerio de Desarrollo Social, que cubren todo el país.
- Si los sectores dejan zonas sin cubrir, `territory.gaps` lo declara y el mapa lo
  dice. Si el sector tiene un CESFAM (`healthPlaceId`), la ficha lo enlaza.
- Un lugar sin punto confirmado va en el directorio, sin marcador.
- Paraderos, carga bip! y áreas verdes se descargan solo al elegirlas.

## Comparador de finanzas (`/finanzas`)

Es del portal, no de una comuna. Existe si hay al menos dos comunas a la vista con
cuentas del mismo año, y se ofrece a los buscadores si hay dos publicadas. Lo que
entró y se gastó (SINIM) y el presupuesto aprobado van en bloques separados: no se
mezclan gasto ejecutado, presupuesto ni áreas de salud y educación. Las comunas van
en orden alfabético, no por monto. Por habitante se puede ver con el Censo 2024
o con la proyección del INE. Reglas en `src/lib/finances.ts`.

## Hasta dónde escala

Medido el 2 de enero de 2027 en una copia del proyecto, repitiendo trece veces los
datos de las cuatro comunas:

| | 4 comunas | 52 (la región) |
|---|---|---|
| Datos en el repositorio | 3,2 MB | 40 MB |
| Páginas | 200 | 1.964 |
| Build sin caché | 23 s | cerca de 1 min 40 s |
| Memoria máxima del build | 1 GB | entre 4 y 5,5 GB |

**La Región Metropolitana completa cabe en la arquitectura actual.** Para el país
(346 comunas) harían falta dos cambios, que no tocan las páginas porque estas solo
conocen los repositorios:

1. **Cargar solo la comuna pedida.** Hoy el registro importa los datos de todas. Con
   `import()` por comuna, cada página leería solo los suyos.
2. **Generar las páginas al pedirlas** y no en el build (`generateStaticParams`
   dejaría solo las más visitadas).

Conviene hacerlo cerca de las cien comunas, o antes si entran datos que cambian a
diario. Una base de datos se justifica cuando los vecinos aporten información
([modelo-datos.md](modelo-datos.md)), no por el número de comunas.

Fuera de la región también hay que reunir el límite comunal, el transporte y las
tablas de comparación de cada región (lista en
[generadores/README.md](fuentes/generadores/README.md)).

## Reglas

1. **Nada se duplica por comuna.** Si una página necesita un caso especial, es un
   dato o un interruptor.
2. **Nunca se mezclan comunas.** Cada identificador lleva el prefijo de su comuna
   (`lp-`, `pa-`, `sr-`, `eb-`) y el validador rechaza los repetidos. Solo los
   trámites comparten nombre (`svc-omil`), porque nombran el trámite.
3. **Nunca se mezclan datos reales y de ejemplo.** Los Aromos, la comuna de ejemplo,
   se abre por su URL y queda fuera de todo lo público.
4. **Independencia declarada.** Cada comuna enlaza a su sitio oficial y dice que
   MiComuna360 no lo es.
5. **Sin ranking de comunas.** El comparador muestra cada cifra con su contexto.

## De dónde viene

Las tres primeras comunas nuevas parten del trabajo de Diego Quintana sobre este
mismo repositorio. Qué se reutilizó, qué se corrigió y qué se descartó, en
`docs/comunas/procedencia.md` y al final de la ficha de cada comuna.
