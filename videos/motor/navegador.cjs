/* Opciones de lanzamiento: usa CHROMIUM si está definido; si no, el Chromium
   instalado en el entorno en la nube; si no, el que trae Playwright. */
const fs = require("fs");
const known = process.env.CHROMIUM || "/opt/pw-browsers/chromium";
module.exports = fs.existsSync(known) ? { executablePath: known } : {};
