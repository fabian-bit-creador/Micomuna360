# El Bosque

Estado editorial: **borrador** (se ve solo en la vista previa). Código 13105.
Fuentes de la comuna en `src/data/communes/el-bosque/sources.ts`; respaldos en
`docs/fuentes/el-bosque-2027-01/`.

## Qué tiene

32 trámites, 44 teléfonos (38 propios), 55 lugares (22 de salud y 5 estaciones
incluidos), 15 beneficios municipales y 28 del Estado, 89 colegios,
32 jardines infantiles, 259 paraderos con 51 recorridos, 27 puntos de carga
bip!, 43 áreas verdes, 45 locales, seis sectores con su CESFAM y 63 unidades
vecinales, indicadores, balance y 5 fotos. Sin deportes, agenda, historia ni
transparencia.

## Decisiones y correcciones

- **Dos sitios oficiales**: `tramites.munielbosque.cl` (185 fichas; 55 dicen
  «Confirme antes de ir») y `saludelbosque.cl`. El sitio principal,
  `www.municipalidadelbosque.cl`, no respondió desde nuestro entorno.
- **Seis sectores con su CESFAM**: salen del mapa público de la Dirección de
  Salud. Dejan sin cubrir el 18,3 % de la comuna (la base aérea) y el sector 3
  sobresale unos 50 m del límite oficial: `territory.gaps` lo declara y el mapa
  lo dice.
- **Puntos corregidos**: DIMAO (Av. Padre Hurtado 9546) y el Centro
  Comunitario de Rehabilitación (Lo Blanco 550) quedaban fuera del límite de la
  comuna; se ubicaron con OpenStreetMap.
- **CEMO**: el punto es el del mapa municipal (el del Ministerio de Salud queda
  a 110 m). **Pío XI**: el punto es el centro de una calle de 20 m.
- **Diferencias entre páginas municipales**: horario del CESFAM Lorca, teléfono
  y horario del CESFAM Letelier, licencias de conducir, veterinario, Centro
  Cívico, biblioteca y Subsidios. Se publica una versión, se pide confirmar y
  la otra queda anotada en `sources.ts`.
- **Juzgado**: José Domingo Gómez 342 según la municipalidad; OpenStreetMap
  tenía una dirección anterior (Heliotropos 0342).
- **Beca Municipal**: la ficha es de 2023; se muestra con aviso.

## Pendiente

- **Presupuesto 2026** ($41.925.388.000), usado en el comparador: el informe
  está en
  `https://www.municipalidadelbosque.cl/wp-content/uploads/2026/07/4ab_Informe-Presupuesto-2026.pdf`,
  que no respondió desde nuestro entorno. La cifra sale del texto de la página
  6 que indexó un buscador y coincide con la que leyó Diego Quintana el
  2026-11-14. **Antes de publicar la comuna, abrir el PDF desde Chile y
  confirmarla.**
- **Enlaces por abrir desde Chile**: los cinco pagos y formularios de
  `ww14.e-com.cl`, `elbosquedigital.cl` (búsqueda de deudas de aseo) y
  `elbosqueonline.cl` no respondieron desde nuestro entorno. Son los que enlaza
  el sitio municipal de trámites.
- **Sin marcador en el mapa**: Las Araucarias 67 y Picton 871.
- **Bomberos**: de la 4.ª Compañía de San Bernardo solo se conoce la calle
  (Avenida Central); la 8.ª no tiene dirección publicada.
- **Ferias libres**: en OpenStreetMap figuran Arturo Prat (miércoles y sábado),
  El Sauce y Capitán Ávalos, sin confirmar. Falta una fuente municipal.
- **Retiro de voluminosos**: la ficha no dice el costo.
- **Centro Aliwen**: aparece en un listado sin explicar qué hace.

## Qué se hizo con el trabajo de Diego Quintana

Lo común a las tres comunas está en `procedencia.md`.

| Parte | Reutilizado | Corregido | Descartado | Pendiente |
|---|---|---|---|---|
| Trámites | Municipio en línea, licencia clase B y Farmacia Municipal | 32 fichas desde el sitio municipal de trámites, con requisitos y costos | Tres accesos distintos que abrían la misma página | Los enlaces de pago que solo abren desde Chile |
| Teléfonos | Mesa central, comprobada | 38 números propios, con los de los seis CESFAM, que no tenían. El 133 pasa a la lista nacional | — | — |
| Lugares | Los 7, con la misma dirección, y el horario de la municipalidad | 55 lugares. El CESFAM Haydée López atiende en una ubicación temporal y la ficha lo dice | — | 8.ª Compañía de Bomberos, sin dirección publicada |
| Puntos del mapa | Los siete coinciden (a menos de 25 m) | Los de salud llevan ahora la fuente del Ministerio | — | CECOSF Villa 4 de Septiembre; Seguridad y Convivencia |
| Fotos | Gran Avenida y Centro Cívico Cultural | La del Centro Cívico aparece en su ficha. Se suman 3 estaciones | — | Fotos de los CESFAM |
| Finanzas | Presupuesto 2026 y su documento | Se suman las cuentas de 2023 a 2025 | — | Abrir el PDF y confirmar la cifra |
