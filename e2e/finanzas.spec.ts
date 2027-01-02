import {
  accountYears,
  compareAccounts,
  compareBudgets,
  inMeasure,
  measures,
  middleReading,
  readView,
  regionalMiddle,
  toggleCommune,
  type FinanceCommune,
} from "@/lib/finances";
import {
  financesAvailable,
  financesIndexable,
  getFinanceCommunes,
  getRegionalFinances,
} from "@/lib/repositories";

import { expect, expectNoOverflow, test } from "./fixtures";

/*
 * Comparador de finanzas municipales (/finanzas). Existe con dos comunas
 * visibles o más: con los borradores ocultos, la primera parte revisa las
 * reglas de cálculo y la última, que la página no exista.
 */

/** Comuna inventada, para probar los casos que los datos reales no traen. */
const commune = (
  id: string,
  over: Partial<FinanceCommune> = {}
): FinanceCommune => ({
  id,
  name: id.toUpperCase(),
  region: "Región A",
  accounts: [
    {
      year: 2025,
      incomeK: 1000,
      ownIncomeK: 333,
      commonFundK: 333,
      spendingK: 1100,
      population: 7,
    },
  ],
  census: { population: 9, year: 2024 } as FinanceCommune["census"],
  budgets: [],
  ...over,
});

const params = (hash: string) => new URLSearchParams(hash);

test.describe("Reglas del comparador", () => {
  test.skip(({ isMobile }) => Boolean(isMobile), "No depende del dispositivo");

  test("sin personas entre quienes repartir no hay cifra, ni cero ni infinito", () => {
    expect(inMeasure(1000, "habitante", 0)).toBeNull();
    expect(inMeasure(1000, "censada", -1)).toBeNull();
    expect(inMeasure(0, "habitante", 10)).toBe(0);
    expect(inMeasure(153_761_064, "total", 0)).toBe(153_761_064_000);

    const empty = commune("vacia", {
      accounts: [{ ...commune("x").accounts[0], population: 0 }],
    });
    const { rows, missing } = compareAccounts([empty], 2025, "habitante");
    expect(rows).toHaveLength(0);
    expect(missing).toEqual([empty]);
    // En total sí hay cifra: no depende de la población.
    expect(compareAccounts([empty], 2025, "total").rows).toHaveLength(1);
  });

  test("las tres partes del ingreso suman exactamente lo que entró", () => {
    for (const { id: measure } of measures) {
      for (const year of accountYears(getFinanceCommunes())) {
        for (const row of compareAccounts(getFinanceCommunes(), year, measure)
          .rows) {
          expect(row.own + row.commonFund + row.other).toBe(row.income);
        }
      }
      const [row] = compareAccounts([commune("a")], 2025, measure).rows;
      expect(row.own + row.commonFund + row.other).toBe(row.income);
    }
  });

  test("un municipio sin ingresos no rompe el cálculo del gasto", () => {
    const zero = commune("cero", {
      accounts: [
        {
          ...commune("x").accounts[0],
          incomeK: 0,
          ownIncomeK: 0,
          commonFundK: 0,
        },
      ],
    });
    const [row] = compareAccounts([zero], 2025, "habitante").rows;
    expect(row.income).toBe(0);
    expect(row.spentPerPeso).toBeNull();
  });

  test("a quien no tiene el presupuesto se le nombra aparte", () => {
    const budget = {
      year: 2026,
      totalK: 700,
    } as FinanceCommune["budgets"][number];
    const withBudget = commune("con", { budgets: [budget] });
    const without = commune("sin");
    const { rows, missing } = compareBudgets(
      [withBudget, without],
      2026,
      "habitante"
    );
    expect(rows.map((r) => [r.commune.id, r.value])).toEqual([["con", 100_000]]);
    expect(missing).toEqual([without]);
  });

  test("la referencia regional no se usa entre regiones ni en montos totales", () => {
    const regions = [
      {
        region: "Región A",
        communes: 52,
        incomePerPerson: [{ year: 2025, projection: 100, census: 120 }],
      },
    ] as unknown as Parameters<typeof regionalMiddle>[0];
    const here = commune("a");
    const other = commune("b", { region: "Región B" });
    expect(regionalMiddle(regions, [here], 2025, "habitante")?.value).toBe(100);
    expect(regionalMiddle(regions, [here], 2025, "censada")?.value).toBe(120);
    expect(regionalMiddle(regions, [here], 2025, "total")).toBeNull();
    expect(regionalMiddle(regions, [here, other], 2025, "habitante")).toBeNull();
    expect(regionalMiddle(regions, [here], 2024, "habitante")).toBeNull();
    expect(regionalMiddle(regions, [], 2025, "habitante")).toBeNull();
  });

  test("la lectura frente a la región no ordena a nadie", () => {
    const rows = compareAccounts([commune("a"), commune("b")], 2025, "habitante").rows;
    expect(middleReading(rows, rows[0].income + 1)).toBe(
      "Las 2 comunas elegidas recibieron menos."
    );
    expect(middleReading(rows.slice(0, 1), rows[0].income - 1)).toBe(
      "A recibió más que eso."
    );
  });

  test("un enlace alterado vuelve a la vista inicial", () => {
    const all = ["a", "b", "c", "d", "e", "f", "g"].map((id) => commune(id));
    const initial = readView(params(""), all);
    expect(initial.measure).toBe("habitante");
    expect(initial.year).toBe(2025);
    expect(initial.communes).toHaveLength(6);
    expect(
      readView(params("medida=otra&anio=1900&comunas=marte"), all)
    ).toEqual(initial);
    expect(readView(params("comunas=ninguna"), all).communes).toEqual([]);
    expect(
      readView(params("comunas=c,marte,a"), all).communes.map((c) => c.id)
    ).toEqual(["a", "c"]);
    expect(readView(params(""), []).year).toBeNull();
  });

  test("marcar y desmarcar deja el enlace corto", () => {
    const all = [commune("a"), commune("b")];
    const initial = readView(params(""), all);
    expect(toggleCommune(initial, all, "a")).toBe("b");
    const onlyB = readView(params("comunas=b"), all);
    expect(toggleCommune(onlyB, all, "b")).toBe("ninguna");
    expect(toggleCommune(onlyB, all, "a")).toBe("");
  });
});

