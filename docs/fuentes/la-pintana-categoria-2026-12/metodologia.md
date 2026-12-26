# Categoría de Desempeño (consulta del 2026-12-26)

Genera `src/data/communes/la-pintana/school-categories.ts`: cómo evalúa la
Agencia de Calidad de la Educación a cada colegio. Lo usan
`/la-pintana/colegios`, el comparador y el CSV de colegios.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| Agencia de Calidad, buscador público de la Categoría de Desempeño (`categoriadesempeño.agenciaeducacion.cl/?rbd=<rbd>`) | Categoría 2026 y anteriores de cada colegio, por enseñanza | `categorias.csv` |
| Agencia de Calidad, comunicado del 9 de diciembre de 2026 | Cuántos establecimientos del país subieron, se mantuvieron o bajaron | constantes del generador |
| Agencia de Calidad, página «Categoría de Desempeño» | Qué significa cada nivel | textos en `src/lib/schools.ts` |

La categoría no está como archivo descargable: `capturar.mjs` abre la ficha
pública de cada colegio, de a una y con pausa.

## Qué se publica y qué no

- 68 categorías de 48 colegios: 45 de enseñanza básica y 23 de media.
  Los otros 20 son escuelas especiales y de adultos, que no la reciben. «Sin
  categoría» no es «Insuficiente».
- La historia va de 2016 a 2019. **2020 no se publica**: repite la de 2019
  por decisión oficial. Entre 2021 y 2025 no se calculó.
- Se muestra con la palabra que usa la Agencia y su significado. No se
  ordena, filtra ni destaca a los colegios por categoría, ni se usan colores
  de «bien» o «mal».
- No se publica el índice con decimales ni el detalle por indicador.

## Cómo se transforma

- `capturar.mjs` guarda, por colegio, cada año con su categoría o el texto
  «no imparte».
- `generar.py` lo pasa a `categorias.csv` y al dataset. Se detiene ante una
  categoría desconocida, un colegio que falte o si cambia la cantidad de
  colegios con categoría.
- El cambio entre 2019 y 2026 se cuenta igual que en el comunicado: colegios
  con categoría en los dos años.

## Validación

- Dos colegios leídos por segunda vez con el guion guardado dieron lo mismo.
- 2026: 3 Alto, 38 Medio, 19 Medio-Bajo y 8 Insuficiente.
- El build comprueba que cada categoría corresponda a una enseñanza que el
  colegio imparte y que los cambios del país sumen 100 %.

## Vigencia

La Agencia la calcula cada año. Revisar en diciembre de 2027.
