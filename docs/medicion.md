# Medición de visitas

El sitio cuenta visitas con Google Analytics 4 (propiedad `G-JMMGQSPWZZ`) solo
si el vecino acepta. Sin aceptación no se descarga nada de Google.

## Qué se cuenta

- Las páginas de `measuredPages()` (`src/lib/measurement.ts`): el portal, el
  comparador y las secciones activas de cada comuna publicada. La lista sale de
  la misma función que arma el sitemap (`src/config/sections.ts`), así que una
  comuna nueva se mide sola al publicarse.
- No se cuentan el buscador, los formularios (`/reportar`), la comuna de
  ejemplo, los borradores ni las secciones apagadas.
- De cada visita viajan la dirección de la página sin parámetros ni ancla, su
  nombre y, si viene de una red social o un buscador conocido, el dominio de
  origen. De las campañas pasan solo `utm_source` (instagram, facebook,
  youtube o tiktok) y `utm_campaign` (`bio` o `perfil`).
- Nunca viajan lo que se busca, lo que se responde en un orientador, la
  ubicación ni lo elegido en el comparador: eso va en el fragmento (`#`), que
  aquí se descarta.

## Cómo funciona

1. `components/layout/measurement.tsx` pregunta, guarda la respuesta en el
   navegador y, si es «sí», abre `/medicion.html` en un marco oculto. Al
   cambiar la preferencia borra las cookies de Google.
2. `/medicion.html` (`src/app/medicion.html/route.ts`) es la única página con
   permiso para cargar Google; su política de seguridad está en
   `next.config.ts`. Revisa el dominio oficial, la aceptación y la lista de
   páginas antes de llamar a Google.

## Por qué los datos van en `set` y antes de `js`

La etiqueta de esta propiedad tiene activa la opción «Ignorar instancias
duplicadas de la configuración en la página»: Google usa la configuración
guardada en su panel y descarta lo que la página escribe en
`gtag("config", …)`. Con la versión anterior, cada visita se anotaba como
`/medicion.html` («Medición de visitas») en lugar de la página visitada, sin
campaña ni origen, y las cookies duraban 400 días en vez de 180.

Se comprobó el 2 de enero de 2027 con la etiqueta real de Google y todos los
envíos interceptados. Lo que va en `gtag("set", …)` antes de `gtag("js", …)` sí
se respeta, con la opción activa o apagada, y se envía una sola visita.

El arreglo está en línea desde el 2 de enero de 2027. Las visitas anteriores no
se pueden repartir por página: en los informes quedan en `/medicion.html`.

## Cómo mirar una comuna en los informes

En Google Analytics, **Informes → Interacción → Páginas y pantallas**, con la
dimensión «Ruta de la página» y el filtro `/puente-alto` (o la comuna que
interese). Las páginas del portal son `/`, `/nosotros` y `/finanzas`.

## Pruebas

`e2e/medicion.spec.ts` abre el sitio construido como si fuera el dominio
oficial e intercepta todo lo de Google: ninguna prueba genera visitas reales.
Revisa la aceptación, el rechazo, la revocación, la campaña, el cambio de
página y que la lista medida sea la misma del sitemap. En las vistas previas no
se pregunta ni se mide.
