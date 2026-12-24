# Balance de La Pintana (descarga del 2026-12-24)

Genera `src/data/communes/la-pintana/balance.ts`, que alimenta
`/la-pintana/balance`, y respalda el Censo y la pobreza 2024 de
`indicators.ts`.

## Fuentes

| Fuente | Qué se usó | Respaldo |
|---|---|---|
| BCN, Reporte comunal 2026 de las 52 comunas de la región (cita a SINIM) | Ingresos, gastos, fondo común, ingresos propios y aporte a salud, 2023–2025; Censo 2017 y 2024 | `finanzas-municipales-rm-2023-2025.csv`, `censo-poblacion-rm.csv` |
| SII, estadísticas de empresas por comuna | Empresas y trabajadores dependientes, año comercial 2025 | `sii-empresas-rm.csv` |
| INE, conmutación laboral, censos 2002 y 2024 | Personas ocupadas, puestos de trabajo y porcentaje que trabaja en otra comuna | `censo-conmutacion-ams.csv`, `censo-destinos.csv` |
| Ministerio de Desarrollo Social, estimación comunal 2024 (SAE) | Pobreza por ingresos y multidimensional, con su intervalo | `pobreza-comunal-rm-2024.csv` |
| INE, boletín de empleo RM, agosto-octubre 2026 | Ocupación informal regional: 24,0 % | leído del PDF |
| SII, minuta sobre el impuesto territorial (2025) | 77 % de las viviendas del país está exento | leído del PDF |

La población para calcular «por habitante» es la proyección del INE que usa
SINIM (`../la-pintana-indicadores-2026-09/sinim-rm-2017-2025.csv`, ITPC 2025).

SHA-256 de los originales:

- 52 reportes de la BCN, concatenados por código: `8df903f3e772b5a96c71c828762fdca03093100a4a577fcfc216fb513dd97f11`
- `PUB_COMU.xlsb` (SII): `27ec7e56e6efa99f21d07f13b76c03c7a0aa405cc92e1b611968b953ab6a68f3`
- Página de conmutación (INE): `661730b55cea003c37bba35f5a307c6546bd05e45442083ffc1e91ac837b02ec`
- `SAE_ingresos_2024.xlsx`: `44b0f2a534ca31ecb39110ac02eb26648a4747547bb02e569f44943d220eda96`
- `SAE_multidimensional_2024.xlsx`: `5f5fc8bc7a23634066dc4dd1028296813029b55c254a58f29ec004a4d9be26b2`
- `ene-rm-125.pdf`: `a7ed4bb51ac7ea65f77b442b6fbd2932f88e00a943f862f59c2f838ce658d19f`
- `minuta_impuesto_territorial.pdf`: `a99dff986a4af4b5151e09851682064a7ee088ba17cda7b6f43aea8c24fbdf18`

## Señales de riesgo

La misma cuenta para las 52 comunas. **Alto**: el cuarto de comunas más
expuesto. **Bajo**: el cuarto menos expuesto. **Medio**: la mitad del centro.

| Señal | Cálculo | La Pintana | Mediana | Nivel |
|---|---|---|---|---|
| Dependencia | FCM / (ingresos propios + FCM), 2025 | 81,2 % | 37,6 % | Alto |
| Ritmo | Alza del gasto − alza del ingreso, 2023–2025 | 23,1 puntos | 2,6 | Alto |
| Salud | Aporte a salud / ingresos, 2025 (49 comunas) | 6,5 % | 1,6 % | Alto |
| Resultado | (Gasto − ingreso) / ingreso, 2025 | 4,9 % | 4,6 % | Medio |
| Rigidez | Gasto corriente / ingreso, 2025 | 83,0 % | 83,1 % | Medio |
| Recaudación | Alza de los ingresos propios, 2023–2025 | +30,9 % | +13,9 % | Bajo |

**Lectura general.** Alto = 2, medio = 1, bajo = 0; se promedia y se aplica
la misma regla de cuartos. Da «alto» (40 de 52 comunas tienen un promedio
menor), pero al quitar una de las tres señales en alto baja a «medio». Como
depende de una sola señal, se publica **medio-alto**.

## Límites

- El ingreso es lo percibido y el gasto lo devengado: la diferencia no es la
  caja ni la deuda. No se usan el saldo inicial de caja ni los pasivos.
- Montos nominales. El alza del gasto e ingreso incluye inflación, igual en
  todas las comunas.
- El FCM y las señales describen condiciones de la comuna; no califican la
  gestión ni a personas.
- **Informalidad y viviendas exentas**: no hay cifra oficial por comuna. Se
  usa la regional y la nacional, y así se dice en la página.
- **Pobreza 2024**: no se compara con el 9,3 % que publicaba el sitio, tomado de SINIM. El
  ministerio advierte que las estimaciones comunales no son comparables
  entre años.
- Los estados financieros 2025 y los informes de ejecución posteriores a
  junio de 2026 no se pudieron descargar: el certificado de
  `cloud.pintana.cl` está vencido y no se omitió esa verificación.
- El SII cuenta cada empresa en la comuna de su casa matriz.

## Validación

El generador se detiene si no son 52 comunas o si la lectura general salta
de bajo a alto. El build revisa que el nivel de cada señal salga de sus
cortes y que las partes del ingreso propio sumen el total.

## Vigencia

Finanzas: el reporte 2027 de la BCN o SINIM 2026 (mediados de 2027).