test.describe("Comparador", () => {
  test.skip(!financesAvailable(), "Hace falta más de una comuna visible");

  const clp = (value: number) =>
    `$${Math.round(value).toLocaleString("es-CL")}`;

  test("muestra lo que entró por habitante, con la misma cifra que los datos", async ({
    page,
  }) => {
    await page.goto("/finanzas");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(
      "La plata de los municipios, lado a lado"
    );
    const communes = getFinanceCommunes();
    const [year] = accountYears(communes);
    const income = page.getByRole("region", {
      name: "Cuánto recibió cada municipio y de dónde vino",
    });
    const { rows } = compareAccounts(communes, year, "habitante");
    for (const row of rows) {
      await expect(income).toContainText(clp(row.income));
    }
    // En orden alfabético: no es una tabla de posiciones.
    const names = await income.getByRole("heading", { level: 3 }).allTextContents();
    expect(names).toEqual(
      [...names].sort((a, b) => a.localeCompare(b, "es"))
    );
    const middle = regionalMiddle(getRegionalFinances(), communes, year, "habitante");
    await expect(income).toContainText(`${clp(middle!.value)} por habitante`);
  });

  test("cambiar la medida, el año y las comunas queda en el enlace, sin consulta", async ({
    page,
  }) => {
    await page.goto("/finanzas");
    const [first] = getFinanceCommunes();
    await page.getByRole("button", { name: "En total" }).click();
    await expect(page).toHaveURL(/\/finanzas#medida=total$/);
    await page.getByRole("button", { name: "2023", exact: true }).click();
    await expect(page).toHaveURL(/#.*anio=2023/);
    await expect(
      page.getByRole("heading", { name: "Las cifras exactas de 2023" })
    ).toBeVisible();
    await page.getByRole("button", { name: first.name, exact: true }).click();
    await expect(page).toHaveURL(/#.*comunas=/);
    const table = page.getByRole("region", { name: "Las cifras exactas de 2023" });
    await expect(table.getByRole("rowheader", { name: first.name })).toHaveCount(0);
    expect(new URL(page.url()).search).toBe("");

    await page.reload();
    await expect(
      page.getByRole("button", { name: "En total" })
    ).toHaveAttribute("aria-pressed", "true");
    await expect(
      page.getByRole("button", { name: first.name, exact: true })
    ).toHaveAttribute("aria-pressed", "false");
  });

  test("con ninguna comuna lo explica y con una sola sigue funcionando", async ({
    page,
  }) => {
    await page.goto("/finanzas#comunas=ninguna");
    await expect(page.getByText("Elige al menos una comuna")).toBeVisible();
    const [first] = getFinanceCommunes();
    await page.getByRole("button", { name: first.name, exact: true }).click();
    await expect(
      page.getByRole("heading", {
        name: "Cuánto recibió el municipio y de dónde vino",
      })
    ).toBeVisible();
    expect(await page.getByRole("main").innerText()).not.toMatch(
      /\bNaN\b|Infinity|∞/
    );
  });

  test("no se sale por el costado", async ({ page, isMobile }) => {
    await page.goto("/finanzas");
    await expectNoOverflow(page, "/finanzas", isMobile);
  });

  test("se llega desde el portal y desde el balance de una comuna", async ({
    page,
  }) => {
    await page.goto("/");
    await page
      .getByRole("main")
      .getByRole("link", { name: /Compara la plata de los municipios/ })
      .click();
    await expect(page).toHaveURL(/\/finanzas$/);
    const [first] = getFinanceCommunes();
    await page.goto(`/${first.id}/balance`);
    await page
      .getByRole("main")
      .getByRole("link", { name: /Comparar con otras comunas/ })
      .click();
    await expect(page).toHaveURL(/\/finanzas/);
  });

  test("las planillas traen cada cifra con su fuente", async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, "No depende del dispositivo");
    const communes = getFinanceCommunes();
    for (const [file, records] of [
      ["ingresos-y-gastos", communes.flatMap((c) => c.accounts).length],
      ["presupuestos", communes.flatMap((c) => c.budgets).length],
    ] as const) {
      const response = await request.get(`/finanzas/${file}.csv`);
      expect(response.status()).toBe(200);
      const lines = (await response.text()).trim().split("\r\n");
      expect(lines, file).toHaveLength(records + 1);
      expect(lines[0]).toContain("fuente_url");
    }
  });

  test("se ofrece a los buscadores solo con dos comunas publicadas", async ({
    request,
    isMobile,
  }) => {
    test.skip(isMobile, "No depende del dispositivo");
    const html = await (await request.get("/finanzas")).text();
    expect(/<meta name="robots" content="noindex/.test(html)).toBe(
      !financesIndexable()
    );
    const sitemap = await (await request.get("/sitemap.xml")).text();
    expect(sitemap.includes("/finanzas</loc>")).toBe(financesIndexable());
  });
});

test.describe("Sin comunas que comparar", () => {
  test.skip(financesAvailable(), "Hay comunas para comparar");

  test("la página no existe ni se enlaza", async ({ request, isMobile }) => {
    test.skip(isMobile, "No depende del dispositivo");
    for (const path of ["/finanzas", "/finanzas/ingresos-y-gastos.csv"]) {
      expect((await request.get(path)).status(), path).toBe(404);
    }
    for (const path of ["/", "/la-pintana", "/la-pintana/balance", "/sitemap.xml"]) {
      const body = await (await request.get(path)).text();
      expect(body.includes('"/finanzas'), path).toBe(false);
    }
  });
});
