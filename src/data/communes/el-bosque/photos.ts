import type { Photo } from "@/types";

/**
 * Fotos reales de El Bosque con licencia libre (Wikimedia Commons), convertidas
 * a WebP de 1280 px de ancho sin otros cambios. Autor y licencia se
 * comprobaron en la ficha de cada archivo. Criterios en docs/imagenes.md.
 */
export const photos: Photo[] = [
  {
    id: "eb-foto-copa",
    src: "/images/el-bosque/estacion-copa-lo-martinez.webp",
    width: 1280,
    height: 960,
    alt: "Entrada de la estación Copa Lo Martínez del Metro, con la gran copa de agua del sector detrás.",
    caption: "Estación Copa Lo Martínez y su copa de agua",
    author: "Sfs90",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Estaci%C3%B3n_Copa_Lo_Mart%C3%ADnez_05.jpg",
    retrievedAt: "2027-01-02",
    placeId: "eb-estacion-cm",
  },
  {
    id: "eb-foto-centro-civico",
    src: "/images/el-bosque/centro-civico-cultural.webp",
    width: 1280,
    height: 857,
    alt: "Centro Cívico Cultural de El Bosque: edificio curvo de ladrillo con una amplia escalinata de acceso.",
    author: "Tomasoski",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Centro_C%C3%ADvico_Cultural_El_Bosque_2.JPG",
    retrievedAt: "2027-01-02",
    placeId: "eb-pl-centro-civico",
  },
  {
    id: "eb-foto-observatorio",
    src: "/images/el-bosque/estacion-observatorio.webp",
    width: 1280,
    height: 960,
    alt: "Entrada de la estación Observatorio del Metro, en una explanada junto a la avenida.",
    author: "Sfs90",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Estaci%C3%B3n_Observatorio_05.jpg",
    retrievedAt: "2027-01-02",
    placeId: "eb-estacion-ob",
  },
  {
    id: "eb-foto-estacion",
    src: "/images/el-bosque/estacion-el-bosque.webp",
    width: 1280,
    height: 960,
    alt: "Andén de la estación El Bosque del Metro, con un tren entrando por el túnel.",
    author: "Sfs90",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Estaci%C3%B3n_El_Bosque_01.jpg",
    retrievedAt: "2027-01-02",
    placeId: "eb-estacion-eb",
  },
  {
    id: "eb-foto-gran-avenida",
    src: "/images/el-bosque/gran-avenida.webp",
    width: 1280,
    height: 853,
    alt: "Gran Avenida José Miguel Carrera en El Bosque, con árboles a ambos lados y un paradero.",
    caption: "Gran Avenida José Miguel Carrera",
    author: "Carlos Figueroa Rojas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Gran_Avenida_Jos%C3%A9_Miguel_Carrera,_El_Bosque,_Santiago_20230420.jpg",
    retrievedAt: "2027-01-02",
    placeId: null,
  },
];
