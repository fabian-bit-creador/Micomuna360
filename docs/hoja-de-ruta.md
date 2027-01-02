# Hoja de ruta

Qué sigue para MiComuna360, en orden. Cada etapa se apoya en la anterior.
El resumen de lo hecho y lo pendiente está en `docs/estado-2026-10.md`.

## Dónde estamos

La Pintana está publicada con servicios, beneficios, deportes, agenda,
teléfonos, directorio, mapa, transparencia e indicadores, todo con fuente y
fecha. El sitio no usa
cuentas ni base de datos: las páginas se generan desde los datasets del
repositorio y se regeneran cada hora.

**Puente Alto, San Ramón y El Bosque** están listas para revisión en la vista
previa (2027-01-02), como borradores: no existen en producción hasta que Fabián
lo apruebe. Con dos comunas publicadas aparece además el comparador de
finanzas. Qué tiene y qué le falta a cada una está en `docs/comunas/`, y los
pasos para la siguiente, en `docs/nueva-comuna.md`.

Lo que falta para ser una plataforma «con funciones reales» son las cosas en
que el vecino **aporta** algo (una corrección, un negocio, un reporte) y
alguien **responde**. Eso necesita base de datos, reglas de privacidad y, para
los reportes, un acuerdo con el municipio.

## 1. Mantener lo publicado (siempre)

La información vieja es el mayor riesgo del sitio.

| Tarea | Detalle |
|---|---|
| Agenda | La cartelera cultural se revisa cada mes, mejor a mediados (sus fuentes vencen el 2027-01-31), junto con el Instagram de Cultura La Pintana. Las actividades pasadas se ocultan solas; las nuevas se cargan con `capturar.py` y `generar.py` de la última carpeta `docs/fuentes/la-pintana-agenda-*` (habilidad `cargar-fuente`). |
| Números de emergencia | 131, 132, 133 y 134 confirmados desde Chile el 2026-10-03; se revisan de nuevo antes del 2027-04-03. |
| Colegios | Los cupos de la admisión 2027 salen entre marzo y abril de 2027 (Datos Abiertos de MINEDUC). «Anótate en la Lista» y los convenios con INACAP y Duoc UC vencen el 2027-03-31; las páginas de los colegios, el 2027-06-30. |
| Revisión de fuentes | Cada fuente tiene `validUntil`. Deportes vence el 2027-03-31 (inicio del primer semestre) y la mayoría de las fuentes municipales el 2027-03-19. Al vencer, la ficha se muestra como «revisión vencida» sola. |
| Salud de las fuentes | Cada lunes, `.github/workflows/fuentes.yml` deja un informe: qué vence, qué páginas oficiales cambiaron, y qué teléfonos o enlaces ya no están. Empieza a correr cuando llega a la rama de producción. Detalle y opciones para automatizar más en `docs/automatizacion.md`. |
| Población proyectada | El INE publica en abril de 2027 las proyecciones por comuna con base en el Censo 2024. Renovar los montos por habitante de Datos, Balance y el comparador. |
| Controles automáticos | Hecho el 2026-10-03: `.github/workflows/revision.yml` corre lint, validación de datos y build en la rama de producción, en las ramas `propuesta-*` y en cada pull request. Falta proteger la rama de producción en GitHub (Settings → Branches) para que exija esa revisión. |
| Pruebas de recorridos | Desde el 2026-10-03, en escritorio y celular (`e2e/`). `comunas.spec.ts` recorre cada comuna del registro, así que una comuna nueva queda cubierta al sumarla. Las demás cubren buscar, «lo más buscado», emergencias, beneficios, deportes, mapa, sectores, teléfonos, descargas y navegación. Corren completas en GitHub Actions en cada push (no gastan tokens); en local solo las de la sección tocada (ver «Cómo verificar» en `AGENTS.md`). Sumar una prueba por cada sección nueva. |
| Rendimiento | Medir en un celular de gama media con red móvil. Transparencia es la página más pesada: cargar sus tablas largas bajo demanda. |

## 2. Más información pública (sin cuenta)

Suma valor sin pedir datos a nadie. Cada una se publica solo con fuente
verificada.

