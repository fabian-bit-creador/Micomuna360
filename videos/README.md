# Videos de MiComuna360

Serie de diez videos que explican el sitio, sección por sección. Idea central:
MiComuna360 es el **punto de encuentro** entre lo que la comuna ya tiene y la
persona que lo necesita.

| # | Video | Para qué sirve | Duración |
|---|---|---|---|
| 1 | Lo que ya es tuyo | Presentar el sitio | 1:22 |
| 2 | Que no se te pase un beneficio | Beneficios, trámites y teléfonos | 1:07 |
| 3 | Tu barrio, en el mapa | Lugares, paraderos, áreas verdes, 3D y deporte | 1:15 |
| 4 | Cómo leer un dato en 4 pasos | Leer cualquier indicador | 1:31 |
| 5 | ¿Cómo está la plata de la comuna? | Balance y derecho a pedir información | 1:22 |
| 6 | ¿En qué destaca cada colegio? | Reconocer colegios por área, en orden alfabético | 1:35 |
| 7 | ¿Cómo consigo un cupo? | Postular y «Anótate en la Lista» | 1:23 |
| 8 | ¿Y después de 4° medio? | Estudiar, trabajar y especialidades | 1:28 |
| 9 | La Pintana, calle por calle | Historia de la comuna y sus calles | 1:17 |
| 10 | ¿Qué colegio va primero? | Usar el ranking por dato y leerlo bien | 1:18 |

### Orden para publicar

El número es el de la serie; para redes se propone este orden: **3, 9, 1**, 7,
8, 2, 6, 10, 4 y 5. Los tres primeros abren con el barrio. El 7 y el 8 siguen
porque sus datos vencen el 31 de marzo de 2027. El 5 cierra, junto al tema del
gasto municipal. El video 6 va con un carrusel de cuatro láminas
(`motor/carrusel.cjs`) con la nómina de excelencia académica.

Formato vertical (1080 × 1920) para reels, historias y WhatsApp; el primero
tiene además versión horizontal (1920 × 1080). El texto completo está en
`guiones/guiones.md`.

## De dónde sale cada cosa

- **Cifras**: las mismas que publica el sitio, con su fuente escrita en
  pantalla. Las que cambian con el tiempo (lugares, horarios, colegios,
  indicadores) son las vigentes en diciembre de 2026: al renovar una fuente,
  revisar si algún guion la menciona.
- **Colegios que se nombran** (video 6): salen de `motor/destacados.mjs`, con
  la misma regla para los 68 y en orden alfabético. No se escriben a mano ni se
  presenta uno como el mejor. En los demás videos, los colegios de las capturas
  son ejemplos y lo dicen en pantalla.
- **Primeros lugares** (video 10): salen de `motor/rankings.mjs`, que usa el
  mismo código de `/la-pintana/colegios/ranking`. Muestra cuatro listas de
  ejemplo, sin puntaje total.
- **Pantallas**: capturas del propio sitio en un teléfono.
- **Números en pantalla**: aparecen completos desde el primer cuadro. No se usa
  un contador que suba, porque en pausa muestra una cifra falsa.
- **Zona segura**: los últimos 300 px quedan vacíos, porque en Reels, Shorts y
  TikTok los tapa el texto de la publicación. A la derecha, entre 1000 y
  1600 px de alto, van los botones: nada que haya que leer pasa de los 960 px
  de ancho en esa franja.
- **Fotos**: las del sitio, con su crédito visible (`docs/imagenes.md`).
- **Voz, música y efectos**: ElevenLabs. Voces en español de Chile. Las
  escenas no usan imágenes generadas con IA.

## Qué vence y cuándo revisarlo

| Video | Qué revisar | Antes del |
|---|---|---|
| 3 | 391 paraderos y sus recorridos (DTPM) | 31 de enero de 2027 |
| 3 | 353 áreas verdes y 31 locales (GeoPintana) | 24 de marzo de 2027 |
| 6 | Excelencia académica, egresados y titulados (MINEDUC) | 30 de junio de 2027 |
| 6 | PAES, Simce y convivencia | 31 de agosto y 30 de septiembre de 2027 |
| 10 | Siguen estudiando (MINEDUC) | 30 de junio de 2027 |
| 10 | Simce y convivencia: nombres, 22 listas y 12 colegios | 31 de agosto y 30 de septiembre de 2027 |
| 7 | Pasos de «Anótate en la Lista», escenas «lista» a «cinco» | 31 de marzo de 2027 |
| 8 | Convenios con INACAP y Duoc UC, escena «convenio» | 31 de marzo de 2027 |

En las escenas con fecha de revisión en pantalla (video 2, «dato», y video 8,
«convenio») hay que cambiar también esa fecha.

Las escenas que vencen en los videos 7 y 8 se grabaron aparte. Para cambiarlas:
se edita su texto en `guiones.json`, se graba solo
`audio/partes/<video>.2.mp3` con su `.palabras.json`, se une con `unir.py` y se
sigue desde `tiempos.py`. El resto de la voz queda igual. En el video 8, después
de `unir.py` se agrega el silencio para leer las condiciones: `pausas.py` con
`"UC.=5"`.

En los videos 6 y 10 las listas y los números en pantalla se actualizan solos
con los datos; la voz, no. Al renovar una fuente, correr en `motor/`
`npx tsx --tsconfig ../../tsconfig.json` con `destacados.mjs` o `rankings.mjs` y
comparar con el guion: si cambia un nombre o una cantidad que se dice, hay que
volver a grabar.

## Volver a hacerlos

Requiere Node, Python con numpy, ffmpeg y Playwright con Chromium.

```bash
npm run build && npx next start -p 3100   # en la raíz, dejar corriendo
cd videos && npm install && cd motor
python3 unir.py                          # une las partes de voz de los videos 7 y 8
python3 pausas.py                         # opcional: agrega silencios para leer una lista (uso, en el archivo)
python3 tiempos.py                        # calza el guion con la voz
node capturar.cjs                         # captura las pantallas del sitio
node relieve.cjs                          # graba el mapa en 3D cuadro a cuadro
npx tsx --tsconfig ../../tsconfig.json preparar.mjs
node cuadros.cjs 03-mapa v hoja.png cada=2   # hoja de cuadros para revisar
node render.cjs 03-mapa v                 # v = vertical, h = horizontal
node render.cjs 03-mapa v audio           # rehace solo la mezcla de sonido
node carrusel.cjs                         # láminas del carrusel del video 6
```

El resultado queda en `videos/entrega/` (MP4 y subtítulos SRT), que no se sube
al repositorio por su peso. Para ver una escena en vivo se abre
`motor/escena.html?v=03-mapa&f=v&ver=1` en el navegador.

- `motor/escenas/`: una por video. Cada elemento entra cuando se dice su
  palabra (`s.t("palabra")`), así que al cambiar la voz las animaciones se
  acomodan solas después de `tiempos.py`.
- `motor/biblioteca.js`: piezas comunes (teléfono, mapa, calles, contador,
  cierre).
- `motor/mezcla.py`: volumen de la voz, la música y los efectos.
