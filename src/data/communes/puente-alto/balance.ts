import type { CommuneBalance } from "@/types";

/**
 * Balance de Puente Alto: finanzas municipales, economía local y señales de
 * riesgo. Archivo generado por docs/fuentes/generadores/balance.py: no se
 * edita a mano. Las reglas están en la-pintana-balance-2026-12/metodologia.md.
 */
export const balance: CommuneBalance = {
  year: 2025,
  overall: "medio",
  signals: [
    {
      id: "dependencia",
      value: 74.0,
      regionalMedian: 37.6,
      lowCut: 22.0,
      highCut: 62.0,
      communes: 52,
      level: "alto"
    },
    {
      id: "ritmo",
      value: 6.2,
      regionalMedian: 2.6,
      lowCut: -1.6,
      highCut: 8.5,
      communes: 52,
      level: "medio"
    },
    {
      id: "salud",
      value: 1.8,
      regionalMedian: 1.6,
      lowCut: 0.8,
      highCut: 3.7,
      communes: 49,
      level: "medio"
    },
    {
      id: "resultado",
      value: 3.1,
      regionalMedian: 4.6,
      lowCut: 1.4,
      highCut: 8.5,
      communes: 52,
      level: "medio"
    },
    {
      id: "rigidez",
      value: 85.0,
      regionalMedian: 83.1,
      lowCut: 76.9,
      highCut: 87.6,
      communes: 52,
      level: "medio"
    },
    {
      id: "recaudacion",
      value: -18.7,
      regionalMedian: -13.9,
      lowCut: -20.7,
      highCut: -8.5,
      communes: 52,
      level: "medio"
    }
  ],
  accounts: [
    {
      year: 2023,
      incomeK: 127416955,
      spendingK: 124563333,
      ownIncomeK: 27713627,
      commonFundK: 82467207,
      healthK: 1549407,
      population: 664370
    },
    {
      year: 2024,
      incomeK: 137016072,
      spendingK: 148987606,
      ownIncomeK: 30874242,
      commonFundK: 88491173,
      healthK: 2952532,
      population: 667904
    },
    {
      year: 2025,
      incomeK: 143954318,
      spendingK: 148486897,
      ownIncomeK: 32904761,
      commonFundK: 93544162,
      healthK: 2616881,
      population: 671142
    }
  ],
  census: {
    year: 2024,
    population: 568086
  },
  communesInDeficit: 42,
  communes: 52,
  ownIncome: {
    commune: 49028,
    region: 213955,
    median: 137021,
    parts: [
      {
        id: "contribuciones",
        commune: 16891,
        region: 62614
      },
      {
        id: "patentes",
        commune: 7312,
        region: 54833
      },
      {
        id: "permisos",
        commune: 8736,
        region: 46263
      },
      {
        id: "aseo",
        commune: 5003,
        region: 11623
      },
      {
        id: "otros",
        commune: 11085,
        region: 38623
      }
    ]
  },
  commonFund: {
    commune: 139381,
    region: 101044,
    median: 84430
  },
  totalIncome: {
    commune: 214492,
    region: 528866,
    median: 387657
  },
  economy: {
    year: 2025,
    companies: 31254,
    employees: 76047,
    companiesPer1000: {
      commune: 46.6,
      median: 64.3
    },
    employeesPer1000: {
      commune: 113.3,
      median: 275.1
    }
  },
  commuting: [
    {
      year: 2002,
      workers: 159956,
      jobs: 56560,
      outsidePct: 74.5
    },
    {
      year: 2024,
      workers: 262918,
      jobs: 124417,
      outsidePct: 59.7
    }
  ],
  destinations: [
    {
      name: "Santiago",
      people: 19502
    },
    {
      name: "Las Condes",
      people: 17510
    },
    {
      name: "Providencia",
      people: 15142
    }
  ],
  informality: {
    region: 24.0,
    period: "agosto-octubre de 2026"
  },
  exemptHomesPct: 77,
  sourceIds: {
    finances: "bcn-reporte-comunal",
    economy: "cl-sii-empresas",
    commuting: "cl-ine-conmutacion",
    informality: "cl-ine-ene-rm",
    property: "cl-sii-territorial"
  }
};
