# Sumar una comuna

Guía para que la próxima comuna salga igual que las anteriores. Se probó de punta
a punta con La Granja, código 13111 (el resultado está al final). Que figure en
`comunas.json` no la muestra en el sitio ni anuncia su publicación.

Una comuna se arma en dos partes:

- **lo nacional**, que sale de las bases oficiales con los generadores: mapa,
  colegios, salud, jardines, micros, carga bip!, plazas, comercio, cifras, balance
  y beneficios del Estado;
- **lo municipal**, que se lee en los sitios de la municipalidad y se escribe a
  mano: trámites, teléfonos, oficinas, beneficios propios, fotos y transparencia.

Con la primera parte ya hay un borrador útil. La segunda es la que le da valor
para el vecino y toma la mayor parte del tiempo.

## 1. Registrar y cargar lo nacional

1. Agrega la comuna en `docs/fuentes/generadores/comunas.json`: nombre, código
   (CUT), prefijo de dos letras para los identificadores y carpeta de respaldo.
2. Corre los generadores ([detalle](fuentes/generadores/README.md)):

   ```bash
   cd docs/fuentes/generadores
   python3 descargar.py ~/originales
   python3 territorio.py <comuna> ~/originales
   python3 capturar.py <comuna> ~/originales
   python3 generar.py <comuna> ~/originales
   ```

3. `generar.py` dice qué tablas hay que leer. Revisa cada fila y pon «si» en
   `revisado`. En qué fijarse:
   - **nombres**: tildes, eñes y abreviaturas. El directorio corta muchos nombres
     a 45 letras;
   - **direcciones**: que la calle exista y el número caiga en ese tramo;
   - **puntos**: si dos fuentes ponen un jardín o un centro de salud en lugares
     distintos, vale el que está en su dirección. Si no se puede saber, va sin
     punto;
   - **comercio**: fuera lo que nadie ha actualizado desde 2022, lo repetido y lo
     que lleva el nombre de una persona.
4. Vuelve a correr `generar.py` hasta que todos digan «listo».
5. `python3 armar.py <comuna>` la suma al sitio como **borrador**, con las
   secciones que ya tienen datos.

## 2. Escribir lo municipal

Los archivos van en `src/data/communes/<comuna>/` y San Ramón es el ejemplo más
corto. Cada registro cita su página en `sources.ts`, con la fecha en que se
revisó.

| Archivo | Qué buscar |
|---|---|
| `municipal-places.ts` | Municipalidad, Dirección de Tránsito, Desarrollo Social, juzgado, Registro Civil, comisarías, bomberos, biblioteca, centro cultural, estadio y piscina |
| `phones.ts` | Central, seguridad municipal, emergencias, alumbrado, aseo y retiro de escombros |
| `services.ts` | Licencia de conducir, permiso de circulación, patentes, derecho de aseo, Registro Social de Hogares, poda, escombros, mascotas, reclamos y Transparencia |
| `benefits.ts` | Ayudas, becas, farmacia, empleo, vivienda y apoyo a personas mayores o con discapacidad |
| `photos.ts` | Dos o más fotos con licencia libre ([criterios](imagenes.md)) |
| `transparency/` | Presupuesto aprobado, ejecución del año y deudas informadas |

Reglas que ya evitaron errores:

- Lo que la página no dice queda en `null`. No se completa con lo que «suele ser».
- Si dos páginas oficiales se contradicen, se publica una, se pide confirmar y la
  otra queda anotada en `docs/comunas/<comuna>.md`.
- Un horario o un requisito con fecha antigua se publica con aviso, o no se
  publica.
- No van nombres de funcionarios, correos personales ni celulares que puedan ser
  de una persona.
- Los números van con el formato único que revisa `data-integrity.ts`
  («2 2389 6845»).
- Los beneficios municipales llevan `scope: "municipal"` y nunca se mezclan con
  los requisitos de los del Estado.
- Un sitio que no responde se anota como pendiente. No se evitan bloqueos ni se
  usan copias.

Cuando una sección ya tiene datos, se enciende en
`src/config/communes/<comuna>.ts`. Sin datos, su dirección responde 404.

## 3. Revisar

```bash
MC360_BORRADORES=visibles npm run build
MC360_BORRADORES=visibles npx playwright test e2e/comunas.spec.ts e2e/finanzas.spec.ts
npm run lint && npx tsc --noEmit
```

- El build valida los datos: fuentes, fechas, teléfonos y puntos dentro del
  límite.
- Las pruebas recorren el registro de comunas: una nueva queda cubierta sin
  escribir pruebas.
- Míralas en celular y en computador. Toca varios teléfonos y enlaces, y busca
  tres trámites como lo haría un vecino.
- Completa `docs/comunas/<comuna>.md` y la `metodologia.md` de su carpeta de
  respaldo.

La rama sale con vista previa en Vercel, donde el borrador se ve con la etiqueta
«borrador» y sin indexar.

## 4. Publicar

Publicar es decisión de Fabián. Cuando la aprueba, se cambia una palabra en
`src/config/communes/<comuna>.ts`:

```ts
editorial: "publicada",
```

Con eso aparece sola en el portal, el selector, el buscador, el sitemap, la
medición y el comparador de finanzas.

## Después

Cada lunes un informe dice qué fuentes vencen, qué páginas cambiaron y qué
teléfonos ya no están en ellas ([automatización](automatizacion.md)). Si el enlace
de una fuente es una portada, anota sus páginas interiores en
`scripts/paginas-interiores.json` para que el informe encuentre los teléfonos.

## Ensayo con La Granja (2 de enero de 2027)

Se hizo en una copia aparte del proyecto, sin agregarla al repositorio.

| Paso | Resultado | Máquina |
|---|---|---|
| Captura de la vitrina de admisión | 54 colegios; 29 tienen ficha | 20 s |
| Captura de OpenStreetMap | 4.827 tramos de calle, 117 áreas verdes y 61 locales | 1 min 20 s |
| Generadores, con las bases ya descargadas | 16 de 16 | 1 min 30 s |
| Lectura de las tablas | 157 filas: 54 colegios, 24 jardines, 30 puntos bip!, 19 locales, 24 organizaciones y 6 letreros | — |
| `armar.py`, build y pruebas de la comuna | 11 páginas; todas las pruebas que aplican, aprobadas | menos de 1 min |

El borrador quedó con 54 colegios (19.157 estudiantes), 24 jardines, 9 centros de
salud, 243 paraderos, 2 estaciones, 30 puntos de carga, 64 plazas y parques, 14
locales, 17 unidades vecinales, 7 indicadores y su balance.

El ensayo también sirvió para corregir el método: la lista de bencineras llegaba
comprimida, varios nombres venían cortados y dos textos de la portada suponían
que toda comuna ya tiene sus trámites.

Falta todo lo municipal: trámites, oficinas, teléfonos, beneficios propios, fotos
y transparencia.
