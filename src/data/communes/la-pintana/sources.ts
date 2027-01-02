import type { DataSource } from "@/types";

/**
 * Registro de fuentes del piloto La Pintana.
 *
 * Espejo legible en docs/fuentes-la-pintana.md. Método de verificación:
 * navegación directa a cada sitio y revisión de su contenido (desde el
 * 2026-09-27; antes, contenido indexado por buscadores). Vigencia: 3 meses
 * para sitios municipales, 6 para nacionales.
 * Nada con status distinto de "verificado" se muestra como vigente. Las leyes,
 * los estudios y los censos ya cerrados no vencen: llevan `validUntil: null`.
 */
export const sources: DataSource[] = [
  {
    id: "lp-muni-home",
    institution: "Municipalidad de La Pintana",
    pageName: "Municipalidad de La Pintana (sitio oficial)",
    description:
      "Sitio oficial: noticias, trámites y direcciones municipales.",
    featured: true,
    url: "https://pintana.cl/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "lp-muni-direcciones",
    institution: "Municipalidad de La Pintana",
    pageName: "Direcciones Municipales",
    description:
      "Direcciones y horarios de las oficinas municipales.",
    featured: false,
    url: "https://pintana.cl/?page_id=7033",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Dirección del edificio consistorial (Avda. Santa Rosa N°12.975) y horarios (L–J 8:30–14:00 y 15:00–17:00 · V 8:30–14:00 y 15:00–16:00) confirmados navegando directo el sitio oficial el 2026-09-27. Revisada el 2026-12-19: el teléfono del Juzgado de Policía Local (22 389 6361) ya no aparece en la página y se retiró del sitio; el resto, sin cambios.",
  },
  {
    id: "lp-muni-tramites",
    institution: "Municipalidad de La Pintana",
    pageName: "Trámites",
    description:
      "Listado oficial de trámites municipales.",
    featured: false,
    url: "https://pintana.cl/?page_id=2460",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "lp-muni-pagos",
    institution: "Municipalidad de La Pintana",
    pageName: "Pagos en línea municipales",
    description:
      "Pago del permiso de circulación y otros pagos municipales.",
    featured: true,
    url: "https://pintana.cl/?page_id=4122",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Permite pagar el permiso de circulación con RUT y patente; el pago ocurre íntegramente en la plataforma municipal. Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "lp-muni-permisos",
    institution: "Municipalidad de La Pintana",
    pageName: "Permisos de circulación",
    description:
      "Requisitos y atención del permiso de circulación.",
    featured: false,
    url: "https://pintana.cl/?page_id=7910",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Requisitos, cálculo del valor, plazo de traslado (48 horas), horario y teléfono de la Dirección de Tránsito para la ficha del trámite. Esta página indica Baldomero Lillo N°1666, mientras la de licencias y el geoportal ubican la Dirección de Tránsito en el N°1966: la ficha enlaza al lugar del directorio (N°1966). Respaldo en docs/fuentes/la-pintana-tramites-2026-10/. Revisada el 2026-12-19: el texto de la página es idéntico al respaldo de octubre.",
  },
  {
    id: "lp-muni-licencias",
    institution: "Municipalidad de La Pintana",
    pageName: "Licencias de conducir (reserva de hora)",
    description:
      "Reserva de hora en línea para licencias de conducir.",
    featured: false,
    url: "https://pintana.cl/?page_id=8115",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "La reserva se realiza en la plataforma externa e-com utilizada por el municipio; los cupos se abren el primer día hábil de cada mes. Requisitos, horarios y advertencias de la ficha del trámite revisados el 2026-10-05 (respaldo en docs/fuentes/la-pintana-tramites-2026-10/). Revisada el 2026-12-19: el texto de la página es idéntico al respaldo de octubre.",
  },
  {
    id: "lp-dideco",
    institution: "DIDECO La Pintana",
    pageName: "DIDECO La Pintana",
    description:
      "Desarrollo comunitario: programas y apoyos sociales.",
    featured: true,
    url: "https://www.dideco.cl/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "lp-deportes",
    institution: "Corporación Municipal de Deportes de La Pintana",
    pageName: "Corporación Municipal de Deportes",
    description:
      "Recintos deportivos, talleres y escuelas deportivas.",
    featured: true,
    url: "https://www.pintanadeportes.cl/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Incluye páginas propias por recinto (Polideportivo, Club de Campo, talleres). Revisada el 2026-12-19: sin cambios. El sitio ya publica la oferta 2027.",
  },
  {
    id: "lp-deportes-recintos",
    institution: "Corporación Municipal de Deportes de La Pintana",
    pageName: "Recintos deportivos (direcciones)",
    description:
      "Direcciones de los recintos deportivos comunales.",
    featured: false,
    url: "https://www.pintanadeportes.cl/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Direcciones de Estadio Municipal, Club de Campo, Polideportivo y Complejo Las Rosas tomadas del contenido del sitio oficial y re-confirmadas navegando directo el 2026-09-27. Horarios y teléfonos no publicados aquí por no estar verificados. Revisada el 2026-12-19 en la ficha de cada recinto: Estadio (Ciudad de México 1589), Club de Campo (Santa Rosa 10812) y Polideportivo (Patagonia 12980) sin cambios. La ficha de Las Rosas dice «Av. Gabriela N° 03521» en el texto y «Gabriela 3343» en su enlace al mapa: se mantiene 3343, que también usan las escuelas; falta confirmarlo con la Corporación.",
  },
  {
    id: "lp-deportes-talleres",
    institution: "Corporación Municipal de Deportes de La Pintana",
    pageName: "Talleres deportivos de barrio",
    description:
      "Listado de talleres en sedes y canchas de barrio: lugar, dirección, días y horario.",
    featured: false,
    url: "https://www.pintanadeportes.cl/",
    publishedAt: null,
    verifiedAt: "2026-12-21",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "32 talleres de barrio del listado de la portada. El 2026-12-21 el listado era idéntico al de septiembre (71 escuelas y talleres); sus escuelas se reemplazan por la oferta 2027 (lp-deportes-escuelas-2027). Se omite el nombre de cada profesor. Respaldo en docs/fuentes/la-pintana-deportes-2026-12/ y ../la-pintana-deportes-2026-09/."
  },
  {
    id: "lp-deportes-escuelas-2027",
    institution: "Corporación Municipal de Deportes de La Pintana",
    pageName: "Escuelas deportivas 2027 (inscripción)",
    description:
      "Fichas de inscripción de cada escuela 2027: días, horario, recinto y dirección.",
    featured: false,
    url: "https://www.pintanadeportes.cl/tienda/",
    publishedAt: null,
    verifiedAt: "2026-12-21",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "26 escuelas 2027 transcritas desde su ficha (43 horarios, porque varias tienen grupos o sábado). La ficha de fútbol femenino juvenil dice «8:00 – 20:00»: se publica 18:00 a 20:00, su horario de 2026 en el mismo lugar y días. No se cargan la natación ni la hidrogimnasia de enero (fechas según selección). Respaldo en docs/fuentes/la-pintana-deportes-2026-12/.",
  },
  {
    id: "lp-deportes-inscripcion",
    institution: "Corporación Municipal de Deportes de La Pintana",
    pageName: "Inscripción a escuelas deportivas",
    description:
      "Inscripción en línea a las escuelas deportivas, por semestre.",
    featured: false,
    url: "https://www.pintanadeportes.cl/productos-categoria/inscripcion-escuelas/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Valores desde $20.000 según categoría, con recargo para quienes viven en otra comuna; la ficha de inscripción pide el Registro Social de Hogares para acreditar residencia. No se publican montos aquí porque varían por escuela. Revisada el 2026-12-19: la inscripción ya muestra las escuelas 2027.",
  },
  {
    id: "lp-deportes-corrida",
    institution: "Corporación Municipal de Deportes de La Pintana",
    pageName: "Corrida Soy Más FIT La Pintana 2026",
    description: "Fecha, lugar, horarios e inscripción de la corrida comunal.",
    featured: false,
    url: "https://www.pintanadeportes.cl/tienda/corrida-soy-mas-fit-la-pintana-2026/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "archivado",
    validUntil: "2026-11-08",
    notes:
      "Domingo 8 de noviembre de 2026, Plaza Cívica, de 8:00 a 13:00 (largadas 10K 10:00 y 3K 10:10). Organizan la Corporación de Deportes y Fundación Soymás. La corrida fue el 8-11-2026; su página ya no existe (revisado el 2026-12-19).",
  },
  {
    id: "lp-cultura-cartelera",
    institution: "Corporación Cultural de La Pintana",
    pageName: "Cartelera del Teatro Municipal",
    description: "Obras y espectáculos con fecha, hora, lugar y entradas.",
    featured: false,
    url: "https://ticket.culturapintana.cl/cartelera/",
    publishedAt: null,
    verifiedAt: "2027-01-01",
    status: "verificado",
    validUntil: "2027-01-31",
    notes:
      "Funciones del 8, 12 y 15 de enero de 2027, leídas en la ficha de cada una; la cartelera no publica otras posteriores. Se revisa cada mes. Respaldo en docs/fuentes/la-pintana-agenda-2027-01/.",
  },
  {
    id: "lp-cultura-instagram",
    institution: "Corporación Cultural de La Pintana",
    pageName: "Instagram de Cultura La Pintana",
    description:
      "Anuncios de funciones y actividades culturales de la comuna.",
    featured: false,
    url: "https://www.instagram.com/culturalapintana/",
    publishedAt: null,
    verifiedAt: "2027-01-01",
    status: "verificado",
    validUntil: "2027-01-31",
    notes:
      "Cuenta enlazada desde culturapintana.cl. «La última escena», 7 de enero de 2027, anunciada el 29-12-2026 junto con Teabrazo Teatro; no figura en la cartelera en línea y el aviso no dice cómo se entra. Se leyeron los 12 videos más recientes, no las publicaciones de solo imagen.",
  },
  {
    id: "cl-teatro-a-mil",
    institution: "Fundación Teatro a Mil",
    pageName: "Festival Teatro a Mil 2027",
    description:
      "Programación del festival, con fecha, lugar y forma de entrada de cada obra.",
    featured: false,
    url: "https://teatroamil.cl/",
    publishedAt: null,
    verifiedAt: "2027-01-01",
    status: "verificado",
    validUntil: "2027-01-31",
    notes:
      "Exit (19 de enero) y Nacahue (21 de enero), gratis según su ficha; el acceso de público está por informarse. La hora de término se calcula con la duración de la ficha. Respaldo en docs/fuentes/la-pintana-agenda-2027-01/.",
  },
  {
    id: "lp-cultura",
    institution: "Corporación Cultural de La Pintana",
    pageName: "Corporación Cultural",
    description:
      "Programación cultural y teatro municipal.",
    featured: true,
    url: "https://www.culturapintana.cl/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "lp-geoportal",
    institution: "Municipalidad de La Pintana",
    pageName: "Geoportal comunal (GeoPintana)",
    description:
      "Datos geoespaciales y visores del territorio comunal.",
    featured: true,
    url: "https://geopintana-lapintana.hub.arcgis.com/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Fuente candidata de coordenadas oficiales para el mapa (etapa P4). Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "lp-muni-salud",
    institution: "Municipalidad de La Pintana",
    pageName: "Centros de Salud Familiar",
    description:
      "Los CESFAM de la comuna: dirección, teléfono, horario y requisitos de inscripción.",
    featured: false,
    url: "https://pintana.cl/?page_id=7115",
    publishedAt: null,
    verifiedAt: "2027-01-02",
    status: "verificado",
    validUntil: "2027-04-02",
    notes:
      "Siete CESFAM con dirección y teléfono. El CESFAM Juan Pablo II figura con la aclaración de que no pertenece a la red municipal, sino a la Red Áncora UC. No se publican nombres ni correos de directivos. Revisada el 2027-01-02: la página, modificada el 2026-11-02, da 2 3327 4472 para el CESFAM Santo Tomás (antes se publicaba 2 3327 4490).",
  },
  {
    id: "lp-muni-salud-servicios",
    institution: "Municipalidad de La Pintana",
    pageName: "Programas y servicios de salud",
    description:
      "COSAM, rehabilitación, unidad oftalmológica, SAPU y SAR: qué atienden, horarios y teléfonos.",
    featured: false,
    url: "https://pintana.cl/?page_id=5229",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Horarios del SAPU y del SAR confirmados aquí. Las direcciones de cada SAPU no figuran en esta página: provienen del geoportal comunal. Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "osm-nominatim",
    institution: "OpenStreetMap",
    pageName: "Nominatim — búsqueda de direcciones",
    description:
      "Ubicación de las direcciones de los talleres deportivos de barrio, para saber en qué sector quedan.",
    featured: false,
    url: "https://nominatim.openstreetmap.org/",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Se ubicaron las 22 direcciones de talleres que no están en un recinto del directorio: 8 al número exacto y 11 por calle, solo cuando la calle entera cae dentro de un mismo sector de GeoPintana. Tres quedan sin sector (dos calles cruzan el límite comunal y una no está en OpenStreetMap). Solo se usa el sector, no se publican las coordenadas. Respaldo en docs/fuentes/la-pintana-deportes-2026-09/sectores-direcciones.json. Revisada el 2026-12-19: el servicio sigue disponible; los sectores asignados no cambian.",
  },
  {
    id: "lp-geo-ferias",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — ferias libres y persas",
    description:
      "Capa pública del geoportal municipal con el tramo de calle, los días, el horario y los puestos de cada feria libre y persa autorizada.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/FERIAS_LIBRES/FeatureServer/1",
    publishedAt: "2022-12-19",
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Capa FERIAS_LIBRES (datos editados el 2022-12-19), basada en el «Diagnóstico de ferias libres y persas» de la Dirección de Desarrollo Económico (2021) y en los decretos 1900/1279 de 2006, 2300/11/1763 de 2020 y 00184/2021. Se publican las 16 ferias libres y 3 persas autorizadas (20 de 46 polígonos: Joaquín Edwards Bello tiene dos circuitos); se excluyen las ampliaciones de cachureo y las zonas que la capa marca como no autorizadas. pintana.cl no publica los días de las ferias, así que no se pudo contrastar con otra fuente municipal. Respaldo en docs/fuentes/la-pintana-ferias-2026-10. Revisada el 2026-12-19: los 20 polígonos autorizados tienen los mismos días, horarios y puestos que en la carga de octubre.",
  },
  {
    id: "lp-geo-territorio",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — sectores y unidades vecinales",
    description:
      "Capas públicas del geoportal municipal con los 12 sectores de la comuna y sus 24 unidades vecinales.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services",
    publishedAt: "2026-06-18",
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Capas usadas: UNIDADES_VECINALES (editada 2026-06-18) y SECTORES_LA_PINTANA (2022-05-17), simplificadas a unos 5 metros. Las superficies de las unidades vecinales suman la de los sectores (30,4 km²). La capa de unidades vecinales asigna la UV 13 al sector Mapuhue, pero esa unidad abarca también Ex Fundo San Antonio y Ex Fundo La Esperanza: el sector se toma siempre de la capa de sectores. Respaldo en docs/fuentes/la-pintana-territorio-2026-09. Revisada el 2026-12-19: la capa sigue con 12 sectores y 24 unidades vecinales.",
  },
  {
    id: "lp-geo-equipamiento",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — capas de equipamiento comunal",
    description:
      "Capas públicas del geoportal municipal con la ubicación de centros de salud, servicios, recintos deportivos y seguridad.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services",
    publishedAt: "2026-09-07",
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Capas usadas: EQUIPAMIENTO_SALUD (editada 2025-11-24), EQUIPAMIENTO_SERVICIOS (2025-12-04), EQUIPAMIENTO_SEGURIDAD (2025-11-20), EQUIPAMIENTO_DEPORTIVO (2026-09-07) y LIMITE_COMUNAL (2025-01-27). Se contrastaron con OpenStreetMap: donde ambos tienen el lugar, la diferencia es de 1 a 125 metros. No se usan capas con datos personales o tributarios (base predial, patentes, catastros sociales). Revisada el 2026-12-19: las capas de equipamiento siguen publicadas.",
  },
  {
    id: "lp-geo-educacion",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — equipamiento educacional",
    description:
      "Capa del geoportal municipal con la dirección y la ubicación de los colegios y jardines infantiles.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/EQUIPAMIENTO_EDUCACIONAL/FeatureServer/0",
    publishedAt: "2025-11-24",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-24",
    notes:
      "Se cruza con el directorio de MINEDUC por el RBD. Las dos ubicaciones difieren entre 3 y 157 metros, salvo la Escuela Especial Vivan los Niños (el punto de MINEDUC está a 3,3 km de su dirección). The Almond School III no figura en la capa. También ubica los 38 jardines infantiles, que se cruzan por su código con la matrícula de MINEDUC. Respaldos en docs/fuentes/la-pintana-colegios-2026-12 y la-pintana-jardines-2026-12.",
  },
  {
    id: "lp-geo-areas-verdes",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — áreas verdes",
    description:
      "Capa pública del geoportal municipal con las plazas, parques y otras áreas verdes de la comuna.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/AREAS_VERDES/FeatureServer/0",
    publishedAt: "2026-11-23",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-03-24",
    notes:
      "353 áreas verdes (406 polígonos, 73,4 hectáreas). Se dejan fuera 80 polígonos: 53 franjas de calle (veredas, bandejones, ciclovías), 17 jardines de edificios y 10 sin nombre. La superficie es la que mide el polígono dibujado: la declarada falta en 5 y en otros 54 difiere más de 50 %. Respaldo en docs/fuentes/la-pintana-areas-verdes-2026-12.",
  },
  {
    id: "lp-geo-servicios",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — comercio y servicios",
    description:
      "Capa pública del geoportal municipal con supermercados, farmacias, bancos, bencineras y otros servicios.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/EQUIPAMIENTO_SERVICIOS/FeatureServer/0",
    publishedAt: "2025-12-04",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-03-24",
    notes:
      "31 locales de los 49 registros; los otros 18 son oficinas municipales, centros comunitarios y Telefónica, que comparte dirección con el Departamento de Salud. No trae horarios. Comparada con OpenStreetMap el 2026-12-24: difieren en la marca de la bencinera de Santa Rosa 10801 (aquí Petrobras, allá Aramco). Respaldo en docs/fuentes/la-pintana-comercio-2026-12.",
  },
  {
    id: "lp-geo-patentes",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — patentes municipales",
    description:
      "Capas públicas del geoportal municipal con las patentes comerciales, de microempresa familiar, de alcoholes e industriales.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services/PATENTES/FeatureServer",
    publishedAt: "2026-06-27",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-03-24",
    notes:
      "2.521 patentes, consultadas solo como conteo por actividad y por sector: la capa trae RUT y nombres de los titulares, que no se descargan ni se guardan. El rubro sale de la primera palabra reconocida en la actividad escrita. Un mismo local puede tener más de una patente. Respaldo en docs/fuentes/la-pintana-comercio-2026-12.",
  },
  {
    id: "lp-geo-calles",
    institution: "Municipalidad de La Pintana",
    pageName: "GeoPintana — calles y poblaciones",
    description:
      "Capas públicas del geoportal municipal con las calles de la comuna, sus nombres anteriores y las poblaciones.",
    featured: false,
    url: "https://services7.arcgis.com/Jc7ZuHKHcN6HGMlG/arcgis/rest/services",
    publishedAt: "2026-12-18",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-24",
    notes:
      "Capas RED_VIAL (2.305 tramos) y POBLACIONES (142 registros), editadas el 2026-12-18. Se muestran 138 poblaciones, villas y condominios: los otros 4 registros no tienen viviendas (tres parcelaciones y un condominio industrial). A los nombres se les agregan las tildes. Los temas de las calles son una lectura de MiComuna360. Respaldo en docs/fuentes/la-pintana-historia-2026-12.",
  },
  {
    id: "osm-la-pintana",
    institution: "OpenStreetMap",
    pageName: "OpenStreetMap — La Pintana",
    description:
      "Mapa abierto y colaborativo. Se usa como mapa base y, solo cuando el geoportal no tiene el lugar, como fuente de coordenadas.",
    featured: false,
    url: "https://www.openstreetmap.org/way/1036662021",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes:
      "Coordenadas del Polideportivo de La Pintana (way 1036662021, con dirección Patagonia 12980, la misma que publica la Corporación de Deportes). Datos © colaboradores de OpenStreetMap, licencia ODbL.",
  },
  {
    id: "cl-sinim",
    institution: "SUBDERE — Sistema Nacional de Información Municipal (SINIM)",
    pageName: "SINIM — Datos municipales",
    description:
      "Indicadores oficiales de todos los municipios del país: salud, educación, finanzas y caracterización comunal.",
    featured: false,
    url: "https://datos.sinim.gov.cl/datos_municipales.php",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes:
      "Descarga del 2026-09-27, Región Metropolitana completa (52 comunas), años 2017–2025. Variables: ITPC, ISOC001, ISAL005, ISAL23, IADM75 e IADM74; los montos con el factor de actualización de SINIM (pesos de diciembre de 2025). Los datos de educación municipal no se usan porque dejaron de ser válidos tras el traspaso al SLEP.",
  },
  {
    id: "cl-mineduc-matricula",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Resumen de matrícula por establecimiento educacional",
    description:
      "Matrícula oficial de cada colegio del país, con su dependencia, al 30 de abril de cada año.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/resumen-de-matricula-por-establecimiento-educacional/",
    publishedAt: "2026-10-16",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Archivos 2020 a 2026. Se suman solo establecimientos en funcionamiento. Desde 2025 los establecimientos públicos de la comuna figuran bajo el SLEP Del Pino. El archivo sale una vez al año.",
  },
  {
    id: "cl-mineduc-directorio",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Directorio oficial de establecimientos educacionales",
    description:
      "Lista oficial de colegios del país, con su dependencia, niveles y mensualidad, al 30 de abril de cada año.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/directorio-de-establecimientos-educacionales/",
    publishedAt: "2026-10-13",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Directorio 2026: 68 colegios de la comuna en funcionamiento y con estudiantes, con sus especialidades técnicas, convenio de integración (PIE) y participación en el PACE. No se publica el RUT del sostenedor. Respaldo en docs/fuentes/la-pintana-colegios-2026-12.",
  },
  {
    id: "cl-mineduc-parvularia",
    institution: "Ministerio de Educación",
    pageName: "Matrícula en educación parvularia 2025",
    description:
      "Datos abiertos con los jardines infantiles y salas cuna de todo el país y cuántos niños y niñas atienden.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/resumen-de-matricula-en-educacion-parvularia-por-establecimiento-educacional/",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-24",
    notes:
      "Archivo de febrero de 2026, con datos al 31 de agosto de 2025. Se publican 38 jardines: 23 de JUNJI y 15 de Integra. La columna de comuna trae seis errores en Integra, corregidos con el código del jardín y la capa municipal. Respaldo en docs/fuentes/la-pintana-jardines-2026-12.",
  },
  {
    id: "dtpm-gtfs",
    institution: "Directorio de Transporte Público Metropolitano",
    pageName: "Paraderos y recorridos de Red Movilidad",
    description:
      "Programa oficial del transporte público de Santiago (GTFS), con los paraderos y los recorridos que se detienen en cada uno.",
    featured: false,
    url: "https://www.dtpm.cl/index.php/noticias/gtfs-vigente",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-01-31",
    notes:
      "Versión que rige desde el 2026-12-26 hasta el 2027-01-31: 391 paraderos dentro de la comuna y 59 recorridos. Los horarios no se publican: cada paradero enlaza a «¿Cuándo llega?» de Red. El archivo no informa accesibilidad de los paraderos. Respaldo en docs/fuentes/la-pintana-paraderos-2026-12.",
  },
  {
    id: "cl-agencia-simce",
    institution: "Agencia de Calidad de la Educación",
    pageName: "Resultados Simce e indicadores de desarrollo personal y social",
    description:
      "Resultados Simce por colegio, comuna y región, con su comparación oficial entre colegios de alumnado similar.",
    featured: false,
    url: "https://informacionestadistica.agenciaeducacion.cl/",
    publishedAt: "2026-09-02",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-09-30",
    notes:
      "Bases públicas por establecimiento 2023, 2024 y 2025 (4° básico, 8° básico y 2° medio). Solo promedios oficiales; sin resultados de estudiantes. El análisis del sitio es propio y no compromete a la Agencia. Respaldo en docs/fuentes/la-pintana-resultados-escolares-2026-12.",
  },
  {
    id: "cl-mineduc-rendimiento",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Rendimiento, asistencia, docentes y SNED por establecimiento",
    description:
      "Aprobación, retiro y asistencia de cada colegio, sus docentes, estudiantes prioritarios y reconocimiento SNED.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/resumen-de-rendimiento-por-unidad-educativa/",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Rendimiento y asistencia 2025, estudiantes prioritarios 2025, docentes de aula 2026 y SNED 2026-2027. Respaldo en docs/fuentes/la-pintana-resultados-escolares-2026-12.",
  },
  {
    id: "cl-mineduc-paes",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Pruebas de admisión a la educación superior (PAES 2026)",
    description:
      "Puntajes de la PAES del proceso de admisión 2026 y quiénes quedaron habilitados para postular.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/pruebas-de-admision-a-la-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-08-31",
    notes:
      "Aplicación regular. Promedio de Competencia Lectora y Matemática 1 de quienes egresaron en 2025, solo en colegios con 10 o más. Los datos por estudiante no se guardan ni se publican. Respaldo en docs/fuentes/la-pintana-egresados-2026-12.",
  },
  {
    id: "cl-mineduc-egresados",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Notas y egresados de enseñanza media",
    description:
      "Registro oficial de quienes egresan cada año de 4° medio, con su colegio y tipo de enseñanza.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/notas-y-egresados-de-ensenanza-media/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Egresados de 2022 a 2025 (archivos de mayo de 2026). Se une con la matrícula de educación superior por un identificador enmascarado; ninguna fila de estudiantes se guarda. Respaldo en docs/fuentes/la-pintana-egresados-2026-12.",
  },
  {
    id: "cl-mineduc-matricula-superior",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Matrícula en educación superior",
    description:
      "Estudiantes de universidades, institutos profesionales y centros de formación técnica de cada año.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/matricula-en-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-09-30",
    notes:
      "Matrícula de pregrado de 2023 a 2026 (archivos de septiembre de 2026). Dice cuántos egresados siguieron estudiando al año siguiente, dónde, en qué área y si seguían un año después. INACAP informa su centro de formación técnica como instituto desde 2026: por eso ambos se muestran juntos.",
  },
  {
    id: "cl-mineduc-titulados-tp",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Practicantes y titulados técnico-profesional",
    description:
      "Quiénes obtienen cada año su título de técnico de nivel medio y dónde hicieron su práctica.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/practicantes-y-titulados-tecnico-profesional/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Titulados de 2024 y 2025. Para «Después de 4° medio» se cuentan los egresados técnicos que se titularon al año siguiente de salir del colegio (docs/fuentes/la-pintana-egresados-2026-12/). Para las prácticas, 1.776 titulados en 424 empresas e instituciones: se nombra solo a las que recibieron a tres estudiantes o más de un colegio, nunca a personas, y las prácticas en el propio colegio se cuentan aparte (docs/fuentes/la-pintana-tecnicos-2026-12/).",
  },
  {
    id: "cl-mineduc-becas",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Asignación de becas y créditos en educación superior",
    description:
      "Quiénes estudian con gratuidad, becas o créditos del Estado.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/asignaciones-de-becas-y-creditos-en-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Asignación 2025. Se usa solo para saber qué parte de quienes egresaron en 2024 y entraron en 2025 estudió con gratuidad.",
  },
  {
    id: "cl-sies-acceso",
    institution:
      "Servicio de Información de Educación Superior (SIES), de la Subsecretaría de Educación Superior",
    pageName: "Informe de Acceso a la Educación Superior 2026",
    description:
      "Informe oficial con la proporción de egresados que entra a la educación superior al año siguiente.",
    featured: false,
    url: "https://www.mifuturo.cl/informe-acceso-a-educacion-superior/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Informe de octubre de 2026. No trae cifras por colegio ni por comuna: de aquí salen el método (acceso inmediato) y la cifra nacional con que se contrasta el cálculo. El sitio da 56,5 % para los jóvenes que egresaron en 2025 y el informe, 57,0 %.",
  },
  {
    id: "cl-demre-calendario",
    institution: "DEMRE, Universidad de Chile",
    pageName: "Calendario del proceso de admisión 2027",
    description:
      "Fechas oficiales de resultados de la PAES, postulación, selección y matrícula en las universidades.",
    featured: false,
    url: "https://demre.cl/calendario/calendario-proceso-2027",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-01-28",
    notes:
      "Las horas son de Chile continental. Al pasar cada fecha deja de mostrarse. Hay que cargar el calendario 2028 cuando el DEMRE lo publique.",
  },
  {
    id: "cl-mineduc-acceso",
    institution: "Ministerio de Educación (MINEDUC)",
    pageName: "Admisión centralizada a las universidades",
    description:
      "Qué se necesita para postular a las universidades del sistema centralizado en la admisión 2027.",
    featured: false,
    url: "https://acceso.mineduc.cl/postulacioncentralizada/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-01-28",
    notes:
      "Promedio de 458 puntos entre Competencia Lectora y Matemática 1, o notas en el 10 % superior de la promoción; una prueba electiva; y Matemática 2 en algunas carreras. La página del DEMRE para postular dice lo mismo (demre.cl, «Paso 1: Datos académicos»).",
  },
  {
    id: "cl-agencia-categoria",
    institution: "Agencia de Calidad de la Educación",
    pageName: "Categoría de Desempeño 2026",
    description:
      "Cómo evalúa la Agencia a cada colegio: Alto, Medio, Medio-Bajo o Insuficiente, según lo esperado para su contexto.",
    featured: false,
    url: "https://www.agenciaeducacion.cl/categoria_desempeno/",
    publishedAt: "2026-12-09",
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-12-31",
    notes:
      "Categorías de los 68 colegios, leídas una por una en el buscador público de la Agencia: 45 de enseñanza básica y 23 de media. 20 colegios no tienen categoría. No se usa la de 2020, que repite la de 2019 por la pandemia. Respaldo en docs/fuentes/la-pintana-categoria-2026-12.",
  },
  {
    id: "cl-agencia-categoria-pais",
    institution: "Agencia de Calidad de la Educación",
    pageName: "Resultados nacionales de la Categoría de Desempeño 2026",
    description:
      "Cuántos establecimientos del país subieron, se mantuvieron o bajaron de categoría entre 2019 y 2026.",
    featured: false,
    url: "https://www.agenciaeducacion.cl/mineduc-relanza-el-sistema-de-aseguramiento-de-la-calidad-y-presenta-resultados-de-la-categoria-de-desempeno-2026/",
    publishedAt: "2026-12-09",
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: null,
    notes:
      "Cifras del país por enseñanza. Las de La Pintana las cuenta MiComuna360 con el mismo criterio: colegios con categoría en 2019 y en 2026.",
  },
  {
    id: "cl-mineduc-sae",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Sistema de Admisión Escolar (SAE)",
    description:
      "Cupos que ofreció cada colegio, cuántos estudiantes postularon y cuántos entraron.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/sistema-de-admision-escolar-sae/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-04-30",
    notes:
      "Postulación hecha en 2025 para el año escolar 2026, la última publicada; la de 2027 suele salir entre marzo y abril. Solo totales por colegio y curso: ninguna fila de estudiantes. No se restan los admitidos de los cupos, porque hay cupos reservados; se publica la oferta oficial del período complementario. Respaldo en docs/fuentes/la-pintana-cupos-2026-12.",
  },
  {
    id: "cl-mineduc-anotate",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Registro público digital: Anótate en la Lista",
    description:
      "Cuántos estudiantes pidieron cupo fuera de plazo en cada colegio y cuántos lo consiguieron.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/registro-publico-digital-anotate-en-la-lista/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-04-30",
    notes:
      "Solicitudes para el año escolar 2025, el último publicado. «Consiguió cupo» es la familia que aceptó el que le ofrecieron. Un estudiante puede estar en la lista de varios colegios. Solo totales por colegio y curso.",
  },
  {
    id: "cl-mineduc-matricula-cursos",
    institution: "Ministerio de Educación — Datos Abiertos",
    pageName: "Matrícula por estudiante 2026",
    description:
      "Cursos, estudiantes por curso, jornada y cursos duales de cada colegio.",
    featured: false,
    url: "https://datosabiertos.mineduc.cl/matricula-por-estudiante-2/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-11-30",
    notes:
      "Matrícula al 30 de abril de 2026; suma 31.849 estudiantes, igual que la publicada por colegio. La base viene sin nombres y aquí solo se guardan totales. La jornada coincide con la vitrina de admisión en 499 cursos y difiere en 32: se usa la de la matrícula.",
  },
  {
    id: "cl-mineduc-vitrina",
    institution: "Ministerio de Educación",
    pageName: "Vitrina de establecimientos, admisión 2027",
    description:
      "Lo que cada colegio declara de sí mismo: deportes, talleres, idiomas, apoyos, instalaciones y orientación religiosa.",
    featured: false,
    url: "https://admision.mineduc.cl/vitrina-vue/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-07-31",
    notes:
      "48 de los 68 colegios tienen ficha; el resto son escuelas especiales o de adultos. La información la entrega cada colegio. La vitrina no muestra los cupos de 2027. Los sitios web se publican solo si abren y son del colegio: tres de los declarados llevan hoy a páginas de apuestas.",
  },
  {
    id: "cl-mineduc-anotate-2027",
    institution: "Ministerio de Educación — Sistema de Admisión Escolar",
    pageName: "¿Qué es Anótate en la Lista?",
    description: "Cómo pedir un cupo para 2027 una vez cerrada la postulación.",
    featured: false,
    url: "https://www.sistemadeadmisionescolar.cl/que_es_anotate_en_la_lista.html",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "Abierta en la Región Metropolitana desde el 18 de diciembre de 2026. Cuando se anuncie la admisión 2028 hay que reemplazar estos pasos por las fechas nuevas.",
  },
  {
    id: "cl-inacap-articulacion",
    institution: "INACAP",
    pageName: "Articulación directa, admisión 2027",
    description:
      "Colegios técnicos cuyos egresados entran a carreras afines con ramos reconocidos.",
    featured: false,
    url: "https://portal.inacap.cl/admision/articulacion/articulacion-directa",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "10 de los 14 colegios técnicos de la comuna están en la lista. Pide haber egresado en 2025 o 2026, notas de enseñanza media sobre 5,0 y no haber reprobado asignaturas de la especialidad, Lenguaje ni Matemática.",
  },
  {
    id: "cl-duoc-articulacion",
    institution: "Duoc UC",
    pageName:
      "Acuerdo de articulación con el Ministerio de Educación, admisión 2027",
    description:
      "Colegios técnicos cuyos egresados pueden reconocer tres ramos en carreras afines.",
    featured: false,
    url: "https://www.duoc.cl/articulacion-acuerdo-articulacion-mineduc/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "5 de los 14 colegios técnicos de la comuna. Pide haber egresado en 2025 o 2026, notas de enseñanza media sobre 5,0 y no haber reprobado módulos.",
  },
  {
    id: "cl-slep-del-pino-dual",
    institution: "Servicio Local de Educación Pública Del Pino",
    pageName: "Avanzamos en educación técnico-profesional de calidad",
    description:
      "Anuncio de los nuevos liceos duales, entre ellos el Mariano Latorre.",
    featured: false,
    url: "https://slepdelpino.gob.cl/servicio-local-el-pino/servicio-local-del-pino/avanzamos-en-educacion-tecnico-profesional-de-calidad/",
    publishedAt: "2025-12-17",
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Anuncia que la educación dual parte en 2026. La matrícula de abril de 2026 aún no registra cursos duales en el Mariano Latorre.",
  },
  {
    id: "cl-beleneduca-caro",
    institution: "Colegio Cardenal José María Caro, Fundación Belén Educa",
    pageName: "Admisión",
    description: "Lo que el colegio cuenta de su enseñanza técnica.",
    featured: false,
    url: "https://www.beleneduca.cl/colegiocardenalcaro/admision.php",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes: "Página sin fecha.",
  },
  {
    id: "cl-beleneduca-voluntariado",
    institution: "Fundación Belén Educa",
    pageName: "Voluntariado",
    description:
      "Tutorías y charlas de empresas en los colegios de la fundación.",
    featured: false,
    url: "https://www.beleneduca.cl/voluntariado.php",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Página sin fecha; las cifras que trae son de 2018 y no se publican.",
  },
  {
    id: "cl-nocedal-memoria",
    institution: "Fundación Nocedal",
    pageName: "Memoria 2025",
    description: "Lo que hicieron en 2025 los colegios Nocedal y Almendral.",
    featured: false,
    url: "https://nocedal.cl/memoria/2025/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: null,
    notes:
      "Las 47 prácticas en 25 empresas que cita la memoria son del Colegio PuenteMaipo, de Puente Alto: no se publican aquí.",
  },
  {
    id: "cl-coreduc-ssb",
    institution: "Liceo Sergio Silva Bascuñán, COREDUC",
    pageName: "Especialidades",
    description:
      "Empresas que el liceo nombra como colaboradoras de sus especialidades.",
    featured: false,
    url: "https://www.coreduc.cl/ssb/especialidades/",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes: "Página sin fecha. La lista completa está en el sitio del liceo.",
  },
  {
    id: "cl-maristas-practicas",
    institution: "Colegio Marista Marcelino Champagnat",
    pageName: "Prácticas profesionales",
    description: "Cómo organiza el colegio las prácticas de sus estudiantes.",
    featured: false,
    url: "https://www.cmch.maristas.cl/especialidades/practicas",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes: "Página sin fecha.",
  },
  {
    id: "cl-ingles-reglamento",
    institution: "Colegio Polivalente Inglés",
    pageName: "Reglamento de práctica profesional y titulación",
    description: "Quién busca la empresa y cuántas horas dura la práctica.",
    featured: false,
    url: "https://colegiopolivalenteingles.cl/wp-content/uploads/2021/08/Reglamento-de-Practic-Profesional-Colegio-Ingles-2019.1.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes: "Reglamento de 2019, el último publicado en su sitio.",
  },
  {
    id: "lp-plan-salud",
    institution: "Municipalidad de La Pintana",
    pageName: "Plan Comunal de Salud 2026-2028",
    description:
      "Convenios de los centros de salud con colegios e instituciones que forman técnicos y profesionales.",
    featured: false,
    url: "https://pintana.cl/wp-content/uploads/2025/11/PCS-2026-2028-FINAL.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Tabla «Convenios asistenciales docentes vigentes en el año 2025»: nombra a los colegios Jorge Huneeus Zegers y Nueva Nazaret.",
  },
  {
    id: "cl-chileatiende-gratuidad",
    institution: "ChileAtiende",
    pageName: "Gratuidad en la educación superior",
    description:
      "Requisitos de la gratuidad y fechas de sus resultados para la admisión 2027.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/43203-gratuidad-en-la-educacion-superior",
    publishedAt: "2026-12-17",
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-03-23",
    notes:
      "Preselección el 14 de enero y asignación el 9 de marzo de 2027, igual que en las fichas de la Beca Bicentenario y del Fondo Solidario. La prensa de octubre daba un día más (15 de enero y 10 de marzo): se usa la ficha oficial, que es posterior. No hay fechas oficiales del segundo período.",
  },
  {
    id: "cl-chileatiende-pace",
    institution: "ChileAtiende",
    pageName: "Programa de Acceso a la Educación Superior (PACE)",
    description:
      "Cómo funciona el programa que acompaña a estudiantes de liceos públicos y les reserva cupos.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/fichas/36618-programa-de-acceso-a-la-educacion-superior-pace",
    publishedAt: null,
    verifiedAt: "2026-12-26",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Describe los criterios de la admisión 2026 y 2027. Qué colegios participan sale del directorio de MINEDUC 2026.",
  },
  {
    id: "bcn-reporte-comunal",
    institution: "Biblioteca del Congreso Nacional",
    pageName: "Reporte comunal 2026",
    description:
      "Resumen oficial de cada comuna: Censo 2024, pobreza, educación y finanzas municipales de SINIM.",
    featured: false,
    url: "https://www.bcn.cl/siit/reportescomunales/comunas_v.html?anno=2026&idcom=13112",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "Finanzas municipales 2023–2025 de las 52 comunas de la región (la BCN cita a SINIM) y población de los censos 2017 y 2024. Respaldo en docs/fuentes/la-pintana-balance-2026-12.",
  },
  {
    id: "cl-mds-pobreza",
    institution: "Ministerio de Desarrollo Social y Familia",
    pageName: "Estimaciones comunales de pobreza 2024",
    description:
      "Pobreza por ingresos y multidimensional de cada comuna, estimada con la CASEN 2024.",
    featured: false,
    url: "https://observatorio.ministeriodesarrollosocial.gob.cl/pobreza-comunal",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-12-31",
    notes:
      "Estimación de área pequeña (SAE) con su intervalo. El ministerio advierte que no es comparable entre años. Respaldo en docs/fuentes/la-pintana-balance-2026-12.",
  },
  {
    id: "cl-sii-empresas",
    institution: "Servicio de Impuestos Internos",
    pageName: "Estadísticas de empresas por comuna",
    description:
      "Empresas, ventas y trabajadores dependientes por comuna.",
    featured: false,
    url: "https://www.sii.cl/sobre_el_sii/estadisticas_de_empresas.html",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-10-31",
    notes:
      "Año comercial 2025. Cada empresa cuenta en la comuna de su casa matriz, aunque trabaje en otra. Respaldo en docs/fuentes/la-pintana-balance-2026-12.",
  },
  {
    id: "cl-ine-conmutacion",
    institution: "Instituto Nacional de Estadísticas",
    pageName: "Conmutación laboral, censos 2002 y 2024",
    description:
      "Cuántas personas trabajan en una comuna distinta de la que viven.",
    featured: false,
    url: "https://conmutacion-laboral.ine.gob.cl",
    publishedAt: "2026-11-16",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-12-31",
    notes:
      "Área Metropolitana de Santiago. Respaldo en docs/fuentes/la-pintana-balance-2026-12.",
  },
  {
    id: "cl-ine-ene-rm",
    institution: "Instituto Nacional de Estadísticas",
    pageName: "Empleo en la Región Metropolitana, agosto-octubre 2026",
    description:
      "Boletín regional de empleo, con la tasa de ocupación informal.",
    featured: false,
    url: "https://www.ine.gob.cl/docs/default-source/ocupacion-y-desocupacion/boletines/2026/rm/ene-rm-125.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-03-31",
    notes:
      "Ocupación informal: 24,0 % en la región. No existe una cifra oficial por comuna.",
  },
  {
    id: "cl-sii-territorial",
    institution: "Servicio de Impuestos Internos",
    pageName: "Minuta sobre el impuesto territorial (2025)",
    description:
      "Cuántas propiedades del país pagan contribuciones y cuántas están exentas.",
    featured: false,
    url: "https://www.sii.cl/noticias/2025/minuta_impuesto_territorial.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-30",
    notes:
      "El 77 % de las viviendas del país está exento de contribuciones (antes del reavalúo de 2026). No hay cifra oficial por comuna.",
  },
  {
    id: "cl-chileatiende",
    institution: "ChileAtiende (Gobierno de Chile)",
    pageName: "ChileAtiende",
    description:
      "Trámites y beneficios del Estado de Chile.",
    featured: true,
    url: "https://www.chileatiende.gob.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes: null,
  },
  {
    id: "cl-registro-social",
    institution: "Ministerio de Desarrollo Social y Familia",
    pageName: "Registro Social de Hogares",
    description:
      "Registro Social de Hogares: puerta de entrada a los beneficios del Estado.",
    featured: false,
    url: "https://www.registrosocial.gob.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes: null,
  },
  {
    id: "cl-portal-transparencia",
    institution: "Consejo para la Transparencia",
    pageName: "Portal de Transparencia del Estado",
    description:
      "Portal general de Transparencia del Estado.",
    featured: false,
    url: "https://www.portaltransparencia.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes:
      "Punto de entrada a la Transparencia Activa municipal. El enlace directo a la ficha de La Pintana está en lp-transparencia-directa.",
  },
  {
    id: "lp-ta-estados-financieros",
    institution: "Municipalidad de La Pintana",
    pageName: "Estados financieros — Transparencia Activa",
    description:
      "Balance, estado de resultado y situación presupuestaria del ejercicio contable 2025.",
    featured: false,
    url: "https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU124",
    publishedAt: "2026-03-16",
    verifiedAt: "2026-09-04",
    status: "verificado",
    validUntil: "2027-03-16",
    notes:
      "Índice de 6 documentos del ejercicio 2025 descargado en CSV desde la Transparencia Activa municipal por el responsable del proyecto. Los archivos se alojan en cloud.pintana.cl. MiComuna360 enlaza los documentos, no reproduce su contenido.",
  },
  {
    id: "lp-ta-indice-ejecucion-2026",
    institution: "Municipalidad de La Pintana",
    pageName: "Balances de ejecución presupuestaria 2026 — Transparencia Activa",
    description:
      "Informes mensuales de ingresos y gastos de enero a julio de 2026, áreas municipal y salud.",
    featured: false,
    url: "https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU124",
    publishedAt: "2026-08-14",
    verifiedAt: "2026-09-04",
    status: "verificado",
    validUntil: "2027-03-04",
    notes:
      "Inventario de 28 documentos (14 municipales y 14 de salud) normalizado desde los CSV del portal. Las cifras de ejecución se leyeron de los informes de junio (ver lp-ta-ejecucion-junio-2026); el resto se publica como enlace.",
  },
  {
    id: "lp-ta-ejecucion-junio-2026",
    institution: "Municipalidad de La Pintana",
    pageName:
      "Balances presupuestarios de gastos e ingresos al 30 de junio de 2026",
    description:
      "Presupuesto inicial y vigente, lo comprometido y lo pagado por subtítulo, áreas municipal y salud.",
    featured: false,
    url: "https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU124",
    publishedAt: "2026-07-07",
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes:
      "Cuatro PDF escaneados descargados de Transparencia Activa. Se transcribieron las filas de total, subtítulo y tres ítems clave (en miles de pesos) y se verificaron contra el propio informe: saldo impreso fila por fila, suma de subtítulos contra el total (±1 mil pesos por redondeo), continuidad mayo–junio y cruce entre el aporte municipal a salud y lo recibido por salud. No se usa la columna «devengado» de gastos porque no calza entre informes consecutivos.",
  },
  {
    id: "lp-ta-balance-julio-2026",
    institution: "Municipalidad de La Pintana",
    pageName:
      "Balance de comprobación y saldos, julio 2026, área municipal",
    description:
      "Balance contable de partida doble con 109 cuentas del mes de julio de 2026.",
    featured: false,
    url: "https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU124",
    publishedAt: null,
    verifiedAt: "2026-09-04",
    status: "verificado",
    validUntil: "2027-03-04",
    notes:
      "Extracción de 109 filas conciliada contra los seis totales impresos en el PDF original. Sus totales no equivalen a presupuesto, gasto ejecutado ni pagos. Algunos nombres de cuenta vienen truncados en el origen y se conservan tal cual.",
  },
  {
    id: "lp-ta-pasivos-julio-2026",
    institution: "Municipalidad de La Pintana",
    pageName: "Informe de pasivos, julio 2026, área municipal",
    description:
      "Montos por cuenta registrados en el informe de pasivos del mes de julio de 2026.",
    featured: false,
    url: "https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU124",
    publishedAt: null,
    verifiedAt: "2026-09-04",
    status: "pendiente",
    validUntil: null,
    notes:
      "PENDIENTE DE CLASIFICACIÓN: el informe incluye 58 cuentas con prefijo 215 y 9 con prefijo 115, que son familias contables distintas. La suma mecánica de ambas no es un indicador válido y falta confirmar la clasificación oficial de cada familia.",
  },
  {
    id: "cl-bne",
    institution: "Bolsa Nacional de Empleo",
    pageName: "Bolsa Nacional de Empleo",
    description: "Plataforma pública de ofertas de trabajo del Estado.",
    featured: false,
    url: "https://www.bne.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-20",
    status: "verificado",
    validUntil: "2027-03-20",
    notes: null,
  },
  {
    id: "cl-sence",
    institution: "SENCE",
    pageName: "SENCE — Personas",
    description: "Cursos y capacitación gratuita financiada por el Estado.",
    featured: false,
    url: "https://www.sence.gob.cl/personas",
    publishedAt: null,
    verifiedAt: "2026-09-20",
    status: "verificado",
    validUntil: "2027-03-20",
    notes: null,
  },
  {
    id: "cl-sercotec",
    institution: "SERCOTEC",
    pageName: "SERCOTEC",
    description: "Fondos y asesorías para emprendedores y pequeñas empresas.",
    featured: false,
    url: "https://www.sercotec.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-20",
    status: "verificado",
    validUntil: "2027-03-20",
    notes: null,
  },
  {
    id: "cl-consejo-transparencia",
    institution: "Consejo para la Transparencia",
    pageName: "Consejo para la Transparencia",
    description:
      "Organismo que fiscaliza la Ley de Transparencia y resuelve los reclamos (amparos) de los ciudadanos.",
    featured: false,
    url: "https://www.consejotransparencia.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-04",
    status: "verificado",
    validUntil: "2027-03-04",
    notes:
      "Fuente de los plazos del derecho de acceso a la información (Ley 20.285): respuesta en 20 días hábiles, prórroga excepcional de 10 y amparo dentro de 15 días hábiles.",
  },
  {
    id: "lp-transparencia-directa",
    institution: "Municipalidad de La Pintana",
    pageName: "Transparencia Activa municipal",
    description:
      "Transparencia Activa de la Municipalidad: dotación, contratos y presupuesto.",
    featured: true,
    url: "https://www.portaltransparencia.cl/PortalPdT/pdtta?codOrganismo=MU124",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Enlace directo obtenido desde el acceso «Ley de Transparencia» del sitio oficial pintana.cl (verificado por el responsable del proyecto). Revisada el 2026-12-19: la ficha responde (el portal rechaza accesos automáticos sin navegador).",
  },
  {
    id: "lp-seguridad-humana",
    institution: "Municipalidad de La Pintana",
    pageName: "Dirección de Seguridad Humana",
    description: "Programas de seguridad comunal, con sus teléfonos y direcciones.",
    featured: false,
    url: "https://pintana.cl/?page_id=7825",
    publishedAt: null,
    verifiedAt: "2026-12-19",
    status: "verificado",
    validUntil: "2027-03-19",
    notes:
      "Seguridad pública comunal 1441 y orientación a víctimas 2 2389 6883. Se omiten nombres, correos personales y los celulares de programas especializados. Revisada el 2026-12-19: sin cambios.",
  },
  {
    id: "cl-minsal-salud-responde",
    institution: "Ministerio de Salud",
    pageName: "Salud Responde",
    description: "Línea de orientación en salud del Ministerio de Salud.",
    featured: false,
    url: "https://saludresponde.minsal.cl/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes: "Número 600 360 7777 publicado en el pie del sitio oficial.",
  },
  {
    id: "cl-minsal-4141",
    institution: "Ministerio de Salud",
    pageName: "Línea de Prevención del Suicidio *4141",
    description: "Apoyo profesional gratuito y confidencial, 24 horas.",
    featured: false,
    url: "https://www.minsal.cl/prevencion-del-suicidio/",
    publishedAt: null,
    verifiedAt: "2026-09-27",
    status: "verificado",
    validUntil: "2027-03-27",
    notes:
      "Nota oficial del Día Mundial para la Prevención del Suicidio: gratuita, confidencial, 24 horas, todos los días.",
  },
  {
    id: "cl-emergencias",
    institution: "SAMU, Bomberos, Carabineros y PDI",
    pageName: "Números de emergencia 131, 132, 133 y 134",
    description: "Números nacionales de emergencia.",
    featured: false,
    url: "https://www.chileatiende.gob.cl/",
    publishedAt: null,
    verifiedAt: "2026-10-03",
    status: "verificado",
    validUntil: "2027-04-03",
    notes:
      "Números nacionales de uso general. Confirmados el 2026-10-03 por el equipo de MiComuna360 desde Chile: carabineros.cl, bomberos.cl y chileatiende.gob.cl rechazan conexiones desde fuera del país, así que no se pueden revisar de forma automática.",
  },
  {
    id: "lp-muni-historia",
    institution: "Municipalidad de La Pintana",
    pageName: "Nuestra comuna: historia",
    description:
      "Reseña histórica que publica el municipio en su sitio.",
    featured: false,
    url: "https://pintana.cl/?page_id=3557",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-06-24",
    notes:
      "La reseña no cita documentos. Ubica el origen de San Rafael en los años 40 y el Ministerio de Vivienda, en los 60: el sitio muestra las dos versiones.",
  },
  {
    id: "cl-minvu-poblamiento",
    institution: "Ministerio de Vivienda y Urbanismo",
    pageName: "Memoria explicativa La Platina (MPRMS-117)",
    description:
      "Documento del plan regulador metropolitano con la historia del poblamiento de La Pintana y un plano por etapas.",
    featured: false,
    url: "https://eae.mma.gob.cl/storage/documents/04_Anteproyecto_MPRMS-117_La_Platina.pdf.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "Junio de 2018. Sección 3.1 y Figura 4, «Etapas del Poblamiento Comuna de La Pintana» (SEREMI MINVU RM, 2008). La etapa de cada población se lee del color del plano, con 19 a 51 metros de diferencia al calzarlo con el mapa. Respaldo en docs/fuentes/la-pintana-historia-2026-12.",
  },
  {
    id: "cl-huertos-obreros",
    institution: "Revista Mundo Agrario",
    pageName: "Los huertos obreros y la agricultura familiar, 1930-1945",
    description:
      "Estudio académico sobre los huertos obreros de Santiago, con la historia de la Cooperativa José Maza.",
    featured: false,
    url: "https://doi.org/10.24215/15155994e095",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "Yáñez Andrade y Deichler, Mundo Agrario 19 (42), diciembre de 2018. Licencia CC BY-NC-SA 4.0; aquí se resume con palabras propias.",
  },
  {
    id: "cl-dfl-1981",
    institution: "Biblioteca del Congreso Nacional",
    pageName: "DFL 1-3.260 de 1981, que crea la comuna",
    description:
      "Decreto con fuerza de ley que crea la comuna de La Pintana y fija sus límites.",
    featured: false,
    url: "https://www.bcn.cl/leychile/navegar?idNorma=3396",
    publishedAt: "1981-03-17",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "Promulgado el 9 de marzo de 1981 y publicado el 17. La comuna toma el área de La Granja al sur de la calle Venancia Leiva.",
  },
  {
    id: "cl-dfl-1984",
    institution: "Biblioteca del Congreso Nacional",
    pageName: "DFL 1-18.294 de 1984, que establece la municipalidad",
    description:
      "Decreto con fuerza de ley que establece la Municipalidad de La Pintana y su planta.",
    featured: false,
    url: "https://www.bcn.cl/leychile/navegar?idNorma=125937",
    publishedAt: "1984-10-17",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "La municipalidad parte cuando asume el alcalde, dentro de 120 días. No se encontró una fuente oficial con la fecha exacta.",
  },
  {
    id: "cl-censos-1982-2002",
    institution: "Biblioteca Nacional — Memoria Chilena",
    pageName: "Población censada por ciudades, 1952-2002",
    description:
      "Tabla con la población de cada comuna del Gran Santiago en los censos de 1982, 1992 y 2002.",
    featured: false,
    url: "https://www.memoriachilena.gob.cl/archivos2/pdfs/MC0018840.PDF",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "73.932 personas en 1982, 169.640 en 1992 y 190.085 en 2002. Las de 1992 y 2002 coinciden con las publicaciones del INE. Un informe de la Biblioteca del Congreso da 189.278 para 2002.",
  },
  {
    id: "cl-uchile-antumapu",
    institution: "Universidad de Chile",
    pageName: "50 años del Campus Antumapu",
    description:
      "Nota de la universidad sobre la historia y el arboreto del campus.",
    featured: false,
    url: "https://uchile.cl/noticias/156861/50-anos-del-campus-antumapu-de-la-u-de-chile-la-historia-en-imagenes",
    publishedAt: "2019-08-20",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "La universidad celebró los 50 años en agosto de 2019; el Ministerio de Vivienda dice que el campus está en la comuna desde 1965.",
  },
  {
    id: "lp-muni-biblioteca",
    institution: "Municipalidad de La Pintana",
    pageName: "La biblioteca municipal cumple 38 años",
    description:
      "Noticia municipal con la fecha de fundación y los servicios de la biblioteca pública.",
    featured: false,
    url: "https://pintana.cl/?p=12468",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "Fundada el 14 de septiembre de 1988.",
  },
  {
    id: "cl-prensa-violeta-parra",
    institution: "El Ciudadano",
    pageName: "La avenida que pasó a llamarse Violeta Parra",
    description:
      "Noticia sobre la votación vecinal que cambió el nombre de la avenida General Francisco Franco.",
    featured: false,
    url: "https://www.elciudadano.com/?p=68376",
    publishedAt: "2013-05-21",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "Votación del 20 de enero de 2013 (149 votos contra 68, más 27 nulos y blancos) y ratificación del concejo el 14 de mayo de 2013.",
  },
  {
    id: "cl-metro-linea-9",
    institution: "Metro de Santiago",
    pageName: "Línea 9 en La Pintana",
    description:
      "Presentación de Metro a los vecinos con las estaciones de la comuna y los años en que proyecta abrirlas.",
    featured: false,
    url: "https://www.metro.cl/documentos/PCA_en_La_Pintana.pdf",
    publishedAt: null,
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: "2027-03-24",
    notes:
      "Septiembre de 2023. Los años (2030 y 2033) seguían iguales en la prensa del 11 de diciembre de 2026. Son una proyección de Metro.",
  },
  {
    id: "cl-prensa-linea-9",
    institution: "BioBioChile",
    pageName: "Parten las obras de la Línea 9 en La Pintana",
    description:
      "Noticia del inicio de las obras de la Línea 9 del Metro en la comuna.",
    featured: false,
    url: "https://www.biobiochile.cl/noticias/nacional/region-metropolitana/2025/08/19/comenzaria-a-operar-el-2030-en-la-pintana-parten-las-obras-de-la-futura-linea-9-del-metro.shtml",
    publishedAt: "2025-08-19",
    verifiedAt: "2026-12-24",
    status: "verificado",
    validUntil: null,
    notes:
      "Obras inauguradas el 19 de agosto de 2025, con los talleres y cocheras en la comuna.",
  },
];

const byId = new Map(sources.map((s) => [s.id, s]));

export function getSource(id: string): DataSource | null {
  return byId.get(id) ?? null;
}
