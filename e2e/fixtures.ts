import { test as base, expect, type Page } from "@playwright/test";

/* PNG transparente de 1×1: reemplaza las teselas del mapa. */
const blankTile = Buffer.from(
  "iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=",
  "base64"
);

/**
 * Cada prueba falla si la página registra un error en la consola o lanza
 * una excepción. Las teselas de OpenStreetMap se sirven en blanco: las
 * pruebas no dependen de un servicio externo.
 */
export const test = base.extend<{ consoleErrors: string[] }>({
  consoleErrors: [
    async ({ page }, use) => {
      const errors: string[] = [];
      page.on("console", (message) => {
        if (message.type() === "error") errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await page.route(/tile\.openstreetmap\.org/, (route) =>
        route.fulfill({ contentType: "image/png", body: blankTile })
      );
      await use(errors);
      expect(errors, "errores en la consola").toEqual([]);
    },
    { auto: true },
  ],
});

/**
 * Nada se sale por el costado. En el celular se mira también a 320 px, el
 * ancho de los teléfonos más chicos y de una pantalla ampliada al 400 %
 * (WCAG 1.4.10), con la letra un 2 % más abierta: no mide lo mismo en todos los
 * teléfonos.
 */
export async function expectNoOverflow(
  page: Page,
  path: string,
  isMobile: boolean
) {
  const { width, height } = page.viewportSize()!;
  for (const w of isMobile ? [width, 320] : [width]) {
    await page.setViewportSize({ width: w, height });
    if (w === 320) {
      await page.addStyleTag({
        content: "* { letter-spacing: 0.02em !important }",
      });
    }
    /* Con la página más ancha que la pantalla, el celular se aleja para
       mostrarla entera: se compara con el ancho pedido, no con innerWidth. */
    const total = await page.evaluate(
      () => document.documentElement.scrollWidth
    );
    expect(total, `${path} a ${w} px`).toBeLessThanOrEqual(w);
  }
  await page.setViewportSize({ width, height });
}

export { expect };
