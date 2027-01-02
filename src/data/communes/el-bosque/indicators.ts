import type { ContextIndicator, EnrollmentByDependency } from "@/types";

/**
 * Indicadores con contexto de El Bosque: SINIM 2017–2025, Censo 2017 y
 * 2024, CASEN 2024 y matrícula de MINEDUC 2020–2026. Archivo generado por
 * docs/fuentes/generadores/indicadores.py: no se edita a mano.
 *
 * Un año sin dato va como null, nunca como cero. El promedio regional es el
 * promedio simple de las comunas con dato válido ese año. No se calculan
 * posiciones entre comunas.
 */
export const contextIndicators: ContextIndicator[] = [
  {
    id: "comuna-poblacion",
    area: "comuna",
    question: "¿Cuántas personas viven en la comuna?",
    title: "Población estimada",
    unit: "people",
    headline: "El INE estima que en {year} viven {value} personas en la comuna.",
    series: [
      {
        year: 2025,
        value: 169168
      }
    ],
    regional: null,
    reading: "Es una proyección del Instituto Nacional de Estadísticas, no un conteo casa por casa.",
    caveat: "En 2019 cambió la proyección oficial que usa SINIM, así que solo mostramos el dato más reciente.",
    sourceCode: "ITPC",
    sourceId: "cl-sinim"
  },
  {
    id: "comuna-censo",
    area: "comuna",
    question: "¿Cuántas personas contó el último Censo?",
    title: "Población censada",
    unit: "people",
    headline: "El Censo de {year} contó {value} personas en la comuna.",
    series: [
      {
        year: 2017,
        value: 162505
      },
      {
        year: 2024,
        value: 155257
      }
    ],
    regional: null,
    reading: "Es el conteo casa por casa. En 2017 fueron 162.505 personas: la población bajó 4,5 % en siete años. Es menor que la proyección porque esa se calculó antes de tener los resultados de este Censo.",
    caveat: "Las cifras «por habitante» de esta página usan la proyección, que es la que ocupan SINIM y los municipios para repartir recursos.",
    sourceCode: null,
    sourceId: "bcn-reporte-comunal"
  },
  {
    id: "comuna-pobreza",
    area: "comuna",
    question: "¿Cuántas personas viven en situación de pobreza por ingresos?",
    title: "Pobreza por ingresos",
    unit: "percent",
    headline: "Según la CASEN {year}, el {value} de las personas de la comuna vive en un hogar cuyos ingresos no alcanzan para lo básico.",
    series: [
      {
        year: 2024,
        value: 20.1
      }
    ],
    regional: [
      {
        year: 2024,
        value: 14.5,
        communes: 52
      }
    ],
    reading: "Es una estimación estadística del Ministerio de Desarrollo Social: el valor real está, con alta probabilidad, entre 15,6 % y 24,6 %.",
    caveat: "No se puede comparar con años anteriores: la CASEN 2024 cambió la forma de medir la pobreza y el ministerio advierte que las estimaciones comunales de distintos años no son comparables.",
    sourceCode: null,
    sourceId: "cl-mds-pobreza"
  },
  {
    id: "comuna-pobreza-multidimensional",
    area: "comuna",
    question: "¿Y si se mira más que la plata?",
    title: "Pobreza multidimensional",
    unit: "percent",
    headline: "En {year}, el {value} de las personas de la comuna vive en un hogar con varias carencias a la vez.",
    series: [
      {
        year: 2024,
        value: 29.0
      }
    ],
    regional: [
      {
        year: 2024,
        value: 20.5,
        communes: 52
      }
    ],
    reading: "Junta educación, salud, trabajo, vivienda, entorno y redes: un hogar puede tener ingresos sobre la línea de la pobreza y aun así acumular carencias. También es una estimación: el valor real está, con alta probabilidad, entre 24,0 % y 34,0 %.",
    caveat: "Tampoco se compara con años anteriores.",
    sourceCode: null,
    sourceId: "cl-mds-pobreza"
  },
  {
    id: "salud-gasto-inscrito",
    area: "salud",
    question: "¿Cuánto se gasta en salud municipal por persona inscrita?",
    title: "Gasto en salud por persona inscrita",
    unit: "clp",
    headline: "En {year}, la salud municipal gastó {value} por cada persona inscrita.",
    series: [
      {
        year: 2017,
        value: 168000
      },
      {
        year: 2018,
        value: 177000
      },
      {
        year: 2019,
        value: 180000
      },
      {
        year: 2020,
        value: 205000
      },
      {
        year: 2021,
        value: 232000
      },
      {
        year: 2022,
        value: 216000
      },
      {
        year: 2023,
        value: null
      },
      {
        year: 2024,
        value: 243000
      },
      {
        year: 2025,
        value: 264000
      }
    ],
    regional: [
      {
        year: 2017,
        value: 204612.24,
        communes: 49
      },
      {
        year: 2018,
        value: 228632.65,
        communes: 49
      },
      {
        year: 2019,
        value: 219530.61,
        communes: 49
      },
      {
        year: 2020,
        value: 235340.43,
        communes: 47
      },
      {
        year: 2021,
        value: 260872.34,
        communes: 47
      },
      {
        year: 2022,
        value: 243918.37,
        communes: 49
      },
      {
        year: 2023,
        value: null,
        communes: 0
      },
      {
        year: 2024,
        value: 277755.1,
        communes: 49
      },
      {
        year: 2025,
        value: 261795.92,
        communes: 49
      }
    ],
    reading: "Es el gasto anual del área de salud municipal dividido por la población inscrita. Gastar más no significa por sí solo atender mejor: depende de la población, sus necesidades y los programas.",
    caveat: "2023 sin dato informado. Montos en pesos de diciembre de 2025 (factor de actualización de SINIM), redondeados a miles.",
    sourceCode: "ISAL23",
    sourceId: "cl-sinim"
  },
  {
    id: "finanzas-dependencia-fcm",
    area: "finanzas",
    question: "¿Cuánto depende el municipio del Fondo Común Municipal?",
    title: "Dependencia del Fondo Común Municipal",
    unit: "percent",
    headline: "En {year}, el {value} de los ingresos propios del municipio vino del Fondo Común Municipal.",
    series: [
      {
        year: 2017,
        value: 80.77
      },
      {
        year: 2018,
        value: 80.68
      },
      {
        year: 2019,
        value: 78.7
      },
      {
        year: 2020,
        value: 81.59
      },
      {
        year: 2021,
        value: 79.03
      },
      {
        year: 2022,
        value: 78.52
      },
      {
        year: 2023,
        value: 77.65
      },
      {
        year: 2024,
        value: 78.54
      },
      {
        year: 2025,
        value: 79.73
      }
    ],
    regional: [
      {
        year: 2017,
        value: 38.17,
        communes: 52
      },
      {
        year: 2018,
        value: 37.95,
        communes: 52
      },
      {
        year: 2019,
        value: 38.48,
        communes: 52
      },
      {
        year: 2020,
        value: 39.96,
        communes: 51
      },
      {
        year: 2021,
        value: 39.68,
        communes: 51
      },
      {
        year: 2022,
        value: 39.75,
        communes: 52
      },
      {
        year: 2023,
        value: 39.92,
        communes: 52
      },
      {
        year: 2024,
        value: 40.22,
        communes: 52
      },
      {
        year: 2025,
        value: 40.68,
        communes: 52
      }
    ],
    reading: "El Fondo Común Municipal redistribuye recursos entre todas las comunas del país con criterios que favorecen a las que recaudan menos por su cuenta. No mide la gestión municipal: refleja cuánto se puede recaudar en la comuna.",
    caveat: null,
    sourceCode: "IADM75",
    sourceId: "cl-sinim"
  },
  {
    id: "finanzas-ingresos-propios",
    area: "finanzas",
    question: "¿Cuánto recauda el municipio por su cuenta, por habitante?",
    title: "Ingresos propios por habitante",
    unit: "clp",
    headline: "En {year}, el municipio recaudó por su cuenta {value} por habitante.",
    series: [
      {
        year: 2017,
        value: 28000
      },
      {
        year: 2018,
        value: 29000
      },
      {
        year: 2019,
        value: 39000
      },
      {
        year: 2020,
        value: 32000
      },
      {
        year: 2021,
        value: 39000
      },
      {
        year: 2022,
        value: 40000
      },
      {
        year: 2023,
        value: 44000
      },
      {
        year: 2024,
        value: 43000
      },
      {
        year: 2025,
        value: 42000
      }
    ],
    regional: [
      {
        year: 2017,
        value: 181211.54,
        communes: 52
      },
      {
        year: 2018,
        value: 193173.08,
        communes: 52
      },
      {
        year: 2019,
        value: 182461.54,
        communes: 52
      },
      {
        year: 2020,
        value: 160392.16,
        communes: 51
      },
      {
        year: 2021,
        value: 173392.16,
        communes: 51
      },
      {
        year: 2022,
        value: 177596.15,
        communes: 52
      },
      {
        year: 2023,
        value: 201865.38,
        communes: 52
      },
      {
        year: 2024,
        value: 209884.62,
        communes: 52
      },
      {
        year: 2025,
        value: 213942.31,
        communes: 52
      }
    ],
    reading: "Son los ingresos propios permanentes —contribuciones, patentes comerciales, permisos de circulación y derechos de aseo— divididos por la población. Dependen sobre todo de cuánta actividad económica y cuántas propiedades con contribuciones hay en la comuna.",
    caveat: "Montos en pesos de diciembre de 2025 (factor de actualización de SINIM), redondeados a miles.",
    sourceCode: "IADM74",
    sourceId: "cl-sinim"
  }
];

