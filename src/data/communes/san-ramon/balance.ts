import type { CommuneBalance } from "@/types";

/**
 * Balance de San Ramón: finanzas municipales, economía local y señales de
 * riesgo. Archivo generado por docs/fuentes/generadores/balance.py: no se
 * edita a mano. Las reglas están en la-pintana-balance-2026-12/metodologia.md.
 */
export const balance: CommuneBalance = {
  year: 2025,
  overall: "medio_bajo",
  signals: [
    {
      id: "dependencia",
      value: 76.9,
      regionalMedian: 37.6,
      lowCut: 22.0,
      highCut: 62.0,
      communes: 52,
      level: "alto"
    },
    {
      id: "ritmo",
      value: -9.5,
      regionalMedian: 2.6,
      lowCut: -1.6,
      highCut: 8.5,
      communes: 52,
      level: "bajo"
    },
    {
      id: "salud",
      value: 0.0,
      regionalMedian: 1.6,
      lowCut: 0.8,
      highCut: 3.7,
      communes: 49,
      level: "bajo"
    },
    {
      id: "resultado",
      value: 1.6,
      regionalMedian: 4.6,
      lowCut: 1.4,
      highCut: 8.5,
      communes: 52,
      level: "medio"
    },
    {
      id: "rigidez",
      value: 86.4,
      regionalMedian: 83.1,
      lowCut: 76.9,
      highCut: 87.6,
      communes: 52,
      level: "medio"
    },
    {
      id: "recaudacion",
      value: -8.7,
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
      incomeK: 20362080,
      spendingK: 22478402,
      ownIncomeK: 4061435,
      commonFundK: 12796526,
      healthK: 50000,
      population: 84495
    },
    {
      year: 2024,
      incomeK: 22708919,
      spendingK: 24843274,
      ownIncomeK: 4106548,
      commonFundK: 13865687,
      healthK: 0,
      population: 83695
    },
    {
      year: 2025,
      incomeK: 24483838,
      spendingK: 24884133,
      ownIncomeK: 4414530,
      commonFundK: 14697904,
      healthK: 0,
      population: 82919
    }
  ],
  census: {
    year: 2024,
    population: 76002
  },
  communesInDeficit: 42,
  communes: 52,
  ownIncome: {
    commune: 53239,
    region: 213955,
    median: 137021,
    parts: [
      {
        id: "contribuciones",
        commune: 4404,
        region: 62614
      },
      {
        id: "patentes",
        commune: 3799,
        region: 54833
      },
      {
        id: "permisos",
        commune: 15298,
        region: 46263
      },
      {
        id: "aseo",
        commune: 5460,
        region: 11623
      },
      {
        id: "otros",
        commune: 24278,
        region: 38623
      }
    ]
  },
  commonFund: {
    commune: 177256,
    region: 101044,
    median: 84430
  },
  totalIncome: {
    commune: 295274,
    region: 528866,
    median: 387657
  },
  economy: {
    year: 2025,
    companies: 3756,
    employees: 9981,
    companiesPer1000: {
      commune: 45.3,
      median: 64.3
    },
    employeesPer1000: {
      commune: 120.4,
      median: 275.1
    }
  },
  commuting: [
    {
      year: 2002,
      workers: 29605,
      jobs: 12033,
      outsidePct: 79.9
    },
    {
      year: 2024,
      workers: 33249,
      jobs: 17988,
      outsidePct: 67.4
    }
  ],
  destinations: [
    {
      name: "Santiago",
      people: 2699
    },
    {
      name: "Las Condes",
      people: 1678
    },
    {
      name: "Providencia",
      people: 1541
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
