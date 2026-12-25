# Videos de MiComuna360

Serie de seis videos que explican el sitio, sección por sección. Idea central:
MiComuna360 es el **punto de encuentro** entre lo que la comuna ya tiene y la
persona que lo necesita.

| # | Video | Para qué sirve | Duración |
|---|---|---|---|
| 1 | Lo que ya es tuyo | Presentar el sitio | 1:10 |
| 2 | Que no se te pase un beneficio | Beneficios, trámites y teléfonos | 1:07 |
| 3 | Tu barrio, en el mapa | Mapa, ferias y deporte | 1:00 |
| 4 | Cómo leer un dato en 4 pasos | Leer cualquier indicador | 1:31 |
| 5 | ¿Cómo está la plata de la comuna? | Balance y derecho a pedir información | 1:21 |
| 6 | Elegir colegio: más que un puntaje | Colegios, sin ranking | 1:15 |

Formato vertical (1080 × 1920) para reels, historias y WhatsApp; el primero
tiene además versión horizontal (1920 × 1080). El texto completo está en
`guiones/guiones.md`.

## De dónde sale cada cosa

- **Cifras**: las mismas que publica el sitio, con su fuente escrita en
  pantalla. Las que cambian con el tiempo (lugares, horarios, colegios,
  indicadores) son las vigentes en diciembre de 2026: al renovar una fuente,
  revisar si algún guion la menciona.
- **Ejemplos**: los puntajes de los colegios del video 6 y las líneas de «varios
  años» son ilustrativos y lo dicen en pantalla.
- **Pantallas**: capturas del propio sitio en un teléfono.
- **Fotos**: las del sitio, con su crédito visible (`docs/imagenes.md`).
- **Voz, música y efectos**: ElevenLabs. Voz «Catalina», español de Chile. Las
  escenas no usan imágenes generadas con IA.

## Volver a hacerlos

Requiere Node, Python con numpy, ffmpeg y Playwright con Chromium.

```bash
npm run build && npx next start -p 3100   # en la raíz, dejar corriendo
cd videos && npm install && cd motor
python3 tiempos.py                        # calza el guion con la voz
node capturar.cjs                         # captura las pantallas del sitio
npx tsx --tsconfig ../../tsconfig.json preparar.mjs
node cuadros.cjs 03-mapa v hoja.png cada=2   # hoja de cuadros para revisar
node render.cjs 03-mapa v                 # v = vertical, h = horizontal
node render.cjs 03-mapa v audio           # rehace solo la mezcla de sonido
```

El resultado queda en `videos/entrega/` (MP4 y subtítulos SRT), que no se sube
al repositorio por su peso. Para ver una escena en vivo se abre
`motor/escena.html?v=03-mapa&f=v&ver=1` en el navegador.

- `motor/escenas/`: una por video. Cada elemento entra cuando se dice su
  palabra (`s.t("palabra")`), así que al cambiar la voz las animaciones se
  acomodan solas después de `tiempos.py`.
- `motor/biblioteca.js`: piezas comunes (teléfono, mapa, contador, cierre).
- `motor/mezcla.py`: volumen de la voz, la música y los efectos.
