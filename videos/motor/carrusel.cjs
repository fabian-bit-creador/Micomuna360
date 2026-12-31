/* Carrusel de la nómina del video 6: los colegios con excelencia académica.
   Usa las mismas listas y piezas del video. Uso: node carrusel.cjs
   Salida: entrega/06-carrusel-1.png a -4.png, 1080 × 1350. */
const { chromium } = require("playwright");
const path = require("path");

const armar = () => {
  const L = L6.excelencia;
  const mitad = Math.ceil(L.length / 2);
  const especiales = L.filter((c) => c.especial).length;
  const PIE = `<div class="abs" style="left:80px;right:80px;bottom:56px;display:flex;justify-content:space-between;align-items:flex-end;gap:40px;font:500 27px/1.35 'Public Sans'"><span>Fuente: excelencia académica (SNED)<br>2026-2027, Ministerio de Educación</span><b style="font:800 34px/1 Archivo;white-space:nowrap">micomuna360.cl</b></div>`;
  const fila = (c, k) => {
    const borde = c.especial ? "#f2bd27" : "#d8dee5";
    const fondo = c.especial ? "#f2bd27" : "#ffffff";
    const letra = c.nombre.length > 41 ? 40 : 45;
    return `<div class="abs fila" style="left:80px;right:80px;top:${236 + k * 92}px;height:82px;border-radius:14px;border:3px solid ${borde};background:${fondo};padding:0 28px"><div class="h3" style="font-size:${letra}px;white-space:nowrap">${c.nombre}</div></div>`;
  };
  const lista = (l, n) =>
    `<div class="abs h1" style="left:80px;top:64px;font-size:84px">Excelencia académica</div>` +
    `<div class="abs h3" style="left:80px;top:166px;font-size:38px;color:#4a5a6b">2026-2027 · orden alfabético · ${n} de 2</div>` +
    l.map(fila).join("") +
    (n === 2 ? `<div class="abs txt" style="left:80px;top:1078px;font-size:34px">En amarillo, las ${especiales} escuelas especiales.</div>` : "");
  const portada =
    `<div class="abs" style="left:80px;top:90px">${icp("school", 170)}</div>` +
    `<div class="abs num" style="left:80px;top:320px;font-size:380px;color:#f2bd27">${L.length}</div>` +
    `<div class="abs h1" style="left:80px;top:710px;font-size:94px;line-height:1.05">colegios de La Pintana<br>con excelencia<br>académica</div>` +
    `<div class="abs h3" style="left:80px;top:1070px;font-size:46px;color:#c3d2e0">¿Está el tuyo? Desliza</div>`;
  const final =
    `<div class="abs h1" style="left:80px;top:130px;font-size:120px;line-height:1.05">¿No está<br>el tuyo?</div>` +
    `<div class="abs h3" style="left:80px;top:450px;width:900px;font-size:54px;line-height:1.25">No significa que sea malo. A algunos no se les mide todo, y hay trabajo que un dato no muestra.</div>` +
    `<div class="abs h3" style="left:80px;top:760px;width:900px;font-size:54px;line-height:1.25;color:#f2bd27">Mira en qué destaca cada colegio, en la sección «Colegios».</div>` +
    `<div class="abs h2" style="left:80px;top:980px;background:#ffffff;color:#17375e;border-radius:20px;padding:24px 40px;font-size:66px">micomuna360.cl</div>`;
  const hojas = [
    ["#17375e", "#ffffff", portada],
    ["#f6f6ef", "#17375e", lista(L.slice(0, mitad), 1)],
    ["#f6f6ef", "#17375e", lista(L.slice(mitad), 2)],
    ["#17375e", "#ffffff", final],
  ];
  document.documentElement.style.cssText = "overflow:visible;height:auto";
  document.body.style.cssText = "margin:0;overflow:visible;height:auto;display:block";
  document.body.innerHTML = hojas
    .map(([fondo, color, x]) => `<section style="position:relative;width:1080px;height:1350px;overflow:hidden;background:${fondo};color:${color}">${x}${PIE}</section>`)
    .join("");
};

(async () => {
  const navegador = await chromium.launch(require("./navegador.cjs"));
  const p = await navegador.newPage({ viewport: { width: 1080, height: 1350 } });
  await p.goto("file://" + path.join(__dirname, "escena.html?v=06-colegios&f=v"));
  await p.evaluate(() => document.fonts.ready);
  await p.evaluate(armar);
  const hojas = await p.$$("section");
  for (let i = 0; i < hojas.length; i++) {
    await hojas[i].screenshot({ path: path.join(__dirname, "..", "entrega", `06-carrusel-${i + 1}.png`) });
  }
  await navegador.close();
  console.log(hojas.length, "láminas");
})();