1. **Más líneas de apoyo**: Fono Mayor, Fono Familia, violencia contra la
   mujer y drogas, cuando se confirmen en sus sitios oficiales.
2. **Agenda con más fuentes**: actividades del municipio y talleres
   vecinales, además de cultura y deporte.
3. **Cultura**: talleres de la Corporación Cultural, con el mismo formato de
   Deportes. En espera: su sitio solo publica la oferta de 2023 y se le
   pidió la de 2026 (2026-10-04).
4. ~~Ferias libres~~: 16 ferias libres y 3 persas en el mapa y por día,
   desde la capa de GeoPintana (2026-10-04). Sus datos son de diciembre de
   2022: confirmarlos con la Dirección de Desarrollo Económico cuando se
   pueda.
5. **Seguridad**: casos policiales por 100.000 habitantes (CEAD), con
   contexto. En espera por decisión del 2026-10-03.
6. **Más fotos reales**: propias o con licencia libre, con crédito.
7. **Más comunas**: Puente Alto, San Ramón y El Bosque esperan revisión. La
   siguiente es La Granja: sus datos nacionales ya se probaron con los
   generadores y falta todo lo municipal (`docs/nueva-comuna.md`).
8. **Más fichas de trámite** (para quién, costo, dónde, plazo, paso a paso
   y qué llevar): hechas el permiso de circulación y la licencia de
   conducir (2026-10-05). Siguen los trámites del Departamento Social y
   del Registro Social de Hogares, cuando una página oficial publique esos
   datos.

## 3. Funciones con participación (requieren base de datos)

Antes de la primera, una base común:

- **Base de datos con aislamiento por comuna** (Supabase): cada registro
  pertenece a una comuna, cada usuario a las comunas donde tiene permisos,
  reglas de acceso por fila (RLS) en todas las tablas y registro de cambios.
- **Privacidad y términos** (Ley 21.719): qué datos se piden, para qué, por
  cuánto tiempo y cómo se borran; consentimiento explícito.
- **Moderación**: quién revisa lo que llega y en qué plazo.

Después, en este orden (de menor a mayor riesgo):

1. **«¿Este dato está mal?»**: botón en cada ficha para avisar un error,
   sin cuenta y con protección contra spam. Es lo más útil y lo más simple.
2. **Negocios locales**: el dueño pide aparecer y entrega su foto y datos de
   contacto, con autorización escrita; alguien verifica que el negocio exista
   (patente o visita). Sin reseñas ni estrellas al comienzo: exigen
   identidad, moderación y un cálculo justo.
3. **Avisos por correo**: fechas de postulación, inscripciones o cambios en
   una sección, con suscripción y baja en un clic.
4. **Reportes vecinales con seguimiento**: solo con un convenio con el
   municipio. Sin alguien que responda, un reporte es una promesa vacía.
5. **Panel municipal**: para el equipo del municipio que responde reportes y
   actualiza su información.

## 4. Ideas para potenciar lo que ya está

- **Orientador de beneficios**: sumar deporte y cultura según la edad
  («hay niños de 6 a 12 años» → mini atletismo, judo infantil).
- **Mapa comunal**: «cerca de mí», lista sincronizada, Street View y
  sectores con «¿en qué sector estoy?» (hechos). En el celular: hoja
  inferior, lugares cercanos, dos dedos, vista lista y descargas
  (publicado el 2026-10-03). Más fácil de manejar (2026-10-09): «Ampliar»
  a pantalla completa, botones grandes, menos filtros a la vista, contador
  con «Quitar filtros» y nombres de sectores que no se tapan.
- **Mapa en 3D y colegios** (publicado el 2026-12-24): botón «3D» con los
  edificios en volumen, buscador de lugares y calles, accesos directos a lo
  más pedido (urgencia, municipalidad, ayuda social, licencias, comisaría,
  estadio) y 68 colegios con sus niveles y su costo.
