import type { ContextIndicator, EnrollmentByDependency } from "@/types";

/**
 * Indicadores con contexto de Puente Alto: SINIM 2017–2025, Censo 2017 y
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
        value: 671142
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
        value: 568106
      },
      {
        year: 2024,
        value: 568086
      }
    ],
    regional: null,
    reading: "Es el conteo casa por casa. En 2017 fueron 568.106 personas, así que la población casi no cambió en siete años. Es menor que la proyección porque esa se calculó antes de tener los resultados de este Censo.",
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
        value: 13.8
      }
    ],
    regional: [
      {
        year: 2024,
        value: 14.5,
        communes: 52
      }
    ],
    reading: "Es una estimación estadística del Ministerio de Desarrollo Social: el valor real está, con alta probabilidad, entre 10,9 % y 16,8 %.",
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
        value: 22.1
      }
    ],
    regional: [
      {
        year: 2024,
        value: 20.5,
        communes: 52
      }
    ],
    reading: "Junta educación, salud, trabajo, vivienda, entorno y redes: un hogar puede tener ingresos sobre la línea de la pobreza y aun así acumular carencias. También es una estimación: el valor real está, con alta probabilidad, entre 17,7 % y 26,5 %.",
    caveat: "Tampoco se compara con años anteriores.",
    sourceCode: null,
    sourceId: "cl-mds-pobreza"
  },
  {
    id: "salud-cobertura",
    area: "salud",
    question: "¿Cuántos vecinos se atienden en la salud municipal?",
    title: "Población inscrita en la salud municipal",
    unit: "percent",
    headline: "El {value} de la población de la comuna está inscrita en un centro de salud municipal ({year}).",
    series: [
      {
        year: 2017,
        value: 55.11
      },
      {
        year: 2018,
        value: 54.61
      },
      {
        year: 2019,
        value: 64.57
      },
      {
        year: 2020,
        value: 55.94
      },
      {
        year: 2021,
        value: 54.96
      },
      {
        year: 2022,
        value: 62.14
      },
      {
        year: 2023,
        value: null
      },
      {
        year: 2024,
        value: 58.08
      },
      {
        year: 2025,
        value: 59.04
      }
    ],
    regional: [
      {
        year: 2017,
        value: 65.15,
        communes: 46
      },
      {
        year: 2018,
        value: 65.01,
        communes: 46
      },
      {
        year: 2019,
        value: 65.42,
        communes: 45
      },
      {
        year: 2020,
        value: 63.75,
        communes: 45
      },
      {
        year: 2021,
        value: 64.01,
        communes: 45
      },
      {
        year: 2022,
        value: 64.68,
        communes: 43
      },
      {
        year: 2023,
        value: null,
        communes: 0
      },
      {
        year: 2024,
        value: 66.33,
        communes: 41
      },
      {
        year: 2025,
        value: 66.73,
        communes: 40
      }
    ],
    reading: "Cuenta a las personas de FONASA inscritas y validadas en los centros de salud municipales, en relación con la población comunal. Un porcentaje alto indica que mucha gente depende de la atención primaria municipal; no mide la calidad de la atención.",
    caveat: "2023 sin dato: no fue informado a SINIM. El promedio regional considera solo las comunas con dato válido; varias no administran salud primaria.",
    sourceCode: "ISAL005",
    sourceId: "cl-sinim"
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
        value: 158000
      },
      {
        year: 2018,
        value: 167000
      },
      {
        year: 2019,
        value: 148000
      },
      {
        year: 2020,
        value: 189000
      },
      {
        year: 2021,
        value: 201000
      },
      {
        year: 2022,
        value: 168000
      },
      {
        year: 2023,
        value: null
      },
      {
        year: 2024,
        value: 214000
      },
      {
        year: 2025,
        value: 217000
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
        value: 77.53
      },
      {
        year: 2018,
        value: 76.71
      },
      {
        year: 2019,
        value: 76.7
      },
      {
        year: 2020,
        value: 77.66
      },
      {
        year: 2021,
        value: 77.04
      },
      {
        year: 2022,
        value: 76.09
      },
      {
        year: 2023,
        value: 74.85
      },
      {
        year: 2024,
        value: 74.13
      },
      {
        year: 2025,
        value: 73.98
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
        value: 36000
      },
      {
        year: 2018,
        value: 39000
      },
      {
        year: 2019,
        value: 40000
      },
      {
        year: 2020,
        value: 36000
      },
      {
        year: 2021,
        value: 39000
      },
      {
        year: 2022,
        value: 41000
      },
      {
        year: 2023,
        value: 45000
      },
      {
        year: 2024,
        value: 48000
      },
      {
        year: 2025,
        value: 49000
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
      municipal: 17432,
      particular_subvencionado: 87785,
      particular_pagado: 4000
    },
    region: {
      municipal: 316612,
      slep: 36927,
      particular_subvencionado: 816987,
      particular_pagado: 193249,
      administracion_delegada: 21072
    },
    schools: 197,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2021,
    commune: {
      municipal: 16858,
      particular_subvencionado: 87236,
      particular_pagado: 3712
    },
    region: {
      municipal: 317438,
      slep: 35743,
      particular_subvencionado: 816979,
      particular_pagado: 188788,
      administracion_delegada: 21307
    },
    schools: 195,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2022,
    commune: {
      municipal: 15965,
      particular_subvencionado: 85867,
      particular_pagado: 3920
    },
    region: {
      municipal: 316501,
      slep: 35380,
      particular_subvencionado: 810865,
      particular_pagado: 195401,
      administracion_delegada: 21287
    },
    schools: 195,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2023,
    commune: {
      municipal: 15530,
      particular_subvencionado: 85968,
      particular_pagado: 4053
    },
    region: {
      municipal: 312265,
      slep: 34675,
      particular_subvencionado: 804487,
      particular_pagado: 194291,
      administracion_delegada: 21480
    },
    schools: 197,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2024,
    commune: {
      municipal: 14998,
      particular_subvencionado: 84429,
      particular_pagado: 4221
    },
    region: {
      municipal: 302890,
      slep: 33559,
      particular_subvencionado: 794041,
      particular_pagado: 194621,
      administracion_delegada: 21780
    },
    schools: 196,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2025,
    commune: {
      municipal: 14599,
      particular_subvencionado: 82567,
      particular_pagado: 4400
    },
    region: {
      municipal: 211620,
      slep: 122152,
      particular_subvencionado: 780643,
      particular_pagado: 198808,
      administracion_delegada: 22138
    },
    schools: 195,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  },
  {
    year: 2026,
    commune: {
      municipal: 13824,
      particular_subvencionado: 80196,
      particular_pagado: 4368
    },
    region: {
      municipal: 164913,
      slep: 158580,
      particular_subvencionado: 765174,
      particular_pagado: 198862,
      administracion_delegada: 21753
    },
    schools: 193,
    slep: null,
    sourceId: "cl-mineduc-matricula"
  }
];
