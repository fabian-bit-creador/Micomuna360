/*
 * Permite que Node lea los archivos TypeScript del sitio con sus rutas «@/…»,
 * sin compilar el proyecto. Se importa antes que el resto.
 */
import { existsSync, statSync } from "node:fs";
import { registerHooks } from "node:module";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const src = fileURLToPath(new URL("../src", import.meta.url));

function find(base) {
  const options = [base, `${base}.ts`, `${base}.tsx`, path.join(base, "index.ts")];
  const file = options.find((f) => existsSync(f) && statSync(f).isFile());
  return file ? pathToFileURL(file).href : null;
}

registerHooks({
  resolve(specifier, context, next) {
    const local = specifier.startsWith("@/")
      ? path.join(src, specifier.slice(2))
      : specifier.startsWith(".") && context.parentURL?.startsWith("file:")
        ? path.resolve(path.dirname(fileURLToPath(context.parentURL)), specifier)
        : null;
    const url = local && find(local);
    return url ? { url, shortCircuit: true } : next(specifier, context);
  },
});
