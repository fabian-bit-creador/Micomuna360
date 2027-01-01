import type { CommunalEvent } from "@/types";

import { culturalEvents } from "./events-cultura";

/**
 * Agenda comunal. Las funciones de la Corporación Cultural salen de su
 * cartelera (events-cultura.ts, generado; se renueva cada mes con
 * docs/fuentes/la-pintana-agenda-<aaaa-mm>/, la última es la que vale). Las que anuncian su Instagram, el Festival Teatro a
 * Mil y la Corporación Municipal de Deportes se cargan aquí. Las actividades pasadas
 * dejan de mostrarse solas (getUpcomingEvents). Horas en horario de verano
 * de Chile continental (-03:00).
 */
export const events: CommunalEvent[] = [
  ...culturalEvents,
  {
    id: "lp-ev-la-ultima-escena",
    title: "La última escena, de Teabrazo Teatro",
    description:
      "Teatro interactivo con humor negro e intriga policial: el público vota con su teléfono y decide el rumbo de la historia.",
    startsAt: "2027-01-07T19:00:00-03:00",
    endsAt: null,
    locationId: null,
    category: "cultura",
    venue: "Teatro Municipal de La Pintana",
    access:
      "El anuncio no informa cómo conseguir la entrada: consulta antes de ir en el Instagram de Cultura La Pintana.",
    url: "https://www.instagram.com/reel/DhgyrNQKKbd/",
    sourceId: "lp-cultura-instagram",
  },
  {
    id: "lp-ev-teatro-a-mil-exit-2027",
    title: "Exit, circo francés en Teatro a Mil",
    description:
      "Acrobacias aéreas con un globo aerostático gigante, al aire libre. Sin diálogos y para todo público.",
    startsAt: "2027-01-19T21:00:00-03:00",
    endsAt: "2027-01-19T21:50:00-03:00",
    locationId: null,
    category: "cultura",
    venue: "Estadio Municipal de La Pintana (Cancha 2)",
    access:
      "Gratis. El festival informará pronto cómo acceder. Se puede ingresar una hora antes y no se permiten mascotas.",
    url: "https://teatroamil.cl/catalogo-obras/exit/",
    sourceId: "cl-teatro-a-mil",
  },
  {
    id: "lp-ev-teatro-a-mil-nacahue-2027",
    title: "Nacahue: Ramón y Hortensia, en Teatro a Mil",
    description:
      "Romeo y Julieta en el México indígena, en español y lengua náayeri. Compañía mexicana Los Colochos Teatro.",
    startsAt: "2027-01-21T20:00:00-03:00",
    endsAt: "2027-01-21T21:30:00-03:00",
    locationId: null,
    category: "cultura",
    venue: "Teatro Municipal de La Pintana",
    access:
      "Gratis. El festival informará pronto cómo acceder. Para mayores de 13 años; incluye semidesnudos.",
    url: "https://teatroamil.cl/catalogo-obras/nacahue-ram%C3%B3n-y-hortensia/",
    sourceId: "cl-teatro-a-mil",
  },
  {
    id: "lp-ev-corrida-soy-mas-fit-2026",
    title: "Corrida Soy Más FIT La Pintana 2026",
    description:
      "Corrida de 10K y 3K, con categorías por edad y para personas con discapacidad. Entrega de kit el sábado 7 de noviembre.",
    startsAt: "2026-11-08T08:00:00-03:00",
    endsAt: "2026-11-08T13:00:00-03:00",
    locationId: null,
    category: "deporte",
    venue: "Plaza Cívica de La Pintana",
    access: "Con inscripción pagada en el sitio de la Corporación de Deportes.",
    url: "https://www.pintanadeportes.cl/tienda/corrida-soy-mas-fit-la-pintana-2026/",
    sourceId: "lp-deportes-corrida",
  },
];
