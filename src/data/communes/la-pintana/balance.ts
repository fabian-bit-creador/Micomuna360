import type { CommuneBalance } from "@/types";

/**
 * Balance de La Pintana: finanzas municipales, economía local y señales de
 * riesgo. Archivo generado por docs/fuentes/generadores/balance.py: no se
 * edita a mano. Las reglas están en la-pintana-balance-2026-12/metodologia.md.
 */
export const balance: CommuneBalance = {
  year: 2025,
  overall: "medio_alto",
  signals: [
    {
      id: "dependencia",
      value: 81.2,
      regionalMedian: 37.6,
      lowCut: 22.0,
      highCut: 62.0,
      communes: 52,
      level: "alto"
    },
    {
      id: "ritmo",
      value: 23.1,
      regionalMedian: 2.6,
      lowCut: -1.6,
      highCut: 8.5,
      communes: 52,
      level: "alto"
    },
    {
      id: "salud",
      value: 6.5,
      regionalMedian: 1.6,
      lowCut: 0.8,
      highCut: 3.7,
      communes: 49,
      level: "alto"
    },
    {
      id: "resultado",
      value: 4.9,
      regionalMedian: 4.6,
      lowCut: 1.4,
      highCut: 8.5,
      communes: 52,
      level: "medio"
    },
    {
      id: "rigidez",
      value: 83.0,
      regionalMedian: 83.1,
      lowCut: 76.9,
      highCut: 87.6,
      communes: 52,
      level: "medio"
    },
    {
      id: "recaudacion",
      value: -30.9,
      regionalMedian: -13.9,
      lowCut: -20.7,
      highCut: -8.5,
      communes: 52,
      level: "bajo"
    }
  ],
  accounts: [
    {
      year: 2023,
      incomeK: 42199812,
      spendingK: 37052907,
      ownIncomeK: 6128135,
      commonFundK: 30071573,
      healthK: 1130352,
      population: 189151
    },
    {
      year: 2024,
      incomeK: 44902239,
      spendingK: 46585777,
      ownIncomeK: 6715421,
      commonFundK: 32730257,
      healthK: 2818330,
      population: 188980
    },
    {
      year: 2025,
      incomeK: 50219253,
      spendingK: 52669458,
      ownIncomeK: 8020488,
      commonFundK: 34629442,
      healthK: 3285175,
      population: 188806
    }
  ],
  census: {
    year: 2024,
    population: 175421
  },
  communesInDeficit: 42,
  communes: 52,
  ownIncome: {
    commune: 42480,
    region: 213955,
    median: 137021,
    parts: [
      {
        id: "contribuciones",
        commune: 8337,
        region: 62614
      },
      {
        id: "patentes",
        commune: 10199,
        region: 54833
      },
      {
        id: "permisos",
        commune: 5252,
        region: 46263
      },
      {
        id: "aseo",
        commune: 3486,
        region: 11623
      },
      {
        id: "otros",
        commune: 15206,
        region: 38623
      }
    ]
  },
  commonFund: {
    commune: 183413,
    region: 101044,
    median: 84430
  },
  totalIncome: {
    commune: 265983,
    region: 528866,
    median: 387657
  },
  economy: {
    year: 2025,
    companies: 6961,
    employees: 22358,
    companiesPer1000: {
      commune: 36.9,
      median: 64.3
    },
    employeesPer1000: {
      commune: 118.4,
      median: 275.1
    }
  },
  commuting: [
    {
      year: 2002,
      workers: 56775,
      jobs: 18762,
      outsidePct: 81.2
    },
    {
      year: 2024,
      workers: 69619,
      jobs: 37252,
      outsidePct: 65.3
    }
  ],
  destinations: [
    {
      name: "Santiago",
      people: 4876
    },
    {
      name: "Las Condes",
      people: 3449
    },
    {
      name: "Providencia",
      people: 2818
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