/** Matrícula en establecimientos en funcionamiento, al 30 de abril de cada año. */
export const enrollment: EnrollmentByDependency[] = [
  {
    year: 2020,
    commune: {
      municipal: 6883,
      particular_subvencionado: 30123,
      particular_pagado: 707
    },
    region: {
      municipal: 316612,
      slep: 36927,
      particular_subvencionado: 816987,
      particular_pagado: 193249,
      administracion_delegada: 21072
    },
    schools: 93,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2021,
    commune: {
      municipal: 6676,
      particular_subvencionado: 30144,
      particular_pagado: 652
    },
    region: {
      municipal: 317438,
      slep: 35743,
      particular_subvencionado: 816979,
      particular_pagado: 188788,
      administracion_delegada: 21307
    },
    schools: 92,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2022,
    commune: {
      municipal: 6330,
      particular_subvencionado: 29671,
      particular_pagado: 669
    },
    region: {
      municipal: 316501,
      slep: 35380,
      particular_subvencionado: 810865,
      particular_pagado: 195401,
      administracion_delegada: 21287
    },
    schools: 92,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2023,
    commune: {
      municipal: 6141,
      particular_subvencionado: 29361,
      particular_pagado: 762
    },
    region: {
      municipal: 312265,
      slep: 34675,
      particular_subvencionado: 804487,
      particular_pagado: 194291,
      administracion_delegada: 21480
    },
    schools: 92,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2024,
    commune: {
      municipal: 5985,
      particular_subvencionado: 28739,
      particular_pagado: 767
    },
    region: {
      municipal: 302890,
      slep: 33559,
      particular_subvencionado: 794041,
      particular_pagado: 194621,
      administracion_delegada: 21780
    },
    schools: 90,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2025,
    commune: {
      slep: 5841,
      particular_subvencionado: 28020,
      particular_pagado: 776
    },
    region: {
      municipal: 211620,
      slep: 122152,
      particular_subvencionado: 780643,
      particular_pagado: 198808,
      administracion_delegada: 22138
    },
    schools: 90,
    slep: "Del Pino",
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2026,
    commune: {
      slep: 5545,
      particular_subvencionado: 27358,
      particular_pagado: 798
    },
    region: {
      municipal: 164913,
      slep: 158580,
      particular_subvencionado: 765174,
      particular_pagado: 198862,
      administracion_delegada: 21753
    },
    schools: 89,
    slep: "Del Pino",
    sourceId: "cl-mineduc-matricula"
  }
];
