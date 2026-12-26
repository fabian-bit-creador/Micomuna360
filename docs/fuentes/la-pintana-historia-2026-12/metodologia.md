# Historia de La Pintana (descarga del 2026-12-24)

Son dos piezas de la página `/historia`:

- `src/data/communes/la-pintana/street-map.ts`, que escribe `generar.py`: la
  comuna dibujada con sus calles, con la etapa y el tema de cada barrio.
- `src/data/communes/la-pintana/history.ts`, escrito a mano: los hitos, los
  censos y las calles que cambiaron de nombre.

## Fuentes del dibujo

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| GeoPintana, capa `RED_VIAL` (editada el 2026-12-18, 2.305 tramos) | Trazado, nombre actual y nombre anterior de cada calle | `calles.geojson` |
| GeoPintana, capa `POBLACIONES` (editada el 2026-12-18, 142 registros) | Contorno, nombre, sector y viviendas | `poblaciones.geojson` |
| Ministerio de Vivienda, Memoria Explicativa MPRMS-117 La Platina (junio de 2018), Figura 4 «Etapas del Poblamiento Comuna de La Pintana» | Etapa de cada población | `etapas.csv` |

Huellas SHA-256 de lo que no se guarda:

- PDF de la memoria: `25908eb4826bbb397ce4fa2f5033bfcfc03b85dcb2b42ef89fec884c37da2ee6`
- Figura 4 extraída: `b76a7f6a2a14ace5122d49c14b3a76294343de64b0f50ffb14fdeb362e9335d7`

## Cómo se transforma

1. **Etapa** (`etapas.py`). El plano no trae coordenadas: se calza con 11
   puntos reconocibles, con 19 a 51 metros de diferencia. Se mide qué color
   cubre cada población y se le asigna una etapa si llega al **60 %**.
   - Si ningún color llega, o el plano la deja en blanco, va a «Después de
     2006 o sin fecha». Ahí queda, por ejemplo, Catalina de Siena: el plano
     deja en blanco el 51 % y pinta el 49 % como 1979-1989.
   - Los condominios y conjuntos dentro de manzanas de 1946 o 1962 también:
     el plano fecha la manzana, no el condominio.
   - Conjunto Habitacional Antumapu IV se agrupa con Antumapu I, II y III.
2. **Barrios**. De los 142 registros se muestran **138**. Los otros cuatro no
   tienen viviendas: las parcelaciones de los ex fundos La Esperanza, La
   Primavera y San Antonio, y el Condominio Industrial Santiago Sur.
3. **Calles**: 1.178, con 1.093 nombres distintos; 88 tienen un nombre
   anterior. Un tramo pertenece a la población donde está al menos el 30 % de
   su largo. Las avenidas y los caminos que solo rozan una población se
   dibujan aparte.
4. **Nombres**: se agregan tildes y se corrigen erratas evidentes
   (`docs/fuentes/ortografia.py`). El texto original queda en `calles.csv`.
   «Bernardo Phillipi» se deja como está en el registro.
5. **Temas**: los 16 temas («Aves», «Apóstoles, santos y Navidad»…) son una
   **lectura de MiComuna360**, no un dato municipal, y el sitio lo dice. Cada
   uno nombra en `THEMES` las calles que lo justifican; 46 barrios quedan sin
   tema.

## Los hitos

Cada uno dice solo lo que afirman las fuentes que cita. Si dos no coinciden,
se muestran las dos versiones:

- **San Rafael**: el municipio ubica su origen en los años 40 y el Ministerio
  de Vivienda, en los 60.
- **Antumapu**: la universidad celebró los 50 años en 2019; el ministerio dice
  que el campus está en la comuna desde 1965.
- **Municipalidad**: el decreto es del 17 de octubre de 1984. La fecha del 22
  de noviembre, que circula en varios sitios, no tiene fuente oficial.
- **Censo de 2002**: 190.085 personas según el INE; un informe de la
  Biblioteca del Congreso da 189.278. Se usa la del INE.

## Lo que quedó fuera

- **El origen del nombre «La Pintana»**: solo se encontró en Wikipedia y
  sitios que la copian.
- **Las fechas de 1942, 1950 y 1957** de los huertos que da un artículo de la
  Revista de Urbanismo: no se pudo leer el original.
- **El año de inicio de La Platina** (INIA): las fuentes no coinciden.
- **La casona Presidente Aníbal Pinto**: aparece solo en un borrador del plan
  regulador comunal.
- **Las estaciones del Metro** llevan nombres que aún no son definitivos; se
  nombran por su ubicación.

Varios repositorios académicos no permiten el acceso automático y no se
consultaron: queda pendiente revisarlos a mano o pedir apoyo a la biblioteca
municipal.

## Validación

`generar.py` se detiene si cambian las cantidades, si un tema nombra una
población que no existe o si una calle de ejemplo no está en esa población.
`src/lib/data-integrity.ts` revisa en el build que cada hito y cada censo
tenga una fuente registrada, y que cada calle renombrada figure en el dibujo
con ese nombre anterior.

## Vigencia

Las capas de GeoPintana se revisan cada seis meses. Leyes, censos y estudios
cerrados no vencen. Los años del Metro se revisan cada tres meses.
