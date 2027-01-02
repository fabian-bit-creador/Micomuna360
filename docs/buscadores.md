# Buscadores: criterios y próximos pasos

Revisión del 29 de diciembre de 2026 sobre las 17 páginas publicadas.

## Criterios

- El título dice qué hay en la página con las palabras de un vecino y nombra
  la comuna. La descripción tiene entre 70 y 165 caracteres.
- Datos estructurados: `WebSite` y `Organization` en la portada, y la ruta
  (`BreadcrumbList`) en cada sección. No se usan `GovernmentOrganization`
  ni otros tipos que hagan pasar el sitio por municipal.
- El buscador interno lleva `noindex`: no tiene contenido propio.
- `micomuna360.vercel.app` redirige a `micomuna360.cl`.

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
- `/mapa`, `/telefonos`, `/datos` y otras direcciones sin comuna redirigen a
  Los Aromos, que tiene datos ficticios. Conviene llevarlas a la portada.
