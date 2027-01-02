import type { Photo } from "@/types";

/**
 * Fotos reales de San Ramón con licencia libre (Wikimedia Commons), convertidas
 * a WebP de 1280 px de ancho sin otros cambios. Autor y licencia se
 * comprobaron en la ficha de cada archivo. Criterios en docs/imagenes.md.
 */
export const photos: Photo[] = [
  {
    id: "sr-foto-centro-cultural",
    src: "/images/san-ramon/centro-cultural.webp",
    width: 1280,
    height: 853,
    alt: "Centro Cultural de San Ramón: volumen de hormigón con un gran alero metálico y escalinata de acceso.",
    caption: "Centro Cultural de San Ramón",
    author: "Carlos Figueroa Rojas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Centro_Cultural_de_San_Ram%C3%B3n,_Santiago_20240421.jpg",
    retrievedAt: "2027-01-02",
    placeId: "sr-pl-centro-cultural",
  },
  {
    id: "sr-foto-municipalidad",
    src: "/images/san-ramon/edificio-consistorial.webp",
    width: 1280,
    height: 960,
    alt: "Edificio consistorial de San Ramón, de fachada roja, visto desde la pileta con esculturas.",
    author: "WeHaKa",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Edificio_Consistorial_de_San_Ram%C3%B3n_2021.jpg",
    retrievedAt: "2027-01-02",
    placeId: "sr-pl-municipalidad",
  },
  {
    id: "sr-foto-parque",
    src: "/images/san-ramon/parque-la-bandera.webp",
    width: 1280,
    height: 720,
    alt: "Vista aérea del Parque La Bandera: cancha de pasto y senderos entre edificios y la autopista con la vía del Metro.",
    author: "Gobierno de Chile",
    license: "CC BY 2.0",
    licenseUrl: "https://creativecommons.org/licenses/by/2.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:25-09-2013_Parque_La_Bandera_(9955067843).jpg",
    retrievedAt: "2027-01-02",
    placeId: "sr-pl-parque-la-bandera",
  },
  {
    id: "sr-foto-hospital",
    src: "/images/san-ramon/hospital-padre-hurtado.webp",
    width: 1280,
    height: 853,
    alt: "Hospital Padre Hurtado visto desde el pasto de la entrada.",
    author: "Carlos yo",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Hospital_Padre_Hurtado,_San_Ram%C3%B3n,_Santiago_20240421_02.jpg",
    retrievedAt: "2027-01-02",
    placeId: "sr-salud-114103",
  },
  {
    id: "sr-foto-metro",
    src: "/images/san-ramon/estacion-san-ramon.webp",
    width: 1280,
    height: 853,
    alt: "Andén de la estación San Ramón del Metro, con muros de mosaico azul y cubierta curva.",
    author: "Carlos Figueroa Rojas",
    license: "CC BY-SA 4.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/deed.es",
    sourceUrl:
      "https://commons.wikimedia.org/wiki/File:Estaci%C3%B3n_San_Ram%C3%B3n,_San_Ram%C3%B3n,_Santiago_20260715_02.jpg",
    retrievedAt: "2027-01-02",
    placeId: "sr-estacion-sra",
  },
];
