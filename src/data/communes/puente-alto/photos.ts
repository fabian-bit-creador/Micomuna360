import type { Photo } from "@/types";

/**
 * Fotos reales de Puente Alto con licencia libre (Wikimedia Commons), convertidas
 * a WebP de 1280 px de ancho sin otros cambios. Autor y licencia se
 * comprobaron en la ficha de cada archivo. Criterios en docs/imagenes.md.
 */
export const photos: Photo[] = [
  {
    id: "pa-foto-plaza",
    src: "/images/puente-alto/plaza-de-armas.webp",
    width: 1280,
    height: 853,
    alt: "Plaza de Armas de Puente Alto: palmeras, un parrón de estructura metálica y vecinos cruzando en un día despejado.",
    caption: "Plaza de Armas de Puente Alto",
    author: "Carlos yo",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Plaza_de_Armas_de_Puente_Alto,_Santiago_20231019_01.jpg",
    retrievedAt: "2027-01-02",
    placeId: null,
  },
  {
    id: "pa-foto-pueblito",
    src: "/images/puente-alto/parque-las-vizcachas.webp",
    width: 1280,
    height: 853,
    alt: "Laguna del Parque Pueblito de Las Vizcachas, rodeada de árboles, con botes en la orilla y pasto en primer plano.",
    author: "Carlos Figueroa Rojas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Parque_Municipal_Pueblito_de_Las_Vizcachas,_Puente_Alto,_Santiago_20250813_11.jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-pl-pueblito",
  },
  {
    id: "pa-foto-municipalidad",
    src: "/images/puente-alto/municipalidad.webp",
    width: 1280,
    height: 960,
    alt: "Edificio consistorial de Puente Alto: fachada clara de dos pisos, techo de tejas y dos palmeras al frente.",
    author: "Danny.bastian",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Municipalidad_de_Puente_Alto.jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-pl-municipalidad",
  },
  {
    id: "pa-foto-estadio",
    src: "/images/puente-alto/estadio-municipal.webp",
    width: 1280,
    height: 960,
    alt: "Pista atlética roja y cancha del Estadio Municipal de Puente Alto, con la cordillera nevada al fondo.",
    author: "Maximiliano.González",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Estadio_Municipal_de_puente_alto_(4).jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-pl-estadio",
  },
  {
    id: "pa-foto-gimnasio",
    src: "/images/puente-alto/gimnasio-municipal.webp",
    width: 1280,
    height: 853,
    alt: "Interior del Gimnasio Municipal Irene Velásquez: cancha de básquetbol y graderías, con un entrenamiento al fondo.",
    author: "Carlos Figueroa Rojas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Gimnasio_Municipal_Irene_Vel%C3%A1squez,_Puente_Alto,_Santiago_20260715_02.jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-pl-gimnasio",
  },
  {
    id: "pa-foto-biblioninos",
    src: "/images/puente-alto/biblioninos.webp",
    width: 1280,
    height: 960,
    alt: "Entrada de Biblioniños: puertas y ventanales de madera bajo un techo de tejas a dos aguas.",
    author: "Gabynn",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Biblioni%C3%B1os.jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-pl-biblioninos",
  },
  {
    id: "pa-foto-sotero",
    src: "/images/puente-alto/hospital-sotero-del-rio.webp",
    width: 1280,
    height: 853,
    alt: "Edificio azul del Hospital Dr. Sótero del Río visto desde la calle, con la cordillera detrás.",
    author: "Carlos Figueroa Rojas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Hospital_Dr._S%C3%B3tero_del_R%C3%ADo,_Puente_Alto,_Santiago_20250813_01.jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-salud-114101",
  },
  {
    id: "pa-foto-registro-civil",
    src: "/images/puente-alto/registro-civil.webp",
    width: 1280,
    height: 853,
    alt: "Registro Civil de Puente Alto: edificio de un piso con techo de tejas detrás de una reja, con personas en la entrada.",
    author: "Carlos yo",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Registro_Civil,_Puente_Alto,_Santiago_20231019.jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-pl-registro-civil",
  },
  {
    id: "pa-foto-vizcachas",
    src: "/images/puente-alto/subcomisaria-las-vizcachas.webp",
    width: 1280,
    height: 853,
    alt: "Subcomisaría Las Vizcachas: casa blanca de techo verde con antejardín, árboles y la bandera chilena.",
    author: "Carlos Figueroa Rojas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Subcomisar%C3%ADa_Las_Vizcachas,_Puente_Alto,_Santiago_20250813.jpg",
    retrievedAt: "2027-01-02",
    placeId: "pa-pl-subcomisaria-las-vizcachas",
  },
];