- **Mapa más completo, comercio e historia** (publicado el 2026-12-26):
  - 38 jardines infantiles, 31 locales principales, 391 paraderos con sus
    micros y 353 áreas verdes. Cada lugar dice qué micros pasan a menos de
    300 metros.
  - `/comercio`: los principales locales y a qué se dedican los negocios,
    según las patentes municipales.
  - `/historia`: la comuna dibujada con sus 1.178 calles y pasajes. Se ve
    crecer por etapas, muestra de qué hablan los nombres de cada barrio y
    encuentra una calle por su nombre antiguo.
  - Sigue: renovar los paraderos antes del 2027-01-31; el origen del nombre
    «La Pintana» y fotos históricas, con apoyo de la biblioteca municipal; y
    los horarios del comercio, cuando exista «¿Este dato está mal?».
- **Colegios y Balance** (publicado el 2026-12-24): resultados y estudiantes
  de los 68 colegios, y análisis de las finanzas con señales de riesgo,
  causas de la baja recaudación y consejos. Pobreza actualizada a la CASEN
  2024 y población al Censo 2024. Sigue: estados financieros 2025 y ejecución
  posterior a junio, cuando el municipio renueve el certificado de
  `cloud.pintana.cl`.
- **Después de 4° medio** (publicado el 2026-12-26): en Colegios, cuántos
  jóvenes siguen estudiando en la comuna y en cada colegio, la PAES, el título
  técnico, las especialidades, la integración (PIE) y las fechas de la
  admisión 2027. Sigue: el calendario 2028, cuando lo publique el DEMRE.
- **Comparador de colegios, cupos y colegios técnicos** (publicado el
  2026-12-26): dos
  colegios lado a lado según el curso al que entraría el niño; los cupos de
  la última postulación, curso por curso, y cómo pedir uno; cómo evalúa la
  Agencia de Calidad a cada colegio; y, en los 14 técnicos, dónde practican
  sus estudiantes, los cursos duales y los convenios para seguir estudiando.
  Sigue, en este orden:
  1. Rehacer los videos explicativos con esta información y la más reciente.
     Los seis que existen están en la rama `claude/quirky-bohr-rla9yy`, fuera
     del sitio.
  2. Una página propia por colegio, para encontrarla en los buscadores y
     compartirla.
  3. Más vínculos de los colegios técnicos con empresas, a medida que los
     publiquen: de cinco no se encontró nada en línea.
- **Ranking de colegios por dato** (publicado el 2026-12-29): 22
  listas, una por dato y curso, con el lugar de cada colegio y su comparación
  con colegios similares. Reemplaza la regla anterior de no ordenar por puntaje.
- **Instalable en el celular** (PWA), con teléfonos y direcciones disponibles
  sin conexión.
- **Portada v2**: buscador arriba con lo más buscado, emergencias a un
  toque, cuatro accesos, foto real y barra inferior en el celular
  (publicada el 2026-10-03).
- **Directorio y Mapa unidos** en «Mapa y lugares» (2026-10-03): el mapa arriba y la ficha de cada lugar debajo.
- **Rediseño «señalética comunal»** (publicado el 2026-12-24): tipografías Archivo y
  Public Sans, placa azul con el contorno de la comuna y sus sectores,
  tablero de secciones, «Hoy en la comuna» con las ferias del día y «La
  comuna de un vistazo». Sitio solo claro, sin modo oscuro. Gráficos nuevos
  en Datos y Transparencia, con escala, resumen de cifras y «En esta página».
  Detalle en `DESIGN.md`.
- **Por decidir**: qué comparar en el mapa en salud, y de dónde sacar qué vende cada feria
  (GeoPintana solo trae días, horario, tramo y número de puestos).

## Auditoría de septiembre de 2026

| Punto | Estado |
|---|---|
| H01 dependencias, H02 vigencia, H03 contraste, H05 buscadores, H06 cabeceras, H07 validación de fechas y URL, H09 documentación, H11 ids fijos, H12 privacidad en URL, H14 celular | Resueltos |
| H13 rendimiento | Dependencias sin uso eliminadas y versión de Node fijada; falta medir |
| H10 cargas reproducibles | Deportes tiene captura y generador en `docs/fuentes/`; faltan los de las cargas anteriores |
| H04 controles del repositorio | Revisión automática hecha (2026-10-03); falta proteger la rama de producción |
| H08 aislamiento en base de datos | Condición previa de la etapa 3 |
