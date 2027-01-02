import type { CommuneBalance } from "@/types";

/**
 * Balance de El Bosque: finanzas municipales, economía local y señales de
 * riesgo. Archivo generado por docs/fuentes/generadores/balance.py: no se
 * edita a mano. Las reglas están en la-pintana-balance-2026-12/metodologia.md.
 */
export const balance: CommuneBalance = {
  year: 2025,
  overall: "medio_alto",
  signals: [
    {
      id: "dependencia",
      value: 79.7,
      regionalMedian: 37.6,
      lowCut: 22.0,
      highCut: 62.0,
      communes: 52,
      level: "alto"
    },
    {
      id: "ritmo",
      value: 3.8,
      regionalMedian: 2.6,
      lowCut: -1.6,
      highCut: 8.5,
      communes: 52,
      level: "medio"
    },
    {
      id: "salud",
      value: 0.8,
      regionalMedian: 1.6,
      lowCut: 0.8,
      highCut: 3.7,
      communes: 49,
      level: "medio"
    },
    {
      id: "resultado",
      value: 2.6,
      regionalMedian: 4.6,
      lowCut: 1.4,
      highCut: 8.5,
      communes: 52,
      level: "medio"
    },
    {
      id: "rigidez",
      value: 75.6,
      regionalMedian: 83.1,
      lowCut: 76.9,
      highCut: 87.6,
      communes: 52,
      level: "bajo"
    },
    {
      id: "recaudacion",
      value: -0.6,
      regionalMedian: -13.9,
      lowCut: -20.7,
      highCut: -8.5,
      communes: 52,
      level: "alto"
    }
  ],
  accounts: [
    {
      year: 2023,
      incomeK: 37765629,
      spendingK: 37506738,
      ownIncomeK: 6987824,
      commonFundK: 24275596,
      healthK: 221550,
      population: 170536
    },
    {
      year: 2024,
      incomeK: 39448488,
      spendingK: 41702503,
      ownIncomeK: 7132758,
      commonFundK: 26109982,
      healthK: 232013,
      population: 169855
    },
    {
      year: 2025,
      incomeK: 42630617,
      spendingK: 43745853,
      ownIncomeK: 7032656,
      commonFundK: 27655578,
      healthK: 333882,
      population: 169168
    }
  ],
  census: {
    year: 2024,
    population: 155257
  },
  communesInDeficit: 42,
  communes: 52,
  ownIncome: {
    commune: 41572,
    region: 213955,
    median: 137021,
    parts: [
      {
        id: "contribuciones",
        commune: 5882,
        region: 62614
      },
      {
        id: "patentes",
        commune: 6187,
        region: 54833
      },
      {
        id: "permisos",
        commune: 8731,
        region: 46263
      },
      {
        id: "aseo",
        commune: 3094,
        region: 11623
      },
      {
        id: "otros",
        commune: 17678,
        region: 38623
      }
    ]
  },
  commonFund: {
    commune: 163480,
    region: 101044,
    median: 84430
  },
  totalIncome: {
    commune: 252002,
    region: 528866,
    median: 387657
  },
  economy: {
    year: 2025,
    companies: 7352,
    employees: 32635,
    companiesPer1000: {
      commune: 43.5,
      median: 64.3
    },
    employeesPer1000: {
      commune: 192.9,
      median: 275.1
    }
  },
  commuting: [
    {
      year: 2002,
      workers: 53903,
      jobs: 21631,
      outsidePct: 78.1
    },
    {
      year: 2024,
      workers: 65960,
      jobs: 32669,
      outsidePct: 65.3
    }
  ],
  destinations: [
    {
      name: "San Bernardo",
      people: 5582
    },
    {
      name: "Santiago",
      people: 5217
    },
    {
      name: "Las Condes",
      people: 2883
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
