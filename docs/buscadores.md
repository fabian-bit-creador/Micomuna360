# Buscadores: criterios y próximos pasos

Revisión del 29 de diciembre de 2026 sobre las 17 páginas publicadas, ampliada
el 2 de enero de 2027 a las comunas nuevas y al comparador de finanzas.

## Criterios

- El título dice qué hay en la página con las palabras de un vecino y nombra
  la comuna. La descripción tiene entre 70 y 165 caracteres.
- Datos estructurados: `WebSite` y `Organization` en la portada, y la ruta
  (`BreadcrumbList`) en cada sección. No se usan `GovernmentOrganization`
  ni otros tipos que hagan pasar el sitio por municipal.
- El buscador interno lleva `noindex`: no tiene contenido propio.
- `micomuna360.vercel.app` redirige a `micomuna360.cl`.

## Cómo entra una comuna nueva

- **En borrador** (`editorial: "borrador"` en su configuración): se ve solo en
  la vista previa, con `noindex`. En producción sus direcciones responden 404 y
  no aparece en la portada, el sitemap, el buscador, las descargas ni el
  comparador. No hay que tocar nada más.
- **Al publicarla** entra sola al sitemap, con las secciones que tiene activas
  (`src/config/sections.ts`), y cada página queda con su título, su
  descripción, su dirección canónica y su imagen `/og/<comuna>`.
- Los títulos y descripciones se escriben una vez, con el nombre de la comuna
  como variable. Lo que no es cierto en todas las comunas sale de los datos: la
  descripción del mapa nombra «ferias libres» solo si hay ferias cargadas, y la
  del balance dice «por qué se recauda poco» solo si es el caso.
- `/finanzas` compara municipios: existe con dos comunas visibles y se ofrece
  a los buscadores con dos comunas publicadas. Mientras dependa de borradores
  lleva `noindex`.
- Después de publicar: enviar de nuevo `sitemap.xml` en Search Console y pedir
  la indexación de la portada de la comuna y de `/finanzas`.
- La prueba `e2e/comunas.spec.ts` revisa en cada comuna que los títulos y las
  descripciones sean únicos, midan lo que corresponde y nombren a la comuna.

## Páginas nuevas recomendadas (sin crear)

El orden es una estimación propia: no hay datos de volumen de búsqueda. Se
revisa con Search Console cuando junte datos.

1. **Una por colegio**: hoy los 68 comparten una sola dirección. Quien
   busca un colegio por su nombre no tiene una página que lo responda.
2. **Ferias libres**: días, calles y horarios, hoy dentro del mapa. El
   registro es de diciembre de 2022: conviene renovarlo antes.
3. **Permiso de circulación y licencia de conducir**: una guía por trámite,
   hoy dentro de Servicios. El permiso tiene temporada alta hasta marzo.
4. **Centros de salud**: una página con todos, sus direcciones y teléfonos.
5. **Farmacias**: solo si se consigue una fuente oficial de turnos.

## Pendientes técnicos

- El mapa es la página más lenta en celulares (67 a 71 de 100 en Lighthouse;
  las demás medidas, 97 o más). Preconectar con OpenStreetMap no mejoró el
  resultado: hay que cargar el mapa más tarde o repartir su arranque.
- «El Bosque» también es el nombre de una avenida y de un barrio de otras
  comunas: cuando se publique, mirar en Search Console con qué búsquedas
  aparece.

## Resuelto

- `/mapa`, `/telefonos`, `/datos` y otras direcciones sin comuna llevaban a la
  comuna de ejemplo, que tiene datos ficticios. Ahora llevan a la portada,
  donde se elige la comuna.
- El ranking de colegios no declaraba su ruta (`BreadcrumbList`) y el buscador
  repetía la misma descripción en todas las comunas.
